import { type GeneDetail } from "@/utils/services/genomics";
import configuration from "@/utils/config/genomebrowser/configuration.json";
import { jbrowseBaseUrl } from "@/utils/url";
import { isNotNull } from "@/utils/filterFn";
import {
  fetchJBrowseRawConfig,
  JBrowseUnavailableError,
} from "@/utils/pages/details/browserLinkParams";

export type JBrowseConfig = {
  assembly: any;
  tracks: any[];
  defaultSession: {
    name: string;
    view: {
      type: string;
      tracks: any[];
    } & typeof VIEW_SETTINGS;
  };
  configuration: typeof configuration;
  location: string;
};

const VIEW_SETTINGS = {
  hideHeader: true,
  hideHeaderOverview: true,
  hideNoTracksActive: true,
  trackSelectorType: "hierarchical",
  trackLabels: "offset",
  showCenterLine: false,
  showCytobandsSetting: false,
  showGridlines: true,
  showCytobands: false,
};

const DISPLAY_TYPE_BY_TRACK_TYPE: Record<string, string> = {
  FeatureTrack: "LinearBasicDisplay",
  QuantitativeTrack: "LinearWiggleDisplay",
  ReferenceSequenceTrack: "LinearReferenceSequenceDisplay",
  AlignmentTrack: "LinearAlignmentsDisplay",
  VariantTrack: "LinearVariantDisplay",
};

const buildViewTracks = (trackIds: string[], tracks: any[]) =>
  trackIds
    .map((trackId) => {
      const track = tracks.find((t) => t.trackId === trackId);
      if (!track) return null;
      return {
        type: track.type,
        configuration: track.trackId,
        displays: track.displays.map((d: any) => ({
          type: d.type,
          configuration: d.displayId,
        })),
      };
    })
    .filter(isNotNull);

// Display height per track, indexed by the number of tracks the view shows.
// Explicit steps beat a formula here: a shared total keeps squashing rows as
// soon as a species adds tracks, and these are the sizes we want to see.
const TRACK_HEIGHTS = [170, 80, 50]; // 1, 2, 3 tracks
const TRACK_HEIGHT_FALLBACK = 40; // 4 or more tracks

const getTrackHeight = (trackCount: number) =>
  TRACK_HEIGHTS[trackCount - 1] ?? TRACK_HEIGHT_FALLBACK;

const buildTracks = (tracks: any[], trackHeight: number) =>
  tracks.map((track) => {
    const displayType =
      DISPLAY_TYPE_BY_TRACK_TYPE[track.type] || "LinearBasicDisplay";
    return {
      ...track,
      displays: [
        {
          type: displayType,
          displayId: `${track.trackId}-${displayType}`,
          height: trackHeight,
        },
      ],
    };
  });

const isAbsoluteUri = (uri: string) =>
  /^[a-z][a-z0-9+.-]*:/i.test(uri) || uri.startsWith("/");

const resolveRelativeUris = (node: unknown, dataBaseURL: string): any => {
  if (Array.isArray(node)) {
    return node.map((n) => resolveRelativeUris(n, dataBaseURL));
  }
  if (node && typeof node === "object") {
    if (typeof (node as any).uri === "string") {
      const { uri, ...rest } = node as Record<string, unknown> & {
        uri: string;
      };
      return {
        ...rest,
        uri: isAbsoluteUri(uri) ? uri : `${dataBaseURL}/${uri}`,
      };
    }
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(
      node as Record<string, unknown>,
    )) {
      out[key] = resolveRelativeUris(value, dataBaseURL);
    }
    return out;
  }
  return node;
};

export const getZoomedInLocation = (geneInfo: GeneDetail): string | null => {
  const { seqname, start, end } = geneInfo;
  if (!seqname || start == null || end == null) return null;
  const halfLength = (end - start) / 2;
  const zoomedInStart = Math.max(0, start - halfLength);
  const zoomedInEnd = end + halfLength;
  return `${seqname}:${Math.floor(zoomedInStart)}..${Math.floor(zoomedInEnd)}`;
};

export const buildJBrowseConfig = (
  data: any,
  zoomedInLocationStr: string,
  assemblyKey?: string,
): JBrowseConfig => {
  const dataBaseURL = `${jbrowseBaseUrl.replace(/\/+$/, "")}/data`;

  const assemblies: any[] = resolveRelativeUris(
    data.assemblies || [],
    dataBaseURL,
  );
  const resolvedTracks: any[] = resolveRelativeUris(
    data.tracks || [],
    dataBaseURL,
  );
  const defaultSession: any = data.defaultSession || {};

  // Never fall back to another version's genome: the gene's coordinates and
  // tracks come from the selected version, so opening a different assembly
  // would show the wrong place. Only use the default session's assembly when
  // the caller has no key at all (legacy records).
  const requestedAssembly = assemblyKey
    ? assemblies.find((a) => a.name === assemblyKey)
    : undefined;
  if (assemblyKey && !requestedAssembly) {
    throw new JBrowseUnavailableError(
      "assembly-missing",
      `Assembly ${assemblyKey} is not present in the JBrowse2 config.`,
    );
  }

  const view = defaultSession.view || defaultSession.views?.[0] || {};
  const initAssembly = view?.init?.assembly;
  const assembly =
    requestedAssembly ||
    assemblies.find((a) => a.name === initAssembly) ||
    assemblies[0];
  if (!assembly) {
    throw new JBrowseUnavailableError(
      "assembly-missing",
      "No assemblies are present in the JBrowse2 config.",
    );
  }
  const matchingView =
    (assembly &&
      defaultSession.views?.find(
        (v: any) => v.init?.assembly === assembly.name,
      )) ||
    view;

  // Only the matching view's tracks are rendered, so the total height has to be
  // shared between those. Configs list every assembly's tracks, which would
  // otherwise shrink a species that shows a single track.
  const viewTrackIds: string[] = matchingView?.init?.tracks || [];
  const visibleTrackCount = viewTrackIds.filter((trackId) =>
    resolvedTracks.some((t) => t.trackId === trackId),
  ).length;

  const tracks = buildTracks(
    resolvedTracks,
    getTrackHeight(visibleTrackCount || resolvedTracks.length),
  );

  return {
    assembly,
    tracks,
    defaultSession: {
      name: "default",
      view: {
        type: "LinearGenomeView",
        tracks: buildViewTracks(viewTrackIds, tracks),
        ...VIEW_SETTINGS,
      },
    },
    configuration,
    location: zoomedInLocationStr,
  };
};

export const getJBrowseConfig = async (
  zoomedInLocationStr: string,
  assemblyKey: string | undefined,
): Promise<JBrowseConfig> => {
  const data = await fetchJBrowseRawConfig();
  return buildJBrowseConfig(data, zoomedInLocationStr, assemblyKey);
};

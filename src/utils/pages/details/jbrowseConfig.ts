import { type GeneDetail } from "@/utils/services/genomics";
import configuration from "@/utils/config/genomebrowser/configuration.json";
import { jbrowseBaseUrl, getJbrowseConfigBaseUrl } from "@/utils/url";
import { isNotNull } from "@/utils/filterFn";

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

// Total height available for all stacked track rows. The height of each track
// display is this divided by the number of tracks, so the browser keeps the
// same overall height regardless of how many tracks a species has.
const TOTAL_TRACK_HEIGHT = 150;

const buildTracks = (tracks: any[]) => {
  const trackHeight = Math.round(
    TOTAL_TRACK_HEIGHT / Math.max(tracks.length, 1),
  );
  return tracks.map((track) => {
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
};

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
  const tracks: any[] = buildTracks(
    resolveRelativeUris(data.tracks || [], dataBaseURL),
  );
  const defaultSession: any = data.defaultSession || {};

  const view = defaultSession.view || defaultSession.views?.[0] || {};
  const initAssembly = view?.init?.assembly;
  const assembly =
    (assemblyKey && assemblies.find((a) => a.name === assemblyKey)) ||
    assemblies.find((a) => a.name === initAssembly) ||
    assemblies[0];
  const matchingView =
    (assembly &&
      defaultSession.views?.find(
        (v: any) => v.init?.assembly === assembly.name,
      )) ||
    view;

  return {
    assembly,
    tracks,
    defaultSession: {
      name: "default",
      view: {
        type: "LinearGenomeView",
        tracks: buildViewTracks(matchingView?.init?.tracks || [], tracks),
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
  const baseURL = getJbrowseConfigBaseUrl().replace(/\/+$/, "");
  const data = await (await fetch(`${baseURL}/data/config.json`)).json();
  return buildJBrowseConfig(data, zoomedInLocationStr, assemblyKey);
};

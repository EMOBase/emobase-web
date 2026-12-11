import { getJbrowseConfigBaseUrl } from "@/utils/url";
import { mainSpecies } from "@/utils/mainSpecies";
import { getCurrentVersionName } from "@/utils/pages/details/currentVersion";
import genomicsService from "@/utils/services/genomics";

export type GenomeBrowserTarget = {
  assembly: string;
  tracks: string[];
  loc?: string;
};

export type JBrowseUnavailableReason =
  "no-assembly-key" | "assembly-missing" | "no-tracks";

/**
 * Raised when the selected version's assembly cannot be opened in the genome
 * browser. Callers show an explicit message instead of silently substituting
 * another assembly from the default session.
 */
export class JBrowseUnavailableError extends Error {
  readonly reason: JBrowseUnavailableReason;
  /** The assembly key that was requested, when one was known. */
  readonly assemblyKey?: string;

  constructor(
    reason: JBrowseUnavailableReason,
    message: string,
    assemblyKey?: string,
  ) {
    super(message);
    this.name = "JBrowseUnavailableError";
    this.reason = reason;
    this.assemblyKey = assemblyKey;
  }
}

export const isJBrowseUnavailableError = (
  err: unknown,
): err is JBrowseUnavailableError => err instanceof JBrowseUnavailableError;

export type JBrowseRawConfig = {
  assemblies?: { name: string }[];
  defaultSession?: {
    views?: {
      init?: {
        assembly?: string;
        loc?: string;
        tracks?: (string | { configuration?: string })[];
      };
    }[];
  };
};

/**
 * Fetches the JBrowse2 config from the server, bypassing every cache. The file
 * is rewritten by uploads, and a stale copy made the assembly lookup below fall
 * back to another version's genome.
 */
export const fetchJBrowseRawConfig = async (): Promise<JBrowseRawConfig> => {
  const baseURL = getJbrowseConfigBaseUrl().replace(/\/+$/, "");
  const res = await fetch(`${baseURL}/data/config.json?v=${Date.now()}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch JBrowse2 config: HTTP ${res.status}`);
  }
  return (await res.json()) as JBrowseRawConfig;
};

const toTrackId = (track: string | { configuration?: string }) =>
  typeof track === "string" ? track : track.configuration;

const getDefaultSessionInit = (config: JBrowseRawConfig, assembly: string) =>
  config.defaultSession?.views?.find((v) => v.init?.assembly === assembly)
    ?.init;

const getDefaultSessionTracks = (config: JBrowseRawConfig, assembly: string) =>
  (getDefaultSessionInit(config, assembly)?.tracks || [])
    .map(toTrackId)
    .filter(
      (trackId): trackId is string =>
        !!trackId && !trackId.includes("ReferenceSequenceTrack"),
    );

/**
 * The current version's main-species assembly key (`v<versionId>a<assemblyId>`).
 * The genome browser config lists every assembly, so open the selected
 * version's own genome instead of whatever the JBrowse default session points
 * at. Returns undefined when the version has no assembly for the main species.
 */
export const getCurrentVersionAssemblyKey = async (): Promise<
  string | undefined
> => {
  const version = await getCurrentVersionName();
  if (!version) return undefined;

  const { fetchVersionDetail } = genomicsService();
  const detail = await fetchVersionDetail(version);
  const assembly = detail.data.assemblies.find(
    (item) => item.speciesCode === mainSpecies,
  );
  if (!assembly) return undefined;

  return `v${detail.data.id}a${assembly.id}`;
};

const parseTrackList = (tracks: string) =>
  tracks
    .split(",")
    .map((track) => track.trim())
    .filter(Boolean);

/**
 * Resolve the assembly, default-session tracks and location a genome browser
 * URL should open. URL params are overrides: `assembly` wins over the current
 * version's main-species assembly, `tracks` wins over the config's default
 * session, and `loc` wins over the config location.
 */
export const resolveGenomeBrowserTarget = async ({
  assembly,
  tracks,
  loc,
}: {
  assembly?: string | null;
  tracks?: string | null;
  loc?: string | null;
} = {}): Promise<GenomeBrowserTarget> => {
  const assemblyKey = assembly || (await getCurrentVersionAssemblyKey());
  if (!assemblyKey) {
    throw new JBrowseUnavailableError(
      "no-assembly-key",
      "No assembly key is known for this version.",
    );
  }

  const config = await fetchJBrowseRawConfig();

  // Never substitute another assembly from the default session: it belongs to a
  // different version and would show coordinates from another genome.
  if (!config.assemblies?.some((item) => item.name === assemblyKey)) {
    throw new JBrowseUnavailableError(
      "assembly-missing",
      `Assembly ${assemblyKey} is not present in the JBrowse2 config.`,
      assemblyKey,
    );
  }

  return {
    assembly: assemblyKey,
    tracks: tracks
      ? parseTrackList(tracks)
      : getDefaultSessionTracks(config, assemblyKey),
    loc: loc || getDefaultSessionInit(config, assemblyKey)?.loc,
  };
};

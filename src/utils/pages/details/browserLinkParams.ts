import { getJbrowseConfigBaseUrl } from "@/utils/url";

export type JBrowseLinkParams = {
  assembly: string;
  tracks: string[];
  loc?: string;
};

export type JBrowseUnavailableReason =
  | "no-assembly-key"
  | "assembly-missing"
  | "no-tracks";

/**
 * Raised when the selected version's assembly cannot be opened in the genome
 * browser. Callers show an explicit message instead of silently substituting
 * another assembly from the default session.
 */
export class JBrowseUnavailableError extends Error {
  readonly reason: JBrowseUnavailableReason;

  constructor(reason: JBrowseUnavailableReason, message: string) {
    super(message);
    this.name = "JBrowseUnavailableError";
    this.reason = reason;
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

export const getJBrowseLinkParams = async (
  assemblyKey?: string,
): Promise<JBrowseLinkParams> => {
  if (!assemblyKey) {
    throw new JBrowseUnavailableError(
      "no-assembly-key",
      "No assembly key is known for this gene.",
    );
  }

  const config = await fetchJBrowseRawConfig();

  // The assembly must be this version's own. Never substitute the default
  // session's first assembly: it belongs to a different version and shows the
  // gene at coordinates from another genome.
  const assembly = config.assemblies?.find((a) => a.name === assemblyKey)?.name;
  if (!assembly) {
    throw new JBrowseUnavailableError(
      "assembly-missing",
      `Assembly ${assemblyKey} is not present in the JBrowse2 config.`,
    );
  }

  const view = config.defaultSession?.views?.find(
    (v) => v.init?.assembly === assembly,
  );
  const tracks = (view?.init?.tracks || [])
    .map(toTrackId)
    .filter(
      (trackId): trackId is string =>
        !!trackId && !trackId.includes("ReferenceSequenceTrack"),
    );

  if (tracks.length === 0) {
    throw new JBrowseUnavailableError(
      "no-tracks",
      `Assembly ${assembly} has no annotation or track in the JBrowse2 config yet.`,
    );
  }

  return { assembly, tracks, loc: view?.init?.loc };
};

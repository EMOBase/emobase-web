import type { apiFetch } from "@/utils/apiFetch";
import genomicsService from "@/utils/services/genomics";
import { createVersionResolver, getRequestedVersion } from "@/utils/version";

/** Appends `version=<name>` to a request path that may already have a query. */
export const appendVersion = (path: string, version?: string): string => {
  if (!version) return path;
  const [beforeHash, hash = ""] = path.split(/(?=#)/);
  const sep = beforeHash.includes("?") ? "&" : "?";
  return `${beforeHash}${sep}version=${encodeURIComponent(version)}${hash}`;
};

/**
 * The annotation services (phenotype, GO annotation, image, publication) keep
 * their data per genomics data version. Without a `version` they use their own
 * default, so the parameter is sent only when the visitor has chosen a version:
 * through a `?version=` link or the saved selection. The choice is checked
 * against the public versions. The shared resolver always falls back to the
 * genomics default, so that fallback is not sent: it would override the
 * service's default for visitors who chose nothing.
 */
const annotationVersion = (fetch: typeof apiFetch) => {
  const resolve = createVersionResolver(
    genomicsService(fetch).fetchPublicVersions,
  );

  /** `path` with the chosen version added, or `path` itself when none is chosen. */
  const withVersion = async (path: string): Promise<string> => {
    const requested = getRequestedVersion();
    if (!requested) return path;
    try {
      const resolved = (await resolve())?.name;
      // A different name means the choice is not a public version.
      return resolved === requested ? appendVersion(path, requested) : path;
    } catch {
      // The versions list is unavailable: let the service use its default
      // rather than fail the page.
      return path;
    }
  };

  return { withVersion };
};

export default annotationVersion;

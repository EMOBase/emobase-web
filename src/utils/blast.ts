// Where SequenceServer is served. The portal sets SequenceServer's asset
// prefix to this path, and the species nginx proxies it on the species origin.
// The dev proxy key and the dev iframe must both use this exact path.
export const BLAST_PATH = "/blast/";

// Dev only: `vite.server.proxy` does not exist in `astro build`. Deployments
// get the equivalent /blast/ proxy from the species nginx; the dev server
// mirrors it from the origin named by PUBLIC_UI_PAGE_BLAST. There is no
// fallback port: a missing or relative URL has no portal origin to proxy to.
export function devBlastProxyTarget(
  publicBlastUrl?: string,
): string | undefined {
  try {
    const url = new URL(publicBlastUrl ?? "");
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}

// The iframe must stay same-origin in dev so requests go through the Vite
// proxy and the parent page can be navigated to /genomebrowser. Production
// keeps the configured public URL, which is already same-origin in the species
// deployment.
export function blastIframeUrl(
  configuredUrl: string,
  isDev: boolean,
): string {
  return isDev && /^https?:\/\//i.test(configuredUrl)
    ? BLAST_PATH
    : configuredUrl;
}

/**
 * Adds the numeric Database Version id to the iframe URL. SequenceServer
 * ignores the parameter; blast/version_filter.rb reads it and serves only that
 * version's databases. This is the BLAST equivalent of the genome browser's
 * `assembly=` — the resolved selection, carried in the child URL.
 */
export function withVersionParam(url: string, versionId?: number): string {
  if (!url || versionId == null) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}version=${encodeURIComponent(String(versionId))}`;
}

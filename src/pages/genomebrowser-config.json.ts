import type { APIRoute } from "astro";
import { getEnv } from "@/utils/env";
import { buildGenomeBrowserConfig } from "@/utils/pages/genomebrowser/config";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

/**
 * Per-species config for the JBrowse app at /genomebrowser.
 *
 * The portal's config is shared by every species, so it cannot carry a
 * per-species theme. The /genomebrowser iframe fetches this URL cross-origin,
 * which is why the response allows CORS.
 */
export const GET: APIRoute = async () => {
  const logoUrl = new URL(
    "/jbrowse-logo.svg",
    getEnv("PUBLIC_SERVER") || Astro.url.origin,
  ).href;
  const config = await buildGenomeBrowserConfig(logoUrl);

  return new Response(JSON.stringify(config), {
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
};

export const OPTIONS: APIRoute = async () =>
  new Response(null, { status: 204, headers: CORS_HEADERS });

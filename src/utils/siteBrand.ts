import { readSingleton } from "@directus/sdk";

import { iconData, type IconName } from "@/utils/constants/icon";
import { directus, getAssetUrl } from "@/utils/directus";

export type SiteLogo = {
  logoUrl?: string;
  logoIcon: IconName;
};

const FALLBACK_ICON: IconName = "pest_control";

export async function fetchSiteTitle(): Promise<string> {
  try {
    const siteInfo = await directus.request(readSingleton("site_info"));
    if (siteInfo.title) return siteInfo.title;
  } catch (error) {
    console.error(" Error fetching site info:", error);
  }

  return "EMOBase";
}

export async function fetchSiteLogo(): Promise<SiteLogo> {
  let logoUrl: string | undefined;
  let logoIcon: IconName = FALLBACK_ICON;

  try {
    const logo = await directus.request(readSingleton("logo"));
    if (logo?.image) {
      logoUrl = getAssetUrl(logo.image as string);
    }
    const icon = logo?.icon;
    if (icon && iconData[`${icon}-500`]) {
      logoIcon = icon as IconName;
    }
  } catch (error) {
    console.error("Failed to fetch logo:", error);
  }

  return { logoUrl, logoIcon };
}

/**
 * Brand data for the sidebar.
 *
 * These are passed to the sidebar island as plain values instead of Astro slot
 * content: the island is persisted across client-side navigations, and slot
 * nodes that are unmounted (the mobile sheet) cannot be recreated by React
 * once they are gone.
 */
export async function fetchSiteBrand(): Promise<{
  title: string;
  logoUrl?: string;
  logoIcon: IconName;
}> {
  const [title, logo] = await Promise.all([fetchSiteTitle(), fetchSiteLogo()]);

  return { title, ...logo };
}

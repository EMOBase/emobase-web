import { readSingleton } from "@directus/sdk";
import { directus } from "@/utils/directus";

// Matches LayoutConfig's fallback when the Directus color singleton is not
// available.
const FALLBACK_COLOR = "#b45309";

/**
 * Site color for the /genomebrowser config. Kept separate from the
 * gene-details viewer so the two themes stay independent.
 */
export const getSiteColor = async (): Promise<string> => {
  try {
    const color = await directus.request(readSingleton("color"));
    return color.value || FALLBACK_COLOR;
  } catch (err) {
    console.error("[genomebrowser] Error fetching theme color:", err);
    return FALLBACK_COLOR;
  }
};

import { fetchJBrowseRawConfig } from "@/utils/pages/details/browserLinkParams";
import { jbrowseBaseUrl } from "@/utils/url";
import { resolveGenomeBrowserUris } from "./resolveUris";
import { getSiteColor } from "./siteColor";
import { buildJBrowseTheme } from "./theme";

export type GenomeBrowserConfig = Record<string, any> & {
  configuration?: Record<string, unknown>;
};

/**
 * Config for the JBrowse app shown at /genomebrowser.
 *
 * This is intentionally separate from the gene-details JBrowseGenomeView
 * config: it starts from the portal config, rewrites relative data URIs to the
 * portal, and applies the genome browser theme.
 */
export const buildGenomeBrowserConfig = async (
  logoUrl: string,
): Promise<GenomeBrowserConfig> => {
  const [rawConfig, color] = await Promise.all([
    fetchJBrowseRawConfig(),
    getSiteColor(),
  ]);

  const dataBaseURL = `${jbrowseBaseUrl.replace(/\/+$/, "")}/data`;
  const config = resolveGenomeBrowserUris(
    rawConfig,
    dataBaseURL,
  ) as GenomeBrowserConfig;

  // JBrowse's overview uses the assembly's refNameColors for the chromosome
  // name, tick labels and contig border. Use a neutral text color so it
  // matches the main ruler instead of JBrowse's default blue palette.
  for (const assembly of config.assemblies ?? []) {
    assembly.refNameColors = ["rgba(0, 0, 0, 0.87)"];
  }

  config.configuration = {
    ...(config.configuration || {}),
    ...buildJBrowseTheme(color),
    // The app's default logo is white; use a colored logo on the light app
    // bar instead.
    logoPath: { uri: logoUrl },
  };

  return config;
};

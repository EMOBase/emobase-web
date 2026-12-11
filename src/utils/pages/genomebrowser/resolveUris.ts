// URI resolver for the /genomebrowser config. The config is served
// from the species origin instead of the portal, so its relative data URIs
// must become absolute portal URLs.
//
// Kept separate from the gene-details viewer config builder on purpose: the
// two themes and their configs are independent.
const isAbsoluteUri = (uri: string) =>
  /^[a-z][a-z0-9+.-]*:/i.test(uri) || uri.startsWith("/");

export const resolveGenomeBrowserUris = (
  node: unknown,
  dataBaseURL: string,
): any => {
  if (Array.isArray(node)) {
    return node.map((n) => resolveGenomeBrowserUris(n, dataBaseURL));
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
      out[key] = resolveGenomeBrowserUris(value, dataBaseURL);
    }
    return out;
  }
  return node;
};

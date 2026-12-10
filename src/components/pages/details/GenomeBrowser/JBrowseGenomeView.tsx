import { useMemo } from "react";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";
import {
  createViewState,
  JBrowseLinearGenomeView,
} from "@jbrowse/react-linear-genome-view2";
import { type JBrowseConfig } from "@/utils/pages/details/jbrowseConfig";

// global.css fallback for --primary, used only when the CSS variable is not
// available (for example, an isolated Storybook render).
const FALLBACK_PRIMARY = "#d97706";

const toHex = (value: number) => value.toString(16).padStart(2, "0");

// LayoutConfig exposes the Directus colors as CSS variables. Resolve them
// through the browser and convert to an sRGB hex that JBrowse's theme can
// parse. This also handles --primary, which is a color-mix() expression.
const resolveCssColor = (variable: string, fallback: string): string => {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(variable)
    .trim();
  if (!raw) return fallback;

  const probe = document.createElement("span");
  probe.style.color = raw;
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  document.documentElement.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  if (!resolved) return fallback;

  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d");
  if (!ctx) return fallback;

  ctx.fillStyle = "#000000";
  ctx.fillStyle = resolved;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

type JBrowseGenomeViewProps = {
  config: JBrowseConfig;
};

const JBrowseGenomeView: React.FC<JBrowseGenomeViewProps> = ({ config }) => {
  const emotionCache = useMemo(() => {
    const container = document.getElementById("jbrowse-styles-container");
    return createCache({
      key: "jbrowse-native",
      container: container || document.head,
    });
  }, []);

  const configuration = useMemo(() => {
    const primary = resolveCssColor("--primary", FALLBACK_PRIMARY);
    // --primary-bold is the raw Directus color. It is darker than the
    // orange-mixed --primary, so it reads better as link text.
    const linkColor = resolveCssColor("--primary-bold", primary);
    return {
      theme: {
        palette: {
          // Buttons and focus rings.
          primary: { main: primary },
          // JBrowse paints the viewer frame and header with secondary.main.
          // Use slate-50 to match the page background and the panel/table
          // headers around the viewer.
          secondary: { main: "#f8fafc" },
          // Accordion and track-selector backgrounds use tertiary.main.
          tertiary: { main: "#EEEEEE" },
        },
        components: {
          // MuiLink normally inherits tertiary.main, which would make links
          // unreadable on the light dialog background.
          MuiLink: {
            styleOverrides: {
              root: { color: linkColor },
            },
          },
        },
      },
    };
  }, []);

  const state = useMemo(
    () => createViewState({ ...config, configuration }),
    [config, configuration],
  );

  return (
    <CacheProvider value={emotionCache}>
      <div className="w-full bg-white rounded-lg border border-neutral-200 overflow-hidden relative shadow-sm">
        <JBrowseLinearGenomeView viewState={state} />
      </div>
    </CacheProvider>
  );
};

export default JBrowseGenomeView;

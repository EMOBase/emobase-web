// Theme for the JBrowse app shown on /genomebrowser.
//
// Keep this separate from the gene-details JBrowseGenomeView theme. The two
// surfaces use different components and palette slots, and changing one must
// not affect the other.
export const APP_BAR_COLOR = "#f8fafc";
export const ACCORDION_COLOR = "#EEEEEE";

export type JBrowseTheme = {
  theme: {
    palette: {
      primary: { main: string };
      secondary: { main: string; dark: string };
      tertiary: { main: string };
    };
    components: {
      MuiLink: {
        styleOverrides: {
          root: { color: string };
        };
      };
      MuiAppBar: {
        styleOverrides: {
          root: {
            "&.MuiAppBar-positionStatic": {
              backgroundColor: string;
              color: string;
            };
          };
        };
      };
    };
  };
};

export const buildJBrowseTheme = (primary: string): JBrowseTheme => ({
  theme: {
    palette: {
      primary: { main: primary },
      // The JBrowse app uses secondary.main for the focused view and
      // secondary.dark for the unfocused view. Use the site primary for both
      // so the view panel frame is a constant color.
      secondary: {
        main: primary,
        dark: primary,
      },
      // Accordion and track-selector backgrounds.
      tertiary: { main: ACCORDION_COLOR },
    },
    components: {
      // Links normally inherit tertiary.main; use the site color instead.
      MuiLink: {
        styleOverrides: {
          root: { color: primary },
        },
      },
      // Keep the main app bar light while the view frame carries the site
      // color. Scope it to the static main app bar; the track-selector app bar
      // is sticky and keeps its primary background and white icons.
      MuiAppBar: {
        styleOverrides: {
          root: {
            "&.MuiAppBar-positionStatic": {
              backgroundColor: APP_BAR_COLOR,
              color: "rgba(0, 0, 0, 0.87)",
            },
          },
        },
      },
    },
  },
});

import { ThemeProvider } from "@mui/material/styles";

import theme from "./theme";

/**
 * Supplies the MUI theme to the parts of the app that actually render MUI.
 *
 * This used to be a single `ThemeProvider` around the whole app in main.tsx, which put
 * MUI's ~450 KB in the initial bundle even though only four surfaces use it: the two
 * forms, the programs search bar, the delete-note dialog, and the note editor's textarea.
 * All four live behind lazy routes, so scoping the provider lets MUI load with them.
 *
 * The theme is almost entirely component overrides, but `palette.mode: "dark"` is
 * load-bearing on its own — the delete-note Dialog has no overrides and would otherwise
 * render as MUI's default light paper.
 */
const MuiThemed = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

export default MuiThemed;

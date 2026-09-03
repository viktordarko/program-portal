import { createTheme } from "@mui/material";
// Registers the MuiPickers* slots on MUI's Components interface. This replaces a
// hand-written `declare module` augmentation that typed all three as `any` — written
// when MUI X did not ship them, which it has since v9.
// oxlint-disable-next-line import/no-empty-named-blocks, unicorn/require-module-specifiers -- the empty type-import is MUI's documented way to load a module augmentation for its side effect
import type {} from "@mui/x-date-pickers/themeAugmentation";

const datePickerTheme = createTheme({
  palette: {
    mode: "dark",
  },
  components: {
    MuiPickersFilledInput: {
      styleOverrides: {
        root: {
          backgroundColor: "var(--color-text-secondary)",
          "&.Mui-focused:not(.Mui-error)": {
            backgroundColor: "var(--color-text-secondary)",
          },
          "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.05)",
          },
          "&:before": {
            borderBottom: "none !important",
          },
          "&::after": {
            borderBottom: "1px solid var(--color-text)",
          },
        },
      },
    },
    MuiPickersInputBase: {
      styleOverrides: {
        root: {
          "@media (max-width:700px)": {
            fontSize: "1rem",
          },
          "&.Mui-disabled": {
            color: "gray",
          },
        },
      },
    },
    MuiPickersTextField: {
      defaultProps: {
        variant: "filled",
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          "&.Mui-selected": {
            backgroundColor: "rgba(255, 255, 255, 0.4) !important",
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          "@media (max-width:700px)": {
            fontSize: "0.9rem",
          },
          "&.Mui-focused:not(.Mui-error)": {
            color: "var(--color-text)",
          },
          "&.Mui-disabled": {
            color: "gray",
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          "&.Mui-disabled": {
            color: "gray",
          },
        },
      },
    },
    MuiSvgIcon: {
      styleOverrides: {
        root: {
          "@media (max-width:700px)": {
            fontSize: "1.2rem",
          },
        },
      },
    },
  },
});

export default datePickerTheme;

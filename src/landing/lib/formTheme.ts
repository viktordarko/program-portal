import { createTheme } from "@mui/material/styles";

import type { ThemeVariant } from "../types";

/**
 * MUI theme for the signup form. Two variants, because a landing page picks its own ground:
 * a form over a dark hero needs white text, one over a pale hero needs black.
 */
const formThemeTokens = {
  dark: {
    checkbox: "white",
    disabled: "gray",
    input: "white",
    outlinedFocus: "var(--color-secondary) !important",
    underlineAfter: "1px solid",
    underlineBefore: "1px solid gray !important",
  },
  light: {
    checkbox: "black",
    disabled: "#666",
    input: "black",
    outlinedFocus: "black !important",
    underlineAfter: "1px solid black",
    underlineBefore: "1px solid black !important",
  },
} as const;

const buildFormTheme = (mode: ThemeVariant) => {
  const t = formThemeTokens[mode];

  return createTheme({
    components: {
      MuiCheckbox: {
        styleOverrides: {
          root: {
            "&.Mui-checked": { color: t.checkbox },
            "&.Mui-disabled": { color: t.disabled },
            color: t.checkbox,
          },
        },
      },
      MuiFilledInput: {
        styleOverrides: {
          input: {
            "&.Mui-disabled": { WebkitTextFillColor: t.disabled },
            "@media (max-width:700px)": { fontSize: "0.9rem" },
          },
          root: { backgroundColor: "transparent" },
          underline: {
            "&::after": { borderBottom: t.underlineAfter },
            "&:before": { borderBottom: t.underlineBefore },
          },
        },
      },
      MuiFormControlLabel: {
        styleOverrides: {
          root: { color: t.input, margin: "0 auto" },
        },
      },
      MuiFormHelperText: {
        styleOverrides: {
          root: {
            "&.Mui-disabled": { color: t.disabled },
            "&.Mui-error": { color: "red" },
            color: t.input,
          },
        },
      },
      MuiInputBase: {
        styleOverrides: {
          root: {
            "&.Mui-disabled": { color: t.disabled },
            "&.Mui-error": { color: "red" },
            "@media (max-width:700px)": { fontSize: "0.9rem" },
            backgroundColor: "transparent",
            color: t.input,
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            "&.Mui-disabled": { color: t.disabled },
            "&.Mui-error": { color: "red" },
            "&.Mui-focused": { color: t.input },
            "@media (max-width:700px)": { fontSize: "0.9rem" },
            color: t.input,
            fontFamily: "var(--font-main)",
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            "&.Mui-focused fieldset": { borderColor: t.outlinedFocus },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: { margin: "0.5rem 0" },
        },
      },
    },
  });
};

export const lightFormTheme = buildFormTheme("light");
export const darkFormTheme = buildFormTheme("dark");

import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
  },
  typography: {
    fontFamily: "var(--font-main)",
  },
  components: {
    MuiFilledInput: {
      styleOverrides: {
        root: {
          backgroundColor: "var(--color-text-secondary)",
          "&.Mui-focused:not(.Mui-error)": {
            backgroundColor: "var(--color-text-secondary)",
          },
          "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.05)",
          },
        },
        underline: {
          "&:before": {
            borderBottom: "none !important",
          },
          "&::after": {
            borderBottom: "1px solid var(--color-text)",
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          "&.Mui-focused:not(.Mui-error)": {
            color: "var(--color-text)",
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          margin: "0.5rem 0",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          "&.Mui-focused fieldset": {
            borderColor: "var(--color-secondary) !important",
          },
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: {
          backgroundColor: "var(--color-text-secondary)",
        },
        option: {
          '&[aria-selected="true"]': {
            backgroundColor: "rgba(255, 255, 255, 0.08) !important",
          },
        },
      },
    },
  },
});

export default theme;

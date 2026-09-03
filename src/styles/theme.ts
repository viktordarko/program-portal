import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
  },
  typography: {
    fontFamily: "Helvetica Neue, Helvetica, sans-serif",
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
        input: {
          "&.Mui-disabled": {
            WebkitTextFillColor: "gray",
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          "@media (max-width:700px)": {
            fontSize: "0.9rem",
          },
          "&.Mui-disabled": {
            color: "gray",
          },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          "&.Mui-disabled": {
            color: "gray",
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
    MuiTextField: {
      styleOverrides: {
        root: {
          margin: "0.5rem 0",
        },
      },
    },
    MuiFormControlLabel: {
      styleOverrides: {
        root: {
          margin: "0 auto",
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          "&.Mui-checked": {
            color: "var(--color-text)",
          },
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

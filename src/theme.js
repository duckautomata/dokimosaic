import { createTheme } from "@mui/material/styles";

// @fontsource-variable/roboto registers the font as "Roboto Variable"
const typography = {
    fontFamily: '"Roboto Variable", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
};

const accent = {
    dark: {
        main: "#f59e0b",
        light: "#fbbf24",
        dark: "#b45309",
        hover: "#fbbf24",
        contrastText: "#1c1205",
        soft: "rgba(245, 158, 11, 0.15)",
    },
    light: {
        main: "#d97706",
        light: "#d97706",
        dark: "#b45309",
        hover: "#b45309",
        contrastText: "#fff",
        soft: "rgba(217, 119, 6, 0.12)",
    },
};

const surfaces = {
    dark: {
        background: {
            default: "#161009",
            paper: "#231a10",
            inset: "#1c150c",
        },
        text: {
            primary: "#f5f0e6",
            secondary: "#b5a88f",
        },
        divider: "rgba(255, 255, 255, 0.08)",
        checker: "rgba(255, 255, 255, 0.03)",
        info: { main: "#3b82f6" },
        error: { main: "#f87171" },
        success: { main: "#4ade80" },
        warning: { main: "#fbbf24" },
    },
    light: {
        background: {
            default: "#fdf8e1",
            paper: "#fffdf5",
            inset: "#f7f0d4",
        },
        text: {
            primary: "#292018",
            secondary: "#6b5f4e",
        },
        divider: "rgba(0, 0, 0, 0.1)",
        checker: "rgba(0, 0, 0, 0.04)",
        info: { main: "#2563eb" },
        error: { main: "#b91c1c" },
        success: { main: "#15803d" },
        warning: { main: "#b45309" },
    },
};

/**
 * Component defaults live in styleOverrides rather than defaultProps: Emotion's ThemeProvider
 * (see AppTheme.jsx) doesn't hand defaultProps to the components.
 *
 * @param {"light" | "dark"} mode
 */
const makeTheme = (mode) =>
    createTheme({
        typography,
        shape: {
            borderRadius: 8,
        },
        palette: {
            mode,
            primary: accent[mode],
            ...surfaces[mode],
        },
        components: {
            MuiButton: {
                styleOverrides: {
                    root: { textTransform: "none", boxShadow: "none", "&:hover, &:active": { boxShadow: "none" } },
                    // Its own color is the disabled text's, which is easy to miss.
                    loadingIndicator: ({ theme }) => ({ color: theme.palette.text.primary }),
                },
            },
            MuiToggleButton: {
                styleOverrides: {
                    // The same outline as the text fields these sit between.
                    root: {
                        textTransform: "none",
                        borderColor: `rgba(${mode === "dark" ? "255, 255, 255" : "0, 0, 0"}, 0.23)`,
                    },
                },
            },
        },
    });

export const darkTheme = makeTheme("dark");
export const lightTheme = makeTheme("light");

/**
 * The checkerboard that shows where an image is transparent. Use as an `sx` or `styled` value.
 *
 * @param {number} [size] - width of the repeating tile in px
 */
export const checkerboard =
    (size = 20) =>
    (theme) => ({
        backgroundColor: theme.palette.background.inset,
        backgroundImage: `conic-gradient(${theme.palette.checker} 25%, transparent 0 50%, ${theme.palette.checker} 0 75%, transparent 0)`,
        backgroundSize: `${size}px ${size}px`,
    });

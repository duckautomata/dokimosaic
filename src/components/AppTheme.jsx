import CssBaseline from "@mui/material/CssBaseline";
import useMediaQuery from "@mui/material/useMediaQuery";
// MUI's own ThemeProvider adds about 4 kB for theme features this site doesn't use.
import { ThemeProvider } from "@emotion/react";
import { darkTheme, lightTheme } from "../theme";

/** Themes everything below it, following the system's light or dark preference. */
export default function AppTheme({ children }) {
    const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");

    return (
        <ThemeProvider theme={prefersDarkMode ? darkTheme : lightTheme}>
            {/* enableColorScheme makes native controls (the dropdowns and scrollbars) follow the theme */}
            <CssBaseline enableColorScheme />
            {children}
        </ThemeProvider>
    );
}

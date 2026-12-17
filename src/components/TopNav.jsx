import { Suspense, lazy } from "react";
import { NavLink } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Toolbar from "@mui/material/Toolbar";
import { hubUrl } from "../config";
import SiteMenu from "./SiteMenu";

// The production build knows this is null, and leaves the badges out of the bundle altogether.
const EnvironmentBadges =
    import.meta.env.VITE_ENVIRONMENT === "prod" ? null : lazy(() => import("./EnvironmentBadges"));

const navLinkSx = { "&.active": { color: "primary.main", bgcolor: "primary.soft" } };

/** The sticky top header. */
export default function TopNav() {
    return (
        <AppBar
            position="sticky"
            elevation={0}
            sx={{
                bgcolor: "background.default",
                color: "text.primary",
                borderBottom: 1,
                borderColor: "divider",
            }}
        >
            <Toolbar
                disableGutters
                sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: { xs: 1, sm: 2 },
                    px: { xs: 2, sm: 4 },
                    py: { xs: 1.5, sm: 2 },
                    minHeight: 0,
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
                    {/* A single site, so the menu only holds "All my sites". */}
                    <SiteMenu title="Dokimosaic" hubUrl={hubUrl} />
                    {EnvironmentBadges && (
                        <Suspense fallback={null}>
                            <EnvironmentBadges />
                        </Suspense>
                    )}
                </Box>
                <Box component="nav" sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1 } }}>
                    <Button component={NavLink} to="/" end color="inherit" sx={navLinkSx}>
                        Home
                    </Button>
                    <Button component={NavLink} to="/feedback" color="inherit" sx={navLinkSx}>
                        Feedback
                    </Button>
                </Box>
            </Toolbar>
        </AppBar>
    );
}

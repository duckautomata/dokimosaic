import { Suspense, lazy, useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Box from "@mui/material/Box";
import { Loading } from "./components/Page";
import TopNav from "./components/TopNav";

// Starts loading as soon as the app renders, so it's already here when a new build replaces its file.
const UpdateAlert = lazy(() => import("./components/UpdateAlert"));

export default function App() {
    const location = useLocation();

    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [location.pathname]);

    return (
        <>
            <Suspense fallback={null}>
                <UpdateAlert />
            </Suspense>
            <TopNav />
            <Box
                component="main"
                sx={{ maxWidth: 1400, mx: "auto", px: { xs: 2, sm: 4 }, py: { xs: 2, sm: 4 }, boxSizing: "border-box" }}
            >
                <Suspense fallback={<Loading>Loading…</Loading>}>
                    <Outlet />
                </Suspense>
            </Box>
        </>
    );
}

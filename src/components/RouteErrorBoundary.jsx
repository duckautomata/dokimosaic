import { Link, useRouteError, isRouteErrorResponse } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { LOG_ERROR } from "../utils/debug";
import Page, { ErrorDetail } from "./Page";

/**
 * Catches errors thrown anywhere below it in the route tree (render errors,
 * loader/action errors, etc.) and shows a friendly fallback. Wired in via the
 * `errorElement` field on each route in `src/router.jsx`. In dev mode the raw
 * stack is included to make debugging easier.
 */
export default function RouteErrorBoundary() {
    const error = useRouteError();
    LOG_ERROR("Route error", error);

    let title = "Something went wrong";
    let detail = "An unexpected error occurred. Try heading back home.";

    if (isRouteErrorResponse(error)) {
        title = `${error.status} ${error.statusText || "Error"}`;
        detail = (typeof error.data === "string" && error.data) || error.statusText || detail;
    } else if (error instanceof Error) {
        detail = error.message || detail;
    }

    const showStack = import.meta.env.DEV && error instanceof Error && error.stack;

    return (
        <Box sx={{ px: 2, py: { xs: 4, sm: 8 } }}>
            <Page title={title} description={detail}>
                {showStack && <ErrorDetail>{error.stack}</ErrorDetail>}
                <Button component={Link} to="/" variant="contained">
                    Back to Home
                </Button>
            </Page>
        </Box>
    );
}

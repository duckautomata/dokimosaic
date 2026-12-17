import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Snackbar from "@mui/material/Snackbar";
import SystemUpdate from "@mui/icons-material/SystemUpdate";
import { useVersionCheck } from "../utils/useVersionCheck";

/** Tells the visitor a newer build is live, and reloads onto it. */
export default function UpdateAlert() {
    const { updateAvailable } = useVersionCheck();
    const navigate = useNavigate();
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = () => {
        setRefreshing(true);
        // Navigate to root to bypass GitHub 404 query string caching issues, then reload
        navigate("/", { replace: true });
        setTimeout(() => {
            window.location.reload(true);
        }, 100);
    };

    return (
        <Snackbar
            open={updateAvailable}
            anchorOrigin={{ vertical: "top", horizontal: "center" }}
            sx={{ width: "90%", maxWidth: 520 }}
        >
            <Alert
                severity="info"
                color="primary"
                variant="filled"
                icon={false}
                sx={{ alignItems: "center", width: "100%", color: "primary.contrastText" }}
                action={
                    <Button
                        variant="contained"
                        color="inherit"
                        size="small"
                        disabled={refreshing}
                        startIcon={refreshing ? <CircularProgress size={18} color="inherit" /> : <SystemUpdate />}
                        onClick={handleRefresh}
                        sx={{ whiteSpace: "nowrap", fontWeight: 700 }}
                    >
                        {refreshing ? "Updating..." : "Update"}
                    </Button>
                }
            >
                {/* AlertTitle renders a div by default, which would drop the banner's heading. */}
                <AlertTitle component="h4">Update Available</AlertTitle>
                Refresh the page or click the update button to update the website.
            </Alert>
        </Snackbar>
    );
}

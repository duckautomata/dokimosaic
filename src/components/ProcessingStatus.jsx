import { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

// Processing normally finishes in a few seconds; past this, offer an exit.
const CANCEL_AFTER_MS = 10000;

/**
 * Stands in for the mosaic while the worker makes it. After 10 seconds a
 * cancel button appears so the user can bail out and try other settings.
 *
 * @param {Object} props
 * @param {string} props.stage - human-readable current stage from the worker
 * @param {number} props.startedAt - Date.now() when processing began
 * @param {() => void} props.onCancel
 */
export default function ProcessingStatus({ stage, startedAt, onCancel }) {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        setElapsed(Date.now() - startedAt);
        const interval = setInterval(() => setElapsed(Date.now() - startedAt), 250);
        return () => clearInterval(interval);
    }, [startedAt]);

    const seconds = elapsed / 1000;

    return (
        <Stack spacing={2} role="status" aria-live="polite" sx={{ alignItems: "center", maxWidth: 420 }}>
            <CircularProgress aria-hidden />
            <div>
                <Typography>Creating your mosaic…</Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {stage}
                    {seconds >= 1 ? ` · ${seconds.toFixed(0)}s` : ""}
                </Typography>
            </div>
            {elapsed >= CANCEL_AFTER_MS && (
                <>
                    <Typography variant="body2">
                        This is taking a while. Large images and high detail settings can be slow.
                    </Typography>
                    <Button variant="outlined" onClick={onCancel}>
                        Cancel
                    </Button>
                </>
            )}
        </Stack>
    );
}

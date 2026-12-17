import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import ContentCopy from "@mui/icons-material/ContentCopy";
import FileDownload from "@mui/icons-material/FileDownload";
import { LOG_ERROR, LOG_MSG } from "../utils/debug";

const SCALES = [1, 2, 4];

/**
 * Export controls: render the mosaic at the target image's resolution (or
 * 2x/4x) and download it or copy it to the clipboard, always as PNG.
 *
 * @param {Object} props
 * @param {(scale: number) => Promise<{blob: Blob, width: number, height: number}>} props.exportMosaic
 * @param {string} props.algorithmId - used in the download filename
 */
export default function ExportBar({ exportMosaic, algorithmId }) {
    const [scale, setScale] = useState(1);
    const [busy, setBusy] = useState(null); // "download" | "copy" | null
    const [notice, setNotice] = useState(null); // {kind: "success"|"error", text}

    const flash = (kind, text) => {
        setNotice({ kind, text });
        setTimeout(() => setNotice(null), kind === "error" ? 6000 : 2500);
    };

    const handleDownload = async () => {
        setBusy("download");
        setNotice(null);
        const t0 = performance.now();
        try {
            const { blob, width, height } = await exportMosaic(scale);
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `dokimosaic-${algorithmId}-${scale}x.png`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
            LOG_MSG(`[dokimosaic] download (${width}x${height}) took ${(performance.now() - t0).toFixed(0)}ms`);
            flash("success", "Downloaded!");
        } catch (err) {
            LOG_ERROR("[dokimosaic] download failed:", err);
            flash("error", `Download failed: ${err.message}`);
        } finally {
            setBusy(null);
        }
    };

    const handleCopy = async () => {
        setBusy("copy");
        setNotice(null);
        const t0 = performance.now();
        try {
            if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") {
                throw new Error("this browser doesn't support copying images");
            }
            const blobPromise = exportMosaic(scale).then((r) => r.blob);
            try {
                // Promise-based ClipboardItem keeps the user-gesture context
                // alive during the async render (required by Safari).
                await navigator.clipboard.write([new ClipboardItem({ "image/png": blobPromise })]);
            } catch (err) {
                if (err?.name === "NotAllowedError") throw err;
                // Some browsers reject promise payloads. Retry with the blob.
                await navigator.clipboard.write([new ClipboardItem({ "image/png": await blobPromise })]);
            }
            LOG_MSG(`[dokimosaic] copy to clipboard took ${(performance.now() - t0).toFixed(0)}ms`);
            flash("success", "Copied!");
        } catch (err) {
            LOG_ERROR("[dokimosaic] copy failed:", err);
            flash("error", `Copy failed: ${err.message}`);
        } finally {
            setBusy(null);
        }
    };

    return (
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 3, rowGap: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Typography id="export-size-label" variant="body2">
                    Export size
                </Typography>
                <ToggleButtonGroup
                    exclusive
                    size="small"
                    color="primary"
                    value={scale}
                    disabled={!!busy}
                    // Clicking the selected size again reports null, which would leave nothing chosen.
                    onChange={(_event, next) => next && setScale(next)}
                    aria-labelledby="export-size-label"
                >
                    {SCALES.map((s) => (
                        <ToggleButton
                            key={s}
                            value={s}
                            title={s === 1 ? "Same resolution as the target image" : `${s}x the target resolution`}
                            sx={{ px: 2 }}
                        >
                            {s}x
                        </ToggleButton>
                    ))}
                </ToggleButtonGroup>
            </Box>
            <Box sx={{ display: "flex", gap: 1.5 }}>
                <Button
                    variant="outlined"
                    onClick={handleCopy}
                    loading={busy === "copy"}
                    loadingPosition="start"
                    disabled={!!busy}
                    startIcon={<ContentCopy />}
                >
                    Copy
                </Button>
                <Button
                    variant="contained"
                    onClick={handleDownload}
                    loading={busy === "download"}
                    loadingPosition="start"
                    disabled={!!busy}
                    startIcon={<FileDownload />}
                >
                    Download PNG
                </Button>
            </Box>
            {notice && <Alert severity={notice.kind}>{notice.text}</Alert>}
        </Box>
    );
}

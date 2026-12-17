import { useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextInput from "./TextInput";
import { loadFromBlob, loadFromUrl } from "../utils/imageLoad";

/**
 * Target-image input: drag & drop, click to upload, or a URL field.
 * (Paste is handled globally by the Home page.) Any browser-decodable
 * format is accepted and normalized to PNG; animated GIFs use their first
 * frame.
 *
 * @param {Object} props
 * @param {(source: {bitmap: ImageBitmap, url: string, width: number, height: number, name: string}) => void} props.onImage
 */
export default function ImageInput({ onImage }) {
    const fileRef = useRef(null);
    const [dragging, setDragging] = useState(false);
    const [urlValue, setUrlValue] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    const handle = async (loader) => {
        setBusy(true);
        setError(null);
        try {
            onImage(await loader());
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const onFiles = (files) => {
        const file = [...files].find((f) => f.type.startsWith("image/")) || files[0];
        if (!file) return;
        handle(() => loadFromBlob(file, file.name));
    };

    const onDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        if (e.dataTransfer.files?.length) {
            onFiles(e.dataTransfer.files);
            return;
        }
        const url = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain");
        if (url && /^https?:\/\//i.test(url.trim())) {
            handle(() => loadFromUrl(url));
        }
    };

    const onUrlSubmit = (e) => {
        e.preventDefault();
        if (!urlValue.trim() || busy) return;
        handle(() => loadFromUrl(urlValue));
    };

    return (
        <Stack spacing={2}>
            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false);
                }}
                onDrop={onDrop}
            >
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                        if (e.target.files?.length) onFiles(e.target.files);
                        e.target.value = "";
                    }}
                />
                <ButtonBase
                    onClick={() => fileRef.current?.click()}
                    disabled={busy}
                    sx={{
                        width: "100%",
                        minHeight: 220,
                        p: 3,
                        flexDirection: "column",
                        gap: 0.5,
                        borderRadius: 1,
                        border: 1,
                        borderStyle: dragging ? "solid" : "dashed",
                        borderColor: dragging ? "primary.main" : "text.secondary",
                        bgcolor: "background.inset",
                        "&:hover, &.Mui-focusVisible": { borderColor: "primary.main" },
                        "&.Mui-disabled": { opacity: 0.6 },
                    }}
                >
                    {busy && <CircularProgress size={24} aria-hidden sx={{ mb: 1 }} />}
                    <Typography component="span" sx={{ color: dragging ? "primary.main" : "text.primary" }}>
                        {busy ? "Loading image…" : "Drop an image here or click to browse"}
                    </Typography>
                    {!busy && (
                        <Typography component="span" variant="body2" sx={{ color: "text.secondary" }}>
                            You can also paste one from the clipboard
                        </Typography>
                    )}
                </ButtonBase>
            </div>

            <Box component="form" onSubmit={onUrlSubmit} sx={{ display: "flex", gap: 1.5 }}>
                <TextInput
                    id="image-url"
                    label="Image URL"
                    type="url"
                    size="small"
                    value={urlValue}
                    onChange={(e) => setUrlValue(e.target.value)}
                    disabled={busy}
                />
                <Button type="submit" variant="outlined" disabled={busy || !urlValue.trim()}>
                    Load
                </Button>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}
        </Stack>
    );
}

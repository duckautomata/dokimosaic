import { Suspense, useCallback, useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ImageInput from "../components/ImageInput";
import { Loading } from "../components/Page";
import { loadManifest } from "../mosaic/manifest";
import { paletteLabels, presentPalettes, readStoredPalette, storePalette } from "../mosaic/palettes";
import { loadFromBlob, loadFromUrl } from "../utils/imageLoad";
import { lazyPage } from "../utils/lazyPage";

// Nothing in it shows until an image is picked, but it starts loading with the page so it's ready by then.
const MosaicWorkspace = lazyPage(() => import("../components/MosaicWorkspace"));

export default function Home() {
    const [source, setSource] = useState(null); // {bitmap, url, width, height, name}
    const [pasteError, setPasteError] = useState(null);
    const [tileKeys, setTileKeys] = useState([]); // every tile in the manifest
    const [paletteChoice, setPaletteChoice] = useState(readStoredPalette);

    const emoteOwners = paletteLabels(paletteChoice, presentPalettes(tileKeys))
        .map((label) => `${label}'s`)
        .join(" and ");

    useEffect(() => {
        loadManifest()
            .then((tiles) => setTileKeys(tiles.map((t) => t.key)))
            // The worker loads the manifest as well, and reports it if a mosaic can't be made.
            .catch(() => {});
    }, []);

    const applySource = useCallback((next) => {
        setPasteError(null);
        setSource((prev) => {
            if (prev) {
                prev.bitmap.close?.();
                URL.revokeObjectURL(prev.url);
            }
            return next;
        });
    }, []);

    // Paste anywhere: an image from the clipboard becomes the target; a
    // pasted URL (outside a text field) is fetched.
    useEffect(() => {
        const onPaste = (e) => {
            const file = [...(e.clipboardData?.items || [])]
                .filter((item) => item.type.startsWith("image/"))
                .map((item) => item.getAsFile())
                .find(Boolean);
            if (file) {
                e.preventDefault();
                loadFromBlob(file, file.name || "pasted image")
                    .then(applySource)
                    .catch((err) => setPasteError(err.message));
                return;
            }
            const tag = e.target?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") return;
            const text = e.clipboardData?.getData("text/plain")?.trim();
            if (text && /^https?:\/\//i.test(text)) {
                e.preventDefault();
                loadFromUrl(text)
                    .then(applySource)
                    .catch((err) => setPasteError(err.message));
            }
        };
        window.addEventListener("paste", onPaste);
        return () => window.removeEventListener("paste", onPaste);
    }, [applySource]);

    const handlePaletteChange = (next) => {
        storePalette(next);
        setPaletteChoice(next);
    };

    return (
        <>
            {!source && (
                <Stack spacing={3} sx={{ maxWidth: 640, mx: "auto" }}>
                    <Typography sx={{ color: "text.secondary" }}>
                        Turn any image into a mosaic built from {emoteOwners} emotes. Drop a picture below, pick an
                        algorithm, and zoom into every tile of the result.
                    </Typography>
                    <ImageInput onImage={applySource} />
                    {pasteError && <Alert severity="error">{pasteError}</Alert>}
                </Stack>
            )}
            <Suspense fallback={source && <Loading>Loading…</Loading>}>
                <MosaicWorkspace
                    source={source}
                    sourceError={pasteError}
                    onClearSource={() => applySource(null)}
                    tileKeys={tileKeys}
                    paletteChoice={paletteChoice}
                    onPaletteChange={handlePaletteChange}
                />
            </Suspense>
        </>
    );
}

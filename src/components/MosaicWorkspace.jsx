import { useEffect, useId, useLayoutEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ExportBar from "./ExportBar";
import MosaicViewer from "./MosaicViewer";
import OptionsPanel from "./OptionsPanel";
import ProcessingStatus from "./ProcessingStatus";
import TileFilter from "./TileFilter";
import { defaultParams } from "../mosaic/algorithmMeta";
import {
    inPalette,
    paletteOptions,
    presentPalettes,
    replaceListedExclusions,
    resolvePalette,
} from "../mosaic/palettes";
import { useMosaicWorker } from "../mosaic/useMosaicWorker";
import { checkerboard } from "../theme";
import { LOG_ERROR } from "../utils/debug";
import { loadTileNames, tileKeyId } from "../utils/tileNames";

// The space the mosaic fills, also held by what stands in for it until there is one.
const resultAreaSx = {
    height: { xs: "min(60vh, 560px)", md: "min(72vh, 760px)" },
    minHeight: { xs: 340, md: 420 },
    borderRadius: 1,
};

function Section({ title, action, children }) {
    const titleId = useId();

    return (
        <section aria-labelledby={titleId}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 1.5 }}>
                <Typography id={titleId} variant="h6" component="h2">
                    {title}
                </Typography>
                {action}
            </Box>
            {children}
        </section>
    );
}

/**
 * Everything that comes after picking an image: the mosaic options, the result and its export.
 *
 * Renders nothing without an image, but stays mounted so the options carry over to the next one.
 *
 * @param {Object} props
 * @param {{bitmap: ImageBitmap, url: string, width: number, height: number, name: string}|null} props.source
 * @param {string|null} props.sourceError - why the last pasted image couldn't replace this one
 * @param {() => void} props.onClearSource
 * @param {string[]} props.tileKeys - every tile in the manifest
 * @param {string} props.paletteChoice
 * @param {(palette: string) => void} props.onPaletteChange
 */
export default function MosaicWorkspace({
    source,
    sourceError,
    onClearSource,
    tileKeys,
    paletteChoice,
    onPaletteChange,
}) {
    const [algorithmId, setAlgorithmId] = useState("grid");
    const [params, setParams] = useState(() => defaultParams("grid"));
    const [tileNames, setTileNames] = useState(null);
    const [excludedKeys, setExcludedKeys] = useState(() => new Set()); // tile filter exclusions, across every palette
    const worker = useMosaicWorker();

    // Emote palettes in the manifest. The picker and the filter's tile list
    // follow the viewer's choice resolved against them.
    const present = presentPalettes(tileKeys);
    const palette = resolvePalette(paletteChoice, present);
    const paletteKeys = tileKeys.filter((key) => inPalette(key, palette));
    const paletteExcluded = new Set(paletteKeys.filter((key) => excludedKeys.has(key)));

    useEffect(() => {
        loadTileNames().then(setTileNames);
    }, []);

    // A new image drops the last one's mosaic. Runs before the browser paints, so the two never show together.
    const { reset } = worker;
    useLayoutEffect(() => reset(), [source, reset]);

    if (!source) return null;

    const isProcessing = worker.status === "processing";

    return (
        <Box
            sx={{
                display: "grid",
                gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "340px minmax(0, 1fr)" },
                gap: { xs: 4, md: 5 },
                alignItems: "start",
            }}
        >
            <Stack spacing={3} divider={<Divider />}>
                <Section
                    title="Target image"
                    action={
                        <Button size="small" onClick={onClearSource}>
                            Use a different image
                        </Button>
                    }
                >
                    <Box
                        component="img"
                        src={source.url}
                        alt={source.name}
                        sx={[
                            checkerboard(),
                            {
                                display: "block",
                                width: "100%",
                                maxHeight: 220,
                                objectFit: "contain",
                                borderRadius: 1,
                            },
                        ]}
                    />
                    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1.5, mt: 1 }}>
                        <Typography variant="body2" noWrap title={source.name}>
                            {source.name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                            {source.width} × {source.height}
                        </Typography>
                    </Box>
                    {sourceError && (
                        <Alert severity="error" sx={{ mt: 1.5 }}>
                            {sourceError}
                        </Alert>
                    )}
                </Section>

                <Section title="Mosaic options">
                    <OptionsPanel
                        algorithmId={algorithmId}
                        params={params}
                        onChange={(nextAlgorithm, nextParams) => {
                            setAlgorithmId(nextAlgorithm);
                            setParams(nextParams);
                        }}
                        onSubmit={() => worker.process(source.bitmap, algorithmId, params, excludedKeys, paletteChoice)}
                        disabled={isProcessing}
                        hasResult={!!worker.result}
                        paletteOptions={paletteOptions(present)}
                        palette={palette}
                        onPaletteChange={onPaletteChange}
                    />
                </Section>

                {tileNames && paletteKeys.length > 0 && (
                    <TileFilter
                        tiles={paletteKeys.map((key) => ({
                            key,
                            name: tileNames.get(tileKeyId(key))?.name || tileKeyId(key),
                        }))}
                        excluded={paletteExcluded}
                        onChange={(next) => setExcludedKeys((prev) => replaceListedExclusions(prev, paletteKeys, next))}
                        disabled={isProcessing}
                    />
                )}
            </Stack>

            {worker.result ? (
                <Stack component="section" aria-label="Mosaic" spacing={2} divider={<Divider />}>
                    <MosaicViewer
                        model={worker.result.model}
                        hqBitmap={worker.result.hqBitmap}
                        tileKeys={worker.result.tileKeys}
                        tileNames={tileNames}
                        sx={resultAreaSx}
                    />
                    <ExportBar
                        exportMosaic={(scale) =>
                            worker.exportMosaic(scale).catch((err) => {
                                LOG_ERROR("[dokimosaic] export failed:", err);
                                throw err;
                            })
                        }
                        algorithmId={algorithmId}
                    />
                </Stack>
            ) : (
                <Box
                    component="section"
                    aria-label="Mosaic"
                    sx={{
                        ...resultAreaSx,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        p: 3,
                        boxSizing: "border-box",
                        textAlign: "center",
                        bgcolor: "background.inset",
                    }}
                >
                    {isProcessing ? (
                        <ProcessingStatus stage={worker.stage} startedAt={worker.startedAt} onCancel={worker.cancel} />
                    ) : worker.status === "error" ? (
                        <Alert severity="error">Something went wrong: {worker.error}</Alert>
                    ) : (
                        <Typography sx={{ color: "text.secondary" }}>
                            Pick an algorithm and press Create Mosaic. The result shows up here.
                        </Typography>
                    )}
                </Box>
            )}
        </Box>
    );
}

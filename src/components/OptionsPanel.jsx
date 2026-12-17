import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormHelperText from "@mui/material/FormHelperText";
import Stack from "@mui/material/Stack";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import SelectInput from "./SelectInput";
import TextInput from "./TextInput";
import { ALGORITHM_MAP, ALGORITHMS, COMMON_PARAMS, defaultParams } from "../mosaic/algorithmMeta";

/** One option of an algorithm, as the control its `kind` in algorithmMeta.js calls for. */
function ParamInput({ param, value, disabled, onChange }) {
    const id = `options-${param.key}`;
    const hintId = `${id}-helper`;

    if (param.kind === "bool") {
        return (
            <div>
                <FormControlLabel
                    disabled={disabled}
                    label={param.label}
                    control={
                        <Checkbox
                            size="small"
                            checked={!!value}
                            onChange={(e) => onChange(e.target.checked)}
                            slotProps={{ input: { "aria-describedby": hintId } }}
                        />
                    }
                    slotProps={{ typography: { variant: "body2" } }}
                />
                <FormHelperText id={hintId} sx={{ mt: 0 }}>
                    {param.hint}
                </FormHelperText>
            </div>
        );
    }

    if (param.kind === "range") {
        return (
            <div>
                <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                    <Typography component="label" variant="body2" htmlFor={id}>
                        {param.label}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                        {value}
                    </Typography>
                </Box>
                {/* The browser's own slider, in the theme's color: MUI's would add 6 kB. */}
                <Box
                    component="input"
                    id={id}
                    type="range"
                    aria-describedby={hintId}
                    min={param.min}
                    max={param.max}
                    step={param.step}
                    value={value}
                    disabled={disabled}
                    onChange={(e) => onChange(Number(e.target.value))}
                    sx={{
                        display: "block",
                        width: "100%",
                        height: 24,
                        m: 0,
                        // Browsers darken the track behind an accent as bright as the light theme's, so use its darker shade.
                        accentColor: ({ palette }) =>
                            palette.mode === "dark" ? palette.primary.main : palette.primary.dark,
                        cursor: "pointer",
                        "&:disabled": { cursor: "default" },
                    }}
                />
                <FormHelperText id={hintId} sx={{ mt: 0 }}>
                    {param.hint}
                </FormHelperText>
            </div>
        );
    }

    return (
        <TextInput
            id={id}
            label={param.label}
            helperText={param.hint}
            type="number"
            size="small"
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(Math.max(param.min, Math.min(param.max, Number(e.target.value) || 0)))}
            inputProps={{ min: param.min, max: param.max }}
        />
    );
}

/**
 * Algorithm picker + per-algorithm parameter controls, rendered generically
 * from the metadata in src/mosaic/algorithmMeta.js. Common options (shared
 * by every algorithm) render after the per-algorithm ones and keep their
 * values when the algorithm changes. The emote palette picker (whose emotes
 * to use) renders first, only when there is more than one palette to pick.
 *
 * @param {Object} props
 * @param {string} props.algorithmId
 * @param {Object} props.params
 * @param {(algorithmId: string, params: Object) => void} props.onChange
 * @param {() => void} props.onSubmit
 * @param {boolean} props.disabled - true while a mosaic is processing
 * @param {boolean} props.hasResult - switches the submit label
 * @param {{id: string, label: string}[]} [props.paletteOptions] - emote palettes to pick from; no picker when empty
 * @param {string} [props.palette] - selected palette id
 * @param {(palette: string) => void} [props.onPaletteChange]
 */
export default function OptionsPanel({
    algorithmId,
    params,
    onChange,
    onSubmit,
    disabled,
    hasResult,
    paletteOptions = [],
    palette,
    onPaletteChange,
}) {
    const algo = ALGORITHM_MAP.get(algorithmId);

    const setParam = (key, value) => {
        onChange(algorithmId, { ...params, [key]: value });
    };

    const switchAlgorithm = (nextId) => {
        // Fresh defaults for the new algorithm, but common options persist.
        const next = defaultParams(nextId);
        for (const p of COMMON_PARAMS) {
            if (params[p.key] !== undefined) next[p.key] = params[p.key];
        }
        onChange(nextId, next);
    };

    return (
        <Stack
            component="form"
            spacing={2.5}
            onSubmit={(e) => {
                e.preventDefault();
                if (!disabled) onSubmit();
            }}
        >
            {paletteOptions.length > 0 && (
                <div>
                    <Typography id="options-palette-label" variant="body2" sx={{ mb: 0.75 }}>
                        Use emotes from
                    </Typography>
                    <ToggleButtonGroup
                        exclusive
                        fullWidth
                        size="small"
                        color="primary"
                        value={palette}
                        disabled={disabled}
                        // Clicking the selected palette again reports null, which would leave nothing chosen.
                        onChange={(_event, next) => next && onPaletteChange(next)}
                        aria-labelledby="options-palette-label"
                    >
                        {paletteOptions.map((p) => (
                            <ToggleButton key={p.id} value={p.id}>
                                {p.label}
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>
                </div>
            )}

            <SelectInput
                id="options-algorithm"
                label="Algorithm"
                size="small"
                value={algorithmId}
                disabled={disabled}
                onChange={(e) => switchAlgorithm(e.target.value)}
                helperText={algo.description}
            >
                {ALGORITHMS.map((a) => (
                    <option key={a.id} value={a.id}>
                        {a.name} - {a.tagline}
                    </option>
                ))}
            </SelectInput>

            {[...algo.params, ...COMMON_PARAMS].map((p) => (
                <ParamInput
                    key={p.key}
                    param={p}
                    value={params[p.key]}
                    disabled={disabled}
                    onChange={(value) => setParam(p.key, value)}
                />
            ))}

            <Box sx={{ display: "flex", gap: 1.5 }}>
                <Button
                    variant="outlined"
                    disabled={disabled}
                    onClick={() => onChange(algorithmId, defaultParams(algorithmId))}
                >
                    Reset
                </Button>
                <Button type="submit" variant="contained" loading={disabled} sx={{ flex: 1 }}>
                    {hasResult ? "Update Mosaic" : "Create Mosaic"}
                </Button>
            </Box>
        </Stack>
    );
}

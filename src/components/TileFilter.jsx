import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import OutlinedInput from "@mui/material/OutlinedInput";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import KeyboardArrowDown from "@mui/icons-material/KeyboardArrowDown";
import { tileThumbUrl } from "../mosaic/constants";

// Styles the tiles from the grid: there are hundreds, and a styled component for each would slow every click.
const gridSx = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(44px, 1fr))",
    gap: 0.75,
    maxHeight: 300,
    overflowY: "auto",
    "& button": {
        position: "relative",
        aspectRatio: "1",
        p: 0.5,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        bgcolor: "background.inset",
        cursor: "pointer",
        "&:hover:enabled": { borderColor: "primary.main" },
        "&:focus-visible": { outline: 2, outlineColor: "primary.main", outlineOffset: -2 },
        "&:disabled": { cursor: "default" },
    },
    "& img": { display: "block", width: "100%", height: "100%", objectFit: "contain" },
    "& [aria-pressed=false] img": { opacity: 0.3, filter: "grayscale(1)" },
    // A line through the tile
    "& [aria-pressed=false]::after": {
        content: '""',
        position: "absolute",
        top: "50%",
        left: 2,
        right: 2,
        height: 2,
        bgcolor: "error.main",
        transform: "rotate(-45deg)",
    },
};

/**
 * Choose which emote tiles the mosaic may use. Every tile is enabled by
 * default; click a tile to exclude it (e.g. one emote keeps winning cells
 * it shouldn't). Reset re-enables everything.
 *
 * @param {Object} props
 * @param {{key: string, name: string}[]} props.tiles - full tile library
 * @param {Set<string>} props.excluded - keys currently excluded
 * @param {(excluded: Set<string>) => void} props.onChange
 * @param {boolean} props.disabled - true while a mosaic is processing
 */
export default function TileFilter({ tiles, excluded, onChange, disabled }) {
    const [expanded, setExpanded] = useState(false);
    const [search, setSearch] = useState("");

    const usedCount = tiles.length - excluded.size;
    const query = search.trim().toLowerCase();
    const visible = query ? tiles.filter((t) => t.name.toLowerCase().includes(query)) : tiles;

    const toggle = (key) => {
        const next = new Set(excluded);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        onChange(next);
    };

    return (
        <section>
            <Typography variant="h6" component="h2">
                <Button
                    color="inherit"
                    onClick={() => setExpanded(!expanded)}
                    aria-expanded={expanded}
                    endIcon={<KeyboardArrowDown sx={{ transform: expanded ? "rotate(180deg)" : "none" }} />}
                    // Wider than the column by its own padding, so its text lines up with the other headings.
                    sx={{ font: "inherit", textAlign: "left", mx: -1, width: "calc(100% + 16px)" }}
                >
                    <Box component="span" sx={{ flex: 1 }}>
                        Tile filter
                    </Box>
                    <Typography
                        component="span"
                        variant="body2"
                        sx={{ color: excluded.size ? "primary.main" : "text.secondary" }}
                    >
                        {usedCount} / {tiles.length} tiles
                    </Typography>
                </Button>
            </Typography>

            {expanded && (
                <Stack spacing={1.5} sx={{ mt: 1 }}>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        Click a tile to leave it out of the mosaic.
                    </Typography>
                    <OutlinedInput
                        type="search"
                        size="small"
                        placeholder="Search tiles…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        inputProps={{ "aria-label": "Search tiles" }}
                    />
                    <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                            size="small"
                            variant="outlined"
                            onClick={() => onChange(usedCount > 0 ? new Set(tiles.map((t) => t.key)) : new Set())}
                            disabled={disabled}
                            title={
                                usedCount > 0
                                    ? "Exclude every tile, then re-enable just the ones you want"
                                    : "Re-enable every tile"
                            }
                        >
                            {usedCount > 0 ? "Disable all" : "Enable all"}
                        </Button>
                        <Button
                            size="small"
                            variant="outlined"
                            onClick={() => onChange(new Set())}
                            disabled={disabled || excluded.size === 0}
                        >
                            Reset
                        </Button>
                    </Box>
                    {usedCount === 0 && (
                        <Alert severity="error">
                            Every tile is excluded. Re-enable at least one to create a mosaic.
                        </Alert>
                    )}
                    {visible.length > 0 ? (
                        <Box role="group" aria-label="Tiles to use" sx={gridSx}>
                            {visible.map((t) => {
                                const isExcluded = excluded.has(t.key);
                                return (
                                    <button
                                        key={t.key}
                                        type="button"
                                        onClick={() => toggle(t.key)}
                                        disabled={disabled}
                                        aria-pressed={!isExcluded}
                                        title={isExcluded ? `${t.name} (excluded)` : t.name}
                                    >
                                        <img src={tileThumbUrl(t.key)} alt={t.name} decoding="async" />
                                    </button>
                                );
                            })}
                        </Box>
                    ) : (
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                            No tiles match &quot;{search}&quot;
                        </Typography>
                    )}
                </Stack>
            )}
        </section>
    );
}

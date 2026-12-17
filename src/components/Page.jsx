import { Link } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import ArrowBack from "@mui/icons-material/ArrowBack";

/**
 * The frame of every page that is read or filled in from top to bottom: the feedback page and the error screens.
 * @param {object} props
 * @param {{ to: string, label: string }} [props.back] - link above the heading
 * @param {string} [props.title]
 * @param {React.ReactNode} [props.description] - shown under the heading
 */
export default function Page({ back, title, description, children }) {
    return (
        <Box sx={{ maxWidth: 720, mx: "auto" }}>
            {back && (
                <Button
                    component={Link}
                    to={back.to}
                    size="small"
                    startIcon={<ArrowBack />}
                    sx={{ mb: 2, ml: -0.5, color: "text.secondary" }}
                >
                    {back.label}
                </Button>
            )}
            {title && (
                <Typography variant="h4" component="h1" sx={{ mb: 1, overflowWrap: "anywhere" }}>
                    {title}
                </Typography>
            )}
            {description && (
                <Typography sx={{ color: "text.secondary", mb: 3, overflowWrap: "anywhere" }}>{description}</Typography>
            )}
            {children}
        </Box>
    );
}

/** A centred line of text while something loads. */
export function Loading({ children, sx }) {
    return (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", py: 6, ...sx }}>
            <Typography sx={{ color: "text.secondary" }}>{children}</Typography>
        </Box>
    );
}

/** An error's message or stack, shown on the error screens during development. */
export function ErrorDetail({ children }) {
    return (
        <Box
            component="pre"
            sx={{
                m: 0,
                mb: 3,
                p: 2,
                maxHeight: 360,
                overflow: "auto",
                borderRadius: 1,
                bgcolor: "background.inset",
                color: "error.main",
                fontSize: "0.8rem",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
            }}
        >
            {children}
        </Box>
    );
}

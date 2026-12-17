import Chip from "@mui/material/Chip";
import Construction from "@mui/icons-material/Construction";
import LaptopMac from "@mui/icons-material/LaptopMac";
import Science from "@mui/icons-material/Science";
import { isMockMode } from "../config";

const environments = {
    local: { label: "Local", color: "#9c27b0", Icon: LaptopMac },
    dev: { label: "Development", color: "#ed6c02", Icon: Construction },
    staging: { label: "Staging", color: "#0288d1", Icon: Science },
};

function Badge({ label, color, Icon, title }) {
    return (
        <Chip
            size="small"
            icon={<Icon sx={{ fontSize: 16 }} />}
            label={label}
            title={title}
            sx={{
                // The environment colour at low opacity, so the chip reads as a tint of it.
                bgcolor: `${color}26`,
                color,
                border: `1px solid ${color}40`,
                fontWeight: 700,
                "& .MuiChip-icon": { color: "inherit" },
            }}
        />
    );
}

/** Names the environment the site is running in, and flags mock mode. Never loaded in production (see TopNav.jsx). */
export default function EnvironmentBadges() {
    const environment = import.meta.env.VITE_ENVIRONMENT;

    return (
        <>
            {environment && (
                <Badge
                    {...(environments[environment] ?? {
                        label: environment.toUpperCase(),
                        color: "#757575",
                        Icon: Construction,
                    })}
                />
            )}
            {isMockMode && (
                <Badge
                    label="Mock API"
                    color="#a855f7"
                    Icon={Science}
                    title="Feedback API calls are intercepted by the mock client. Nothing is sent to the backend."
                />
            )}
        </>
    );
}

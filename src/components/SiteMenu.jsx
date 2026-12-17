import { Suspense, lazy, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Check from "@mui/icons-material/Check";
import GridViewOutlined from "@mui/icons-material/GridViewOutlined";
import NorthEast from "@mui/icons-material/NorthEast";

const HeaderMenu = lazy(() => import("./HeaderMenu"));

const BUTTON_ID = "site-menu-button";
const MENU_ID = "site-menu";

/**
 * The site title and a grid button, which both open a menu of the owner's sites.
 * @param {object} props
 * @param {string} props.title - The site's title, shown in the header.
 * @param {{ id: string, title: string, subtitle: string, href: string, iconSrc: string, iconSrcSet: string, current: boolean }[]} [props.sites] -
 *   Rows in a fixed order. The `current` row goes to this site's homepage; the others are full-page links.
 * @param {string} props.hubUrl - Where "All my sites" goes.
 */
export default function SiteMenu({ title, sites = [], hubUrl }) {
    const gridButton = useRef(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    // Both the grid button and the title open the same menu, lined up under the grid button either way.
    // aria-expanded stays present while closed so either trigger reads as a collapsed control.
    const triggerProps = {
        "aria-haspopup": "true",
        "aria-controls": open ? MENU_ID : undefined,
        "aria-expanded": open,
        onClick: () => setAnchorEl(gridButton.current),
    };

    const items = [
        ...sites.map((site, index) => ({
            key: site.id,
            // The current site's row goes home without reloading; the others are separate apps.
            ...(site.current ? { component: Link, to: "/" } : { component: "a", href: site.href }),
            selected: site.current,
            "aria-current": site.current ? "true" : undefined,
            divider: index === sites.length - 1,
            icon: (
                <Box
                    component="img"
                    src={site.iconSrc}
                    srcSet={site.iconSrcSet}
                    alt=""
                    sx={{ width: 24, height: 24, borderRadius: 0.5, objectFit: "cover" }}
                />
            ),
            primary: site.title,
            secondary: site.subtitle,
            end: site.current && <Check fontSize="small" sx={{ ml: 2, color: "primary.main" }} />,
        })),
        {
            key: "hub",
            component: "a",
            href: hubUrl,
            icon: <GridViewOutlined fontSize="small" />,
            primary: "All my sites",
            end: <NorthEast fontSize="small" sx={{ ml: 2, color: "text.secondary" }} />,
        },
    ];

    return (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
            <IconButton
                {...triggerProps}
                ref={gridButton}
                id={BUTTON_ID}
                aria-label="Site menu"
                title="My sites"
                size="small"
                sx={{
                    width: 34,
                    height: 34,
                    flexShrink: 0,
                    border: 1,
                    borderColor: open ? "primary.main" : "divider",
                    borderRadius: 1,
                    color: open ? "primary.main" : "text.secondary",
                    bgcolor: open ? "primary.soft" : "transparent",
                }}
            >
                <GridViewOutlined sx={{ fontSize: 18 }} />
            </IconButton>
            <Button
                {...triggerProps}
                disableRipple
                sx={{
                    // The site's name, not a button that looks like one. Hidden on phones, where the page
                    // links need the row.
                    display: { xs: "none", sm: "inline-flex" },
                    p: 0,
                    minWidth: 0,
                    fontSize: "1.5rem",
                    fontWeight: 800,
                    lineHeight: 1.2,
                    color: "primary.light",
                    whiteSpace: "nowrap",
                    "&:hover": { bgcolor: "transparent", color: "primary.hover" },
                }}
            >
                {title}
            </Button>
            <Suspense fallback={null}>
                <HeaderMenu
                    id={MENU_ID}
                    labelledBy={BUTTON_ID}
                    anchorEl={anchorEl}
                    onClose={() => setAnchorEl(null)}
                    items={items}
                />
            </Suspense>
        </Box>
    );
}

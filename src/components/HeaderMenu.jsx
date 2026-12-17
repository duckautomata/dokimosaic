import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";

/**
 * The dropdown the site menu opens. Load it with `lazy`: MUI's Menu is one of its larger parts
 * and nothing in it shows until a menu is opened.
 * @param {object} props
 * @param {string} props.id
 * @param {string} props.labelledBy - id of the button that opens it
 * @param {HTMLElement | null} props.anchorEl - where to open, or null while closed
 * @param {() => void} props.onClose
 * @param {{ key: string, icon?: React.ReactNode, primary: string, secondary?: string, end?: React.ReactNode }[]} props.items -
 *   Any other property (`component`, `to`, `href`, `selected`, `divider`…) goes to the MenuItem.
 */
export default function HeaderMenu({ id, labelledBy, anchorEl, onClose, items }) {
    return (
        <Menu
            id={id}
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={onClose}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
            slotProps={{
                list: { "aria-labelledby": labelledBy, dense: true },
                paper: { sx: { minWidth: 200, maxWidth: "calc(100vw - 2rem)", mt: 0.5 } },
            }}
        >
            {items.map(({ key, icon, primary, secondary, end, ...itemProps }) => (
                <MenuItem key={key} onClick={onClose} {...itemProps}>
                    {icon && <ListItemIcon>{icon}</ListItemIcon>}
                    <ListItemText primary={primary} secondary={secondary} />
                    {end}
                </MenuItem>
            ))}
        </Menu>
    );
}

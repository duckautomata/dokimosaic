import { useCallback, useId } from "react";
import { useBeforeUnload, useBlocker } from "react-router-dom";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

/**
 * Renders a confirmation modal when the user tries to navigate away (in-app or
 * via browser unload) while `when` is true. Pair with form pages that have
 * unsaved input so the user doesn't lose work by misclicking a back link.
 *
 * @param {Object} props
 * @param {boolean} props.when - True while the form has unsaved changes.
 * @param {string} [props.title]
 * @param {string} [props.message]
 */
export default function UnsavedChangesGuard({
    when,
    title = "Discard changes?",
    message = "You've made changes on this page. Leaving now will discard them.",
}) {
    const titleId = useId();
    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) => when && currentLocation.pathname !== nextLocation.pathname,
    );

    useBeforeUnload(
        useCallback(
            (e) => {
                if (!when) return;
                e.preventDefault();
                e.returnValue = "";
            },
            [when],
        ),
    );

    const onStay = () => blocker.reset?.();
    const onLeave = () => blocker.proceed?.();

    return (
        <Dialog open={blocker.state === "blocked"} onClose={onStay} maxWidth="xs" fullWidth aria-labelledby={titleId}>
            <DialogTitle id={titleId}>{title}</DialogTitle>
            <DialogContent>
                <DialogContentText>{message}</DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button color="inherit" onClick={onStay} autoFocus>
                    Stay on page
                </Button>
                <Button variant="contained" color="error" onClick={onLeave}>
                    Discard &amp; leave
                </Button>
            </DialogActions>
        </Dialog>
    );
}

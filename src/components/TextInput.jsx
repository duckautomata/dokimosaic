import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import InputLabel from "@mui/material/InputLabel";
import OutlinedInput from "@mui/material/OutlinedInput";

/**
 * A labelled text field. Looks like MUI's TextField, which would also pull its Select and Menu into the bundle.
 * @param {object} props
 * @param {string} props.id
 * @param {string} props.label
 * @param {string} [props.helperText]
 * @param {boolean} [props.required]
 * @param {boolean} [props.error]
 * @param {"small" | "medium"} [props.size]
 * @param {object} [props.inputProps] - attributes for the input element, e.g. `maxLength`
 *
 * Anything else (`value`, `onChange`, `multiline`, `placeholder`…) goes to the OutlinedInput.
 */
export default function TextInput({ id, label, helperText, required, error, size, sx, ...props }) {
    const helperId = helperText ? `${id}-helper` : undefined;

    return (
        <FormControl fullWidth required={required} error={error} size={size} sx={sx}>
            <InputLabel htmlFor={id}>{label}</InputLabel>
            <OutlinedInput id={id} label={label} aria-describedby={helperId} {...props} />
            {helperText && <FormHelperText id={helperId}>{helperText}</FormHelperText>}
        </FormControl>
    );
}

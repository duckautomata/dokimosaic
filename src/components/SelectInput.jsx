import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import InputLabel from "@mui/material/InputLabel";
import NativeSelect from "@mui/material/NativeSelect";
import OutlinedInput from "@mui/material/OutlinedInput";

/**
 * A labelled dropdown. Built on the browser's own select, which is much smaller than MUI's Select.
 * @param {object} props
 * @param {string} props.id
 * @param {string} props.label
 * @param {string} [props.helperText]
 * @param {"small" | "medium"} [props.size]
 * @param {boolean} [props.disabled]
 * @param {object} [props.inputProps] - attributes for the select element
 * @param {React.ReactNode} props.children - `<option>` elements
 */
export default function SelectInput({ id, label, helperText, size, disabled, inputProps, sx, children, ...props }) {
    const helperId = helperText ? `${id}-helper` : undefined;

    return (
        <FormControl fullWidth size={size} disabled={disabled} sx={sx}>
            {/* A select always shows its current option, so the label never drops into the field. */}
            <InputLabel shrink htmlFor={id}>
                {label}
            </InputLabel>
            <NativeSelect
                input={<OutlinedInput notched label={label} />}
                inputProps={{ id, "aria-describedby": helperId, ...inputProps }}
                {...props}
            >
                {children}
            </NativeSelect>
            {helperText && <FormHelperText id={helperId}>{helperText}</FormHelperText>}
        </FormControl>
    );
}

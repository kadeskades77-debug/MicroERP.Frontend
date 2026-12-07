import { TextField } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";

interface SearchFieldProps {
  value: string;
  /** Receives the raw input value; the page owns all filter semantics. */
  onChange: (value: string) => void;
  /** Visible placeholder text. */
  placeholder?: string;
  /** Accessible name for the input; falls back to the placeholder. */
  label?: string;
  sx?: SxProps<Theme>;
}

export function SearchField({
  value,
  onChange,
  placeholder,
  label,
  sx,
}: SearchFieldProps) {
  const fieldSx: SxProps<Theme> = [
    { minWidth: { xs: "100%", sm: 280 } },
    { "& .MuiOutlinedInput-root": { backgroundColor: "background.default" } },
    ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
  ];

  return (
    <TextField
      size="small"
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      slotProps={{
        htmlInput: { "aria-label": label ?? placeholder },
      }}
      sx={fieldSx}
    />
  );
}

import { Box } from "@mui/material";

interface MaskedAccountValueProps {
  value: string | null;
}

export function MaskedAccountValue({
  value,
}: MaskedAccountValueProps) {
  return (
    <Box
      component="span"
      dir="ltr"
      sx={{
        display: "inline-block",
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap",
      }}
    >
      {value && value.length > 0 ? value : "—"}
    </Box>
  );
}

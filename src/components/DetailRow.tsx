import { Box, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";

import { typeScale } from "../app/theme/tokens";

interface DetailRowProps {
  label: string;
  value: React.ReactNode;
  sx?: SxProps<Theme>;
}

export function DetailRow({ label, value, sx }: DetailRowProps) {
  return (
    <Box sx={sx}>
      <Typography
        variant="caption"
        sx={{
          color: "text.secondary",
          fontWeight: typeScale.badge.fontWeight,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          fontSize: typeScale.badge.fontSize,
          display: "block",
          mb: 0.5,
        }}
      >
        {label}
      </Typography>
      {typeof value === "string" ? (
        <Typography
          variant="body2"
          sx={{
            fontWeight: typeScale.body.fontWeight,
            fontSize: typeScale.body.fontSize,
            color: "text.primary",
            overflowWrap: "anywhere",
          }}
        >
          {value}
        </Typography>
      ) : (
        <Box
          sx={{
            fontWeight: typeScale.body.fontWeight,
            fontSize: typeScale.body.fontSize,
            color: "text.primary",
            overflowWrap: "anywhere",
          }}
        >
          {value}
        </Box>
      )}
    </Box>
  );
}

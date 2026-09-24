import { Box, Typography } from "@mui/material";

interface DetailRowProps {
  label: string;
  value: React.ReactNode;
}

export function DetailRow({ label, value }: DetailRowProps) {
  return (
    <Box>
      <Typography
        variant="caption"
        sx={{
          color: "text.secondary",
          fontWeight: 500,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          fontSize: "0.6875rem",
          display: "block",
          mb: 0.25,
        }}
      >
        {label}
      </Typography>
      {typeof value === "string" ? (
        <Typography variant="body2" sx={{ fontWeight: 500, color: "text.primary" }}>
          {value}
        </Typography>
      ) : (
        <Box sx={{ fontWeight: 500, color: "text.primary" }}>{value}</Box>
      )}
    </Box>
  );
}

import {
  Box,
  CircularProgress,
  Typography,
} from "@mui/material";

interface PageLoadingProps {
  message?: string;
}

export function PageLoading({ message }: PageLoadingProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        py: 12,
        gap: 2,
      }}
    >
      <CircularProgress
        size={32}
        sx={{ color: "primary.main" }}
      />
      {message && (
        <Typography
          variant="body2"
          color="text.secondary"
        >
          {message}
        </Typography>
      )}
    </Box>
  );
}

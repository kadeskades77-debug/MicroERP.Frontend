import {
  Box,
  CircularProgress,
  Typography,
} from "@mui/material";

import { useTranslation } from "../app/i18n";

interface PageLoadingProps {
  message?: string;
}

export function PageLoading({ message }: PageLoadingProps) {
  const { t } = useTranslation();

  return (
    <Box
      role="status"
      aria-live="polite"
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
        aria-hidden="true"
        sx={{ color: "primary.main" }}
      />
      <Typography
        variant="body2"
        color="text.secondary"
      >
        {message ?? t("common.loading")}
      </Typography>
    </Box>
  );
}

import {
  Alert,
  Box,
  Typography,
} from "@mui/material";

import { useTranslation } from "../app/i18n";
import { typeScale } from "../app/theme/tokens";

interface PageErrorProps {
  message?: string;
  /** Optional recovery control rendered under the message, e.g. a Retry button. */
  action?: React.ReactNode;
}

export function PageError({ message, action }: PageErrorProps) {
  const { t } = useTranslation();

  return (
    <Box sx={{ py: 4 }}>
      <Alert
        severity="error"
        role="alert"
        sx={{
          "& .MuiAlert-message": { width: "100%" },
        }}
      >
        <Typography
          variant="body2"
          sx={{
            fontWeight: typeScale.body.fontWeight,
            fontSize: typeScale.body.fontSize,
          }}
        >
          {message ?? t("common.errorFallback")}
        </Typography>
        {action && <Box sx={{ mt: 1.5 }}>{action}</Box>}
      </Alert>
    </Box>
  );
}

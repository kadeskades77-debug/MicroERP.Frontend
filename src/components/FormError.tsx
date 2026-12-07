import { Alert, Typography } from "@mui/material";

import { useTranslation } from "../app/i18n";
import { radius, typeScale } from "../app/theme/tokens";

interface FormErrorProps {
  message?: string;
  children?: React.ReactNode;
}

export function FormError({ message, children }: FormErrorProps) {
  const { t } = useTranslation();
  const content = children ?? message ?? t("common.errorFallback");

  return (
    <Alert
      severity="error"
      role="alert"
      sx={{ mb: 3, borderRadius: `${radius.lg}px` }}
    >
      <Typography
        variant="body2"
        sx={{
          fontWeight: typeScale.body.fontWeight,
          fontSize: typeScale.body.fontSize,
        }}
      >
        {content}
      </Typography>
    </Alert>
  );
}

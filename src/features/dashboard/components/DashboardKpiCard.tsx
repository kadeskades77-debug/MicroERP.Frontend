import { Alert, Box, Button, Card, CardContent, Skeleton, Typography } from "@mui/material";

import { StatCard } from "../../../components";
import { useTranslation } from "../../../app/i18n";
import { radius, typeScale } from "../../../app/theme/tokens";

interface DashboardKpiCardProps {
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  icon: React.ReactNode;
  label: string;
  value: string | number | null;
  color: string;
  lightColor: string;
  subtitle?: string | null;
  subtitleWrap?: boolean;
  onRetry?: () => void;
  errorSeverity?: "error" | "warning";
  errorVariant?: "alert" | "silent";
}

export function DashboardKpiCard({
  isLoading,
  isError,
  errorMessage,
  icon,
  label,
  value,
  color,
  lightColor,
  subtitle,
  subtitleWrap,
  onRetry,
  errorSeverity,
  errorVariant,
}: DashboardKpiCardProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <Box role="status" aria-label={t("common.loading")}>
        <Skeleton
          variant="rectangular"
          sx={{
            height: { xs: 75, sm: 84 },
            borderRadius: `${radius.card}px`,
          }}
        />
      </Box>
    );
  }

  if (isError && errorVariant !== "silent") {
    return (
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: `${radius.card}px`,
          height: "100%",
        }}
      >
        <CardContent
          sx={{
            p: { xs: 1.5, sm: 2 },
            "&:last-child": { pb: { xs: 1.5, sm: 2 } },
          }}
        >
          <Box
            role="group"
            aria-label={label}
            sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: `${radius.card}px`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: lightColor,
                color,
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                variant="body2"
                title={label}
                sx={{
                  color: "text.secondary",
                  fontSize: {
                    xs: typeScale.badge.fontSize,
                    sm: typeScale.label.fontSize,
                  },
                  fontWeight: typeScale.label.fontWeight,
                  lineHeight: 1.4,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </Typography>
              <Alert
                severity={errorSeverity ?? "error"}
                action={
                  onRetry ? (
                    <Button size="small" onClick={onRetry}>
                      {t("common.retry")}
                    </Button>
                  ) : undefined
                }
                sx={{ mt: 1 }}
              >
                {errorMessage}
              </Alert>
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <StatCard
      icon={icon}
      label={label}
      value={isError ? "\u2014" : (value ?? "\u2014")}
      color={color}
      lightColor={lightColor}
      subtitle={subtitle ?? undefined}
      subtitleWrap={subtitleWrap}
    />
  );
}

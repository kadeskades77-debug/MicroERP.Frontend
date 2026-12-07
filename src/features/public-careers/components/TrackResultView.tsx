import { Alert, Box, Button, Grid, Typography } from "@mui/material";

import { formatDate, useTranslation } from "../../../app/i18n";
import { typeScale } from "../../../app/theme/tokens";
import { SectionCard, StatusBadge } from "../../../components";
import { APPLICATION_STATUS_KEYS } from "../../recruitment/constants/recruitmentConstants";
import type { PublicApplicationStatusDto } from "../types/track.types";

interface TrackResultViewProps {
  result: PublicApplicationStatusDto;
  onStartOver: () => void;
}

/**
 * Step 3 — tracking result.
 *
 * Renders only the safe fields returned by the backend
 * `PublicApplicationStatusDto` snapshot after a successful verification.
 * No client-side pipeline timeline is invented: the public contract does
 * not expose application history.
 */
export function TrackResultView({
  result,
  onStartOver,
}: TrackResultViewProps) {
  const { t } = useTranslation();

  const statusLabelKey = APPLICATION_STATUS_KEYS[result.status];
  const currentStatusLabel = statusLabelKey
    ? t(statusLabelKey)
    : String(result.status);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Alert severity="success" role="status">
        {t("publicCareers.track.result.successNotice")}
      </Alert>

      <SectionCard title={t("publicCareers.track.result.sectionTitle")}>
        <Box role="status" aria-live="polite">
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  display: "block",
                }}
              >
                {t("publicCareers.track.result.reference")}
              </Typography>
              <Typography
                sx={{
                  fontWeight: typeScale.cardTitle.fontWeight,
                  fontSize: typeScale.cardTitle.fontSize,
                  fontVariantNumeric: "tabular-nums",
                  overflowWrap: "anywhere",
                }}
              >
                {result.applicationReference}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  display: "block",
                }}
              >
                {t("publicCareers.track.result.position")}
              </Typography>
              <Typography variant="body2">
                {result.vacancyTitleEn}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  display: "block",
                  mb: 0.5,
                }}
              >
                {t("publicCareers.track.result.status")}
              </Typography>
              <StatusBadge
                label={currentStatusLabel}
                variant="info"
                size="medium"
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  display: "block",
                }}
              >
                {t("publicCareers.track.result.appliedOn")}
              </Typography>
              <Typography variant="body2">
                {formatDate(result.appliedOn)}
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </SectionCard>

      <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
        <Button
          variant="outlined"
          onClick={onStartOver}
          sx={{ color: "text.secondary" }}
        >
          {t("publicCareers.track.result.startOver")}
        </Button>
      </Box>
    </Box>
  );
}

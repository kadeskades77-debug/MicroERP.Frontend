import CheckIcon from "@mui/icons-material/Check";
import { Box, Chip, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";

import { useTranslation } from "../../../app/i18n";
import { ApplicationStatus } from "../types/recruitment.enums";
import { getApplicationStatusKey } from "../utils/statusMaps";
import { RecruitmentStatusBadge } from "./RecruitmentStatusBadge";

const PIPELINE_STAGES: ApplicationStatus[] = [
  ApplicationStatus.Submitted,
  ApplicationStatus.Screening,
  ApplicationStatus.Interviewing,
  ApplicationStatus.Offer,
  ApplicationStatus.Hired,
];

const TERMINAL_STATUSES: number[] = [
  ApplicationStatus.Rejected,
  ApplicationStatus.Withdrawn,
  ApplicationStatus.Cancelled,
];

interface ApplicationPipelineStatusProps {
  status: ApplicationStatus;
}

export function ApplicationPipelineStatus({
  status,
}: ApplicationPipelineStatusProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isTerminalNonHired = TERMINAL_STATUSES.includes(status);
  const currentIndex = PIPELINE_STAGES.indexOf(status);

  if (isTerminalNonHired || currentIndex === -1) {
    return (
      <Box
        role="status"
        aria-label={t("recruitment.applications.pipelineLabel")}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          flexWrap: "wrap",
        }}
      >
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {t("recruitment.applications.currentStatus")}
        </Typography>
        <RecruitmentStatusBadge kind="application" value={status} />
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {t("recruitment.applications.terminalNote")}
        </Typography>
      </Box>
    );
  }

  const arrow = theme.direction === "rtl" ? "‹" : "›";

  return (
    <Box
      role="list"
      aria-label={t("recruitment.applications.pipelineLabel")}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: { xs: 1, sm: 1.5 },
        flexWrap: { xs: "wrap", sm: "nowrap" },
        py: 0.5,
      }}
    >
      {PIPELINE_STAGES.map((stage, index) => {
        const isCurrent = index === currentIndex;
        const isCompleted = index < currentIndex;
        const labelKey = getApplicationStatusKey(stage);

        return (
          <Box
            key={stage}
            role="listitem"
            aria-current={isCurrent ? "step" : undefined}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 1, sm: 1.5 },
              flexShrink: 0,
            }}
          >
            <Chip
              icon={isCompleted ? <CheckIcon /> : undefined}
              label={labelKey ? t(labelKey) : String(stage)}
              size="small"
              color={
                isCurrent ? "primary" : isCompleted ? "success" : "default"
              }
              variant={isCurrent || isCompleted ? "filled" : "outlined"}
              sx={{ fontWeight: isCurrent ? 600 : 500 }}
            />
            {index < PIPELINE_STAGES.length - 1 && (
              <Box
                aria-hidden
                sx={{
                  color: "text.secondary",
                  fontSize: "0.875rem",
                  lineHeight: 1,
                  display: { xs: "none", sm: "block" },
                }}
              >
                {arrow}
              </Box>
            )}
          </Box>
        );
      })}

      <Box
        sx={{
          display: { xs: "flex", sm: "none" },
          alignItems: "center",
          gap: 1,
          width: "100%",
          mt: 0.5,
        }}
      >
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {t("recruitment.applications.currentStatus")}
        </Typography>
        <RecruitmentStatusBadge kind="application" value={status} />
      </Box>
    </Box>
  );
}

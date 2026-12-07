import { Box, Button, Card, Divider, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { StatusBadge } from "../../../components";
import {
  componentTokens,
  spacingScale,
  typeScale,
} from "../../../app/theme/tokens";
import { getEmploymentTypeKey } from "../../recruitment/utils/statusMaps";
import { formatRecruitmentDate } from "../../recruitment/utils/format";
import type { PublicJobVacancyListDto } from "../types/publicCareers.types";

interface PublicVacancyCardProps {
  vacancy: PublicJobVacancyListDto;
}

export function PublicVacancyCard({ vacancy }: PublicVacancyCardProps) {
  const { t, language } = useTranslation();

  const title =
    language === "ar"
      ? vacancy.titleAr || vacancy.titleEn
      : vacancy.titleEn || vacancy.titleAr;

  const employmentTypeKey = getEmploymentTypeKey(vacancy.employmentType);

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        border: 1,
        borderColor: "divider",
        borderRadius: `${componentTokens.card.radius}px`,
      }}
    >
      <Box
        sx={{
          p: `${spacingScale.xl}px`,
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >
          <Typography
            variant="h6"
            component="h2"
            sx={{
              fontWeight: typeScale.cardTitle.fontWeight,
              fontSize: typeScale.cardTitle.fontSize,
              minWidth: 0,
              overflowWrap: "anywhere",
            }}
          >
            {title}
          </Typography>
          {employmentTypeKey && (
            <StatusBadge label={t(employmentTypeKey)} variant="info" />
          )}
        </Box>

        <Typography
          variant="body2"
          sx={{ color: "text.secondary", fontVariantNumeric: "tabular-nums" }}
        >
          {vacancy.code}
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            mt: 0.5,
          }}
        >
          {vacancy.departmentName && (
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {vacancy.departmentName}
            </Typography>
          )}
          {vacancy.positionName && (
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {vacancy.positionName}
            </Typography>
          )}
          {vacancy.location && (
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {vacancy.location}
            </Typography>
          )}
        </Box>

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
            mt: "auto",
            pt: 1,
          }}
        >
          <Box>
            <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
              {t("publicCareers.list.openings")}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {vacancy.numberOfOpenings}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
              {t("publicCareers.list.expiresIn")}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {vacancy.expiresOn
                ? formatRecruitmentDate(vacancy.expiresOn, language)
                : "—"}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Divider sx={{ borderColor: "divider" }} />

      <Box sx={{ p: 2, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
        <Button
          component={RouterLink}
          to={`/careers/vacancies/${vacancy.id}`}
          variant="outlined"
          size="small"
          sx={{ color: "text.secondary" }}
        >
          {t("publicCareers.list.viewDetails")}
        </Button>
        <Button
          component={RouterLink}
          to={`/careers/vacancies/${vacancy.id}/apply`}
          variant="contained"
          size="small"
        >
          {t("publicCareers.list.apply")}
        </Button>
      </Box>
    </Card>
  );
}

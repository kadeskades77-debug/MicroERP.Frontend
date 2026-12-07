import { Box, Button, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { typeScale } from "../../../app/theme/tokens";
import {
  PageHeader,
  PageShell,
  SectionCard,
} from "../../../components";

export function SuperAdminHomePage() {
  const { t } = useTranslation();

  return (
    <PageShell padding="page">
      <PageHeader
        title={t("superadmin.dashboard")}
        subtitle={t("superadmin.portalSubtitle")}
      />

      <SectionCard
        title={t("superadmin.systemOperations")}
        titleComponent="h2"
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h6"
              component="h3"
              sx={{
                fontWeight: typeScale.cardTitle.fontWeight,
                fontSize: typeScale.cardTitle.fontSize,
              }}
            >
              {t("superadmin.attendanceSeeder")}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                mt: 0.5,
                color: "text.secondary",
                fontSize: typeScale.body.fontSize,
              }}
            >
              {t("superadmin.attendanceSeederDescription")}
            </Typography>
          </Box>

          <Button
            component={RouterLink}
            to="/superadmin/attendance-seeder"
            variant="outlined"
            size="small"
            sx={{ flexShrink: 0 }}
          >
            {t("common.view")}
          </Button>
        </Box>
      </SectionCard>

      <SectionCard
        title={t("superadmin.accessControl")}
        titleComponent="h2"
        sx={{ mt: 3 }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h6"
              component="h3"
              sx={{
                fontWeight: typeScale.cardTitle.fontWeight,
                fontSize: typeScale.cardTitle.fontSize,
              }}
            >
              {t("superadmin.promotion.title")}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                mt: 0.5,
                color: "text.secondary",
                fontSize: typeScale.body.fontSize,
              }}
            >
              {t("superadmin.promotion.subtitle")}
            </Typography>
          </Box>

          <Button
            component={RouterLink}
            to="/superadmin/promotion"
            variant="outlined"
            size="small"
            sx={{ flexShrink: 0 }}
          >
            {t("common.view")}
          </Button>
        </Box>
      </SectionCard>
    </PageShell>
  );
}

import { Typography } from "@mui/material";

import { useTranslation } from "../../../app/i18n";
import { typeScale } from "../../../app/theme/tokens";
import { PageHeader, PageShell, SectionCard } from "../../../components";
import { AttendanceSeederPreflightPanel } from "../components/AttendanceSeederPreflightPanel";
import { AttendanceSeederRunButton } from "../components/AttendanceSeederRunButton";
import { AttendanceSeederStatusSection } from "../components/AttendanceSeederStatusSection";

export function AttendanceSeederPage() {
  const { t } = useTranslation();

  return (
    <PageShell width="detail" padding="page">
      <PageHeader
        title={t("superadmin.attendanceSeeder")}
        subtitle={t("superadmin.attendanceSeederDescription")}
        breadcrumbs={[
          { label: t("superadmin.dashboard"), to: "/superadmin" },
          { label: t("superadmin.attendanceSeeder") },
        ]}
      />

      <SectionCard sx={{ mb: 3 }}>
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            fontSize: typeScale.body.fontSize,
            maxWidth: 720,
          }}
        >
          {t("superadmin.seederIntro")}
        </Typography>
      </SectionCard>

      <AttendanceSeederStatusSection sx={{ mb: 3 }} />

      <AttendanceSeederPreflightPanel sx={{ mb: 3 }} />

      <AttendanceSeederRunButton fullWidth />
    </PageShell>
  );
}

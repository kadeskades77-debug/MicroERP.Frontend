import AccessTime from "@mui/icons-material/AccessTime";
import Assessment from "@mui/icons-material/Assessment";
import BarChart from "@mui/icons-material/BarChart";
import EmojiEvents from "@mui/icons-material/EmojiEvents";
import {
  Box,
  Card,
  CardContent,
  CardActionArea,
  Grid,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { PageHeader, EmptyState } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";

interface ReportCard {
  title: string;
  description: string;
  path: string;
  icon: React.ReactNode;
  permission?: string;
}

export function ReportsIndexPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

  const canViewAttendance = hasPermission(
    currentUser?.permissions,
    permissions.attendance.view,
  );

  const canViewOvertime = hasPermission(
    currentUser?.permissions,
    permissions.overtime.view,
  );

  const attendanceReports: ReportCard[] = [
    {
      title: t("attendance.reports.attendanceReport"),
      description: t("attendance.reports.attendanceReportDescription"),
      path: "/attendance/reports/attendance",
      icon: <Assessment sx={{ fontSize: "2rem" }} />,
      permission: "HR.Attendance.View",
    },
    {
      title: t("attendance.reports.topEmployees"),
      description: t("attendance.reports.topEmployeesDescription"),
      path: "/attendance/reports/top-employees",
      icon: <EmojiEvents sx={{ fontSize: "2rem" }} />,
      permission: "HR.Attendance.View",
    },
  ];

  const overtimeReports: ReportCard[] = [
    {
      title: t("attendance.reports.overtimeReport"),
      description: t("attendance.reports.overtimeReportDescription"),
      path: "/attendance/reports/overtime",
      icon: <AccessTime sx={{ fontSize: "2rem" }} />,
      permission: "HR.Overtime.View",
    },
  ];

  const visibleAttendanceReports = attendanceReports.filter(
    (r) => !r.permission || hasPermission(currentUser?.permissions, r.permission),
  );

  const visibleOvertimeReports = overtimeReports.filter(
    (r) => !r.permission || hasPermission(currentUser?.permissions, r.permission),
  );

  const hasAnyReports = visibleAttendanceReports.length > 0 || visibleOvertimeReports.length > 0;

  if (!hasAnyReports) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("attendance.reports.title")}
          subtitle={t("attendance.reports.workspaceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("attendance.reports.title") },
          ]}
        />
        <EmptyState
          title={t("common.accessDenied")}
          description={t("common.noPermission")}
        />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("attendance.reports.title")}
        subtitle={t("attendance.reports.workspaceDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.reports.title") },
        ]}
      />

      {/* ── Attendance Reports ── */}
      {visibleAttendanceReports.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: "0.9375rem",
              mb: 2,
              color: "text.secondary",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            {t("attendance.reports.attendanceReports")}
          </Typography>
          <Grid container spacing={2}>
            {visibleAttendanceReports.map((report) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={report.path}>
                <Card
                  elevation={0}
                  sx={{
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 3,
                    height: "100%",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      borderColor: "primary.main",
                      transform: "translateY(-2px)",
                      boxShadow: (theme) =>
                        theme.palette.mode === "dark"
                          ? "0 4px 12px -2px rgba(0,0,0,0.4)"
                          : "0 4px 12px -2px rgba(0,0,0,0.08)",
                    },
                  }}
                >
                  <CardActionArea
                    onClick={() => navigate(report.path)}
                    sx={{ height: "100%" }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: 2,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "primary.light",
                          color: "primary.main",
                          mb: 2,
                        }}
                      >
                        {report.icon}
                      </Box>
                      <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "1rem", mb: 0.5 }}>
                        {report.title}
                      </Typography>
                      <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.8125rem" }}>
                        {report.description}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* ── Overtime Reports ── */}
      {visibleOvertimeReports.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: "0.9375rem",
              mb: 2,
              color: "text.secondary",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            {t("attendance.reports.overtimeReports")}
          </Typography>
          <Grid container spacing={2}>
            {visibleOvertimeReports.map((report) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={report.path}>
                <Card
                  elevation={0}
                  sx={{
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 3,
                    height: "100%",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      borderColor: "primary.main",
                      transform: "translateY(-2px)",
                      boxShadow: (theme) =>
                        theme.palette.mode === "dark"
                          ? "0 4px 12px -2px rgba(0,0,0,0.4)"
                          : "0 4px 12px -2px rgba(0,0,0,0.08)",
                    },
                  }}
                >
                  <CardActionArea
                    onClick={() => navigate(report.path)}
                    sx={{ height: "100%" }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: 2,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "secondary.light",
                          color: "secondary.main",
                          mb: 2,
                        }}
                      >
                        {report.icon}
                      </Box>
                      <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "1rem", mb: 0.5 }}>
                        {report.title}
                      </Typography>
                      <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.8125rem" }}>
                        {report.description}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
}

import AccessTime from "@mui/icons-material/AccessTime";
import Assessment from "@mui/icons-material/Assessment";
import Balance from "@mui/icons-material/Balance";
import EmojiEvents from "@mui/icons-material/EmojiEvents";
import {
  Box,
  Card,
  CardContent,
  CardActionArea,
  Grid,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { AccessDenied, PageHeader, PageShell } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";

interface ReportCard {
  title: string;
  description: string;
  path: string;
  icon: React.ReactNode;
  permission?: string;
}

const sectionHeadingSx = {
  fontWeight: 600,
  fontSize: "0.9375rem",
  mb: 2,
  color: "text.secondary",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
} as const;

interface ReportSectionProps {
  heading: string;
  reports: ReportCard[];
  iconColor: "primary" | "secondary";
}

function ReportSection({ heading, reports, iconColor }: ReportSectionProps) {
  if (reports.length === 0) {
    return null;
  }

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" component="h2" sx={sectionHeadingSx}>
        {heading}
      </Typography>
      <Grid container spacing={2}>
        {reports.map((report) => (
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
                component={RouterLink}
                to={report.path}
                aria-label={report.title}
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
                      bgcolor: `${iconColor}.light`,
                      color: `${iconColor}.main`,
                      mb: 2,
                    }}
                  >
                    {report.icon}
                  </Box>
                  <Typography
                    variant="h6"
                    component="h3"
                    sx={{ fontWeight: 600, fontSize: "1rem", mb: 0.5 }}
                  >
                    {report.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", fontSize: "0.8125rem" }}
                  >
                    {report.description}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export function ReportsIndexPage() {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();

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

  const payrollReports: ReportCard[] = [
    {
      title: t("payrollReports.summaryTitle"),
      description: t("payrollReports.summaryDescription"),
      path: "/payroll/reports/summary",
      icon: <Assessment sx={{ fontSize: "2rem" }} />,
      permission: permissions.payroll.view,
    },
    {
      title: t("payrollReports.detailsTitle"),
      description: t("payrollReports.detailsDescription"),
      path: "/payroll/reports/details",
      icon: <Assessment sx={{ fontSize: "2rem" }} />,
      permission: permissions.payroll.view,
    },
    {
      title: t("payrollReports.statisticsTitle"),
      description: t("payrollReports.statisticsDescription"),
      path: "/payroll/reports/statistics",
      icon: <Assessment sx={{ fontSize: "2rem" }} />,
      permission: permissions.payroll.view,
    },
    {
      title: t("payrollReports.trendTitle"),
      description: t("payrollReports.trendDescription"),
      path: "/payroll/reports/trend",
      icon: <Assessment sx={{ fontSize: "2rem" }} />,
      permission: permissions.payroll.view,
    },
    {
      title: t("payrollReports.salaryComponentsTitle"),
      description: t("payrollReports.salaryComponentsDescription"),
      path: "/payroll/reports/salary-components",
      icon: <Assessment sx={{ fontSize: "2rem" }} />,
      permission: permissions.payroll.view,
    },
    {
      title: t("payrollReports.adjustmentsTitle"),
      description: t("payrollReports.adjustmentsDescription"),
      path: "/payroll/reports/adjustments",
      icon: <Assessment sx={{ fontSize: "2rem" }} />,
      permission: permissions.payroll.view,
    },
    {
      title: t("payrollReports.attendanceDeductionsTitle"),
      description: t("payrollReports.attendanceDeductionsDescription"),
      path: "/payroll/reports/attendance-deductions",
      icon: <Assessment sx={{ fontSize: "2rem" }} />,
      permission: permissions.payroll.view,
    },
    {
      title: t("payrollReports.bankTransferTitle"),
      description: t("payrollReports.bankTransferDescription"),
      path: "/payroll/reports/bank-transfer",
      icon: <Assessment sx={{ fontSize: "2rem" }} />,
      permission: permissions.payroll.view,
    },
    {
      title: t("payrollReports.employeeHistoryTitle"),
      description: t("payrollReports.employeeHistoryDescription"),
      path: "/payroll/reports/employee-payroll-history",
      icon: <Assessment sx={{ fontSize: "2rem" }} />,
      permission: permissions.payroll.view,
    },
    {
      title: t("payroll.reconciliation.title"),
      description: t("payroll.reconciliation.subtitle"),
      path: "/payroll/reconciliation",
      icon: <Balance sx={{ fontSize: "2rem" }} />,
      permission: permissions.payroll.view,
    },
    {
      title: t("payroll.comparison.title"),
      description: t("payroll.comparison.subtitle"),
      path: "/payroll/comparison",
      icon: <Assessment sx={{ fontSize: "2rem" }} />,
      permission: permissions.payroll.view,
    },
  ];

  const visibleAttendanceReports = attendanceReports.filter(
    (r) => !r.permission || hasPermission(currentUser?.permissions, r.permission),
  );

  const visibleOvertimeReports = overtimeReports.filter(
    (r) => !r.permission || hasPermission(currentUser?.permissions, r.permission),
  );

  const visiblePayrollReports = payrollReports.filter(
    (r) => !r.permission || hasPermission(currentUser?.permissions, r.permission),
  );

  const hasAnyReports =
    visibleAttendanceReports.length > 0 ||
    visibleOvertimeReports.length > 0 ||
    visiblePayrollReports.length > 0;

  if (!hasAnyReports) {
    return (
      <PageShell>
        <PageHeader
          title={t("attendance.reports.title")}
          subtitle={t("attendance.reports.workspaceDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("attendance.reports.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        title={t("attendance.reports.title")}
        subtitle={t("attendance.reports.workspaceDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.reports.title") },
        ]}
      />

      <ReportSection
        heading={t("attendance.reports.attendanceReports")}
        reports={visibleAttendanceReports}
        iconColor="primary"
      />

      <ReportSection
        heading={t("attendance.reports.overtimeReports")}
        reports={visibleOvertimeReports}
        iconColor="secondary"
      />

      <ReportSection
        heading={t("payrollReports.title")}
        reports={visiblePayrollReports}
        iconColor="primary"
      />
    </PageShell>
  );
}

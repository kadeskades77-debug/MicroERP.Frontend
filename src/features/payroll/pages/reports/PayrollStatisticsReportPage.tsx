import { useMemo, useState } from "react";

import Assessment from "@mui/icons-material/Assessment";
import FileDownload from "@mui/icons-material/FileDownload";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import Search from "@mui/icons-material/Search";
import {
  Box,
  Button,
  Card,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
  useTheme,
} from "@mui/material";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  StatCard,
} from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { useDepartmentLookup } from "../../../employee/hooks/useDepartmentLookup";
import { usePayrollPeriods } from "../../hooks/usePayrollPeriods";
import { usePayrollStatistics } from "../../hooks/usePayrollStatistics";
import {
  handleExportPayrollStatisticsExcel,
  handleExportPayrollStatisticsPdf,
} from "../../utils/exportPayrollReports";

export function PayrollStatisticsReportPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);

  const { data: periodsData } = usePayrollPeriods();
  const periods = periodsData?.data ?? [];
  const { data: departmentData } = useDepartmentLookup();
  const departments = departmentData?.data ?? [];

  const [periodId, setPeriodId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");

  const [appliedPeriodId, setAppliedPeriodId] = useState<number>(0);
  const [appliedDepartmentId, setAppliedDepartmentId] = useState<number | undefined>(undefined);

  const [exporting, setExporting] = useState(false);

  const filter = useMemo(
    () => ({
      payrollPeriodId: appliedPeriodId,
      departmentId: appliedDepartmentId,
    }),
    [appliedPeriodId, appliedDepartmentId],
  );

  const { data, isLoading, isError, error: errorObj } = usePayrollStatistics(filter);
  const stats = data?.data;

  function handleApplyFilters() {
    setAppliedPeriodId(periodId ? Number(periodId) : 0);
    setAppliedDepartmentId(departmentId ? Number(departmentId) : undefined);
  }

  function handleResetFilters() {
    setPeriodId("");
    setDepartmentId("");
    setAppliedPeriodId(0);
    setAppliedDepartmentId(undefined);
  }

  async function handleExportXlsx() {
    if (exporting || appliedPeriodId === 0) return;
    setExporting(true);
    try {
      await handleExportPayrollStatisticsExcel(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch {
      showError(t("payrollReports.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (exporting || appliedPeriodId === 0) return;
    setExporting(true);
    try {
      await handleExportPayrollStatisticsPdf(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch {
      showError(t("payrollReports.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("payrollReports.statisticsTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollReports.title") },
            { label: t("payrollReports.statisticsTitle") },
          ]}
        />
        <EmptyState title={t("common.accessDenied")} description={t("common.noPermission")} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("payrollReports.statisticsTitle")}
        subtitle={t("payrollReports.statisticsDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollReports.title") },
          { label: t("payrollReports.statisticsTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
              onClick={handleExportXlsx}
              disabled={exporting || appliedPeriodId === 0}
            >
              {t("payrollReports.exportExcel")}
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="error"
              startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdf />}
              onClick={handleExportPdf}
              disabled={exporting || appliedPeriodId === 0}
            >
              PDF
            </Button>
          </Box>
        }
      />

      {/* ── Filters ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3, mb: 2 }}
      >
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            p: 2.5,
            borderBottom: 1,
            borderColor: "divider",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("payroll.period")}</InputLabel>
            <Select
              value={periodId}
              label={t("payroll.period")}
              onChange={(e) => setPeriodId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {periods.map((p) => (
                <MenuItem key={p.id} value={String(p.id)}>
                  {p.startDate} - {p.endDate}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("payroll.department")}</InputLabel>
            <Select
              value={departmentId}
              label={t("payroll.department")}
              onChange={(e) => setDepartmentId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {departments.map((d) => (
                <MenuItem key={d.value} value={d.value}>
                  {d.text}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box sx={{ display: "flex", gap: 1, ml: { xs: 0, sm: "auto" } }}>
            <Button
              variant="outlined"
              size="small"
              onClick={handleResetFilters}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("common.clear")}
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={handleApplyFilters}
              startIcon={<Search />}
            >
              {t("common.apply")}
            </Button>
          </Box>
        </Box>
      </Card>

      {appliedPeriodId === 0 && (
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <EmptyState
            icon={<Assessment sx={{ fontSize: "3rem" }} />}
            title={t("payrollReports.selectPeriod")}
            description={t("payrollReports.selectPeriodDescription")}
          />
        </Card>
      )}

      {appliedPeriodId > 0 && isLoading && <LoadingSkeleton rows={3} columns={4} />}

      {appliedPeriodId > 0 && isError && (
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <Box sx={{ p: 3 }}>
            <PageError message={errorObj?.message ?? t("payroll.loadError")} />
          </Box>
        </Card>
      )}

      {appliedPeriodId > 0 && !isLoading && !isError && !stats && (
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <EmptyState
            icon={<Assessment sx={{ fontSize: "3rem" }} />}
            title={t("payrollReports.noData")}
            description={t("payrollReports.noDataDescription")}
          />
        </Card>
      )}

      {appliedPeriodId > 0 && !isLoading && !isError && stats && (
        <>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "1fr 1fr 1fr", md: "repeat(4, 1fr)" }, gap: 2, mb: 3 }}>
            <StatCard
              icon={<Assessment />}
              label={t("payroll.employeesCount")}
              value={stats.employeesCount}
              color={theme.palette.primary.main}
              lightColor={theme.palette.primary.light}
            />
            <StatCard
              icon={<Assessment />}
              label={t("payroll.totalNetSalary")}
              value={stats.totalNetSalary}
              color={theme.palette.success.main}
              lightColor={theme.palette.success.light}
            />
            <StatCard
              icon={<Assessment />}
              label={t("payroll.totalDeductions")}
              value={stats.totalDeductions}
              color={theme.palette.error.main}
              lightColor={theme.palette.error.light}
            />
            <StatCard
              icon={<Assessment />}
              label={t("payroll.totalGrossSalary")}
              value={stats.totalGrossSalary}
              color={theme.palette.info.main}
              lightColor={theme.palette.info.light}
            />
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "1fr 1fr 1fr", md: "repeat(4, 1fr)" }, gap: 2, mb: 3 }}>
            <StatCard
              icon={<Assessment />}
              label={t("payroll.totalAllowances")}
              value={stats.totalAllowances}
              color={theme.palette.success.main}
              lightColor={theme.palette.success.light}
            />
            <StatCard
              icon={<Assessment />}
              label={t("payroll.totalOvertime")}
              value={stats.totalOvertime}
              color={theme.palette.warning.main}
              lightColor={theme.palette.warning.light}
            />
            <StatCard
              icon={<Assessment />}
              label={t("payrollReports.averageNetSalary")}
              value={stats.averageNetSalary}
              color={theme.palette.info.main}
              lightColor={theme.palette.info.light}
            />
            <StatCard
              icon={<Assessment />}
              label={t("payrollReports.highestNetSalary")}
              value={stats.highestNetSalary}
              color={theme.palette.success.main}
              lightColor={theme.palette.success.light}
            />
          </Box>

          <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3, p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 2 }}>
              {t("payrollReports.statusBreakdown")}
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" }, gap: 2 }}>
              <Box sx={{ textAlign: "center", p: 2, borderRadius: 2, bgcolor: "action.hover" }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "text.secondary" }}>
                  {stats.draftEmployeesCount}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("payroll.statusDraft")}
                </Typography>
              </Box>
              <Box sx={{ textAlign: "center", p: 2, borderRadius: 2, bgcolor: "action.hover" }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "info.main" }}>
                  {stats.calculatedEmployeesCount}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("payroll.statusCalculated")}
                </Typography>
              </Box>
              <Box sx={{ textAlign: "center", p: 2, borderRadius: 2, bgcolor: "action.hover" }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "warning.main" }}>
                  {stats.approvedEmployeesCount}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("payroll.statusApproved")}
                </Typography>
              </Box>
              <Box sx={{ textAlign: "center", p: 2, borderRadius: 2, bgcolor: "action.hover" }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "success.main" }}>
                  {stats.paidEmployeesCount}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("payroll.statusPaid")}
                </Typography>
              </Box>
            </Box>
          </Card>
        </>
      )}
    </Box>
  );
}

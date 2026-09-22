import { useMemo, useState } from "react";

import Assessment from "@mui/icons-material/Assessment";
import FileDownload from "@mui/icons-material/FileDownload";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import Search from "@mui/icons-material/Search";
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  Link as MuiLink,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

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
import { usePayrollSummary } from "../../hooks/usePayrollSummary";
import { PayrollStatus } from "../../types/payroll.types";
import { formatCurrency, PAYROLL_STATUS_KEYS } from "../../utils/payrollUtils";
import {
  handleExportPayrollSummaryExcel,
  handleExportPayrollSummaryPdf,
} from "../../utils/exportPayrollReports";

const STATUS_OPTIONS = [
  { value: "", labelKey: "common.all" },
  { value: String(PayrollStatus.Draft), labelKey: "payroll.statusDraft" },
  { value: String(PayrollStatus.Calculated), labelKey: "payroll.statusCalculated" },
  { value: String(PayrollStatus.Approved), labelKey: "payroll.statusApproved" },
  { value: String(PayrollStatus.Paid), labelKey: "payroll.statusPaid" },
];

export function PayrollSummaryReportPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);

  const { data: periodsData } = usePayrollPeriods();
  const periods = periodsData?.data ?? [];
  const { data: departmentData } = useDepartmentLookup();
  const departments = departmentData?.data ?? [];

  const [periodId, setPeriodId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  const [appliedPeriodId, setAppliedPeriodId] = useState<number>(0);
  const [appliedDepartmentId, setAppliedDepartmentId] = useState<number | undefined>(undefined);
  const [appliedStatus, setAppliedStatus] = useState<PayrollStatus | undefined>(undefined);

  const [exporting, setExporting] = useState(false);

  const filter = useMemo(
    () => ({
      payrollPeriodId: appliedPeriodId,
      departmentId: appliedDepartmentId,
      status: appliedStatus,
    }),
    [appliedPeriodId, appliedDepartmentId, appliedStatus],
  );

  const { data, isLoading, isError, error: errorObj } = usePayrollSummary(filter);

  const reportData = data?.data;
  const items = useMemo(() => reportData?.payrolls ?? [], [reportData]);

  const totals = reportData
    ? {
        count: reportData.employeesCount,
        grossSalary: reportData.totalGrossSalary,
        totalAllowances: reportData.totalAllowances,
        totalOvertime: reportData.totalOvertime,
        totalDeductions: reportData.totalDeductions,
        netSalary: reportData.totalNetSalary,
      }
    : null;

  function handleApplyFilters() {
    setAppliedPeriodId(periodId ? Number(periodId) : 0);
    setAppliedDepartmentId(departmentId ? Number(departmentId) : undefined);
    setAppliedStatus(statusFilter ? Number(statusFilter) as PayrollStatus : undefined);
  }

  function handleResetFilters() {
    setPeriodId("");
    setDepartmentId("");
    setStatusFilter("");
    setAppliedPeriodId(0);
    setAppliedDepartmentId(undefined);
    setAppliedStatus(undefined);
  }

  async function handleExportXlsx() {
    if (exporting || appliedPeriodId === 0) return;
    setExporting(true);
    try {
      await handleExportPayrollSummaryExcel(filter);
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
      await handleExportPayrollSummaryPdf(filter);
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
          title={t("payrollReports.summaryTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollReports.title") },
            { label: t("payrollReports.summaryTitle") },
          ]}
        />
        <EmptyState title={t("common.accessDenied")} description={t("common.noPermission")} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("payrollReports.summaryTitle")}
        subtitle={t("payrollReports.summaryDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollReports.title") },
          { label: t("payrollReports.summaryTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
              onClick={handleExportXlsx}
              disabled={exporting || appliedPeriodId === 0 || items.length === 0}
            >
              {t("payrollReports.exportExcel")}
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="error"
              startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdf />}
              onClick={handleExportPdf}
              disabled={exporting || appliedPeriodId === 0 || items.length === 0}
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

          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>{t("payroll.status")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("payroll.status")}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              {STATUS_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {t(opt.labelKey)}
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

      {/* ── KPI Cards ── */}
      {totals && (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "1fr 1fr 1fr", md: "repeat(6, 1fr)" }, gap: 2, mb: 3 }}>
          <StatCard
            icon={<Assessment />}
            label={t("payroll.employeesCount")}
            value={totals.count}
            color={theme.palette.primary.main}
            lightColor={theme.palette.primary.light}
          />
          <StatCard
            icon={<Assessment />}
            label={t("payroll.grossSalary")}
            value={totals.grossSalary}
            color={theme.palette.info.main}
            lightColor={theme.palette.info.light}
          />
          <StatCard
            icon={<Assessment />}
            label={t("payroll.totalAllowances")}
            value={totals.totalAllowances}
            color={theme.palette.success.main}
            lightColor={theme.palette.success.light}
          />
          <StatCard
            icon={<Assessment />}
            label={t("payroll.totalOvertime")}
            value={totals.totalOvertime}
            color={theme.palette.warning.main}
            lightColor={theme.palette.warning.light}
          />
          <StatCard
            icon={<Assessment />}
            label={t("payroll.totalDeductions")}
            value={totals.totalDeductions}
            color={theme.palette.error.main}
            lightColor={theme.palette.error.light}
          />
          <StatCard
            icon={<Assessment />}
            label={t("payroll.netSalary")}
            value={totals.netSalary}
            color={theme.palette.primary.main}
            lightColor={theme.palette.primary.light}
          />
        </Box>
      )}

      {/* ── Table ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        {appliedPeriodId === 0 && (
          <Box sx={{ p: 3 }}>
            <EmptyState
              icon={<Assessment sx={{ fontSize: "3rem" }} />}
              title={t("payrollReports.selectPeriod")}
              description={t("payrollReports.selectPeriodDescription")}
            />
          </Box>
        )}

        {appliedPeriodId > 0 && isLoading && <LoadingSkeleton rows={5} columns={7} />}

        {appliedPeriodId > 0 && isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={errorObj?.message ?? t("payroll.loadError")} />
          </Box>
        )}

        {appliedPeriodId > 0 && !isLoading && !isError && items.length === 0 && (
          <EmptyState
            icon={<Assessment sx={{ fontSize: "3rem" }} />}
            title={t("payrollReports.noData")}
            description={t("payrollReports.noDataDescription")}
          />
        )}

        {appliedPeriodId > 0 && !isLoading && !isError && items.length > 0 && (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 700, sm: 1000 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("payroll.employee")}</TableCell>
                  <TableCell>{t("payroll.department")}</TableCell>
                  <TableCell align="right">{t("payroll.grossSalary")}</TableCell>
                  <TableCell align="right">{t("payroll.totalAllowances")}</TableCell>
                  <TableCell align="right">{t("payroll.totalOvertime")}</TableCell>
                  <TableCell align="right">{t("payroll.totalDeductions")}</TableCell>
                  <TableCell align="right">{t("payroll.netSalary")}</TableCell>
                  <TableCell>{t("payroll.status")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.payrollId} hover>
                    <TableCell>
                      <MuiLink
                        component={RouterLink}
                        to={`/payroll/${item.payrollId}`}
                        sx={{ fontWeight: 500, textDecoration: "none", color: "primary.main", "&:hover": { textDecoration: "underline" } }}
                      >
                        {item.employeeName}
                      </MuiLink>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {item.department}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                        {formatCurrency(item.grossSalary)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums", color: "success.main" }}>
                        {formatCurrency(item.totalAllowances)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums", color: "info.main" }}>
                        {formatCurrency(item.totalOvertime)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums", color: "error.main" }}>
                        {formatCurrency(item.totalDeductions)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "primary.main" }}>
                        {formatCurrency(item.netSalary)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={t(PAYROLL_STATUS_KEYS[item.status] ?? "payroll.statusDraft")}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
}

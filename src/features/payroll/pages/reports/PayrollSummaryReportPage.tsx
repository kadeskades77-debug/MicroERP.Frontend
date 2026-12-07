import { useId, useMemo, useState } from "react";

import Assessment from "@mui/icons-material/Assessment";
import FileDownload from "@mui/icons-material/FileDownload";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import Refresh from "@mui/icons-material/Refresh";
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
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, StatCard, TableRegion } from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { useDepartmentLookup } from "../../../employee/hooks/useDepartmentLookup";
import { getApiErrorMessage, getApiErrorMessageAsync } from "../../../../services/api/apiError";
import { getLookupFilterState, LookupFilterNotices } from "../../components/LookupFilterNotices";
import { usePayrollPeriods } from "../../hooks/usePayrollPeriods";
import { usePayrollSummary } from "../../hooks/usePayrollSummary";
import { PayrollStatus } from "../../types/payroll.types";
import { formatCurrency, getPayrollStatusKey } from "../../utils/payrollUtils";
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
  // 6C-B: dark's lifted `primary.main` gives 2.27:1 on the `primary.light`
  // tile (was 5.62:1) — dark uses `primary.dark` (8.88:1), light unchanged.
  const isDark = theme.palette.mode === "dark";
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const tableTitleId = useId();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);
  const canViewDepartments = hasPermission(currentUser?.permissions, permissions.department.view);

  const periodsQuery = usePayrollPeriods({ enabled: canView });
  const periods = periodsQuery.data?.data ?? [];
  const departmentLookup = useDepartmentLookup();
  const departments = departmentLookup.data?.data ?? [];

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

  const { data, isLoading, isError, error: errorObj, refetch } = usePayrollSummary(filter, canView);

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
    if (exporting || appliedPeriodId === 0 || data === undefined) return;
    if (items.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportPayrollSummaryExcel(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch (error) {
      showError(await getApiErrorMessageAsync(error, t("payrollReports.exportFailed")));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (exporting || appliedPeriodId === 0 || data === undefined) return;
    if (items.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportPayrollSummaryPdf(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch (error) {
      showError(await getApiErrorMessageAsync(error, t("payrollReports.exportFailed")));
    } finally {
      setExporting(false);
    }
  }

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          titleId={tableTitleId}
          title={t("payrollReports.summaryTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollReports.title") },
            { label: t("payrollReports.summaryTitle") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        titleId={tableTitleId}
        title={t("payrollReports.summaryTitle")}
        subtitle={t("payrollReports.summaryDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollReports.title") },
          { label: t("payrollReports.summaryTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Refresh />}
              onClick={() => void refetch()}
              disabled={isLoading || appliedPeriodId === 0}
              aria-label={t("common.refresh")}
            >
              {t("common.refresh")}
            </Button>
            <Button
              variant="outlined"
              size="small"
              aria-busy={exporting}
              startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
              onClick={handleExportXlsx}
              disabled={exporting || appliedPeriodId === 0 || data === undefined}
            >
              {t("payrollReports.exportExcel")}
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="error"
              aria-busy={exporting}
              startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdf />}
              onClick={handleExportPdf}
              disabled={exporting || appliedPeriodId === 0 || data === undefined}
            >
              {t("payrollReports.exportPdf")}
            </Button>
          </Box>
        }
      />

      {/* ── Filters ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3, mb: 2 }}
      >
        <FilterBar sx={{ alignItems: "center" }} label={t("payrollReports.summaryTitle")} actions={
          <>
            <Button
              variant="outlined"
              size="small"
              onClick={handleResetFilters}
              sx={{ color: "text.secondary" }}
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
          </>
        }>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("payroll.period")}</InputLabel>
            <Select
              value={periodId}
              label={t("payroll.period")}
              onChange={(e) => setPeriodId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {periodsQuery.isSuccess && periods.length === 0 && (
                <MenuItem disabled>{t("common.noData")}</MenuItem>
              )}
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
              {departmentLookup.isSuccess && departments.length === 0 && (
                <MenuItem disabled>{t("common.noData")}</MenuItem>
              )}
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

        </FilterBar>

        <LookupFilterNotices
          items={[
            {
              label: t("payroll.period"),
              state: getLookupFilterState(periodsQuery, canView),
              onRetry: () => void periodsQuery.refetch(),
            },
            {
              label: t("payroll.department"),
              state: getLookupFilterState(departmentLookup, canViewDepartments),
              onRetry: () => void departmentLookup.refetch(),
            },
          ]}
        />
      </Card>

      {/* ── KPI Cards ── */}
      {totals && (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "1fr 1fr 1fr", md: "repeat(6, 1fr)" }, gap: 2, mb: 3 }}>
          <StatCard
            icon={<Assessment />}
            label={t("payroll.employeesCount")}
            value={totals.count}
            color={isDark ? theme.palette.primary.dark : theme.palette.primary.main}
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
            color={isDark ? theme.palette.primary.dark : theme.palette.primary.main}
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

        {appliedPeriodId > 0 && isLoading && <LoadingSkeleton rows={5} columns={8} />}

        {appliedPeriodId > 0 && isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={getApiErrorMessage(errorObj, t("payroll.loadError"))}
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => void refetch()}
                  aria-label={t("common.refresh")}
                >
                  {t("common.refresh")}
                </Button>
              }
            />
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
          <TableRegion labelId={tableTitleId}>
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
                        to={`/payroll/periods/${appliedPeriodId}/${item.payrollId}`}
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
                        label={t(getPayrollStatusKey(item.status) ?? "payroll.statusDraft")}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </Card>
    </PageShell>
  );
}

import { useId, useMemo, useState } from "react";

import CompareArrows from "@mui/icons-material/CompareArrows";
import Add from "@mui/icons-material/Add";
import Remove from "@mui/icons-material/Remove";
import ChangeCircle from "@mui/icons-material/ChangeCircle";
import FileDownload from "@mui/icons-material/FileDownload";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import RemoveCircleOutline from "@mui/icons-material/RemoveCircleOutlineOutlined";
import Refresh from "@mui/icons-material/Refresh";
import Search from "@mui/icons-material/Search";
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Collapse,
  FormControl,
  IconButton,
  InputLabel,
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
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useAuthStore } from "../../auth/store/authStore";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import { getApiErrorMessage, getApiErrorMessageAsync } from "../../../services/api/apiError";
import { getLookupFilterState, LookupFilterNotices } from "../components/LookupFilterNotices";
import { usePayrollPeriods } from "../hooks/usePayrollPeriods";
import { usePayrollComparison } from "../hooks/usePayrollComparison";
import type { PayrollComparisonEmployeeDto, ComparisonStatus } from "../types/payroll.types";
import { formatCurrency } from "../utils/payrollUtils";
import {
  handleExportComparisonExcel,
  handleExportComparisonPdf,
} from "../utils/exportPayrollReports";

function formatVariance(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${formatCurrency(value)}`;
}

function formatPercentage(value: number | null): string {
  if (value === null) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

function getStatusColor(status: ComparisonStatus): "success" | "error" | "warning" | "default" {
  if (status === "Added") return "success";
  if (status === "Removed") return "error";
  if (status === "Changed") return "warning";
  return "default";
}

function getStatusIcon(status: ComparisonStatus) {
  if (status === "Added") return <Add fontSize="small" />;
  if (status === "Removed") return <Remove fontSize="small" />;
  if (status === "Changed") return <ChangeCircle fontSize="small" />;
  return <RemoveCircleOutline fontSize="small" />;
}

function EmployeeRow({ emp, basePeriodName, comparisonPeriodName }: {
  emp: PayrollComparisonEmployeeDto;
  basePeriodName: string;
  comparisonPeriodName: string;
}) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <TableRow
        hover
        sx={{ cursor: "pointer" }}
        onClick={() => setExpanded(!expanded)}
        {...rowKeyboardProps(() => setExpanded(!expanded))}
        aria-expanded={expanded}
      >
        <TableCell>
          <IconButton
            size="small"
            aria-label={expanded ? t("common.collapse") : t("common.expand")}
            aria-expanded={expanded}
          >
            {expanded ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {emp.employeeName}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {emp.department}
          </Typography>
        </TableCell>
        <TableCell>
          <Chip
            icon={getStatusIcon(emp.comparisonStatus)}
            label={t(`payroll.comparison.status${emp.comparisonStatus}`)}
            color={getStatusColor(emp.comparisonStatus)}
            size="small"
            variant="outlined"
          />
        </TableCell>
        <TableCell align="right">
          {emp.baseNetSalary != null ? formatCurrency(emp.baseNetSalary) : "—"}
        </TableCell>
        <TableCell align="right">
          {emp.comparisonNetSalary != null ? formatCurrency(emp.comparisonNetSalary) : "—"}
        </TableCell>
        <TableCell align="right">
          {emp.netSalaryVariance != null ? (
            <Typography
              variant="body2"
              sx={{
                color: emp.netSalaryVariance > 0 ? "success.main" : emp.netSalaryVariance < 0 ? "error.main" : "text.secondary",
                fontWeight: 500,
              }}
            >
              {formatVariance(emp.netSalaryVariance)}
            </Typography>
          ) : "—"}
        </TableCell>
        <TableCell align="right">
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {formatPercentage(emp.netSalaryPercentageVariance)}
          </Typography>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell sx={{ py: 0 }} colSpan={8}>
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Box sx={{ py: 2, ps: 6, pe: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: "text.secondary" }}>
                {t("payroll.comparison.detailedBreakdown")}
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("payroll.comparison.metric")}</TableCell>
                    <TableCell align="right">{basePeriodName}</TableCell>
                    <TableCell align="right">{comparisonPeriodName}</TableCell>
                    <TableCell align="right">{t("payroll.comparison.variance")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[
                    { label: t("payroll.grossSalary"), base: emp.baseGrossSalary, comp: emp.comparisonGrossSalary, variance: emp.grossSalaryVariance },
                    { label: t("payroll.totalAllowances"), base: emp.baseTotalAllowances, comp: emp.comparisonTotalAllowances, variance: emp.allowancesVariance },
                    { label: t("payroll.totalOvertime"), base: emp.baseTotalOvertime, comp: emp.comparisonTotalOvertime, variance: emp.overtimeVariance },
                    { label: t("payroll.totalDeductions"), base: emp.baseTotalDeductions, comp: emp.comparisonTotalDeductions, variance: emp.deductionsVariance },
                    { label: t("payroll.netSalary"), base: emp.baseNetSalary, comp: emp.comparisonNetSalary, variance: emp.netSalaryVariance },
                  ].map((row) => (
                    <TableRow key={row.label}>
                      <TableCell>{row.label}</TableCell>
                      <TableCell align="right">{row.base != null ? formatCurrency(row.base) : "—"}</TableCell>
                      <TableCell align="right">{row.comp != null ? formatCurrency(row.comp) : "—"}</TableCell>
                      <TableCell align="right">
                        {row.variance != null ? (
                          <Typography
                            variant="body2"
                            sx={{
                              color: row.variance > 0 ? "success.main" : row.variance < 0 ? "error.main" : "text.secondary",
                            }}
                          >
                            {formatVariance(row.variance)}
                          </Typography>
                        ) : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

export function PayrollComparisonPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const aggregateTitleId = useId();
  const employeeTitleId = useId();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);
  const canViewDepartments = hasPermission(currentUser?.permissions, permissions.department.view);

  const periodsQuery = usePayrollPeriods({ enabled: canView });
  const periods = periodsQuery.data?.data ?? [];
  const departmentLookup = useDepartmentLookup();
  const departments = departmentLookup.data?.data ?? [];

  const [basePeriodId, setBasePeriodId] = useState<string>("");
  const [comparisonPeriodId, setComparisonPeriodId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");

  const [appliedBasePeriodId, setAppliedBasePeriodId] = useState<number>(0);
  const [appliedComparisonPeriodId, setAppliedComparisonPeriodId] = useState<number>(0);
  const [appliedDepartmentId, setAppliedDepartmentId] = useState<number | undefined>(undefined);

  const filter = useMemo(
    () => ({
      basePeriodId: appliedBasePeriodId,
      comparisonPeriodId: appliedComparisonPeriodId,
      departmentId: appliedDepartmentId,
    }),
    [appliedBasePeriodId, appliedComparisonPeriodId, appliedDepartmentId],
  );

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error: errorObj,
    refetch,
  } = usePayrollComparison(filter, canView);
  const result = data?.data;

  const [exporting, setExporting] = useState(false);

  const canExport =
    appliedBasePeriodId !== 0 &&
    appliedComparisonPeriodId !== 0 &&
    data !== undefined &&
    !isError;

  const canRefresh =
    appliedBasePeriodId !== 0 && appliedComparisonPeriodId !== 0;

  async function handleExportXlsx() {
    if (exporting || !canExport) return;
    if (!result || result.employeeComparisons.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportComparisonExcel(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch (error) {
      showError(await getApiErrorMessageAsync(error, t("payrollReports.exportFailed")));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (exporting || !canExport) return;
    if (!result || result.employeeComparisons.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportComparisonPdf(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch (error) {
      showError(await getApiErrorMessageAsync(error, t("payrollReports.exportFailed")));
    } finally {
      setExporting(false);
    }
  }

  const samePeriodSelected = basePeriodId !== "" && basePeriodId === comparisonPeriodId;
  const canApply = basePeriodId !== "" && comparisonPeriodId !== "" && !samePeriodSelected;

  function handleApplyFilters() {
    if (!canApply) return;
    setAppliedBasePeriodId(Number(basePeriodId));
    setAppliedComparisonPeriodId(Number(comparisonPeriodId));
    setAppliedDepartmentId(departmentId ? Number(departmentId) : undefined);
  }

  function handleResetFilters() {
    setBasePeriodId("");
    setComparisonPeriodId("");
    setDepartmentId("");
    setAppliedBasePeriodId(0);
    setAppliedComparisonPeriodId(0);
    setAppliedDepartmentId(undefined);
  }

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          title={t("payroll.comparison.title")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payroll.periodsTitle") },
            { label: t("payroll.comparison.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        title={t("payroll.comparison.title")}
        subtitle={t("payroll.comparison.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payroll.periodsTitle"), to: "/payroll/periods" },
          { label: t("payroll.comparison.title") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Refresh />}
              onClick={() => void refetch()}
              disabled={isFetching || !canRefresh}
              aria-busy={isFetching}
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
              disabled={exporting || !canExport}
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
              disabled={exporting || !canExport}
            >
              {t("payrollReports.exportPdf")}
            </Button>
          </Box>
        }
      />

      {/* ── Period Selection ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3, mb: 2 }}
      >
        <FilterBar
          sx={{ alignItems: "center" }}
          label={t("payroll.comparison.title")}
          actions={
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
                disabled={!canApply}
              >
                {t("common.apply")}
              </Button>
            </>
          }
        >
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("payroll.comparison.basePeriod")}</InputLabel>
            <Select
              value={basePeriodId}
              label={t("payroll.comparison.basePeriod")}
              onChange={(e) => setBasePeriodId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("payroll.comparison.selectPeriod")}</MenuItem>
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

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("payroll.comparison.comparisonPeriod")}</InputLabel>
            <Select
              value={comparisonPeriodId}
              label={t("payroll.comparison.comparisonPeriod")}
              onChange={(e) => setComparisonPeriodId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("payroll.comparison.selectPeriod")}</MenuItem>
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

          {samePeriodSelected && (
            <Typography variant="body2" sx={{ color: "error.main", fontWeight: 500 }}>
              {t("payroll.comparison.samePeriodError")}
            </Typography>
          )}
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

      {/* ── Empty State ── */}
      {appliedBasePeriodId === 0 && (
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <EmptyState
            icon={<CompareArrows sx={{ fontSize: "3rem" }} />}
            title={t("payroll.comparison.selectPeriods")}
            description={t("payroll.comparison.selectPeriodsDescription")}
          />
        </Card>
      )}

      {/* ── Loading ── */}
      {appliedBasePeriodId > 0 && appliedComparisonPeriodId > 0 && isLoading && (
        <LoadingSkeleton rows={3} columns={4} />
      )}

      {/* ── Error ── */}
      {appliedBasePeriodId > 0 && appliedComparisonPeriodId > 0 && isError && (
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <Box sx={{ p: 3 }}>
            <PageError
              message={getApiErrorMessage(errorObj, t("payroll.loadError"))}
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => void refetch()}
                  disabled={isFetching}
                  aria-busy={isFetching}
                  aria-label={t("common.refresh")}
                >
                  {t("common.refresh")}
                </Button>
              }
            />
          </Box>
        </Card>
      )}

      {/* ── No Data ── */}
      {appliedBasePeriodId > 0 && appliedComparisonPeriodId > 0 && !isLoading && !isError && !result && (
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <EmptyState
            icon={<CompareArrows sx={{ fontSize: "3rem" }} />}
            title={t("payroll.comparison.noData")}
            description={t("payroll.comparison.noDataDescription")}
          />
        </Card>
      )}

      {/* ── Results ── */}
      {!isLoading && !isError && result && (
        <>
          {/* ── Period Labels ── */}
          <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
            <Card elevation={0} sx={{ flex: 1, border: 1, borderColor: "divider", borderRadius: 3 }}>
              <Box sx={{ p: 2, textAlign: "center" }}>
                <Typography variant="body2" sx={{ color: "text.secondary", mb: 0.5 }}>
                  {t("payroll.comparison.basePeriod")}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {result.basePeriod.periodName}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {result.basePeriod.employeesCount} {t("payroll.employeesCount").toLowerCase()}
                </Typography>
              </Box>
            </Card>
            <Card elevation={0} sx={{ flex: 1, border: 1, borderColor: "divider", borderRadius: 3 }}>
              <Box sx={{ p: 2, textAlign: "center" }}>
                <Typography variant="body2" sx={{ color: "text.secondary", mb: 0.5 }}>
                  {t("payroll.comparison.comparisonPeriod")}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {result.comparisonPeriod.periodName}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {result.comparisonPeriod.employeesCount} {t("payroll.employeesCount").toLowerCase()}
                </Typography>
              </Box>
            </Card>
          </Box>

          {/* ── Summary Cards ── */}
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" }, gap: 2, mb: 3 }}>
            <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
              <Box sx={{ p: 2, textAlign: "center" }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "info.main" }}>
                  {result.summary.totalCommonEmployees}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("payroll.comparison.commonEmployees")}
                </Typography>
              </Box>
            </Card>
            <Card elevation={0} sx={{ border: 1, borderColor: "success.light", borderRadius: 3 }}>
              <Box sx={{ p: 2, textAlign: "center" }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "success.main" }}>
                  {result.summary.addedEmployeesCount}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("payroll.comparison.addedEmployees")}
                </Typography>
              </Box>
            </Card>
            <Card elevation={0} sx={{ border: 1, borderColor: "error.light", borderRadius: 3 }}>
              <Box sx={{ p: 2, textAlign: "center" }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "error.main" }}>
                  {result.summary.removedEmployeesCount}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("payroll.comparison.removedEmployees")}
                </Typography>
              </Box>
            </Card>
            <Card elevation={0} sx={{ border: 1, borderColor: "warning.light", borderRadius: 3 }}>
              <Box sx={{ p: 2, textAlign: "center" }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "warning.main" }}>
                  {result.summary.changedEmployeesCount}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("payroll.comparison.changedEmployees")}
                </Typography>
              </Box>
            </Card>
          </Box>

          {/* ── Aggregate Metrics Table ── */}
          <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3, mb: 3 }}>
            <Box sx={{ p: 2.5, borderBottom: 1, borderColor: "divider" }}>
              <Typography
                id={aggregateTitleId}
                variant="h6"
                sx={{ fontWeight: 600, fontSize: "0.9375rem" }}
              >
                {t("payroll.comparison.aggregateComparison")}
              </Typography>
            </Box>
            <TableRegion labelId={aggregateTitleId}>
              <Table size={isMobile ? "small" : "medium"}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>{t("payroll.comparison.metric")}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>{result.basePeriod.periodName}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>{result.comparisonPeriod.periodName}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>{t("payroll.comparison.variance")}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>{t("payroll.comparison.percentage")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {result.aggregateMetrics.map((metric) => (
                    <TableRow key={metric.metricName} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {metric.metricName === "Employees Count"
                            ? t("payroll.employeesCount")
                            : metric.metricName === "Gross Salary"
                              ? t("payroll.totalGrossSalary")
                              : metric.metricName === "Total Allowances"
                                ? t("payroll.totalAllowances")
                                : metric.metricName === "Total Overtime"
                                  ? t("payroll.totalOvertime")
                                  : metric.metricName === "Total Deductions"
                                    ? t("payroll.totalDeductions")
                                    : t("payroll.totalNetSalary")}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        {metric.metricName === "Employees Count"
                          ? metric.baseValue
                          : formatCurrency(metric.baseValue)}
                      </TableCell>
                      <TableCell align="right">
                        {metric.metricName === "Employees Count"
                          ? metric.comparisonValue
                          : formatCurrency(metric.comparisonValue)}
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{
                            color: metric.absoluteVariance > 0 ? "success.main" : metric.absoluteVariance < 0 ? "error.main" : "text.secondary",
                            fontWeight: 500,
                          }}
                        >
                          {metric.metricName === "Employees Count"
                            ? formatVariance(metric.absoluteVariance)
                            : formatVariance(metric.absoluteVariance)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {formatPercentage(metric.percentageVariance)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
          </Card>

          {/* ── Employee Comparison Table ── */}
          {result.employeeComparisons.length > 0 && (
            <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
              <Box sx={{ p: 2.5, borderBottom: 1, borderColor: "divider" }}>
                <Typography
                  id={employeeTitleId}
                  variant="h6"
                  sx={{ fontWeight: 600, fontSize: "0.9375rem" }}
                >
                  {t("payroll.comparison.employeeComparison")} ({result.employeeComparisons.length})
                </Typography>
              </Box>
              <TableRegion labelId={employeeTitleId}>
                <Table size={isMobile ? "small" : "medium"}>
                  <TableHead>
                    <TableRow>
                      <TableCell width={48} />
                      <TableCell sx={{ fontWeight: 600 }}>{t("payroll.employee")}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{t("payroll.department")}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{t("payroll.comparison.status")}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>{t("payroll.comparison.periodANet")}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>{t("payroll.comparison.periodBNet")}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>{t("payroll.comparison.netVariance")}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>{t("payroll.comparison.percentage")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {result.employeeComparisons.map((emp) => (
                      <EmployeeRow
                        key={emp.employeeId}
                        emp={emp}
                        basePeriodName={result.basePeriod.periodName}
                        comparisonPeriodName={result.comparisonPeriod.periodName}
                      />
                    ))}
                  </TableBody>
                </Table>
              </TableRegion>
            </Card>
          )}
        </>
      )}
    </PageShell>
  );
}

import { useMemo, useState } from "react";

import AccountBalance from "@mui/icons-material/AccountBalance";
import CheckCircle from "@mui/icons-material/CheckCircle";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import FileDownload from "@mui/icons-material/FileDownload";
import LinkOff from "@mui/icons-material/LinkOff";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import PlaylistAddCheck from "@mui/icons-material/PlaylistAddCheck";
import Refresh from "@mui/icons-material/Refresh";
import Search from "@mui/icons-material/Search";
import WarningAmber from "@mui/icons-material/WarningAmber";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  FormControl,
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
import { alpha, lighten } from "@mui/material/styles";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { semantic } from "../../../app/theme/tokens";
import {
  AccessDenied,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  SectionCard,
  StatCard,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useAuthStore } from "../../auth/store/authStore";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import { getApiErrorMessage, getApiErrorMessageAsync } from "../../../services/api/apiError";
import { getLookupFilterState, LookupFilterNotices } from "../components/LookupFilterNotices";
import { usePayrollPeriods } from "../hooks/usePayrollPeriods";
import { usePayrollReconciliation } from "../hooks/usePayrollReconciliation";
import type {
  PayrollReconciliationItemDto,
  ReconciliationIssueDto,
} from "../types/payroll.types";
import { formatCurrency } from "../utils/payrollUtils";
import {
  handleExportReconciliationExcel,
  handleExportReconciliationPdf,
} from "../utils/exportPayrollReports";

export function PayrollReconciliationPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const statusSoft = semantic.statusSoft[theme.palette.mode];
  const statusOnSoft = semantic.statusOnSoft[theme.palette.mode];
  const accent = (main: string) => {
    if (isDark) return lighten(main, 0.4);
    const key =
      main === theme.palette.info.main
        ? "info"
        : main === theme.palette.warning.main
          ? "warning"
          : main === theme.palette.success.main
            ? "success"
            : undefined;
    const tone = key ? semantic.statusOnSoft.light[key] : undefined;
    return tone ?? main;
  };
  const accentTint = (main: string) => alpha(main, isDark ? 0.3 : 0.1);
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);
  const canViewDepartments = hasPermission(currentUser?.permissions, permissions.department.view);

  const periodsQuery = usePayrollPeriods({ enabled: canView });
  const periods = periodsQuery.data?.data ?? [];
  const departmentLookup = useDepartmentLookup();
  const departments = departmentLookup.data?.data ?? [];

  const [periodId, setPeriodId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");

  const [appliedPeriodId, setAppliedPeriodId] = useState<number>(0);
  const [appliedDepartmentId, setAppliedDepartmentId] = useState<number | undefined>(undefined);

  const [expandedEmployee, setExpandedEmployee] = useState<number | null>(null);

  const filter = useMemo(
    () => ({
      payrollPeriodId: appliedPeriodId,
      departmentId: appliedDepartmentId,
    }),
    [appliedPeriodId, appliedDepartmentId],
  );

  const { data, isLoading, isError, error: errorObj, refetch } = usePayrollReconciliation(filter, canView);

  const result = data?.data;
  const employees = useMemo(() => result?.employees ?? [], [result]);
  const issues = useMemo(() => result?.issues ?? [], [result]);

  const summary = result?.summary;

  const [exporting, setExporting] = useState(false);

  async function handleExportXlsx() {
    if (exporting || appliedPeriodId === 0 || !result) return;
    if (employees.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportReconciliationExcel(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch (error) {
      showError(await getApiErrorMessageAsync(error, t("payrollReports.exportFailed")));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (exporting || appliedPeriodId === 0 || !result) return;
    if (employees.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportReconciliationPdf(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch (error) {
      showError(await getApiErrorMessageAsync(error, t("payrollReports.exportFailed")));
    } finally {
      setExporting(false);
    }
  }

  const overallStatus = useMemo(() => {
    if (!summary) return "none";
    if (summary.totalErrors > 0) return "error";
    if (summary.totalWarnings > 0) return "warning";
    return "reconciled";
  }, [summary]);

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

  if (!canView) {
    return (
      <PageShell width="full" sx={{ p: { xs: 2, sm: 3 } }}>
        <PageHeader
          title={t("payroll.reconciliation.title")}
          subtitle={t("payroll.reconciliation.subtitle")}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell width="full" sx={{ p: { xs: 2, sm: 3 } }}>
      <PageHeader
        title={t("payroll.reconciliation.title")}
        subtitle={t("payroll.reconciliation.subtitle")}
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
              disabled={exporting || appliedPeriodId === 0 || !result}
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
              disabled={exporting || appliedPeriodId === 0 || !result}
            >
              {t("payrollReports.exportPdf")}
            </Button>
          </Box>
        }
      />

      {/* ── Filter Bar ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 3,
        }}
      >
        <FilterBar
          sx={{ alignItems: "flex-end" }}
          label={t("payroll.reconciliation.title")}
          actions={
            <>
              <Button
                variant="contained"
                startIcon={<Search />}
                onClick={handleApplyFilters}
                disabled={!periodId}
                sx={{ borderRadius: 2 }}
              >
                {t("common.apply")}
              </Button>
              <Button
                variant="outlined"
                onClick={handleResetFilters}
                sx={{ borderRadius: 2 }}
              >
                {t("common.clear")}
              </Button>
            </>
          }
        >
            <FormControl
              size="small"
              sx={{ minWidth: 200, flex: 1 }}
            >
              <InputLabel>{t("payroll.reconciliation.period")}</InputLabel>
              <Select
                value={periodId}
                label={t("payroll.reconciliation.period")}
                onChange={(e) => setPeriodId(e.target.value)}
              >
                <MenuItem value="">
                  <em>{t("common.all")}</em>
                </MenuItem>
                {periodsQuery.isSuccess && periods.length === 0 && (
                  <MenuItem disabled>{t("common.noData")}</MenuItem>
                )}
                {periods.map((p) => (
                  <MenuItem key={p.id} value={String(p.id)}>
                    {p.month}/{p.year}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl
              size="small"
              sx={{ minWidth: 200, flex: 1 }}
            >
              <InputLabel>{t("payroll.reconciliation.department")}</InputLabel>
              <Select
                value={departmentId}
                label={t("payroll.reconciliation.department")}
                onChange={(e) => setDepartmentId(e.target.value)}
              >
                <MenuItem value="">
                  <em>{t("common.all")}</em>
                </MenuItem>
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
        </FilterBar>

        <LookupFilterNotices
          items={[
            {
              label: t("payroll.reconciliation.period"),
              state: getLookupFilterState(periodsQuery, canView),
              onRetry: () => void periodsQuery.refetch(),
            },
            {
              label: t("payroll.reconciliation.department"),
              state: getLookupFilterState(departmentLookup, canViewDepartments),
              onRetry: () => void departmentLookup.refetch(),
            },
          ]}
        />
      </Card>

      {/* ── Loading ── */}
      {isLoading && (
        <LoadingSkeleton rows={6} />
      )}

      {/* ── Error ── */}
      {isError && (
        <PageError
          message={getApiErrorMessage(errorObj, t("payroll.reconciliation.loadError"))}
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
      )}

      {/* ── Empty State ── */}
      {!isLoading && !isError && appliedPeriodId === 0 && (
        <EmptyState
          icon={<Search sx={{ fontSize: 48 }} />}
          title={t("payroll.reconciliation.selectPeriod")}
          description={t("payroll.reconciliation.selectPeriodDescription")}
        />
      )}

      {!isLoading && !isError && result && appliedPeriodId > 0 && employees.length === 0 && (
        <EmptyState
          icon={<Search sx={{ fontSize: 48 }} />}
          title={t("payrollReports.noData")}
          description={t("payrollReports.noDataDescription")}
        />
      )}

      {/* ── Results ── */}
      {!isLoading && !isError && result && appliedPeriodId > 0 && employees.length > 0 && (
        <>
          {/* ── Overall Status Banner ── */}
          <Card
            elevation={0}
            sx={{
              border: 1,
              borderColor:
                overallStatus === "error"
                  ? "error.main"
                  : overallStatus === "warning"
                    ? "warning.main"
                    : "success.main",
              borderStyle: "dashed",
              borderRadius: 3,
              mb: 3,
              bgcolor:
                overallStatus === "error"
                  ? statusSoft.error
                  : overallStatus === "warning"
                    ? statusSoft.warning
                    : statusSoft.success,
            }}
          >
            <CardContent
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                py: 2,
              }}
            >
              {overallStatus === "error" && (
                <LinkOff sx={{ color: statusOnSoft.error, fontSize: 32 }} />
              )}
              {overallStatus === "warning" && (
                <WarningAmber sx={{ color: statusOnSoft.warning, fontSize: 32 }} />
              )}
              {overallStatus === "reconciled" && (
                <CheckCircle sx={{ color: statusOnSoft.success, fontSize: 32 }} />
              )}
              <Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color:
                      overallStatus === "error"
                        ? statusOnSoft.error
                        : overallStatus === "warning"
                          ? statusOnSoft.warning
                          : statusOnSoft.success,
                  }}
                >
                  {overallStatus === "error"
                    ? t("payroll.reconciliation.statusDiscrepancies")
                    : overallStatus === "warning"
                      ? t("payroll.reconciliation.statusWarnings")
                      : t("payroll.reconciliation.statusReconciled")}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: isDark
                      ? overallStatus === "error"
                        ? statusOnSoft.error
                        : overallStatus === "warning"
                          ? statusOnSoft.warning
                          : statusOnSoft.success
                      : "text.secondary",
                  }}
                >
                  {result.periodName}
                </Typography>
              </Box>
            </CardContent>
          </Card>

          {/* ── KPI Summary ── */}
          {summary && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, 1fr)",
                  sm: "repeat(4, 1fr)",
                  md: "repeat(4, 1fr)",
                },
                gap: 2,
                mb: 3,
              }}
            >
              <StatCard
                icon={<PlaylistAddCheck />}
                label={t("payroll.reconciliation.kpiExpected")}
                value={summary.totalExpectedEmployees}
                color={accent(theme.palette.info.main)}
                lightColor={accentTint(theme.palette.info.main)}
              />
              <StatCard
                icon={<AccountBalance />}
                label={t("payroll.reconciliation.kpiRecords")}
                value={summary.totalPayrollRecords}
                color={accent(theme.palette.primary.main)}
                lightColor={accentTint(theme.palette.primary.main)}
              />
              <StatCard
                icon={<CheckCircle />}
                label={t("payroll.reconciliation.kpiMatched")}
                value={summary.matchedCount}
                color={accent(theme.palette.success.main)}
                lightColor={accentTint(theme.palette.success.main)}
              />
              <StatCard
                icon={<WarningAmber />}
                label={t("payroll.reconciliation.kpiMismatched")}
                value={summary.mismatchedCount + summary.missingRecordsCount + summary.duplicateRecordsCount}
                color={accent(theme.palette.error.main)}
                lightColor={accentTint(theme.palette.error.main)}
              />
            </Box>
          )}

          {/* ── Financial Totals ── */}
          {summary && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, 1fr)",
                  sm: "repeat(3, 1fr)",
                  md: "repeat(6, 1fr)",
                },
                gap: 2,
                mb: 3,
              }}
            >
              <FinancialCard
                label={t("payroll.reconciliation.totalGross")}
                value={summary.aggregateGrossSalary}
              />
              <FinancialCard
                label={t("payroll.reconciliation.totalAllowances")}
                value={summary.aggregateAllowances}
              />
              <FinancialCard
                label={t("payroll.reconciliation.totalOvertime")}
                value={summary.aggregateOvertime}
              />
              <FinancialCard
                label={t("payroll.reconciliation.totalDeductions")}
                value={summary.aggregateDeductions}
              />
              <FinancialCard
                label={t("payroll.reconciliation.totalNet")}
                value={summary.aggregateNetSalary}
              />
              <FinancialCard
                label={t("payroll.reconciliation.totalTransfer")}
                value={summary.aggregateBankTransferAmount}
              />
            </Box>
          )}

          {/* ── Employee Reconciliation Table ── */}
          <SectionCard
            title={t("payroll.reconciliation.employeeDetails")}
            subtitle={`${employees.length} ${t("payroll.reconciliation.employeeCount")}`}
          >
            <TableRegion
              label={t("payroll.reconciliation.employeeDetails")}
              sx={{ minWidth: isMobile ? undefined : 900 }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("payroll.reconciliation.colEmployee")}</TableCell>
                    <TableCell>{t("payroll.reconciliation.colDepartment")}</TableCell>
                    <TableCell align="right">{t("payroll.reconciliation.colGross")}</TableCell>
                    <TableCell align="right">{t("payroll.reconciliation.colAllowances")}</TableCell>
                    <TableCell align="right">{t("payroll.reconciliation.colOvertime")}</TableCell>
                    <TableCell align="right">{t("payroll.reconciliation.colDeductions")}</TableCell>
                    <TableCell align="right">{t("payroll.reconciliation.colNet")}</TableCell>
                    <TableCell align="center">{t("payroll.reconciliation.colStatus")}</TableCell>
                    <TableCell align="center">{t("payroll.reconciliation.colIssues")}</TableCell>
                    <TableCell align="center">{t("payroll.reconciliation.colDetails")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {employees.map((emp) => (
                    <EmployeeReconciliationRow
                      key={emp.employeeId}
                      item={emp}
                      isExpanded={expandedEmployee === emp.employeeId}
                      onToggle={() =>
                        setExpandedEmployee(
                          expandedEmployee === emp.employeeId
                            ? null
                            : emp.employeeId,
                        )
                      }
                    />
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
          </SectionCard>

          {/* ── Issues View ── */}
          {issues.length > 0 && (
            <SectionCard
              title={t("payroll.reconciliation.allIssues")}
              subtitle={`${issues.length} ${t("payroll.reconciliation.issueCount")}`}
              sx={{ mt: 3 }}
            >
              <IssuesGroupByCategory issues={issues} />
            </SectionCard>
          )}
        </>
      )}
    </PageShell>
  );
}

// ── Financial Card ─────────────────────────────────────────

function FinancialCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <Card
      elevation={0}
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: 2,
      }}
    >
      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
        <Typography
          variant="caption"
          sx={{ color: "text.secondary", fontWeight: 500 }}
        >
          {label}
        </Typography>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            mt: 0.5,
          }}
        >
          {formatCurrency(value)}
        </Typography>
      </CardContent>
    </Card>
  );
}

// ── Status Chip ────────────────────────────────────────────

function ReconciliationStatusChip({ status }: { status: string }) {
  const { t } = useTranslation();

  const config = {
    Reconciled: {
      color: "success" as const,
      label: t("payroll.reconciliation.statusReconciled"),
      variant: "outlined" as const,
    },
    Warning: {
      color: "warning" as const,
      label: t("payroll.reconciliation.statusWarnings"),
      variant: "filled" as const,
    },
    Error: {
      color: "error" as const,
      label: t("payroll.reconciliation.statusDiscrepancies"),
      variant: "filled" as const,
    },
  }[status] ?? {
    color: "default" as const,
    label: status,
    variant: "outlined" as const,
  };

  return (
    <Chip
      label={config.label}
      color={config.color}
      variant={config.variant}
      size="small"
      sx={{ fontWeight: 600 }}
    />
  );
}

// ── Employee Row ───────────────────────────────────────────

function EmployeeReconciliationRow({
  item,
  isExpanded,
  onToggle,
}: {
  item: PayrollReconciliationItemDto;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <TableRow
        hover
        sx={{
          cursor: "pointer",
          "&:last-child td": { borderBottom: 0 },
        }}
        onClick={onToggle}
        {...rowKeyboardProps(onToggle)}
        aria-expanded={isExpanded}
      >
        <TableCell>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {item.employeeName}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {item.department}
          </Typography>
        </TableCell>
        <TableCell align="right">
          <Typography
            variant="body2"
            sx={{ fontVariantNumeric: "tabular-nums" }}
          >
            {item.grossSalary != null ? formatCurrency(item.grossSalary) : "---"}
          </Typography>
        </TableCell>
        <TableCell align="right">
          <Typography
            variant="body2"
            sx={{
              fontVariantNumeric: "tabular-nums",
              color: "success.main",
            }}
          >
            {item.totalAllowances != null ? formatCurrency(item.totalAllowances) : "---"}
          </Typography>
        </TableCell>
        <TableCell align="right">
          <Typography
            variant="body2"
            sx={{
              fontVariantNumeric: "tabular-nums",
              color: "info.main",
            }}
          >
            {item.totalOvertime != null ? formatCurrency(item.totalOvertime) : "---"}
          </Typography>
        </TableCell>
        <TableCell align="right">
          <Typography
            variant="body2"
            sx={{
              fontVariantNumeric: "tabular-nums",
              color: "error.main",
            }}
          >
            {item.totalDeductions != null ? formatCurrency(item.totalDeductions) : "---"}
          </Typography>
        </TableCell>
        <TableCell align="right">
          <Typography
            variant="body2"
            sx={{
              fontVariantNumeric: "tabular-nums",
              fontWeight: 700,
            }}
          >
            {item.netSalary != null ? formatCurrency(item.netSalary) : "---"}
          </Typography>
        </TableCell>
        <TableCell align="center">
          <ReconciliationStatusChip status={item.reconciliationStatus} />
        </TableCell>
        <TableCell align="center">
          <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
            {item.errorCount > 0 && (
              <Chip
                label={item.errorCount}
                size="small"
                color="error"
                sx={{ height: 20, fontSize: "0.7rem", fontWeight: 700 }}
              />
            )}
            {item.warningCount > 0 && (
              <Chip
                label={item.warningCount}
                size="small"
                color="warning"
                sx={{ height: 20, fontSize: "0.7rem", fontWeight: 700 }}
              />
            )}
            {item.errorCount === 0 && item.warningCount === 0 && (
              <CheckCircle sx={{ color: "success.main", fontSize: 18 }} />
            )}
          </Box>
        </TableCell>
        <TableCell align="center">
          {isExpanded ? <ExpandLess /> : <ExpandMore />}
        </TableCell>
      </TableRow>

      {/* ── Expanded Details ── */}
      <TableRow>
        <TableCell
          colSpan={10}
          sx={{ p: 0, borderBottom: 1, borderColor: "divider" }}
        >
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <Box sx={{ p: 3, bgcolor: "action.hover" }}>
              <EmployeeReconciliationDetails item={item} />
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

// ── Expanded Details ───────────────────────────────────────

function EmployeeReconciliationDetails({
  item,
}: {
  item: PayrollReconciliationItemDto;
}) {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
        gap: 2,
      }}
    >
      {/* Payroll Arithmetic */}
      {item.arithmeticCheck && (
        <CheckSection
          title={t("payroll.reconciliation.sectionArithmetic")}
          match={item.arithmeticCheck.isMatch}
          rows={[
            {
              label: t("payroll.reconciliation.persistedNet"),
              value: formatCurrency(item.arithmeticCheck.persistedNetSalary),
            },
            {
              label: t("payroll.reconciliation.expectedNet"),
              value: formatCurrency(item.arithmeticCheck.expectedNetSalary),
            },
            {
              label: t("payroll.reconciliation.difference"),
              value: formatCurrency(item.arithmeticCheck.difference),
              isError: !item.arithmeticCheck.isMatch,
            },
          ]}
        />
      )}

      {/* Payroll Items */}
      {item.itemCheck && (
        <CheckSection
          title={t("payroll.reconciliation.sectionItems")}
          match={
            item.itemCheck.allowancesMatch &&
            item.itemCheck.deductionsMatch &&
            item.itemCheck.overtimeMatch
          }
          rows={[
            {
              label: t("payroll.reconciliation.allowanceItems"),
              value: formatCurrency(item.itemCheck.sumOfAllowanceItems),
              match: item.itemCheck.allowancesMatch,
            },
            {
              label: t("payroll.reconciliation.allowancePersisted"),
              value: formatCurrency(item.itemCheck.persistedTotalAllowances),
            },
            {
              label: t("payroll.reconciliation.deductionItems"),
              value: formatCurrency(item.itemCheck.sumOfDeductionItems),
              match: item.itemCheck.deductionsMatch,
            },
            {
              label: t("payroll.reconciliation.deductionPersisted"),
              value: formatCurrency(item.itemCheck.persistedTotalDeductions),
            },
            {
              label: t("payroll.reconciliation.overtimeItems"),
              value: formatCurrency(item.itemCheck.sumOfOvertimeItems),
              match: item.itemCheck.overtimeMatch,
            },
            {
              label: t("payroll.reconciliation.overtimePersisted"),
              value: formatCurrency(item.itemCheck.persistedTotalOvertime),
            },
          ]}
        />
      )}

      {/* Bank Transfer */}
      {item.bankTransferCheck && (
        <CheckSection
          title={t("payroll.reconciliation.sectionBank")}
          match={item.bankTransferCheck.hasBankAccount}
          rows={[
            {
              label: t("payroll.reconciliation.netSalary"),
              value: formatCurrency(item.bankTransferCheck.persistedNetSalary),
            },
            {
              label: t("payroll.reconciliation.transferAmount"),
              value: formatCurrency(item.bankTransferCheck.transferAmount),
            },
            {
              label: t("payroll.reconciliation.bankConfigured"),
              value: item.bankTransferCheck.hasBankAccount
                ? t("payroll.reconciliation.yes")
                : t("payroll.reconciliation.no"),
              isError: !item.bankTransferCheck.hasBankAccount,
            },
          ]}
        />
      )}

      {/* Adjustments */}
      {item.adjustmentCheck && (
        <CheckSection
          title={t("payroll.reconciliation.sectionAdjustments")}
          match={item.adjustmentCheck.unappliedAdjustments === 0}
          rows={[
            {
              label: t("payroll.reconciliation.totalAdjustments"),
              value: String(item.adjustmentCheck.totalAdjustments),
            },
            {
              label: t("payroll.reconciliation.applied"),
              value: String(item.adjustmentCheck.appliedAdjustments),
            },
            {
              label: t("payroll.reconciliation.unapplied"),
              value: String(item.adjustmentCheck.unappliedAdjustments),
              isError: item.adjustmentCheck.unappliedAdjustments > 0,
            },
          ]}
        />
      )}

      {/* Loans */}
      {item.loanCheck && (
        <CheckSection
          title={t("payroll.reconciliation.sectionLoans")}
          match={item.loanCheck.pendingInstallments === 0}
          rows={[
            {
              label: t("payroll.reconciliation.activeLoans"),
              value: String(item.loanCheck.totalActiveLoans),
            },
            {
              label: t("payroll.reconciliation.pendingInstallments"),
              value: String(item.loanCheck.pendingInstallments),
              isError: item.loanCheck.pendingInstallments > 0,
            },
            {
              label: t("payroll.reconciliation.pendingAmount"),
              value: formatCurrency(item.loanCheck.totalPendingAmount),
            },
          ]}
        />
      )}

      {/* Attendance */}
      {item.attendanceCheck && (
        <CheckSection
          title={t("payroll.reconciliation.sectionAttendance")}
          match={!item.attendanceCheck.hasAttendanceData}
          rows={[
            {
              label: t("payroll.reconciliation.attendanceItems"),
              value: String(item.attendanceCheck.totalAttendanceDeductionItems),
            },
            {
              label: t("payroll.reconciliation.attendanceAmount"),
              value: formatCurrency(
                item.attendanceCheck.totalAttendanceDeductionAmount,
              ),
            },
          ]}
        />
      )}

      {/* Issues List */}
      {item.issues.length > 0 && (
        <Box
          sx={{
            gridColumn: { xs: "1 / -1", md: "1 / -1" },
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, mb: 1 }}
          >
            {t("payroll.reconciliation.issues")}
          </Typography>
          {item.issues.map((issue, idx) => (
            <Box
              key={`${issue.code}-${idx}`}
              sx={{
                display: "flex",
                alignItems: "flex-start",
                gap: 1,
                py: 0.5,
              }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  mt: 0.75,
                  bgcolor:
                    issue.severity === "Error"
                      ? "error.main"
                      : "warning.main",
                  flexShrink: 0,
                }}
              />
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {issue.message}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

// ── Check Section ──────────────────────────────────────────

function CheckSection({
  title,
  match,
  rows,
}: {
  title: string;
  match: boolean;
  rows: Array<{
    label: string;
    value: string;
    isError?: boolean;
    match?: boolean;
  }>;
}) {
  return (
    <Card
      elevation={0}
      sx={{
        border: 1,
        borderColor: match ? "divider" : "error.light",
        borderRadius: 2,
      }}
    >
      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
          {match ? (
            <CheckCircle sx={{ color: "success.main", fontSize: 18 }} />
          ) : (
            <WarningAmber sx={{ color: "error.main", fontSize: 18 }} />
          )}
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
        </Box>
        {rows.map((row, idx) => (
          <Box
            key={idx}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              py: 0.25,
            }}
          >
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {row.label}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontWeight: row.isError || row.match === false ? 700 : 400,
                color: row.isError
                  ? "error.main"
                  : row.match === false
                    ? "error.main"
                    : row.match === true
                      ? "success.main"
                      : "text.primary",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {row.value}
            </Typography>
          </Box>
        ))}
      </CardContent>
    </Card>
  );
}

// ── Issues Grouped by Category ─────────────────────────────

function IssuesGroupByCategory({
  issues,
}: {
  issues: ReconciliationIssueDto[];
}) {
  const { t } = useTranslation();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(),
  );

  const grouped = useMemo(() => {
    const map = new Map<string, ReconciliationIssueDto[]>();
    for (const issue of issues) {
      const existing = map.get(issue.category) ?? [];
      existing.push(issue);
      map.set(issue.category, existing);
    }
    return map;
  }, [issues]);

  const CATEGORY_LABELS: Record<string, string> = {
    PayrollArithmetic: t("payroll.reconciliation.categoryArithmetic"),
    PayrollItems: t("payroll.reconciliation.categoryItems"),
    BankTransfer: t("payroll.reconciliation.categoryBank"),
    Adjustments: t("payroll.reconciliation.categoryAdjustments"),
    Loans: t("payroll.reconciliation.categoryLoans"),
    Attendance: t("payroll.reconciliation.categoryAttendance"),
    MissingPayroll: t("payroll.reconciliation.categoryMissing"),
    DuplicatePayroll: t("payroll.reconciliation.categoryDuplicate"),
    UnappliedInputs: t("payroll.reconciliation.categoryUnapplied"),
  };

  function toggleCategory(category: string) {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  }

  return (
    <Box>
      {Array.from(grouped.entries()).map(([category, categoryIssues]) => {
        const isExpanded = expandedCategories.has(category);
        const errorCount = categoryIssues.filter(
          (i) => i.severity === "Error",
        ).length;
        const warningCount = categoryIssues.filter(
          (i) => i.severity === "Warning",
        ).length;

        return (
          <Box key={category} sx={{ mb: 1 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                cursor: "pointer",
                py: 1,
                px: 1.5,
                borderRadius: 1,
                "&:hover": { bgcolor: "action.hover" },
              }}
              onClick={() => toggleCategory(category)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleCategory(category);
                }
              }}
              aria-expanded={isExpanded}
            >
              {errorCount > 0 ? (
                <LinkOff sx={{ color: "error.main", fontSize: 20 }} />
              ) : (
                <WarningAmber sx={{ color: "warning.main", fontSize: 20 }} />
              )}
              <Typography variant="subtitle2" sx={{ fontWeight: 600, flex: 1 }}>
                {CATEGORY_LABELS[category] ?? category}
              </Typography>
              {errorCount > 0 && (
                <Chip
                  label={errorCount}
                  size="small"
                  color="error"
                  sx={{ height: 20, fontSize: "0.7rem", fontWeight: 600 }}
                />
              )}
              {warningCount > 0 && (
                <Chip
                  label={warningCount}
                  size="small"
                  color="warning"
                  sx={{ height: 20, fontSize: "0.7rem", fontWeight: 600 }}
                />
              )}
              {isExpanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
            </Box>
            <Collapse in={isExpanded}>
              <Box sx={{ ps: 4 }}>
                {categoryIssues.map((issue, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 1,
                      py: 0.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        mt: 0.75,
                        bgcolor:
                          issue.severity === "Error"
                            ? "error.main"
                            : "warning.main",
                        flexShrink: 0,
                      }}
                    />
                    <Box>
                      <Typography variant="body2">{issue.message}</Typography>
                      {issue.employeeName && (
                        <Typography
                          variant="caption"
                          sx={{ color: "text.secondary", fontStyle: "italic" }}
                        >
                          ({issue.employeeName})
                        </Typography>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Collapse>
          </Box>
        );
      })}
    </Box>
  );
}

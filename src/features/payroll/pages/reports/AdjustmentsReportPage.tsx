import { useId, useMemo, useState } from "react";

import Receipt from "@mui/icons-material/Receipt";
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

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, TableRegion } from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { useEmployeeLookup } from "../../../employee/hooks/useEmployeeLookup";
import { getApiErrorMessage, getApiErrorMessageAsync } from "../../../../services/api/apiError";
import { getLookupFilterState, LookupFilterNotices } from "../../components/LookupFilterNotices";
import { usePayrollPeriods } from "../../hooks/usePayrollPeriods";
import { useAdjustmentReport } from "../../hooks/useAdjustmentReport";
import { formatCurrency } from "../../utils/payrollUtils";
import {
  handleExportAdjustmentsExcel,
  handleExportAdjustmentsPdf,
} from "../../utils/exportPayrollReports";

const TYPE_OPTIONS = [
  { value: "", labelKey: "common.all" },
  { value: "Bonus", labelKey: "payroll.adjustmentTypeBonus" },
  { value: "Deduction", labelKey: "payroll.adjustmentTypeDeduction" },
];

export function AdjustmentsReportPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const tableTitleId = useId();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);
  const canViewEmployees = hasPermission(currentUser?.permissions, permissions.employee.view);

  const periodsQuery = usePayrollPeriods({ enabled: canView });
  const periods = periodsQuery.data?.data ?? [];
  const employeeLookup = useEmployeeLookup();
  const employees = employeeLookup.data?.data ?? [];

  const [periodId, setPeriodId] = useState<string>("");
  const [employeeId, setEmployeeId] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");

  const [appliedPeriodId, setAppliedPeriodId] = useState<number>(0);
  const [appliedEmployeeId, setAppliedEmployeeId] = useState<number | undefined>(undefined);
  const [appliedType, setAppliedType] = useState<string | undefined>(undefined);

  const [exporting, setExporting] = useState(false);

  const filter = useMemo(
    () => ({
      payrollPeriodId: appliedPeriodId,
      employeeId: appliedEmployeeId,
      type: appliedType,
    }),
    [appliedPeriodId, appliedEmployeeId, appliedType],
  );

  const { data, isLoading, isError, error: errorObj, refetch } = useAdjustmentReport(filter, canView);
  const items = data?.data ?? [];

  function handleApplyFilters() {
    setAppliedPeriodId(periodId ? Number(periodId) : 0);
    setAppliedEmployeeId(employeeId ? Number(employeeId) : undefined);
    setAppliedType(typeFilter || undefined);
  }

  function handleResetFilters() {
    setPeriodId("");
    setEmployeeId("");
    setTypeFilter("");
    setAppliedPeriodId(0);
    setAppliedEmployeeId(undefined);
    setAppliedType(undefined);
  }

  async function handleExportXlsx() {
    if (exporting || appliedPeriodId === 0 || data === undefined) return;
    if (items.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportAdjustmentsExcel(filter);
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
      await handleExportAdjustmentsPdf(filter);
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
          title={t("payrollReports.adjustmentsTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollReports.title") },
            { label: t("payrollReports.adjustmentsTitle") },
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
        title={t("payrollReports.adjustmentsTitle")}
        subtitle={t("payrollReports.adjustmentsDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollReports.title") },
          { label: t("payrollReports.adjustmentsTitle") },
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
        <FilterBar sx={{ alignItems: "center" }} label={t("payrollReports.adjustmentsTitle")} actions={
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

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("payroll.employee")}</InputLabel>
            <Select
              value={employeeId}
              label={t("payroll.employee")}
              onChange={(e) => setEmployeeId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {employeeLookup.isSuccess && employees.length === 0 && (
                <MenuItem disabled>{t("common.noData")}</MenuItem>
              )}
              {employees.map((emp) => (
                <MenuItem key={emp.value} value={emp.value}>
                  {emp.text}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{t("payrollReports.type")}</InputLabel>
            <Select
              value={typeFilter}
              label={t("payrollReports.type")}
              onChange={(e) => setTypeFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              {TYPE_OPTIONS.map((opt) => (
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
              label: t("payroll.employee"),
              state: getLookupFilterState(employeeLookup, canViewEmployees),
              onRetry: () => void employeeLookup.refetch(),
            },
          ]}
        />
      </Card>

      {/* ── Table ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        {appliedPeriodId === 0 && (
          <Box sx={{ p: 3 }}>
            <EmptyState
              icon={<Receipt sx={{ fontSize: "3rem" }} />}
              title={t("payrollReports.selectPeriod")}
              description={t("payrollReports.selectPeriodDescription")}
            />
          </Box>
        )}

        {appliedPeriodId > 0 && isLoading && <LoadingSkeleton rows={5} columns={7} />}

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
            icon={<Receipt sx={{ fontSize: "3rem" }} />}
            title={t("payrollReports.noData")}
            description={t("payrollReports.noDataDescription")}
          />
        )}

        {appliedPeriodId > 0 && !isLoading && !isError && items.length > 0 && (
          <TableRegion labelId={tableTitleId}>
            <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 700, sm: 1100 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("payroll.employee")}</TableCell>
                  <TableCell>{t("payroll.department")}</TableCell>
                  <TableCell>{t("payrollReports.adjustmentTitle")}</TableCell>
                  <TableCell>{t("payrollReports.type")}</TableCell>
                  <TableCell align="right">{t("payrollReports.amount")}</TableCell>
                  <TableCell>{t("payrollReports.salaryComponent")}</TableCell>
                  <TableCell>{t("payrollReports.period")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {item.employeeName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {item.departmentName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{item.title}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={item.type}
                        size="small"
                        variant="outlined"
                        color={item.type === "Bonus" ? "success" : "error"}
                        sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{
                          fontVariantNumeric: "tabular-nums",
                          color: item.type === "Bonus" ? "success.main" : "error.main",
                        }}
                      >
                        {item.type === "Bonus" ? "+" : "-"}{formatCurrency(item.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {item.salaryComponentName ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {item.periodName}
                      </Typography>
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

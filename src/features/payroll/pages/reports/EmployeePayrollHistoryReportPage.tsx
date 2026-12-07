import { useId, useMemo, useState } from "react";

import Assessment from "@mui/icons-material/Assessment";
import History from "@mui/icons-material/History";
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
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { AccessDenied, DetailRow, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, SectionCard, StatCard, TableRegion } from "../../../../components";
import { rowKeyboardProps } from "../../../../components/tableRowKeyboard";
import { useAuthStore } from "../../../auth/store/authStore";
import { useEmployeeLookup } from "../../../employee/hooks/useEmployeeLookup";
import { getLocalizedName } from "../../../employee/types/employee.types";
import { getApiErrorMessage, getApiErrorMessageAsync } from "../../../../services/api/apiError";
import { getLookupFilterState, LookupFilterNotices } from "../../components/LookupFilterNotices";
import { useEmployeePayrollHistoryReport } from "../../hooks/useEmployeePayrollHistoryReport";
import { formatCurrency, getPayrollStatusKey, getPayrollStatusVariant } from "../../utils/payrollUtils";
import {
  handleExportEmployeePayrollHistoryExcel,
  handleExportEmployeePayrollHistoryPdf,
} from "../../utils/exportPayrollReports";

export function EmployeePayrollHistoryReportPage() {
  const { t, language } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const tableTitleId = useId();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);
  const canViewEmployees = hasPermission(currentUser?.permissions, permissions.employee.view);

  const employeeLookup = useEmployeeLookup();
  const employees = useMemo(() => employeeLookup.data?.data ?? [], [employeeLookup.data]);

  const [employeeId, setEmployeeId] = useState<string>("");
  const [appliedEmployeeId, setAppliedEmployeeId] = useState<number>(0);

  const [exporting, setExporting] = useState(false);

  const filter = useMemo(
    () => ({
      employeeId: appliedEmployeeId,
    }),
    [appliedEmployeeId],
  );

  const { data, isLoading, isError, error: errorObj, refetch } = useEmployeePayrollHistoryReport(filter, canView);
  const reportData = data?.data;
  const items = useMemo(() => reportData?.items ?? [], [reportData]);
  const totals = reportData?.totals;
  const latestItem = items[0];

  const selectedEmployee = useMemo(
    () => employees.find((emp) => emp.value === String(appliedEmployeeId)),
    [employees, appliedEmployeeId],
  );

  function handleApplyFilters() {
    setAppliedEmployeeId(employeeId ? Number(employeeId) : 0);
  }

  function handleResetFilters() {
    setEmployeeId("");
    setAppliedEmployeeId(0);
  }

  async function handleExportXlsx() {
    if (exporting || appliedEmployeeId === 0 || data === undefined) return;
    if (items.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportEmployeePayrollHistoryExcel(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch (error) {
      showError(await getApiErrorMessageAsync(error, t("payrollReports.exportFailed")));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (exporting || appliedEmployeeId === 0 || data === undefined) return;
    if (items.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportEmployeePayrollHistoryPdf(filter);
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
          title={t("payrollReports.employeeHistoryTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollReports.title") },
            { label: t("payrollReports.employeeHistoryTitle") },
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
        title={t("payrollReports.employeeHistoryTitle")}
        subtitle={t("payrollReports.employeeHistoryDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollReports.title") },
          { label: t("payrollReports.employeeHistoryTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Refresh />}
              onClick={() => void refetch()}
              disabled={isLoading || appliedEmployeeId === 0}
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
              disabled={exporting || appliedEmployeeId === 0 || data === undefined}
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
              disabled={exporting || appliedEmployeeId === 0 || data === undefined}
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
        <FilterBar sx={{ alignItems: "center" }} label={t("payrollReports.employeeHistoryTitle")} actions={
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
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>{t("payroll.employee")}</InputLabel>
            <Select
              value={employeeId}
              label={t("payroll.employee")}
              onChange={(e) => setEmployeeId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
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

        </FilterBar>

        <LookupFilterNotices
          items={[
            {
              label: t("payroll.employee"),
              state: getLookupFilterState(employeeLookup, canViewEmployees),
              onRetry: () => void employeeLookup.refetch(),
            },
          ]}
        />
      </Card>

      {/* ── Employee info (department/position live here, not in rows) ── */}
      {appliedEmployeeId > 0 && items.length > 0 && latestItem && (
        <SectionCard title={t("payroll.employeeInfo")} sx={{ mb: 2 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" },
              gap: 2.5,
            }}
          >
            <DetailRow
              label={t("payroll.employee")}
              value={
                selectedEmployee
                  ? getLocalizedName(selectedEmployee, language)
                  : latestItem.employeeName
              }
            />
            <DetailRow
              label={t("payroll.department")}
              value={latestItem.department ?? ""}
            />
            <DetailRow
              label={t("payrollReports.position")}
              value={
                getLocalizedName(
                  {
                    nameAr: latestItem.positionNameAr,
                    nameEn: latestItem.positionNameEn,
                  },
                  language,
                ) || "-"
              }
            />
          </Box>
        </SectionCard>
      )}

      {/* ── Table ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        {appliedEmployeeId === 0 && (
          <Box sx={{ p: 3 }}>
            <EmptyState
              icon={<History sx={{ fontSize: "3rem" }} />}
              title={t("payrollReports.selectEmployee")}
              description={t("payrollReports.selectEmployeeDescription")}
            />
          </Box>
        )}

        {appliedEmployeeId > 0 && isLoading && <LoadingSkeleton rows={5} columns={7} />}

        {appliedEmployeeId > 0 && isError && (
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

        {appliedEmployeeId > 0 && !isLoading && !isError && items.length === 0 && (
          <EmptyState
            icon={<History sx={{ fontSize: "3rem" }} />}
            title={t("payrollReports.noData")}
            description={t("payrollReports.noDataDescription")}
          />
        )}

        {appliedEmployeeId > 0 && !isLoading && !isError && items.length > 0 && (
          <TableRegion labelId={tableTitleId}>
            <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 700, sm: 1100 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("payroll.period")}</TableCell>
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
                  <TableRow
                    key={item.payrollId}
                    hover
                    sx={{ cursor: "pointer" }}
                    {...rowKeyboardProps(() =>
                      navigate(`/payroll/periods/${item.payrollPeriodId}/${item.payrollId}`),
                    )}
                    onClick={() =>
                      navigate(`/payroll/periods/${item.payrollPeriodId}/${item.payrollId}`)
                    }
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {item.periodName}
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
                        color={getPayrollStatusVariant(item.status)}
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

      {/* ── Totals (backend-computed, never frontend-summed) ── */}
      {appliedEmployeeId > 0 && items.length > 0 && totals && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr 1fr",
              sm: "1fr 1fr 1fr",
              md: "repeat(5, 1fr)",
            },
            gap: 2,
            mt: 3,
          }}
        >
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
    </PageShell>
  );
}



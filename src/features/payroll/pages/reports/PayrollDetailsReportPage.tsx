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
import { AccessDenied, DetailRow, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, TableRegion } from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { getApiErrorMessage, getApiErrorMessageAsync } from "../../../../services/api/apiError";
import { getLookupFilterState, LookupFilterNotices } from "../../components/LookupFilterNotices";
import { usePayrollPeriods } from "../../hooks/usePayrollPeriods";
import { usePayrollsByPeriod } from "../../hooks/usePayrollsByPeriod";
import { usePayrollDetailsReport } from "../../hooks/usePayrollDetailsReport";
import { PayrollStatus } from "../../types/payroll.types";
import { formatCurrency, getPayrollStatusKey, getPayrollStatusVariant } from "../../utils/payrollUtils";
import {
  handleExportPayrollDetailsExcel,
  handleExportPayrollDetailsPdf,
} from "../../utils/exportPayrollReports";

const STATUS_OPTIONS = [
  { value: "", labelKey: "common.all" },
  { value: String(PayrollStatus.Draft), labelKey: "payroll.statusDraft" },
  { value: String(PayrollStatus.Calculated), labelKey: "payroll.statusCalculated" },
  { value: String(PayrollStatus.Approved), labelKey: "payroll.statusApproved" },
  { value: String(PayrollStatus.Paid), labelKey: "payroll.statusPaid" },
];

export function PayrollDetailsReportPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const tableTitleId = useId();
  const itemsTitleId = useId();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);
  const canExportBankDetails = hasPermission(
    currentUser?.permissions,
    permissions.bankDetails.export,
  );

  const periodsQuery = usePayrollPeriods({ enabled: canView });
  const periods = periodsQuery.data?.data ?? [];

  const [periodId, setPeriodId] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [payrollId, setPayrollId] = useState<string>("");

  const [appliedPeriodId, setAppliedPeriodId] = useState<number>(0);
  const [appliedPayrollId, setAppliedPayrollId] = useState<number>(0);

  const [exporting, setExporting] = useState(false);

  const draftPeriodId = periodId ? Number(periodId) : 0;
  const payrollsQuery = usePayrollsByPeriod(
    draftPeriodId,
    canView && draftPeriodId > 0,
  );
  const payrollsData = payrollsQuery.data;
  const payrollsLoading = payrollsQuery.isLoading;
  const payrolls = useMemo(() => {
    const rows = payrollsData?.data ?? [];
    if (!statusFilter) return rows;
    return rows.filter((p) => String(p.status) === statusFilter);
  }, [payrollsData, statusFilter]);

  const filter = useMemo(() => ({ payrollId: appliedPayrollId }), [appliedPayrollId]);

  const { data, isLoading, isError, error: errorObj, refetch } = usePayrollDetailsReport(filter, canView);
  const details = data?.data;

  function handleApplyFilters() {
    const selectedId = payrollId ? Number(payrollId) : 0;
    const selectedIsValid =
      selectedId > 0 &&
      payrolls.some((p) => p.id === selectedId);

    setAppliedPeriodId(draftPeriodId);
    setAppliedPayrollId(selectedIsValid ? selectedId : 0);
  }

  function handleResetFilters() {
    setPeriodId("");
    setStatusFilter("");
    setPayrollId("");
    setAppliedPeriodId(0);
    setAppliedPayrollId(0);
  }

  async function handleExportXlsx() {
    if (!canExportBankDetails || exporting || appliedPayrollId === 0 || data === undefined) return;
    if (!details) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportPayrollDetailsExcel(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch (error) {
      showError(await getApiErrorMessageAsync(error, t("payrollReports.exportFailed")));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (!canExportBankDetails || exporting || appliedPayrollId === 0 || data === undefined) return;
    if (!details) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportPayrollDetailsPdf(filter);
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
          title={t("payrollReports.detailsTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollReports.title") },
            { label: t("payrollReports.detailsTitle") },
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
        title={t("payrollReports.detailsTitle")}
        subtitle={t("payrollReports.detailsDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollReports.title") },
          { label: t("payrollReports.detailsTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Refresh />}
              onClick={() => void refetch()}
              disabled={isLoading || appliedPayrollId === 0}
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
              disabled={!canExportBankDetails || exporting || appliedPayrollId === 0 || data === undefined}
              title={!canExportBankDetails ? t("common.noPermission") : undefined}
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
              disabled={!canExportBankDetails || exporting || appliedPayrollId === 0 || data === undefined}
              title={!canExportBankDetails ? t("common.noPermission") : undefined}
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
        <FilterBar sx={{ alignItems: "center" }} label={t("payrollReports.detailsTitle")} actions={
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
              disabled={draftPeriodId === 0 || !payrollId}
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
              onChange={(e) => {
                setPeriodId(e.target.value);
                setPayrollId("");
              }}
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

          <FormControl size="small" sx={{ minWidth: 220 }} disabled={draftPeriodId === 0}>
            <InputLabel>{t("payroll.employee")}</InputLabel>
            <Select
              value={payrollId}
              label={t("payroll.employee")}
              onChange={(e) => setPayrollId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">
                {payrollsLoading ? t("common.loading") : t("common.all")}
              </MenuItem>
              {draftPeriodId > 0 && payrollsQuery.isSuccess && payrolls.length === 0 && (
                <MenuItem disabled>{t("common.noData")}</MenuItem>
              )}
              {payrolls.map((p) => (
                <MenuItem key={p.id} value={String(p.id)}>
                  {p.employeeName} — {p.periodName}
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
            ...(draftPeriodId > 0
              ? [
                  {
                    label: t("payroll.employee"),
                    state: getLookupFilterState(payrollsQuery, canView),
                    onRetry: () => void payrollsQuery.refetch(),
                  },
                ]
              : []),
          ]}
        />
      </Card>

      {/* ── Details ── */}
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

        {appliedPeriodId > 0 && appliedPayrollId === 0 && !payrollsLoading && (
          <Box sx={{ p: 3 }}>
            <EmptyState
              icon={<Assessment sx={{ fontSize: "3rem" }} />}
              title={t("payrollReports.selectPayroll")}
              description={t("payrollReports.selectPayrollDescription")}
            />
          </Box>
        )}

        {appliedPeriodId > 0 && appliedPayrollId === 0 && payrollsLoading && (
          <LoadingSkeleton rows={3} columns={3} />
        )}

        {appliedPayrollId > 0 && isLoading && <LoadingSkeleton rows={5} columns={3} />}

        {appliedPayrollId > 0 && isError && (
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

        {appliedPayrollId > 0 && !isLoading && !isError && !details && (
          <Box sx={{ p: 3 }}>
            <EmptyState
              icon={<Assessment sx={{ fontSize: "3rem" }} />}
              title={t("payrollReports.noData")}
              description={t("payrollReports.noDataDescription")}
            />
          </Box>
        )}

        {appliedPayrollId > 0 && !isLoading && !isError && details && (
          <Box sx={{ p: 3 }}>
            <Box sx={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 2, mb: 3 }}>
              <DetailRow label={t("payroll.employee")} value={details.employeeName} />
              <DetailRow label={t("payroll.department")} value={details.department} />
              <DetailRow label={t("payroll.period")} value={details.period} />
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("payroll.status")}
                </Typography>
                <Chip
                  label={t(getPayrollStatusKey(details.status) ?? "payroll.statusDraft")}
                  size="small"
                  color={getPayrollStatusVariant(details.status)}
                  variant="outlined"
                />
              </Box>
            </Box>

            <Box sx={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(5, 1fr)", gap: 2, mb: 3 }}>
              <DetailRow label={t("payroll.grossSalary")} value={formatCurrency(details.grossSalary)} />
              <DetailRow label={t("payroll.totalAllowances")} value={formatCurrency(details.totalAllowances)} />
              <DetailRow label={t("payroll.totalOvertime")} value={formatCurrency(details.totalOvertime)} />
              <DetailRow label={t("payroll.totalDeductions")} value={formatCurrency(details.totalDeductions)} />
              <DetailRow label={t("payroll.netSalary")} value={formatCurrency(details.netSalary)} />
            </Box>

            <Typography id={itemsTitleId} variant="h6" sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 2 }}>
              {t("payrollReports.detailsTitle")}
            </Typography>
            <TableRegion labelId={itemsTitleId}>
              <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 400, sm: 600 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("payrollReports.componentName")}</TableCell>
                    <TableCell>{t("payrollReports.componentType")}</TableCell>
                    <TableCell align="right">{t("payrollReports.amount")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {details.items.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3}>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {t("payrollReports.noData")}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                  {details.items.map((item, index) => (
                    <TableRow key={`${item.salaryComponentId}-${index}`}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {item.componentName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {item.type}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {formatCurrency(item.amount)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
          </Box>
        )}
      </Card>
    </PageShell>
  );
}

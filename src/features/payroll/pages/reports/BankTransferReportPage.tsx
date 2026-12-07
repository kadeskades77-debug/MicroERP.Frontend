import { useId, useMemo, useState } from "react";

import AccountBalance from "@mui/icons-material/AccountBalance";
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
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, TableRegion } from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { useDepartmentLookup } from "../../../employee/hooks/useDepartmentLookup";
import { getApiErrorMessage, getApiErrorMessageAsync } from "../../../../services/api/apiError";
import { getLookupFilterState, LookupFilterNotices } from "../../components/LookupFilterNotices";
import { usePayrollPeriods } from "../../hooks/usePayrollPeriods";
import { useBankTransferReport } from "../../hooks/useBankTransferReport";
import { formatCurrency, getPayrollStatusKey } from "../../utils/payrollUtils";
import {
  handleExportBankTransferExcel,
  handleExportBankTransferPdf,
} from "../../utils/exportPayrollReports";

export function BankTransferReportPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const tableTitleId = useId();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);
  const canViewDepartments = hasPermission(currentUser?.permissions, permissions.department.view);
  const canExportBankDetails = hasPermission(
    currentUser?.permissions,
    permissions.bankDetails.export,
  );

  const periodsQuery = usePayrollPeriods({ enabled: canView });
  const periods = periodsQuery.data?.data ?? [];
  const departmentLookup = useDepartmentLookup();
  const departments = departmentLookup.data?.data ?? [];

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

  const { data, isLoading, isError, error: errorObj, refetch } = useBankTransferReport(filter, canView);

  const reportData = data?.data;
  const items = useMemo(() => reportData?.employees ?? [], [reportData]);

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
    if (!canExportBankDetails || exporting || appliedPeriodId === 0 || data === undefined) return;
    if (items.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportBankTransferExcel(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch (error) {
      showError(await getApiErrorMessageAsync(error, t("payrollReports.exportFailed")));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (!canExportBankDetails || exporting || appliedPeriodId === 0 || data === undefined) return;
    if (items.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportBankTransferPdf(filter);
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
          title={t("payrollReports.bankTransferTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollReports.title") },
            { label: t("payrollReports.bankTransferTitle") },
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
        title={t("payrollReports.bankTransferTitle")}
        subtitle={t("payrollReports.bankTransferDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollReports.title") },
          { label: t("payrollReports.bankTransferTitle") },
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
              disabled={!canExportBankDetails || exporting || appliedPeriodId === 0 || data === undefined}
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
              disabled={!canExportBankDetails || exporting || appliedPeriodId === 0 || data === undefined}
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
        <FilterBar sx={{ alignItems: "center" }} label={t("payrollReports.bankTransferTitle")} actions={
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

      {/* ── Total Summary ── */}
      {appliedPeriodId > 0 && !isLoading && reportData && (
        <Card
          elevation={0}
          sx={{
            border: 1,
            borderColor: "divider",
            borderRadius: 3,
            p: 2.5,
            mb: 2,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("payrollReports.totalTransfers")}: {reportData.employeesCount}
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 700, color: "primary.main" }}>
            {t("payrollReports.totalTransferAmount")}: {formatCurrency(reportData.totalTransferAmount)}
          </Typography>
        </Card>
      )}

      {/* ── Table ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        {appliedPeriodId === 0 && (
          <Box sx={{ p: 3 }}>
            <EmptyState
              icon={<AccountBalance sx={{ fontSize: "3rem" }} />}
              title={t("payrollReports.selectPeriod")}
              description={t("payrollReports.selectPeriodDescription")}
            />
          </Box>
        )}

        {appliedPeriodId > 0 && isLoading && <LoadingSkeleton rows={5} columns={6} />}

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
            icon={<AccountBalance sx={{ fontSize: "3rem" }} />}
            title={t("payrollReports.noData")}
            description={t("payrollReports.noDataDescription")}
          />
        )}

        {appliedPeriodId > 0 && !isLoading && !isError && items.length > 0 && (
          <TableRegion labelId={tableTitleId}>
            <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 500, sm: 800 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("payroll.employee")}</TableCell>
                  <TableCell>{t("payrollReports.bankName")}</TableCell>
                  <TableCell>{t("payrollReports.bankAccount")}</TableCell>
                  <TableCell>IBAN</TableCell>
                  <TableCell align="right">{t("payrollReports.transferAmount")}</TableCell>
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
                        {item.bankName ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary", fontFamily: "monospace" }}>
                        <span dir="ltr">{item.accountNumber ?? "—"}</span>
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary", fontFamily: "monospace" }}>
                        <span dir="ltr">{item.iban ?? "—"}</span>
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "primary.main" }}>
                        {formatCurrency(item.amount)}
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

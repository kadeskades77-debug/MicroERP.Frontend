import { useId, useMemo, useState } from "react";

import FileDownload from "@mui/icons-material/FileDownload";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import Search from "@mui/icons-material/Search";
import Visibility from "@mui/icons-material/Visibility";
import {
  Box,
  Button,
  Card,
  CircularProgress,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatNumber, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import { usePayrollPeriods } from "../hooks/usePayrollPeriods";
import { usePayrollsPaged } from "../hooks/usePayrollsPaged";
import { PayrollStatus } from "../types/payroll.types";
import {
  handleExportSalaryRecordsExcel,
  handleExportSalaryRecordsPdf,
} from "../utils/exportPayrollReports";
import {
  getPayrollStatusKey,
  getPayrollStatusVariant,
} from "../utils/payrollUtils";

const STATUS_OPTIONS: PayrollStatus[] = [
  PayrollStatus.Draft,
  PayrollStatus.Calculated,
  PayrollStatus.Approved,
  PayrollStatus.Paid,
];

export function SalariesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const tableTitleId = useId();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.payroll.view,
  );

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [periodFilter, setPeriodFilter] = useState<string>("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("");

  const [appliedPeriodId, setAppliedPeriodId] = useState<number | undefined>(
    undefined,
  );
  const [appliedDepartmentId, setAppliedDepartmentId] = useState<
    number | undefined
  >(undefined);

  const [exporting, setExporting] = useState(false);

  const { data: periodsData } = usePayrollPeriods({ enabled: canView });
  const periods = periodsData?.data ?? [];
  const { data: departmentData } = useDepartmentLookup();
  const departments = departmentData?.data ?? [];

  const status =
    statusFilter === "" ? undefined : (Number(statusFilter) as PayrollStatus);

  const filter = useMemo(
    () => ({
      status,
      periodId: appliedPeriodId,
      departmentId: appliedDepartmentId,
    }),
    [status, appliedPeriodId, appliedDepartmentId],
  );

  const { data, isLoading, isError, error } = usePayrollsPaged(
    filter.status,
    page + 1,
    rowsPerPage,
    canView,
    { periodId: filter.periodId, departmentId: filter.departmentId },
  );

  const rows = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;

  function handleApplyFilters() {
    setAppliedPeriodId(periodFilter ? Number(periodFilter) : undefined);
    setAppliedDepartmentId(
      departmentFilter ? Number(departmentFilter) : undefined,
    );
    setPage(0);
  }

  function handleResetFilters() {
    setStatusFilter("");
    setPeriodFilter("");
    setDepartmentFilter("");
    setAppliedPeriodId(undefined);
    setAppliedDepartmentId(undefined);
    setPage(0);
  }

  async function handleExportXlsx() {
    if (exporting || data === undefined) return;
    if (rows.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportSalaryRecordsExcel(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch {
      showError(t("payrollReports.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (exporting || data === undefined) return;
    if (rows.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportSalaryRecordsPdf(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch {
      showError(t("payrollReports.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  function handleChangePage(_event: unknown, newPage: number) {
    setPage(newPage);
  }

  function handleChangeRowsPerPage(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("salaries.recordsTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("salaries.recordsTitle") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        titleId={tableTitleId}
        title={t("salaries.recordsTitle")}
        subtitle={t("salaries.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("salaries.recordsTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              size="small"
              aria-busy={exporting}
              startIcon={
                exporting ? <CircularProgress size={16} /> : <FileDownload />
              }
              onClick={handleExportXlsx}
              disabled={exporting || data === undefined}
            >
              {t("payrollReports.exportExcel")}
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="error"
              aria-busy={exporting}
              startIcon={
                exporting ? <CircularProgress size={16} /> : <PictureAsPdf />
              }
              onClick={handleExportPdf}
              disabled={exporting || data === undefined}
            >
              {t("payrollReports.exportPdf")}
            </Button>
          </Box>
        }
      />

      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        <FilterBar
          label={t("salaries.recordsTitle")}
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
              >
                {t("common.apply")}
              </Button>
            </>
          }
        >
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("payroll.period")}</InputLabel>
            <Select
              value={periodFilter}
              label={t("payroll.period")}
              onChange={(e) => setPeriodFilter(e.target.value)}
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
              value={departmentFilter}
              label={t("payroll.department")}
              onChange={(e) => setDepartmentFilter(e.target.value)}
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

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("payroll.status")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("payroll.status")}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {STATUS_OPTIONS.map((status) => (
                <MenuItem key={status} value={String(status)}>
                  {t(getPayrollStatusKey(status) ?? "payroll.statusDraft")}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={8} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={getApiErrorMessage(error, t("salaries.loadError"))}
            />
          </Box>
        )}

        {!isLoading && !isError && rows.length === 0 && (
          <EmptyState
            title={t("salaries.recordsEmpty")}
            description={t("salaries.recordsEmptyDescription")}
          />
        )}

        {!isLoading && !isError && rows.length > 0 && (
          <>
            <TableRegion labelId={tableTitleId}>
              <Table sx={{ minWidth: { xs: 700, sm: 1000 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("payroll.employee")}</TableCell>
                    <TableCell>{t("payroll.period")}</TableCell>
                    <TableCell align="right">{t("payroll.grossSalary")}</TableCell>
                    <TableCell align="right">
                      {t("payroll.totalAllowances")}
                    </TableCell>
                    <TableCell align="right">
                      {t("payroll.totalDeductions")}
                    </TableCell>
                    <TableCell align="right">{t("payroll.netSalary")}</TableCell>
                    <TableCell align="right">{t("payroll.status")}</TableCell>
                    <TableCell sx={{ width: 80 }} align="right">
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((payroll) => (
                    <TableRow
                      key={payroll.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                      {...rowKeyboardProps(() =>
                        navigate(
                          `/payroll/periods/${payroll.periodId}/${payroll.id}`,
                        ),
                      )}
                      onClick={() =>
                        navigate(
                          `/payroll/periods/${payroll.periodId}/${payroll.id}`,
                        )
                      }
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {payroll.employeeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {payroll.periodName}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatNumber(payroll.grossSalary)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary", fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatNumber(payroll.totalAllowances)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary", fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatNumber(payroll.totalDeductions)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatNumber(payroll.netSalary)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <StatusBadge
                          label={t(
                            getPayrollStatusKey(payroll.status) ??
                              "payroll.statusDraft",
                          )}
                          variant={getPayrollStatusVariant(payroll.status)}
                        />
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Box
                          sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}
                        >
                          <Tooltip title={t("common.view")}>
                            <IconButton
                              size="small"
                              aria-label={t("common.view")}
                              onClick={() =>
                                navigate(
                                  `/payroll/periods/${payroll.periodId}/${payroll.id}`,
                                )
                              }
                              sx={{ color: "text.secondary" }}
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 20, 50]}
              sx={{ borderTop: 1, borderColor: "divider" }}
            />
          </>
        )}
      </Card>
    </PageShell>
  );
}

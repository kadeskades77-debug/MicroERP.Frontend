import { useId, useMemo, useState } from "react";

import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import Visibility from "@mui/icons-material/Visibility";
import {
  Box,
  Button,
  Card,
  Checkbox,
  CircularProgress,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Toolbar,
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
import { usePayrollsPaged } from "../hooks/usePayrollsPaged";
import { PayrollStatus } from "../types/payroll.types";
import {
  handleExportBulkPayslipsPdf,
  handleExportPayrollPayslipPdf,
} from "../utils/exportPayrollReports";
import { getPayrollStatusKey, getPayrollStatusVariant } from "../utils/payrollUtils";

export function PayslipsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { showError, showSuccess } = useSnackbar();
  const tableTitleId = useId();
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => new Set());
  const [isBulkExporting, setIsBulkExporting] = useState(false);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.payroll.view,
  );

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const appliedFilter = useMemo(() => ({ status: PayrollStatus.Paid }), []);

  const [selectionFilter, setSelectionFilter] = useState(appliedFilter);
  if (selectionFilter !== appliedFilter) {
    setSelectionFilter(appliedFilter);
    setSelectedIds(new Set());
  }

  const { data, isLoading, isError, error } = usePayrollsPaged(
    appliedFilter.status,
    page + 1,
    rowsPerPage,
    canView,
  );

  const rows = useMemo(() => data?.data?.items ?? [], [data]);
  const totalCount = data?.data?.totalCount ?? 0;

  const selectablePageIds = useMemo(
    () =>
      rows
        .filter((payroll) => payroll.status === PayrollStatus.Paid)
        .map((payroll) => payroll.id),
    [rows],
  );

  const allPageSelected =
    selectablePageIds.length > 0 &&
    selectablePageIds.every((id) => selectedIds.has(id));
  const somePageSelected = selectablePageIds.some((id) => selectedIds.has(id));

  function handleChangePage(_event: unknown, newPage: number) {
    setPage(newPage);
  }

  function handleChangeRowsPerPage(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }

  function handleToggleRow(payrollId: number) {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (next.has(payrollId)) {
        next.delete(payrollId);
      } else {
        next.add(payrollId);
      }
      return next;
    });
  }

  function handleToggleAll() {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      for (const payrollId of selectablePageIds) {
        if (allPageSelected) {
          next.delete(payrollId);
        } else {
          next.add(payrollId);
        }
      }
      return next;
    });
  }

  function handleClearSelection() {
    setSelectedIds(new Set());
  }

  async function handleBulkExport() {
    if (selectedIds.size === 0) {
      showError(t("payslips.bulkExportEmpty"));
      return;
    }
    if (isBulkExporting) return;
    setIsBulkExporting(true);
    try {
      const result = await handleExportBulkPayslipsPdf([...selectedIds]);
      if (result.skipped > 0) {
        showSuccess(
          t("payslips.bulkExportPartial", {
            exported: String(result.exported),
            skipped: String(result.skipped),
          }),
        );
      } else {
        showSuccess(
          t("payslips.bulkExportSuccess", {
            exported: String(result.exported),
          }),
        );
      }
    } catch (err) {
      showError(getApiErrorMessage(err, t("payslips.bulkExportFailed")));
    } finally {
      setIsBulkExporting(false);
    }
  }

  async function handleDownloadPdf(payrollId: number) {
    if (downloadingId !== null) return;
    setDownloadingId(payrollId);
    try {
      await handleExportPayrollPayslipPdf(payrollId);
      showSuccess(t("payslips.downloadSuccess"));
    } catch (err) {
      showError(getApiErrorMessage(err, t("payslips.downloadFailed")));
    } finally {
      setDownloadingId(null);
    }
  }

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("payslips.recordsTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payslips.recordsTitle") },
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
        title={t("payslips.recordsTitle")}
        subtitle={t("payslips.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payslips.recordsTitle") },
        ]}
      />

      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        {isLoading && <LoadingSkeleton rows={5} columns={6} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={getApiErrorMessage(error, t("payslips.loadError"))}
            />
          </Box>
        )}

        {!isLoading && !isError && rows.length === 0 && (
          <EmptyState
            title={t("payslips.recordsEmpty")}
            description={t("payslips.recordsEmptyDescription")}
          />
        )}

        {!isLoading && !isError && rows.length > 0 && (
          <>
            {selectedIds.size > 0 && (
              <Toolbar
                sx={{
                  gap: 1,
                  flexWrap: "wrap",
                  px: 2,
                  py: 1,
                  borderBottom: 1,
                  borderColor: "divider",
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {t("adjustment.batchSelectedCount", {
                    count: String(selectedIds.size),
                  })}
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Button size="small" onClick={handleClearSelection}>
                  {t("common.clear")}
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disabled={isBulkExporting}
                  startIcon={
                    isBulkExporting ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : undefined
                  }
                  onClick={handleBulkExport}
                >
                  {t("payslips.exportSelected")}
                </Button>
              </Toolbar>
            )}
            <TableRegion labelId={tableTitleId}>
              <Table sx={{ minWidth: { xs: 600, sm: 850 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={allPageSelected}
                        indeterminate={!allPageSelected && somePageSelected}
                        disabled={selectablePageIds.length === 0}
                        onChange={handleToggleAll}
                        slotProps={{
                          input: {
                            "aria-label": allPageSelected
                              ? t("payslips.deselectAll")
                              : t("payslips.selectAll"),
                          },
                        }}
                      />
                    </TableCell>
                    <TableCell>{t("payroll.employee")}</TableCell>
                    <TableCell>{t("payroll.period")}</TableCell>
                    <TableCell align="right">{t("payroll.grossSalary")}</TableCell>
                    <TableCell align="right">{t("payroll.netSalary")}</TableCell>
                    <TableCell align="right">{t("payroll.status")}</TableCell>
                    <TableCell sx={{ width: 110 }} align="right">
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((payroll) => {
                    const isPaid = payroll.status === PayrollStatus.Paid;

                    return (
                      <TableRow
                        key={payroll.id}
                        hover
                        sx={{
                          cursor: "pointer",
                          "&:hover": { backgroundColor: "action.hover" },
                        }}
                        {...rowKeyboardProps(() => {
                          if (isPaid) navigate(`/payroll/${payroll.id}/payslip`);
                        })}
                        onClick={() => {
                          if (isPaid) navigate(`/payroll/${payroll.id}/payslip`);
                        }}
                      >
                        <TableCell
                          padding="checkbox"
                          onClick={(event) => event.stopPropagation()}
                          onKeyDown={(event) => event.stopPropagation()}
                        >
                          <Checkbox
                            color="primary"
                            checked={selectedIds.has(payroll.id)}
                            disabled={!isPaid || isBulkExporting}
                            onChange={() => handleToggleRow(payroll.id)}
                            slotProps={{
                              input: {
                                "aria-label": t("payslips.selectRow", {
                                  name: payroll.employeeName,
                                }),
                              },
                            }}
                          />
                        </TableCell>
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
                            {isPaid && (
                              <>
                                <Tooltip title={t("payslips.view")}>
                                  <IconButton
                                    size="small"
                                    aria-label={t("payslips.view")}
                                    onClick={() =>
                                      navigate(`/payroll/${payroll.id}/payslip`)
                                    }
                                    sx={{ color: "text.secondary" }}
                                  >
                                    <Visibility fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title={t("payslips.downloadPdf")}>
                                  <IconButton
                                    size="small"
                                    aria-label={t("payslips.downloadPdf")}
                                    aria-busy={downloadingId === payroll.id}
                                    disabled={downloadingId !== null}
                                    onClick={() => handleDownloadPdf(payroll.id)}
                                    sx={{ color: "error.main" }}
                                  >
                                    {downloadingId === payroll.id ? (
                                      <CircularProgress size={18} />
                                    ) : (
                                      <PictureAsPdf fontSize="small" />
                                    )}
                                  </IconButton>
                                </Tooltip>
                              </>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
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

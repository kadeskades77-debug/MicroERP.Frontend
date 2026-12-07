import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import { Box, CircularProgress, IconButton, Table, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDate, formatNumber, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, EmptyState, LoadingSkeleton, PageError, PageHeader, PageShell, SectionCard, StatusBadge, TableRegion } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { triggerDownload } from "../../../utils/downloadUtils";
import { useAuthStore } from "../../auth/store/authStore";
import { exportMyPayslipPdf } from "../api/myPayslipsApi";
import { useMyPayslips } from "../hooks/useMyPayslips";
import { MONTH_NAMES, getPayrollStatusKey, getPayrollStatusVariant } from "../utils/payrollUtils";
import { normalizePayrollStatus } from "../utils/payrollEnums";

export function MyPayslipsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { showError, showSuccess } = useSnackbar();
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.myPayslips);

  const payslips = useMyPayslips(canView);

  const rows = payslips.data ?? [];

  async function handleDownload(payrollId: number) {
    if (downloadingId !== null) return;
    setDownloadingId(payrollId);
    try {
      const blob = await exportMyPayslipPdf(payrollId);
      triggerDownload(blob, `Payslip-${payrollId}.pdf`);
      showSuccess(t("myPayslips.downloadSuccess"));
    } catch (error) {
      showError(getApiErrorMessage(error, t("myPayslips.downloadFailed")));
    } finally {
      setDownloadingId(null);
    }
  }

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("myPayslips.title")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("myPayslips.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("myPayslips.title")}
        subtitle={t("myPayslips.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("myPayslips.title") },
        ]}
      />

      <SectionCard title={t("myPayslips.recordsTitle")} titleComponent="h2" noPadding>
        {payslips.isLoading && <LoadingSkeleton rows={5} columns={6} />}

        {payslips.isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={getApiErrorMessage(payslips.error, t("myPayslips.loadError"))} />
          </Box>
        )}

        {payslips.isSuccess && rows.length === 0 && (
          <EmptyState title={t("myPayslips.recordsEmpty")} description={t("myPayslips.recordsEmptyDescription")} />
        )}

        {payslips.isSuccess && rows.length > 0 && (
          <TableRegion label={t("myPayslips.recordsTitle")}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t("myPayslips.period")}</TableCell>
                  <TableCell>{t("myPayslips.dates")}</TableCell>
                  <TableCell align="right">{t("payroll.grossSalary")}</TableCell>
                  <TableCell align="right">{t("payroll.netSalary")}</TableCell>
                  <TableCell>{t("myPayslips.paidOn")}</TableCell>
                  <TableCell>{t("myPayslips.status")}</TableCell>
                  <TableCell align="right">{t("myPayslips.actions")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((payslip) => {
                  const status = normalizePayrollStatus(payslip.status);
                  const statusKey = getPayrollStatusKey(status);
                  const monthKey =
                    payslip.month >= 1 && payslip.month <= 12
                      ? MONTH_NAMES[payslip.month - 1]
                      : undefined;

                  return (
                    <TableRow key={payslip.payrollId}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {monthKey ? t(monthKey) : payslip.month} {payslip.year}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {formatDate(payslip.startDate)} – {formatDate(payslip.endDate)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {formatNumber(payslip.grossSalary)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                          {formatNumber(payslip.netSalary)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {payslip.paidOn ? formatDate(payslip.paidOn) : "-"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {statusKey && (
                          <StatusBadge label={t(statusKey)} variant={getPayrollStatusVariant(status)} size="small" />
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                          <Tooltip title={t("myPayslips.view")}>
                            <IconButton
                              size="small"
                              aria-label={t("myPayslips.view")}
                              onClick={() => navigate(`/my-payslips/${payslip.payrollId}`)}
                            >
                              <VisibilityOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={t("myPayslips.downloadPdf")}>
                            <span>
                              <IconButton
                                size="small"
                                aria-label={t("myPayslips.downloadPdf")}
                                onClick={() => handleDownload(payslip.payrollId)}
                                disabled={downloadingId !== null}
                              >
                                {downloadingId === payslip.payrollId ? (
                                  <CircularProgress size={16} />
                                ) : (
                                  <PictureAsPdf fontSize="small" />
                                )}
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </SectionCard>
    </PageShell>
  );
}

import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import ArrowBackOutlined from "@mui/icons-material/ArrowBackOutlined";
import { Box, Button, Card, CircularProgress, Divider, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { useId, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { isAxiosError } from "axios";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDate, formatNumber, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, DetailRow, LoadingSkeleton, PageError, PageHeader, PageShell, StatusBadge, TableRegion } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { triggerDownload } from "../../../utils/downloadUtils";
import { useAuthStore } from "../../auth/store/authStore";
import { exportMyPayslipPdf } from "../api/myPayslipsApi";
import { useMyPayslip } from "../hooks/useMyPayslips";
import { MONTH_NAMES, getPayrollStatusKey, getPayrollStatusVariant } from "../utils/payrollUtils";
import {
  isDeductionComponentType,
  normalizePayrollStatus,
} from "../utils/payrollEnums";

export function MyPayslipPage() {
  const { payrollId: payrollIdParam } = useParams<{ payrollId: string }>();
  const payrollId = Number(payrollIdParam);

  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { showError, showSuccess } = useSnackbar();
  const earningsTitleId = useId();
  const deductionsTitleId = useId();
  const [exporting, setExporting] = useState(false);

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.myPayslips);

  const { data: payslip, isLoading, isError, error } = useMyPayslip(payrollId, canView);

  const isNotFound =
    isError && isAxiosError(error) && error.response?.status === 404;

  async function handleDownloadPdf() {
    if (exporting || !payslip) return;
    setExporting(true);
    try {
      const blob = await exportMyPayslipPdf(payrollId);
      triggerDownload(blob, `Payslip-${payslip.payrollId}.pdf`);
      showSuccess(t("myPayslips.downloadSuccess"));
    } catch (downloadError) {
      showError(getApiErrorMessage(downloadError, t("myPayslips.downloadFailed")));
    } finally {
      setExporting(false);
    }
  }

  if (!canView) {
    return (
      <PageShell width="narrow" sx={{ mx: "auto" }}>
        <PageHeader
          title={t("myPayslips.title")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("myPayslips.title"), to: "/my-payslips" },
            { label: t("payroll.payslip") },
          ]}
        />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  const monthKey =
    payslip && payslip.month >= 1 && payslip.month <= 12
      ? MONTH_NAMES[payslip.month - 1]
      : undefined;
  const status = payslip ? normalizePayrollStatus(payslip.status) : null;
  const statusKey = getPayrollStatusKey(status);

  return (
    <PageShell width="narrow" sx={{ mx: "auto" }}>
      <PageHeader
        title={t("payroll.payslip")}
        subtitle={
          payslip
            ? `${monthKey ? t(monthKey) : payslip.month} ${payslip.year}`
            : undefined
        }
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("myPayslips.title"), to: "/my-payslips" },
          { label: t("payroll.payslip") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              color="error"
              size="small"
              aria-busy={exporting}
              startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdf />}
              onClick={handleDownloadPdf}
              disabled={exporting || !payslip}
            >
              {t("myPayslips.downloadPdf")}
            </Button>
            <Button
              variant="outlined"
              startIcon={<ArrowBackOutlined />}
              onClick={() => navigate("/my-payslips")}
            >
              {t("myPayslips.backToList")}
            </Button>
          </Box>
        }
      />

      {isLoading && <LoadingSkeleton rows={3} columns={4} />}

      {isNotFound && (
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <Box sx={{ p: 4, textAlign: "center" }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
              {t("myPayslips.unavailable")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
              {t("myPayslips.unavailableDescription")}
            </Typography>
            <Button variant="outlined" onClick={() => navigate("/my-payslips")}>
              {t("myPayslips.backToList")}
            </Button>
          </Box>
        </Card>
      )}

      {isError && !isNotFound && (
        <Box sx={{ p: 3 }}>
          <PageError message={getApiErrorMessage(error, t("myPayslips.detailLoadError"))} />
        </Box>
      )}

      {isLoading === false && !isError && payslip && (
        <Card
          elevation={0}
          sx={{
            border: 1,
            borderColor: "divider",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              p: 4,
              textAlign: "center",
              borderBottom: 1,
              borderColor: "divider",
              backgroundColor: "action.hover",
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
              {t("payroll.payslip")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {monthKey ? t(monthKey) : payslip.month} {payslip.year}
            </Typography>
            {statusKey && (
              <Box sx={{ mt: 1.5, display: "flex", justifyContent: "center" }}>
                <StatusBadge label={t(statusKey)} variant={getPayrollStatusVariant(status)} size="small" />
              </Box>
            )}
          </Box>

          <Box sx={{ p: 4 }}>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.5, mb: 3 }}>
              <DetailRow label={t("payroll.employee")} value={payslip.employeeName} />
              <DetailRow label={t("payroll.department")} value={payslip.department} />
              <DetailRow
                label={t("payroll.period")}
                value={`${formatDate(payslip.startDate)} – ${formatDate(payslip.endDate)}`}
              />
              <DetailRow
                label={t("myPayslips.paidOn")}
                value={payslip.paidOn ? formatDate(payslip.paidOn) : "-"}
              />
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 2 }}>
              {t("myPayslips.summaryTitle")}
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.5, mb: 3 }}>
              <DetailRow label={t("payroll.grossSalary")} value={formatNumber(payslip.grossSalary)} />
              <DetailRow label={t("payroll.totalAllowances")} value={formatNumber(payslip.totalAllowances)} />
              <DetailRow label={t("payroll.totalOvertime")} value={formatNumber(payslip.totalOvertime)} />
              <DetailRow label={t("payroll.totalDeductions")} value={formatNumber(payslip.totalDeductions)} />
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography id={earningsTitleId} variant="h6" sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 2 }}>
              {t("payroll.earnings")}
            </Typography>
            <TableRegion labelId={earningsTitleId} sx={{ mb: 3 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("payroll.itemName")}</TableCell>
                    <TableCell align="right">{t("payroll.itemAmount")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {payslip.items
                    .filter((item) => !isDeductionComponentType(item.type))
                    .map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Typography variant="body2">{item.itemName}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                            +{formatNumber(item.amount)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  {payslip.items.filter((item) => !isDeductionComponentType(item.type)).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={2}>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {t("myPayslips.noEarnings")}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableRegion>

            <Divider sx={{ my: 2 }} />

            <Typography id={deductionsTitleId} variant="h6" sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 2 }}>
              {t("payroll.deductions")}
            </Typography>
            <TableRegion labelId={deductionsTitleId} sx={{ mb: 3 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("payroll.itemName")}</TableCell>
                    <TableCell align="right">{t("payroll.itemAmount")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {payslip.items
                    .filter((item) => isDeductionComponentType(item.type))
                    .map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Typography variant="body2">{item.itemName}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ color: "error.main", fontVariantNumeric: "tabular-nums" }}>
                            {formatNumber(item.amount)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  {payslip.items.filter((item) => isDeductionComponentType(item.type)).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={2}>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {t("payroll.noDeductions")}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableRegion>

            <Divider sx={{ my: 2 }} />

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                p: 2.5,
                borderRadius: 2,
                backgroundColor: "action.hover",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {t("payroll.netSalary")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "primary.main" }}>
                {formatNumber(payslip.netSalary)}
              </Typography>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 2 }}>
              {t("payroll.paymentInfo")}
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.5 }}>
              <DetailRow label={t("payroll.bankName")} value={payslip.bankName ?? "-"} />
              <DetailRow label={t("payroll.bankAccount")} value={payslip.bankAccountNumber ?? "-"} />
              <DetailRow label={t("myPayslips.iban")} value={payslip.iban ?? "-"} />
            </Box>
          </Box>
        </Card>
      )}
    </PageShell>
  );
}

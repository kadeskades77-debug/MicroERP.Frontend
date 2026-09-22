import { useState } from "react";

import CheckCircle from "@mui/icons-material/CheckCircle";
import Payments from "@mui/icons-material/Payments";
import Visibility from "@mui/icons-material/Visibility";
import {
  Box,
  Card,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  StatusBadge,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { usePayrollsByPeriod } from "../hooks/usePayrollsByPeriod";
import { useApprovePayroll } from "../hooks/useApprovePayroll";
import { usePayPayroll } from "../hooks/usePayPayroll";
import { PayrollStatus } from "../types/payroll.types";
import { PAYROLL_STATUS_KEYS, getPayrollStatusVariant } from "../utils/payrollUtils";

export function PayrollListPage() {
  const { periodId } = useParams<{ periodId: string }>();
  const id = Number(periodId);

  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);
  const canApprove = hasPermission(currentUser?.permissions, permissions.payroll.approvalApprove);
  const canPay = hasPermission(currentUser?.permissions, permissions.payroll.paymentPay);

  const { data, isLoading, isError, error } = usePayrollsByPeriod(id);
  const approveMutation = useApprovePayroll();
  const payMutation = usePayPayroll();

  const payrolls = data?.data ?? [];

  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState<{ id: number; name: string } | null>(null);

  function handleApprove() {
    if (selectedPayroll === null) return;
    approveMutation.mutate(selectedPayroll.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("payroll.approveSuccess"));
          setApproveDialogOpen(false);
          setSelectedPayroll(null);
        } else {
          showError(result.message || t("payroll.approveError"));
        }
      },
      onError: () => showError(t("payroll.approveError")),
    });
  }

  function handlePay() {
    if (selectedPayroll === null) return;
    payMutation.mutate(selectedPayroll.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("payroll.paySuccess"));
          setPayDialogOpen(false);
          setSelectedPayroll(null);
        } else {
          showError(result.message || t("payroll.payError"));
        }
      },
      onError: () => showError(t("payroll.payError")),
    });
  }

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("payroll.periodPayrolls")}
          subtitle={t("payroll.periodPayrollsSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payroll.periodsTitle"), to: "/payroll/periods" },
            { label: t("payroll.periodPayrolls") },
          ]}
        />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <Box sx={{ py: 8, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("common.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("common.noPermission")}
            </Typography>
          </Box>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("payroll.periodPayrolls")}
        subtitle={t("payroll.periodPayrollsSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payroll.periodsTitle"), to: "/payroll/periods" },
          { label: t("payroll.periodPayrolls") },
        ]}
      />

      {isLoading && <LoadingSkeleton rows={5} columns={7} />}

      {isError && (
        <Box sx={{ p: 3 }}>
          <PageError message={error?.message ?? t("payroll.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && payrolls.length === 0 && (
        <EmptyState
          title={t("payroll.noPayrolls")}
          description={t("payroll.noPayrollsDescription")}
        />
      )}

      {!isLoading && !isError && payrolls.length > 0 && (
        <Card
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: { xs: 700, sm: 1000 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("payroll.employee")}</TableCell>
                  <TableCell align="right">{t("payroll.grossSalary")}</TableCell>
                  <TableCell align="right">{t("payroll.totalAllowances")}</TableCell>
                  <TableCell align="right">{t("payroll.totalOvertime")}</TableCell>
                  <TableCell align="right">{t("payroll.totalDeductions")}</TableCell>
                  <TableCell align="right">{t("payroll.netSalary")}</TableCell>
                  <TableCell align="right">{t("payroll.status")}</TableCell>
                  <TableCell sx={{ width: 120 }} align="right">
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {payrolls.map((payroll) => (
                  <TableRow
                    key={payroll.id}
                    hover
                    sx={{
                      cursor: "pointer",
                      "&:hover": { backgroundColor: "action.hover" },
                    }}
                    onClick={() => navigate(`/payroll/${payroll.id}`)}
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {payroll.employeeName}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}
                      >
                        {payroll.grossSalary.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary", fontVariantNumeric: "tabular-nums" }}
                      >
                        {payroll.totalAllowances.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary", fontVariantNumeric: "tabular-nums" }}
                      >
                        {payroll.totalOvertime.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary", fontVariantNumeric: "tabular-nums" }}
                      >
                        {payroll.totalDeductions.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
                      >
                        {payroll.netSalary.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <StatusBadge
                        label={t(PAYROLL_STATUS_KEYS[payroll.status] ?? "payroll.statusDraft")}
                        variant={getPayrollStatusVariant(payroll.status)}
                      />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                        <Tooltip title={t("common.view")}>
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/payroll/${payroll.id}`)}
                            sx={{ color: "text.secondary" }}
                          >
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {canApprove && payroll.status === PayrollStatus.Calculated && (
                          <Tooltip title={t("payroll.approve")}>
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedPayroll({ id: payroll.id, name: payroll.employeeName });
                                setApproveDialogOpen(true);
                              }}
                              sx={{ color: "warning.main" }}
                            >
                              <CheckCircle fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {canPay && payroll.status === PayrollStatus.Approved && (
                          <Tooltip title={t("payroll.pay")}>
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedPayroll({ id: payroll.id, name: payroll.employeeName });
                                setPayDialogOpen(true);
                              }}
                              sx={{ color: "success.main" }}
                            >
                              <Payments fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      <ConfirmDialog
        open={approveDialogOpen}
        title={t("payroll.approveTitle")}
        message={t("payroll.approveMessage")}
        itemName={selectedPayroll?.name}
        confirmLabel={t("payroll.approve")}
        confirmColor="warning"
        loading={approveMutation.isPending}
        onConfirm={handleApprove}
        onCancel={() => {
          setApproveDialogOpen(false);
          setSelectedPayroll(null);
        }}
      />

      <ConfirmDialog
        open={payDialogOpen}
        title={t("payroll.payTitle")}
        message={t("payroll.payMessage")}
        itemName={selectedPayroll?.name}
        confirmLabel={t("payroll.pay")}
        confirmColor="success"
        loading={payMutation.isPending}
        onConfirm={handlePay}
        onCancel={() => {
          setPayDialogOpen(false);
          setSelectedPayroll(null);
        }}
      />
    </Box>
  );
}

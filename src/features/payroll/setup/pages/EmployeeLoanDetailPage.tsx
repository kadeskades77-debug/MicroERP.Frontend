import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  ConfirmDialog,
  DetailRow,
  PageHeader,
  PageLoading,
  SectionCard,
} from "../../../../components";
import {
  cancelEmployeeLoan,
  getEmployeeLoan,
  resumeEmployeeLoan,
  suspendEmployeeLoan,
} from "../api/employeeLoanApi";
import { useLoanInstallments } from "../hooks/useLoanInstallments";
import { employeeLoanKeys } from "../query-keys";
import {
  cancelLoanSchema,
  suspendLoanSchema,
  type CancelLoanFormData,
  type SuspendLoanFormData,
} from "../schemas/employeeLoanSchema";
import {
  EmployeeLoanDto,
  EmployeeLoanInstallmentDto,
  LoanInstallmentStatus,
  LoanStatus,
} from "../types/employeeLoan.types";

const STATUS_LABELS: Record<number, string> = {
  [LoanStatus.Active]: "loan.statusActive",
  [LoanStatus.Completed]: "loan.statusCompleted",
  [LoanStatus.Suspended]: "loan.statusSuspended",
  [LoanStatus.Cancelled]: "loan.statusCancelled",
};

const STATUS_COLORS: Record<number, "success" | "info" | "warning" | "error"> = {
  [LoanStatus.Active]: "success",
  [LoanStatus.Completed]: "info",
  [LoanStatus.Suspended]: "warning",
  [LoanStatus.Cancelled]: "error",
};

const INSTALLMENT_STATUS_LABELS: Record<number, string> = {
  [LoanInstallmentStatus.Pending]: "loan.installmentPending",
  [LoanInstallmentStatus.Applied]: "loan.installmentApplied",
  [LoanInstallmentStatus.Paid]: "loan.installmentPaid",
  [LoanInstallmentStatus.Skipped]: "loan.installmentSkipped",
  [LoanInstallmentStatus.Cancelled]: "loan.installmentCancelled",
};

const INSTALLMENT_STATUS_COLORS: Record<number, "default" | "info" | "success" | "warning" | "error"> = {
  [LoanInstallmentStatus.Pending]: "default",
  [LoanInstallmentStatus.Applied]: "info",
  [LoanInstallmentStatus.Paid]: "success",
  [LoanInstallmentStatus.Skipped]: "warning",
  [LoanInstallmentStatus.Cancelled]: "error",
};

export function EmployeeLoanDetailPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { currentUser } = useAuthStore();
  const queryClient = useQueryClient();
  const { id } = useParams<{ id: string }>();

  const loanId = Number(id);

  const [loan, setLoan] = useState<EmployeeLoanDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [suspendDialogOpen, setSuspendDialogOpen] = useState(false);
  const [resumeDialogOpen, setResumeDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: installments, isLoading: installmentsLoading } =
    useLoanInstallments(loanId);

  const canSuspend = hasPermission(
    currentUser?.permissions,
    permissions.payrollLoan.suspend,
  );
  const canResume = hasPermission(
    currentUser?.permissions,
    permissions.payrollLoan.resume,
  );
  const canCancel = hasPermission(
    currentUser?.permissions,
    permissions.payrollLoan.cancel,
  );

  const suspendSchema = useMemo(() => suspendLoanSchema(t), [t]);
  const cancelSchema = useMemo(() => cancelLoanSchema(t), [t]);

  const {
    register: registerSuspend,
    handleSubmit: handleSubmitSuspend,
    formState: { errors: suspendErrors },
    reset: resetSuspend,
  } = useForm<SuspendLoanFormData>({
    resolver: zodResolver(suspendSchema),
  });

  const {
    register: registerCancel,
    handleSubmit: handleSubmitCancel,
    formState: { errors: cancelErrors },
    reset: resetCancel,
  } = useForm<CancelLoanFormData>({
    resolver: zodResolver(cancelSchema),
  });

  useEffect(() => {
    if (!loanId) return;

    getEmployeeLoan(loanId)
      .then((result) => {
        if (result.success && result.data) {
          setLoan(result.data);
        } else {
          setLoadError(result.message || t("loan.loadError"));
        }
      })
      .catch(() => {
        setLoadError(t("loan.loadError"));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [loanId, t]);

  async function handleSuspend(data: SuspendLoanFormData) {
    setIsSubmitting(true);
    try {
      const result = await suspendEmployeeLoan(loanId, data);
      if (result.success) {
        showSuccess(t("loan.suspendSuccess"));
        setSuspendDialogOpen(false);
        resetSuspend();
        void queryClient.invalidateQueries({
          queryKey: employeeLoanKeys.installments(loanId),
        });
        const updated = await getEmployeeLoan(loanId);
        if (updated.data) setLoan(updated.data);
      } else {
        showError(result.message || t("loan.suspendError"));
      }
    } catch {
      showError(t("loan.suspendError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResume() {
    setIsSubmitting(true);
    try {
      const result = await resumeEmployeeLoan(loanId);
      if (result.success) {
        showSuccess(t("loan.resumeSuccess"));
        setResumeDialogOpen(false);
        void queryClient.invalidateQueries({
          queryKey: employeeLoanKeys.installments(loanId),
        });
        const updated = await getEmployeeLoan(loanId);
        if (updated.data) setLoan(updated.data);
      } else {
        showError(result.message || t("loan.resumeError"));
      }
    } catch {
      showError(t("loan.resumeError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCancel(data: CancelLoanFormData) {
    setIsSubmitting(true);
    try {
      const result = await cancelEmployeeLoan(loanId, data);
      if (result.success) {
        showSuccess(t("loan.cancelSuccess"));
        setCancelDialogOpen(false);
        resetCancel();
        void queryClient.invalidateQueries({
          queryKey: employeeLoanKeys.installments(loanId),
        });
        const updated = await getEmployeeLoan(loanId);
        if (updated.data) setLoan(updated.data);
      } else {
        showError(result.message || t("loan.cancelError"));
      }
    } catch {
      showError(t("loan.cancelError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return <PageLoading message={t("common.loading")} />;
  }

  if (loadError || !loan) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("loan.detailTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("loan.title"), to: "/payroll/loans" },
            { label: t("loan.detailTitle") },
          ]}
        />
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          {loadError || t("loan.loadError")}
        </Alert>
      </Box>
    );
  }

  const isActive = loan.status === LoanStatus.Active;
  const isSuspended = loan.status === LoanStatus.Suspended;
  const isTerminal =
    loan.status === LoanStatus.Completed ||
    loan.status === LoanStatus.Cancelled;

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={t("loan.detailTitle")}
        subtitle={loan.title}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("loan.title"), to: "/payroll/loans" },
          { label: loan.title },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1 }}>
            {isActive && canSuspend && (
              <Button
                variant="outlined"
                color="warning"
                onClick={() => setSuspendDialogOpen(true)}
              >
                {t("loan.suspend")}
              </Button>
            )}
            {isSuspended && canResume && (
              <Button
                variant="outlined"
                color="success"
                onClick={() => setResumeDialogOpen(true)}
              >
                {t("loan.resume")}
              </Button>
            )}
            {!isTerminal && canCancel && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setCancelDialogOpen(true)}
              >
                {t("loan.cancel")}
              </Button>
            )}
          </Box>
        }
      />

      <SectionCard title={t("loan.loanInformation")} sx={{ mb: 3 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("loan.employee")} value={loan.employeeName} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("loan.status")}
              value={
                <Chip
                  label={t(STATUS_LABELS[loan.status] ?? "")}
                  color={STATUS_COLORS[loan.status] ?? "default"}
                  size="small"
                  variant="outlined"
                />
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("loan.totalAmount")}
              value={loan.totalAmount.toLocaleString()}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("loan.paidAmount")}
              value={loan.paidAmount.toLocaleString()}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("loan.remainingAmount")}
              value={loan.remainingAmount.toLocaleString()}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("loan.monthlyDeduction")}
              value={loan.monthlyDeduction.toLocaleString()}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("loan.installments")}
              value={String(loan.numberOfInstallments)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("loan.startDate")}
              value={new Date(loan.startDate).toLocaleDateString()}
            />
          </Grid>
          {loan.notes && (
            <Grid size={{ xs: 12 }}>
              <DetailRow label={t("loan.notes")} value={loan.notes} />
            </Grid>
          )}
        </Grid>
      </SectionCard>

      <SectionCard title={t("loan.installmentSchedule")}>
        {installmentsLoading && (
          <Typography sx={{ p: 3, color: "text.secondary" }}>
            {t("common.loading")}
          </Typography>
        )}

        {!installmentsLoading &&
          (!installments?.data || installments.data.length === 0) && (
            <Typography sx={{ p: 3, color: "text.secondary" }}>
              {t("loan.noInstallments")}
            </Typography>
          )}

        {!installmentsLoading && installments?.data && installments.data.length > 0 && (
          <TableContainer>
            <Table size={isMobile ? "small" : "medium"}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("loan.installmentNumber")}</TableCell>
                  <TableCell>{t("loan.dueDate")}</TableCell>
                  <TableCell>{t("loan.amount")}</TableCell>
                  <TableCell>{t("loan.status")}</TableCell>
                  {!isMobile && (
                    <TableCell>{t("loan.paidAt")}</TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {installments.data.map(
                  (inst: EmployeeLoanInstallmentDto) => (
                    <TableRow key={inst.id}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          #{inst.installmentNumber}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {new Date(inst.dueDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {inst.amount.toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={
                            t(
                              INSTALLMENT_STATUS_LABELS[inst.status] ?? "",
                            )
                          }
                          color={
                            INSTALLMENT_STATUS_COLORS[inst.status] ??
                            "default"
                          }
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      {!isMobile && (
                        <TableCell>
                          {inst.paidAt
                            ? new Date(inst.paidAt).toLocaleDateString()
                            : "—"}
                        </TableCell>
                      )}
                    </TableRow>
                  ),
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </SectionCard>

      <Dialog
        open={suspendDialogOpen}
        onClose={() => setSuspendDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{t("loan.suspendTitle")}</DialogTitle>
        <Divider />
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
            {t("loan.suspendWarning")}
          </Alert>
          <TextField
            label={t("loan.suspendReason")}
            fullWidth
            multiline
            rows={3}
            error={!!suspendErrors.reason}
            helperText={suspendErrors.reason?.message}
            {...registerSuspend("reason")}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSuspendDialogOpen(false)} disabled={isSubmitting}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleSubmitSuspend(handleSuspend)}
            variant="contained"
            color="warning"
            disabled={isSubmitting}
          >
            {isSubmitting ? "..." : t("loan.suspend")}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={resumeDialogOpen}
        title={t("loan.resumeTitle")}
        message={t("loan.resumeMessage")}
        confirmLabel={t("loan.resume")}
        confirmColor="success"
        loading={isSubmitting}
        onConfirm={handleResume}
        onCancel={() => setResumeDialogOpen(false)}
      />

      <Dialog
        open={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{t("loan.cancelTitle")}</DialogTitle>
        <Divider />
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {t("loan.cancelWarning")}
          </Alert>
          <TextField
            label={t("loan.cancelReason")}
            fullWidth
            multiline
            rows={3}
            error={!!cancelErrors.reason}
            helperText={cancelErrors.reason?.message}
            {...registerCancel("reason")}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)} disabled={isSubmitting}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleSubmitCancel(handleCancel)}
            variant="contained"
            color="error"
            disabled={isSubmitting}
          >
            {isSubmitting ? "..." : t("loan.cancel")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

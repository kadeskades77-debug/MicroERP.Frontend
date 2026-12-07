import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import { hasPermission, permissions } from "../../../../app/authorization";
import { formatDate, formatNumber, useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { getApiErrorMessage } from "../../../../services/api/apiError";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  AccessDenied,
  ConfirmDialog,
  DetailRow,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
  TableRegion,
} from "../../../../components";
import {
  approveEarlyRepayment,
  cancelEmployeeLoan,
  createEarlyRepayment,
  resumeEmployeeLoan,
  suspendEmployeeLoan,
} from "../api/employeeLoanApi";
import { useEarlyRepayments } from "../hooks/useEarlyRepayments";
import { useEmployeeLoan } from "../hooks/useEmployeeLoans";
import { useLoanInstallments } from "../hooks/useLoanInstallments";
import { employeeLoanKeys } from "../query-keys";
import { payrollKeys } from "../../query-keys";
import {
  cancelLoanSchema,
  earlyRepaymentSchema,
  suspendLoanSchema,
  type CancelLoanFormData,
  type EarlyRepaymentFormData,
  type SuspendLoanFormData,
} from "../schemas/employeeLoanSchema";
import {
  EarlyRepaymentStatus,
  type EarlyRepaymentDto,
  type EmployeeLoanInstallmentDto,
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
  [LoanInstallmentStatus.PaidEarly]: "loan.installmentPaidEarly",
};

const INSTALLMENT_STATUS_COLORS: Record<
  number,
  "default" | "info" | "success" | "warning" | "error" | "secondary"
> = {
  [LoanInstallmentStatus.Pending]: "default",
  [LoanInstallmentStatus.Applied]: "info",
  [LoanInstallmentStatus.Paid]: "success",
  [LoanInstallmentStatus.Skipped]: "warning",
  [LoanInstallmentStatus.Cancelled]: "error",
  [LoanInstallmentStatus.PaidEarly]: "secondary",
};

const EARLY_REPAYMENT_STATUS_LABELS: Record<number, string> = {
  [EarlyRepaymentStatus.Pending]: "loan.earlyStatusPending",
  [EarlyRepaymentStatus.Approved]: "loan.earlyStatusApproved",
};

const EARLY_REPAYMENT_STATUS_COLORS: Record<
  number,
  "warning" | "success"
> = {
  [EarlyRepaymentStatus.Pending]: "warning",
  [EarlyRepaymentStatus.Approved]: "success",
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
  const isValidLoanId = Number.isFinite(loanId) && loanId > 0;

  const [suspendDialogOpen, setSuspendDialogOpen] = useState(false);
  const [resumeDialogOpen, setResumeDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [earlyDialogOpen, setEarlyDialogOpen] = useState(false);
  const [earlyHistoryOpen, setEarlyHistoryOpen] = useState(false);
  const [approveTarget, setApproveTarget] = useState<EarlyRepaymentDto | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    data: loanResult,
    isPending: loanPending,
    isError: loanIsError,
    error: loanError,
  } = useEmployeeLoan(loanId, isValidLoanId);
  const loan = loanResult?.data ?? null;

  const { data: installments, isLoading: installmentsLoading } =
    useLoanInstallments(loanId);

  const {
    data: earlyRepayments,
    isLoading: earlyLoading,
    isError: earlyIsError,
    error: earlyError,
  } = useEarlyRepayments(loanId);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.payrollLoan.view,
  );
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
  const canCreateEarly = hasPermission(
    currentUser?.permissions,
    permissions.payrollLoan.create,
  );
  const canApproveEarly = hasPermission(
    currentUser?.permissions,
    permissions.payrollLoan.approve,
  );

  const suspendSchema = useMemo(() => suspendLoanSchema(t), [t]);
  const cancelSchema = useMemo(() => cancelLoanSchema(t), [t]);
  const earlySchema = useMemo(() => earlyRepaymentSchema(t), [t]);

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

  const {
    register: registerEarly,
    handleSubmit: handleSubmitEarly,
    formState: { errors: earlyErrors },
    reset: resetEarly,
  } = useForm<EarlyRepaymentFormData>({
    resolver: zodResolver(earlySchema),
  });

  async function handleSuspend(data: SuspendLoanFormData) {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await suspendEmployeeLoan(loanId, data);
      if (result.success) {
        showSuccess(t("loan.suspendSuccess"));
        setSuspendDialogOpen(false);
        resetSuspend();
        void queryClient.invalidateQueries({
          queryKey: employeeLoanKeys.all,
        });
        void queryClient.invalidateQueries({
          queryKey: payrollKeys.auditHistoryRoot(),
        });
      } else {
        showError(result.message || t("loan.suspendError"));
      }
    } catch (error) {
      showError(getApiErrorMessage(error, t("loan.suspendError")));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResume() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await resumeEmployeeLoan(loanId);
      if (result.success) {
        showSuccess(t("loan.resumeSuccess"));
        setResumeDialogOpen(false);
        void queryClient.invalidateQueries({
          queryKey: employeeLoanKeys.all,
        });
        void queryClient.invalidateQueries({
          queryKey: payrollKeys.auditHistoryRoot(),
        });
      } else {
        showError(result.message || t("loan.resumeError"));
      }
    } catch (error) {
      showError(getApiErrorMessage(error, t("loan.resumeError")));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCancel(data: CancelLoanFormData) {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await cancelEmployeeLoan(loanId, data);
      if (result.success) {
        showSuccess(t("loan.cancelSuccess"));
        setCancelDialogOpen(false);
        resetCancel();
        void queryClient.invalidateQueries({
          queryKey: employeeLoanKeys.all,
        });
        void queryClient.invalidateQueries({
          queryKey: payrollKeys.auditHistoryRoot(),
        });
      } else {
        showError(result.message || t("loan.cancelError"));
      }
    } catch (error) {
      showError(getApiErrorMessage(error, t("loan.cancelError")));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCreateEarly(data: EarlyRepaymentFormData) {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await createEarlyRepayment(loanId, {
        amount: data.amount,
      });
      if (result.success) {
        showSuccess(t("loan.earlyRepaymentCreateSuccess"));
        setEarlyDialogOpen(false);
        resetEarly();
        void queryClient.invalidateQueries({
          queryKey: employeeLoanKeys.all,
        });
        void queryClient.invalidateQueries({
          queryKey: payrollKeys.auditHistoryRoot(),
        });
      } else {
        showError(result.message || t("loan.earlyRepaymentCreateError"));
      }
    } catch (error) {
      showError(getApiErrorMessage(error, t("loan.earlyRepaymentCreateError")));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleApproveEarly() {
    if (!approveTarget || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await approveEarlyRepayment(approveTarget.id);
      if (result.success) {
        showSuccess(t("loan.earlyRepaymentApproveSuccess"));
        setApproveTarget(null);
        void queryClient.invalidateQueries({
          queryKey: employeeLoanKeys.all,
        });
        void queryClient.invalidateQueries({
          queryKey: payrollKeys.auditHistoryRoot(),
        });
      } else {
        showError(result.message || t("loan.earlyRepaymentApproveError"));
      }
    } catch (error) {
      showError(getApiErrorMessage(error, t("loan.earlyRepaymentApproveError")));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!canView) {
    return (
      <PageShell width="detail">
        <PageHeader
          title={t("loan.detailTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("loan.title"), to: "/payroll/loans" },
            { label: t("loan.detailTitle") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  if (isValidLoanId && loanPending) {
    return <PageLoading message={t("common.loading")} />;
  }

  if (loanIsError || !loan) {
    const loadMessage = isValidLoanId
      ? getApiErrorMessage(loanError, t("loan.loadError"))
      : t("loan.invalidId");
    return (
      <PageShell width="detail">
        <PageHeader
          title={t("loan.detailTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("loan.title"), to: "/payroll/loans" },
            { label: t("loan.detailTitle") },
          ]}
        />
        <PageError message={loadMessage} />
      </PageShell>
    );
  }

  const isActive = loan.status === LoanStatus.Active;
  const isSuspended = loan.status === LoanStatus.Suspended;
  const isTerminal =
    loan.status === LoanStatus.Completed ||
    loan.status === LoanStatus.Cancelled;

  return (
    <PageShell width="detail">
      <PageHeader
        title={t("loan.detailTitle")}
        subtitle={loan.title}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("loan.title"), to: "/payroll/loans" },
          { label: loan.title },
        ]}
        actions={
          <>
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
          </>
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
                  label={t(
                    (loan.status != null
                      ? STATUS_LABELS[loan.status]
                      : undefined) ?? "loan.statusUnknown",
                  )}
                  color={
                    loan.status != null
                      ? STATUS_COLORS[loan.status] ?? "default"
                      : "default"
                  }
                  size="small"
                  variant="outlined"
                />
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("loan.totalAmount")}
              value={formatNumber(loan.totalAmount)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("loan.paidAmount")}
              value={formatNumber(loan.paidAmount)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("loan.remainingAmount")}
              value={formatNumber(loan.remainingAmount)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("loan.monthlyDeduction")}
              value={formatNumber(loan.installmentAmount)}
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
              value={formatDate(loan.startDate)}
            />
          </Grid>
          {loan.notes && (
            <Grid size={{ xs: 12 }}>
              <DetailRow label={t("loan.notes")} value={loan.notes} />
            </Grid>
          )}
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("loan.earlyRepayments")}
        sx={{ mb: 3 }}
        action={
          isActive && canCreateEarly ? (
            <Button
              variant="contained"
              onClick={() => {
                if (earlyRepayments?.data && earlyRepayments.data.length > 0) {
                  setEarlyHistoryOpen(true);
                } else {
                  setEarlyDialogOpen(true);
                }
              }}
            >
              {t("loan.newEarlyRepayment")}
            </Button>
          ) : undefined
        }
      >
        {earlyLoading && (
          <Typography sx={{ p: 3, color: "text.secondary" }}>
            {t("common.loading")}
          </Typography>
        )}

        {earlyIsError && (
          <Alert severity="error" sx={{ m: 3, borderRadius: 2 }}>
            {getApiErrorMessage(earlyError, t("loan.earlyRepaymentsLoadError"))}
          </Alert>
        )}

        {!earlyLoading &&
          !earlyIsError &&
          (!earlyRepayments?.data || earlyRepayments.data.length === 0) && (
            <Typography sx={{ p: 3, color: "text.secondary" }}>
              {t("loan.noEarlyRepayments")}
            </Typography>
          )}

        {!earlyLoading &&
          !earlyIsError &&
          earlyRepayments?.data &&
          earlyRepayments.data.length > 0 && (
            <TableRegion label={t("loan.earlyRepayments")}>
              <Table size={isMobile ? "small" : "medium"}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("loan.amount")}</TableCell>
                    <TableCell>{t("loan.status")}</TableCell>
                    <TableCell>{t("loan.requestedOn")}</TableCell>
                    {!isMobile && (
                      <TableCell>{t("loan.approvedOn")}</TableCell>
                    )}
                    {canApproveEarly && (
                      <TableCell>{t("common.actions")}</TableCell>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {earlyRepayments.data.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatNumber(request.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={t(
                            (request.status != null
                              ? EARLY_REPAYMENT_STATUS_LABELS[request.status]
                              : undefined) ?? "loan.statusUnknown",
                          )}
                          color={
                            request.status != null
                              ? EARLY_REPAYMENT_STATUS_COLORS[
                                  request.status
                                ] ?? "default"
                              : "default"
                          }
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{formatDate(request.createdOn)}</TableCell>
                      {!isMobile && (
                        <TableCell>
                          {request.approvedAt
                            ? formatDate(request.approvedAt)
                            : t("common.notAvailable")}
                        </TableCell>
                      )}
                      {canApproveEarly && (
                        <TableCell>
                          {request.status === EarlyRepaymentStatus.Pending && (
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              onClick={() => setApproveTarget(request)}
                            >
                              {t("common.approve")}
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
          )}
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
          <TableRegion label={t("loan.installmentSchedule")}>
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
                        {formatDate(inst.dueDate)}
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatNumber(inst.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={
                            t(
                              inst.status != null
                                ? INSTALLMENT_STATUS_LABELS[inst.status] ?? ""
                                : "",
                            )
                          }
                          color={
                            inst.status != null
                              ? INSTALLMENT_STATUS_COLORS[inst.status] ??
                                "default"
                              : "default"
                          }
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      {!isMobile && (
                        <TableCell>
                          {inst.paidAt
                            ? formatDate(inst.paidAt)
                            : t("common.notAvailable")}
                        </TableCell>
                      )}
                    </TableRow>
                  ),
                )}
              </TableBody>
            </Table>
          </TableRegion>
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
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("loan.suspend")
            )}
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
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("loan.cancel")
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={earlyHistoryOpen}
        onClose={() => setEarlyHistoryOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{t("loan.earlyRepaymentHistoryTitle")}</DialogTitle>
        <Divider />
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
            {t("loan.earlyRepaymentHistoryWarning", {
              count: String(earlyRepayments?.data?.length ?? 0),
            })}
          </Alert>
          {earlyRepayments?.data && earlyRepayments.data.length > 0 && (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t("loan.amount")}</TableCell>
                  <TableCell>{t("loan.status")}</TableCell>
                  <TableCell>{t("loan.requestedOn")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {earlyRepayments.data.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {formatNumber(request.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={t(
                          (request.status != null
                            ? EARLY_REPAYMENT_STATUS_LABELS[request.status]
                            : undefined) ?? "loan.statusUnknown",
                        )}
                        color={
                          request.status != null
                            ? EARLY_REPAYMENT_STATUS_COLORS[
                                request.status
                              ] ?? "default"
                            : "default"
                        }
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>{formatDate(request.createdOn)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEarlyHistoryOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setEarlyHistoryOpen(false);
              setEarlyDialogOpen(true);
            }}
          >
            {t("loan.earlyRepaymentHistoryContinue")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={earlyDialogOpen}
        onClose={() => setEarlyDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{t("loan.earlyRepaymentCreateTitle")}</DialogTitle>
        <Divider />
        <DialogContent>
          <TextField
            label={t("loan.amount")}
            type="number"
            fullWidth
            disabled={isSubmitting}
            error={!!earlyErrors.amount}
            helperText={
              earlyErrors.amount?.message ?? t("loan.earlyAmountHint")
            }
            slotProps={{ htmlInput: { min: 1, step: "1" } }}
            {...registerEarly("amount", { valueAsNumber: true })}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setEarlyDialogOpen(false)}
            disabled={isSubmitting}
          >
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleSubmitEarly(handleCreateEarly)}
            variant="contained"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("loan.earlyRepaymentCreate")
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={approveTarget != null}
        title={t("loan.earlyRepaymentApproveTitle")}
        message={t("loan.earlyRepaymentApproveMessage")}
        confirmLabel={t("common.approve")}
        confirmColor="success"
        loading={isSubmitting}
        onConfirm={handleApproveEarly}
        onCancel={() => setApproveTarget(null)}
      />
    </PageShell>
  );
}

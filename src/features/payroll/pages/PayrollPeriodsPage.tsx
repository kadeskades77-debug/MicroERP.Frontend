import { useState } from "react";

import Add from "@mui/icons-material/Add";
import CheckCircle from "@mui/icons-material/CheckCircle";
import Delete from "@mui/icons-material/Delete";
import Edit from "@mui/icons-material/Edit";
import Lock from "@mui/icons-material/Lock";
import Payments from "@mui/icons-material/Payments";
import PlayArrow from "@mui/icons-material/PlayArrow";
import RateReview from "@mui/icons-material/RateReview";
import Visibility from "@mui/icons-material/Visibility";
import {
  Box,
  Button,
  Card,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";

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
import { usePayrollPeriods } from "../hooks/usePayrollPeriods";
import { useCreatePayrollPeriod } from "../hooks/useCreatePayrollPeriod";
import { useDeletePayrollPeriod } from "../hooks/useDeletePayrollPeriod";
import { useGeneratePayroll } from "../hooks/useGeneratePayroll";
import { useApprovePayrollPeriod } from "../hooks/useApprovePayrollPeriod";
import { usePayPayrollPeriod } from "../hooks/usePayPayrollPeriod";
import { useClosePayrollPeriod } from "../hooks/useClosePayrollPeriod";
import { useUpdatePayrollPeriod } from "../hooks/useUpdatePayrollPeriod";
import { usePayrollValidation } from "../hooks/usePayrollValidation";
import { PreCheckDialog } from "../components/PreCheckDialog";
import { createPayrollPeriodSchema } from "../schemas/payrollPeriodSchemas";
import type { CreatePayrollPeriodFormData } from "../schemas/payrollPeriodSchemas";
import { PayrollPeriodStatus } from "../types/payroll.types";
import {
  MONTH_NAMES,
  getPeriodStatusVariant,
} from "../utils/payrollUtils";

export function PayrollPeriodsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);
  const canCreate = hasPermission(currentUser?.permissions, permissions.payroll.create);
  const canUpdate = hasPermission(currentUser?.permissions, permissions.payroll.update);
  const canDelete = hasPermission(currentUser?.permissions, permissions.payroll.delete);
  const canApprove = hasPermission(currentUser?.permissions, permissions.payroll.approvalApprove);
  const canPay = hasPermission(currentUser?.permissions, permissions.payroll.paymentPay);

  const { data, isLoading, isError, error } = usePayrollPeriods();
  const createMutation = useCreatePayrollPeriod();
  const deleteMutation = useDeletePayrollPeriod();
  const generateMutation = useGeneratePayroll();
  const approveMutation = useApprovePayrollPeriod();
  const payMutation = usePayPayrollPeriod();
  const closeMutation = useClosePayrollPeriod();
  const updateMutation = useUpdatePayrollPeriod();

  const periods = data?.data ?? [];

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingPeriodId, setEditingPeriodId] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null);
  const [selectedPeriodName, setSelectedPeriodName] = useState("");
  const [preCheckDialogOpen, setPreCheckDialogOpen] = useState(false);
  const [preCheckPeriodId, setPreCheckPeriodId] = useState<number | null>(null);

  const { data: preCheckResult, isLoading: preCheckLoading, error: preCheckError, refetch: refetchPreCheck } =
    usePayrollValidation(preCheckPeriodId);

  const createSchema = createPayrollPeriodSchema(t);
  const {
    register: registerCreate,
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    formState: { errors: createErrors },
  } = useForm<CreatePayrollPeriodFormData>({
    resolver: zodResolver(createSchema),
  });

  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    formState: { errors: editErrors },
    setValue: setEditValue,
  } = useForm<{ startDate: string; endDate: string }>({
    resolver: zodResolver(
      createPayrollPeriodSchema(t).pick({ startDate: true, endDate: true }),
    ),
  });

  function openCreateDialog() {
    resetCreate({ year: new Date().getFullYear(), month: new Date().getMonth() + 1, startDate: "", endDate: "" });
    setCreateDialogOpen(true);
  }

  function openPreCheckDialog(period: { id: number; year: number; month: number }) {
    setPreCheckPeriodId(period.id);
    setPreCheckDialogOpen(true);
  }

  function openEditDialog(period: { id: number; startDate: string; endDate: string }) {
    setEditingPeriodId(period.id);
    setEditValue("startDate", period.startDate);
    setEditValue("endDate", period.endDate);
    setEditDialogOpen(true);
  }

  function handleCreateSubmit(data: CreatePayrollPeriodFormData) {
    createMutation.mutate(data, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("payroll.periodCreateSuccess"));
          setCreateDialogOpen(false);
          resetCreate();
        } else {
          showError(result.message || t("payroll.periodCreateError"));
        }
      },
      onError: () => showError(t("payroll.periodCreateError")),
    });
  }

  function handleEditSubmit(data: { startDate: string; endDate: string }) {
    if (editingPeriodId === null) return;
    updateMutation.mutate(
      { periodId: editingPeriodId, data },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("payroll.periodUpdateSuccess"));
            setEditDialogOpen(false);
            setEditingPeriodId(null);
          } else {
            showError(result.message || t("payroll.periodUpdateError"));
          }
        },
        onError: () => showError(t("payroll.periodUpdateError")),
      },
    );
  }

  function handleDelete() {
    if (selectedPeriodId === null) return;
    deleteMutation.mutate(selectedPeriodId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("payroll.periodDeleteSuccess"));
          setDeleteDialogOpen(false);
          setSelectedPeriodId(null);
        } else {
          showError(result.message || t("payroll.periodDeleteError"));
        }
      },
      onError: () => showError(t("payroll.periodDeleteError")),
    });
  }

  function handleGenerate() {
    if (selectedPeriodId === null) return;
    generateMutation.mutate(selectedPeriodId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("payroll.generateSuccess"));
          setGenerateDialogOpen(false);
          setSelectedPeriodId(null);
        } else {
          showError(result.message || t("payroll.generateError"));
        }
      },
      onError: () => showError(t("payroll.generateError")),
    });
  }

  function handleApprove() {
    if (selectedPeriodId === null) return;
    approveMutation.mutate(selectedPeriodId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("payroll.approvePeriodSuccess"));
          setApproveDialogOpen(false);
          setSelectedPeriodId(null);
        } else {
          showError(result.message || t("payroll.approvePeriodError"));
        }
      },
      onError: () => showError(t("payroll.approvePeriodError")),
    });
  }

  function handlePay() {
    if (selectedPeriodId === null) return;
    payMutation.mutate(selectedPeriodId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("payroll.payPeriodSuccess"));
          setPayDialogOpen(false);
          setSelectedPeriodId(null);
        } else {
          showError(result.message || t("payroll.payPeriodError"));
        }
      },
      onError: () => showError(t("payroll.payPeriodError")),
    });
  }

  function handleClose() {
    if (selectedPeriodId === null) return;
    closeMutation.mutate(selectedPeriodId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("payroll.closePeriodSuccess"));
          setCloseDialogOpen(false);
          setSelectedPeriodId(null);
        } else {
          showError(result.message || t("payroll.closePeriodError"));
        }
      },
      onError: () => showError(t("payroll.closePeriodError")),
    });
  }

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("payroll.periodsTitle")}
          subtitle={t("payroll.periodsSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payroll.periodsTitle") },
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
        title={t("payroll.periodsTitle")}
        subtitle={t("payroll.periodsSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payroll.periodsTitle") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={openCreateDialog}
            >
              {t("payroll.createPeriod")}
            </Button>
          ) : undefined
        }
      />

      {isLoading && <LoadingSkeleton rows={5} columns={5} />}

      {isError && (
        <Box sx={{ p: 3 }}>
          <PageError message={error?.message ?? t("payroll.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && periods.length === 0 && (
        <EmptyState
          title={t("payroll.noPeriods")}
          description={t("payroll.noPeriodsDescription")}
          action={
            canCreate ? (
              <Button variant="contained" onClick={openCreateDialog}>
                {t("payroll.createPeriod")}
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && periods.length > 0 && (
        <Card
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: { xs: 600, sm: 800 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("payroll.year")}</TableCell>
                  <TableCell>{t("payroll.month")}</TableCell>
                  <TableCell>{t("payroll.startDate")}</TableCell>
                  <TableCell>{t("payroll.endDate")}</TableCell>
                  <TableCell align="right">{t("payroll.status")}</TableCell>
                  <TableCell sx={{ width: 140 }} align="right">
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {periods.map((period) => {
                  return (
                    <TableRow
                      key={period.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                      onClick={() => navigate(`/payroll/periods/${period.id}`)}
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {period.year}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {t(MONTH_NAMES[period.month - 1])}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {period.startDate}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {period.endDate}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <StatusBadge
                          label={t(
                            period.status === PayrollPeriodStatus.Open
                              ? "payroll.periodOpen"
                              : "payroll.periodClosed",
                          )}
                          variant={getPeriodStatusVariant(period.status)}
                        />
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                          <Tooltip title={t("common.view")}>
                            <IconButton
                              size="small"
                              onClick={() => navigate(`/payroll/periods/${period.id}`)}
                              sx={{ color: "text.secondary" }}
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                           {period.status === PayrollPeriodStatus.Open && canUpdate && (
                            <Tooltip title={t("common.edit")}>
                              <IconButton
                                size="small"
                                onClick={() => openEditDialog(period)}
                                sx={{ color: "text.secondary" }}
                              >
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {period.status === PayrollPeriodStatus.Open && canView && (
                            <Tooltip title={t("payroll.runPreCheck")}>
                              <IconButton
                                size="small"
                                onClick={() => openPreCheckDialog(period)}
                                sx={{ color: "info.main" }}
                              >
                                <RateReview fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {period.status === PayrollPeriodStatus.Open && canCreate && (
                            <Tooltip title={t("payroll.generate")}>
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedPeriodId(period.id);
                                  setSelectedPeriodName(`${period.year} - ${MONTH_NAMES[period.month - 1]}`);
                                  setGenerateDialogOpen(true);
                                }}
                                sx={{ color: "primary.main" }}
                              >
                                <PlayArrow fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {period.status === PayrollPeriodStatus.Open && canApprove && (
                            <Tooltip title={t("payroll.approvePeriod")}>
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedPeriodId(period.id);
                                  setSelectedPeriodName(`${period.year} - ${MONTH_NAMES[period.month - 1]}`);
                                  setApproveDialogOpen(true);
                                }}
                                sx={{ color: "warning.main" }}
                              >
                                <CheckCircle fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {period.status === PayrollPeriodStatus.Open && canPay && (
                            <Tooltip title={t("payroll.payPeriod")}>
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedPeriodId(period.id);
                                  setSelectedPeriodName(`${period.year} - ${MONTH_NAMES[period.month - 1]}`);
                                  setPayDialogOpen(true);
                                }}
                                sx={{ color: "success.main" }}
                              >
                                <Payments fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {period.status === PayrollPeriodStatus.Open && canUpdate && (
                            <Tooltip title={t("payroll.closePeriod")}>
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedPeriodId(period.id);
                                  setSelectedPeriodName(`${period.year} - ${MONTH_NAMES[period.month - 1]}`);
                                  setCloseDialogOpen(true);
                                }}
                                sx={{ color: "error.main" }}
                              >
                                <Lock fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {period.status === PayrollPeriodStatus.Open && canDelete && (
                            <Tooltip title={t("common.delete")}>
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedPeriodId(period.id);
                                  setSelectedPeriodName(`${period.year} - ${MONTH_NAMES[period.month - 1]}`);
                                  setDeleteDialogOpen(true);
                                }}
                                sx={{ color: "error.main" }}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>{t("payroll.createPeriod")}</DialogTitle>
        <form onSubmit={handleSubmitCreate(handleCreateSubmit)}>
          <DialogContent>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 0.5 }}>
              <TextField
                label={t("payroll.year")}
                type="number"
                fullWidth
                {...registerCreate("year", { valueAsNumber: true })}
                error={!!createErrors.year}
                helperText={createErrors.year?.message}
              />
              <FormControl fullWidth>
                <InputLabel>{t("payroll.month")}</InputLabel>
                <Select
                  label={t("payroll.month")}
                  {...registerCreate("month", { valueAsNumber: true })}
                  error={!!createErrors.month}
                >
                  {MONTH_NAMES.map((key, i) => (
                    <MenuItem key={i + 1} value={i + 1}>
                      {t(key)}
                    </MenuItem>
                  ))}
                </Select>
                {createErrors.month && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.75 }}>
                    {createErrors.month.message}
                  </Typography>
                )}
              </FormControl>
              <TextField
                label={t("payroll.startDate")}
                type="date"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
                {...registerCreate("startDate")}
                error={!!createErrors.startDate}
                helperText={createErrors.startDate?.message}
              />
              <TextField
                label={t("payroll.endDate")}
                type="date"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
                {...registerCreate("endDate")}
                error={!!createErrors.endDate}
                helperText={createErrors.endDate?.message}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setCreateDialogOpen(false)} sx={{ color: "text.secondary" }}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" variant="contained" disabled={createMutation.isPending}>
              {createMutation.isPending ? "..." : t("common.create")}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>{t("payroll.editPeriod")}</DialogTitle>
        <form onSubmit={handleSubmitEdit(handleEditSubmit)}>
          <DialogContent>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 0.5 }}>
              <TextField
                label={t("payroll.startDate")}
                type="date"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
                {...registerEdit("startDate")}
                error={!!editErrors.startDate}
                helperText={editErrors.startDate?.message}
              />
              <TextField
                label={t("payroll.endDate")}
                type="date"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
                {...registerEdit("endDate")}
                error={!!editErrors.endDate}
                helperText={editErrors.endDate?.message}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setEditDialogOpen(false)} sx={{ color: "text.secondary" }}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" variant="contained" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "..." : t("common.save")}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("payroll.deletePeriodTitle")}
        message={t("payroll.deletePeriodMessage")}
        itemName={selectedPeriodName}
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setSelectedPeriodId(null);
          setSelectedPeriodName("");
        }}
      />

      <ConfirmDialog
        open={generateDialogOpen}
        title={t("payroll.generateTitle")}
        message={t("payroll.generateMessage")}
        itemName={selectedPeriodName}
        confirmLabel={t("payroll.generate")}
        confirmColor="primary"
        loading={generateMutation.isPending}
        onConfirm={handleGenerate}
        onCancel={() => {
          setGenerateDialogOpen(false);
          setSelectedPeriodId(null);
          setSelectedPeriodName("");
        }}
      />

      <ConfirmDialog
        open={approveDialogOpen}
        title={t("payroll.approvePeriodTitle")}
        message={t("payroll.approvePeriodMessage")}
        itemName={selectedPeriodName}
        confirmLabel={t("payroll.approvePeriod")}
        confirmColor="warning"
        loading={approveMutation.isPending}
        onConfirm={handleApprove}
        onCancel={() => {
          setApproveDialogOpen(false);
          setSelectedPeriodId(null);
          setSelectedPeriodName("");
        }}
      />

      <ConfirmDialog
        open={payDialogOpen}
        title={t("payroll.payPeriodTitle")}
        message={t("payroll.payPeriodMessage")}
        itemName={selectedPeriodName}
        confirmLabel={t("payroll.payPeriod")}
        confirmColor="success"
        loading={payMutation.isPending}
        onConfirm={handlePay}
        onCancel={() => {
          setPayDialogOpen(false);
          setSelectedPeriodId(null);
          setSelectedPeriodName("");
        }}
      />

      <ConfirmDialog
        open={closeDialogOpen}
        title={t("payroll.closePeriodTitle")}
        message={t("payroll.closePeriodMessage")}
        itemName={selectedPeriodName}
        confirmLabel={t("payroll.closePeriod")}
        confirmColor="warning"
        loading={closeMutation.isPending}
        onConfirm={handleClose}
        onCancel={() => {
          setCloseDialogOpen(false);
          setSelectedPeriodId(null);
          setSelectedPeriodName("");
        }}
      />

      <PreCheckDialog
        open={preCheckDialogOpen}
        periodName={
          preCheckPeriodId
            ? periods.find((p) => p.id === preCheckPeriodId)
              ? `${periods.find((p) => p.id === preCheckPeriodId)!.year} - ${MONTH_NAMES[periods.find((p) => p.id === preCheckPeriodId)!.month - 1]}`
              : ""
            : ""
        }
        result={preCheckResult?.data ?? undefined}
        isLoading={preCheckLoading}
        error={preCheckError}
        onClose={() => {
          setPreCheckDialogOpen(false);
          setPreCheckPeriodId(null);
        }}
        onRetry={() => refetchPreCheck()}
      />
    </Box>
  );
}

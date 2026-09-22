import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Switch,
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
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  SectionCard,
  StatusBadge,
} from "../../../../components";
import {
  createEmployeeSalaryComponent,
  deleteEmployeeSalaryComponent,
  updateEmployeeSalaryComponent,
} from "../api/employeeSalaryComponentApi";
import { useEmployeeSalaryComponents } from "../hooks/useEmployeeSalaryComponents";
import { useSalaryComponents } from "../hooks/useSalaryComponents";
import { employeeSalaryComponentKeys } from "../query-keys";
import {
  createEmployeeSalaryComponentSchema,
  type CreateEmployeeSalaryComponentFormData,
} from "../schemas/employeeSalaryComponentSchema";

const TYPE_LABELS: Record<number, string> = {
  1: "salaryComponent.typeBasic",
  2: "salaryComponent.typeAllowance",
  3: "salaryComponent.typeDeduction",
};

export function EmployeeSalaryComponentsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { currentUser } = useAuthStore();
  const queryClient = useQueryClient();
  const { employeeId: empIdParam } = useParams<{ employeeId: string }>();

  const employeeId = Number(empIdParam);

  const { data: componentsData, isLoading, isError, error } =
    useEmployeeSalaryComponents(employeeId);
  const { data: allComponents } = useSalaryComponents();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [serverError, setServerError] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payroll.create,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.payroll.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.payroll.delete,
  );

  const createSchema = useMemo(
    () => createEmployeeSalaryComponentSchema(t),
    [t],
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateEmployeeSalaryComponentFormData>({
    resolver: zodResolver(createSchema),
  });

  const activeComponents =
    allComponents?.data?.filter((c) => c.id) ?? [];
  const salaryComponents = componentsData?.data ?? [];

  function handleOpenCreate() {
    setEditingId(null);
    setServerError("");
    reset({
      employeeId,
      salaryComponentId: 0,
      effectiveFrom: "",
      effectiveTo: null,
      amount: 0,
      isActiveComponent: true,
    });
    setDialogOpen(true);
  }

  function handleOpenEdit(
    comp: (typeof salaryComponents)[number],
  ) {
    setEditingId(comp.id);
    setServerError("");
    reset({
      employeeId: comp.employeeId,
      salaryComponentId: comp.salaryComponentId,
      effectiveFrom: comp.effectiveFrom.split("T")[0],
      effectiveTo: comp.effectiveTo?.split("T")[0] ?? null,
      amount: comp.amount,
      isActiveComponent: comp.isActiveComponent,
    });
    setDialogOpen(true);
  }

  function handleClose() {
    setDialogOpen(false);
    setEditingId(null);
    setServerError("");
    reset();
  }

  async function onSubmit(
    data: CreateEmployeeSalaryComponentFormData,
  ) {
    setServerError("");
    setIsSubmitting(true);

    try {
      if (editingId) {
        const result = await updateEmployeeSalaryComponent(editingId, {
          effectiveFrom: data.effectiveFrom,
          effectiveTo: data.effectiveTo,
          amount: data.amount,
          isActiveComponent: data.isActiveComponent,
        });
        if (result.success) {
          showSuccess(t("employeeSalaryComponent.updateSuccess"));
          void queryClient.invalidateQueries({
            queryKey: employeeSalaryComponentKeys.byEmployee(employeeId),
          });
          handleClose();
        } else {
          setServerError(result.message);
        }
      } else {
        const result = await createEmployeeSalaryComponent(data);
        if (result.success) {
          showSuccess(t("employeeSalaryComponent.createSuccess"));
          void queryClient.invalidateQueries({
            queryKey: employeeSalaryComponentKeys.byEmployee(employeeId),
          });
          handleClose();
        } else {
          setServerError(result.message);
        }
      }
    } catch {
      setServerError(
        editingId
          ? t("employeeSalaryComponent.updateError")
          : t("employeeSalaryComponent.createError"),
      );
      showError(
        editingId
          ? t("employeeSalaryComponent.updateError")
          : t("employeeSalaryComponent.createError"),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDeleteClick(id: number) {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  }

  async function handleDeleteConfirm() {
    if (!deletingId) return;

    try {
      const result = await deleteEmployeeSalaryComponent(deletingId);
      if (result.success) {
        showSuccess(t("employeeSalaryComponent.deleteSuccess"));
        void queryClient.invalidateQueries({
          queryKey: employeeSalaryComponentKeys.byEmployee(employeeId),
        });
      } else {
        showError(
          result.message || t("employeeSalaryComponent.deleteError"),
        );
      }
    } catch {
      showError(t("employeeSalaryComponent.deleteError"));
    }
    setDeleteDialogOpen(false);
    setDeletingId(null);
  }

  if (!employeeId) {
    return (
      <Box sx={{ maxWidth: 1200 }}>
        <PageHeader
          title={t("employeeSalaryComponent.title")}
          subtitle={t("employeeSalaryComponent.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("employeeSalaryComponent.title") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("employeeSalaryComponent.selectEmployeeFirst")}
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", mb: 3 }}
            >
              {t("employeeSalaryComponent.selectEmployeeFirstDescription")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate("/employees")}
            >
              {t("employeeSalaryComponent.selectEmployee")}
            </Button>
          </Box>
        </SectionCard>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200 }}>
      <PageHeader
        title={t("employeeSalaryComponent.title")}
        subtitle={t("employeeSalaryComponent.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("employee.title"), to: "/employees" },
          { label: `${t("employee.title")} #${employeeId}`, to: `/employees/${employeeId}` },
          { label: t("employeeSalaryComponent.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={handleOpenCreate}
              startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
            >
              {t("employeeSalaryComponent.create")}
            </Button>
          ) : undefined
        }
      />

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        {isLoading && <LoadingSkeleton rows={5} columns={7} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={error?.message ?? t("employeeSalaryComponent.loadError")}
            />
          </Box>
        )}

        {!isLoading && !isError && salaryComponents.length === 0 && (
          <EmptyState
            title={t("employeeSalaryComponent.noComponents")}
            description={t("employeeSalaryComponent.noComponentsDescription")}
            action={
              canCreate ? (
                <Button variant="contained" onClick={handleOpenCreate}>
                  {t("employeeSalaryComponent.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && salaryComponents.length > 0 && (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table
              size={isMobile ? "small" : "medium"}
              sx={{ minWidth: { xs: 600, sm: 800 } }}
            >
              <TableHead>
                <TableRow>
                  <TableCell>{t("employeeSalaryComponent.componentCode")}</TableCell>
                  <TableCell>{t("employeeSalaryComponent.componentName")}</TableCell>
                  {!isMobile && (
                    <TableCell>{t("employeeSalaryComponent.componentType")}</TableCell>
                  )}
                  <TableCell>{t("employeeSalaryComponent.amount")}</TableCell>
                  <TableCell>{t("employeeSalaryComponent.effectiveFrom")}</TableCell>
                  {!isMobile && (
                    <TableCell>{t("employeeSalaryComponent.effectiveTo")}</TableCell>
                  )}
                  <TableCell>{t("employeeSalaryComponent.status")}</TableCell>
                  <TableCell sx={{ textAlign: "end" }}>
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {salaryComponents.map((comp) => (
                  <TableRow key={comp.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {comp.salaryComponentCode}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {comp.salaryComponentName}
                      </Typography>
                    </TableCell>
                    {!isMobile && (
                      <TableCell>
                        <Chip
                          label={t(TYPE_LABELS[comp.salaryComponentType] ?? "")}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                    )}
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {comp.amount.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(comp.effectiveFrom).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    {!isMobile && (
                      <TableCell>
                        <Typography variant="body2">
                          {comp.effectiveTo
                            ? new Date(comp.effectiveTo).toLocaleDateString()
                            : "—"}
                        </Typography>
                      </TableCell>
                    )}
                    <TableCell>
                      <StatusBadge
                        label={
                          comp.isActiveComponent
                            ? t("employeeSalaryComponent.active")
                            : t("employeeSalaryComponent.inactive")
                        }
                        variant={comp.isActiveComponent ? "active" : "default"}
                      />
                    </TableCell>
                    <TableCell sx={{ textAlign: "end" }}>
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                        {canUpdate && (
                          <Button
                            size="small"
                            onClick={() => handleOpenEdit(comp)}
                            sx={{ color: "text.secondary" }}
                          >
                            {t("common.edit")}
                          </Button>
                        )}
                        {canDelete && (
                          <Button
                            size="small"
                            onClick={() => handleDeleteClick(comp.id)}
                            sx={{ color: "error.main" }}
                          >
                            {t("common.delete")}
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <Dialog
        open={dialogOpen}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingId
            ? t("employeeSalaryComponent.editTitle")
            : t("employeeSalaryComponent.createTitle")}
        </DialogTitle>
        <Divider />
        <DialogContent>
          {serverError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {serverError}
            </Alert>
          )}

          <Grid container spacing={2} sx={{ mt: 1 }}>
            {!editingId && (
              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth error={!!errors.salaryComponentId}>
                  <InputLabel>
                    {t("employeeSalaryComponent.selectComponent")}
                  </InputLabel>
                  <Select
                    value={watch("salaryComponentId") ?? ""}
                    label={t("employeeSalaryComponent.selectComponent")}
                    onChange={(e) =>
                      setValue("salaryComponentId", e.target.value as number)
                    }
                  >
                    {activeComponents.map((c) => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.code} — {c.nameEn}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.salaryComponentId && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                      {errors.salaryComponentId.message}
                    </Typography>
                  )}
                </FormControl>
              </Grid>
            )}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("employeeSalaryComponent.effectiveFrom")}
                type="date"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
                error={!!errors.effectiveFrom}
                helperText={errors.effectiveFrom?.message}
                {...register("effectiveFrom")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("employeeSalaryComponent.effectiveTo")}
                type="date"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
                error={!!errors.effectiveTo}
                helperText={errors.effectiveTo?.message}
                {...register("effectiveTo")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("employeeSalaryComponent.amount")}
                type="number"
                fullWidth
                error={!!errors.amount}
                helperText={errors.amount?.message}
                {...register("amount", { valueAsNumber: true })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={<Switch {...register("isActiveComponent")} />}
                label={t("employeeSalaryComponent.isActive")}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={isSubmitting}>{t("common.cancel")}</Button>
          <Button onClick={handleSubmit(onSubmit)} variant="contained" disabled={isSubmitting}>
            {isSubmitting ? "..." : t("common.save")}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("employeeSalaryComponent.deleteTitle")}
        message={t("employeeSalaryComponent.deleteMessage")}
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={isSubmitting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setDeletingId(null);
        }}
      />
    </Box>
  );
}

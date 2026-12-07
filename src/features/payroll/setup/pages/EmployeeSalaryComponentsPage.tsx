import {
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
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import { hasPermission, permissions } from "../../../../app/authorization";
import { formatDate, formatNumber, useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  AccessDenied,
  ConfirmDialog,
  EmptyState,
  FormError,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  SectionCard,
  StatusBadge,
  TableRegion,
} from "../../../../components";
import { getApiErrorMessage } from "../../../../services/api/apiError";
import {
  createEmployeeSalaryComponent,
  updateEmployeeSalaryComponent,
} from "../api/employeeSalaryComponentApi";
import { useDeleteEmployeeSalaryComponent } from "../hooks/useDeleteEmployeeSalaryComponent";
import { useEmployeeSalaryComponents } from "../hooks/useEmployeeSalaryComponents";
import { useSalaryComponents } from "../hooks/useSalaryComponents";
import { employeeSalaryComponentKeys } from "../query-keys";
import { payrollKeys } from "../../query-keys";
import {
  createEmployeeSalaryComponentSchema,
  type CreateEmployeeSalaryComponentFormData,
} from "../schemas/employeeSalaryComponentSchema";
import type { SalaryComponentDto } from "../types/salaryComponent.types";
import { SalaryComponentType } from "../types/salaryComponent.types";
import { normalizeSalaryComponentType } from "../../utils/payrollEnums";

const TYPE_LABELS: Record<number, string> = {
  [SalaryComponentType.Basic]: "salaryComponent.typeBasic",
  [SalaryComponentType.Allowance]: "salaryComponent.typeAllowance",
  [SalaryComponentType.Deduction]: "salaryComponent.typeDeduction",
};

interface ComponentDisplay {
  code: string;
  name: string;
  typeLabelKey: string | null;
}

// Verified backend constant (SalaryComponentCodes.Basic). BASIC is
// identified by the component code from the loaded definitions list,
// never by localized display names or guessed text.
const BASIC_COMPONENT_CODE = "BASIC";

type DeleteBlockReason = "basic" | "unresolved" | null;

/**
 * Fail closed: deletion is blocked whenever a row's component identity
 * cannot be reliably resolved — definitions still loading, the
 * definitions query failed, or the definition is missing from the list.
 * Only a successfully resolved, non-BASIC definition allows deletion.
 * This is UI-level protection, not a security boundary.
 */
function getDeleteBlockReason(
  comp: { salaryComponentId: number },
  lookup: Map<number, SalaryComponentDto>,
  definitionsLoaded: boolean,
): DeleteBlockReason {
  if (!definitionsLoaded) return "unresolved";

  const definition = lookup.get(comp.salaryComponentId);
  if (!definition) return "unresolved";

  return definition.code === BASIC_COMPONENT_CODE ? "basic" : null;
}

/**
 * The employee-salary-component payload only carries `componentName`
 * (the Arabic name). Code and type are resolved from the already-loaded
 * `SalaryComponents` list, keyed by `salaryComponentId`. Missing entries
 * degrade to safe fallbacks instead of empty labels.
 */
function resolveComponentDisplay(
  comp: {
    salaryComponentId: number;
    componentName: string;
  },
  lookup: Map<number, SalaryComponentDto>,
  language: string,
): ComponentDisplay {
  const definition = lookup.get(comp.salaryComponentId);

  if (!definition) {
    return {
      code: "—",
      name: comp.componentName || "—",
      typeLabelKey: null,
    };
  }

  const type = normalizeSalaryComponentType(definition.type);

  return {
    code: definition.code || "—",
    name:
      (language === "ar" ? definition.nameAr : definition.nameEn) ||
      definition.nameEn ||
      definition.nameAr ||
      comp.componentName ||
      "—",
    typeLabelKey: type != null ? (TYPE_LABELS[type] ?? null) : null,
  };
}

export function EmployeeSalaryComponentsPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { showError, showSuccess, showSnackbar } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const tableTitleId = useId();
  const { currentUser } = useAuthStore();
  const queryClient = useQueryClient();
  const { employeeId: empIdParam } = useParams<{ employeeId: string }>();

  const employeeId = Number(empIdParam);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.payroll.view,
  );

  const { data: componentsData, isLoading, isError, error } =
    useEmployeeSalaryComponents(employeeId);
  const {
    data: allComponents,
    isSuccess: definitionsLoaded,
  } = useSalaryComponents(canView);

  const salaryComponents = componentsData?.data ?? [];
  const activeComponents = allComponents?.data?.filter((c) => c.id) ?? [];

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

  const createSchema = useMemo(() => {
    // In edit mode, validation tolerates the row's own stored values
    // (legacy rows may carry amount 0 or inverted dates) so that a pure
    // reactivation is never blocked; any *edited* value must satisfy the
    // strict rules.
    const row =
      editingId != null
        ? salaryComponents.find((c) => c.id === editingId)
        : undefined;

    return createEmployeeSalaryComponentSchema(
      t,
      row
        ? {
            amount: row.amount,
            effectiveFrom: row.effectiveFrom.split("T")[0],
            effectiveTo: row.effectiveTo?.split("T")[0] ?? null,
          }
        : null,
    );
  }, [t, editingId, salaryComponents]);

  const deleteEmployeeSalaryComponentMutation =
    useDeleteEmployeeSalaryComponent(employeeId);

  const componentLookup = useMemo(() => {
    const lookup = new Map<number, SalaryComponentDto>();
    for (const component of allComponents?.data ?? []) {
      lookup.set(component.id, component);
    }
    return lookup;
  }, [allComponents]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateEmployeeSalaryComponentFormData>({
    resolver: zodResolver(createSchema),
  });

  const watchSalaryComponentId = useWatch({
    control,
    name: "salaryComponentId",
  });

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
    if (isSubmitting) return;
    setServerError("");
    setIsSubmitting(true);

    // The backend update service only applies non-null values and the
    // create DTO is `DateOnly?`. An empty date input must never travel
    // as "" — serialize it as null so the existing date is preserved.
    const effectiveTo = data.effectiveTo ? data.effectiveTo : null;

    try {
      if (editingId) {
        const result = await updateEmployeeSalaryComponent(editingId, {
          effectiveFrom: data.effectiveFrom,
          effectiveTo,
          amount: data.amount,
          isActiveComponent: data.isActiveComponent,
        });
        if (result.success) {
          showSuccess(t("employeeSalaryComponent.updateSuccess"));
          void queryClient.invalidateQueries({
            queryKey: employeeSalaryComponentKeys.byEmployee(employeeId),
          });
          void queryClient.invalidateQueries({
            queryKey: payrollKeys.auditHistoryRoot(),
          });
          handleClose();
        } else {
          setServerError(
            result.message || t("employeeSalaryComponent.updateError"),
          );
        }
      } else {
        // The backend enforces a unique (employee, component) index that
        // includes inactive rows. A duplicate POST would fail with a
        // generic server error, so intercept it here: an existing
        // inactive row is routed through the edit (PUT) flow for
        // reactivation, and an active duplicate is rejected with a
        // localized message.
        const existing = salaryComponents.find(
          (c) => c.salaryComponentId === data.salaryComponentId,
        );
        if (existing) {
          if (!existing.isActiveComponent && canUpdate) {
            // Reactivation requires the PUT contract, so only route into
            // the edit flow when the user holds the update permission.
            handleClose();
            handleOpenEdit(existing);
            showSnackbar(
              t("employeeSalaryComponent.existingInactive"),
              "info",
            );
            return;
          }
          setServerError(
            existing.isActiveComponent
              ? t("employeeSalaryComponent.duplicateActive")
              : t("employeeSalaryComponent.existingInactive"),
          );
          return;
        }

        const result = await createEmployeeSalaryComponent({
          ...data,
          effectiveTo,
        });
        if (result.success) {
          showSuccess(t("employeeSalaryComponent.createSuccess"));
          void queryClient.invalidateQueries({
            queryKey: employeeSalaryComponentKeys.byEmployee(employeeId),
          });
          void queryClient.invalidateQueries({
            queryKey: payrollKeys.auditHistoryRoot(),
          });
          handleClose();
        } else {
          setServerError(
            result.message || t("employeeSalaryComponent.createError"),
          );
        }
      }
    } catch (requestError) {
      // Axios throws on HTTP 400 (e.g. duplicate active component), so
      // surface the backend message when it carries one.
      const message = getApiErrorMessage(
        requestError,
        editingId
          ? t("employeeSalaryComponent.updateError")
          : t("employeeSalaryComponent.createError"),
      );
      setServerError(message);
      showError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDeleteClick(id: number) {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!deletingId) return;

    // Defense in depth (fail closed): never issue the deactivation
    // request for the BASIC component, for a row whose identity cannot
    // be resolved, or for a stale/missing row — even if the dialog was
    // opened through an unexpected path.
    const target = salaryComponents.find((c) => c.id === deletingId);
    const blockReason: DeleteBlockReason = target
      ? getDeleteBlockReason(target, componentLookup, definitionsLoaded)
      : "unresolved";
    if (blockReason) {
      setDeleteDialogOpen(false);
      setDeletingId(null);
      showError(
        blockReason === "basic"
          ? t("employeeSalaryComponent.basicDeleteProtected")
          : t("employeeSalaryComponent.deleteUnavailable"),
      );
      return;
    }

    const id = deletingId;

    deleteEmployeeSalaryComponentMutation.mutate(id, {
      onSuccess: () => {
        showSuccess(t("employeeSalaryComponent.deleteSuccess"));
      },
      onError: (requestError) => {
        showError(
          getApiErrorMessage(
            requestError,
            t("employeeSalaryComponent.deleteError"),
          ),
        );
      },
      onSettled: () => {
        setDeleteDialogOpen(false);
        setDeletingId(null);
      },
    });
  }

  if (!canView) {
    return (
      <PageShell maxWidth={1200}>
        <PageHeader
          title={t("employeeSalaryComponent.title")}
          subtitle={t("employeeSalaryComponent.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("employeeSalaryComponent.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  if (!(employeeId > 0)) {
    return (
      <PageShell maxWidth={1200}>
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
      </PageShell>
    );
  }

  return (
    <PageShell maxWidth={1200}>
      <PageHeader
        titleId={tableTitleId}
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
              // The duplicate interception in onSubmit inspects the loaded
              // employee list; block creation while that list is loading
              // or failed so a stale/empty list cannot bypass it.
              disabled={isLoading || isError}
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
          <TableRegion labelId={tableTitleId}>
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
                {salaryComponents.map((comp) => {
                  const display = resolveComponentDisplay(
                    comp,
                    componentLookup,
                    language,
                  );
                  const deleteBlockReason = getDeleteBlockReason(
                    comp,
                    componentLookup,
                    definitionsLoaded,
                  );

                  return (
                    <TableRow key={comp.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {display.code}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {display.name}
                        </Typography>
                      </TableCell>
                      {!isMobile && (
                        <TableCell>
                          {display.typeLabelKey ? (
                            <Chip
                              label={t(display.typeLabelKey)}
                              size="small"
                              variant="outlined"
                            />
                          ) : (
                            <Typography variant="body2" sx={{ color: "text.secondary" }}>
                              —
                            </Typography>
                          )}
                        </TableCell>
                      )}
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatNumber(comp.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatDate(comp.effectiveFrom)}
                        </Typography>
                      </TableCell>
                      {!isMobile && (
                        <TableCell>
                          <Typography variant="body2">
                            {comp.effectiveTo
                              ? formatDate(comp.effectiveTo)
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
                            <Tooltip
                              title={
                                deleteBlockReason === "basic"
                                  ? t(
                                      "employeeSalaryComponent.basicDeleteProtected",
                                    )
                                  : deleteBlockReason === "unresolved"
                                    ? t(
                                        "employeeSalaryComponent.deleteUnavailable",
                                      )
                                    : ""
                              }
                            >
                              <span>
                                <Button
                                  size="small"
                                  disabled={deleteBlockReason != null}
                                  onClick={() =>
                                    handleDeleteClick(comp.id)
                                  }
                                  sx={{ color: "error.main" }}
                                >
                                  {t("common.delete")}
                                </Button>
                              </span>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableRegion>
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
          {serverError && <FormError message={serverError} />}

          <Grid container spacing={2} sx={{ mt: 1 }}>
            {!editingId && (
              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth error={!!errors.salaryComponentId}>
                  <InputLabel>
                    {t("employeeSalaryComponent.selectComponent")}
                  </InputLabel>
                  <Select
                    value={watchSalaryComponentId ?? ""}
                    label={t("employeeSalaryComponent.selectComponent")}
                    onChange={(e) =>
                      setValue("salaryComponentId", e.target.value as number)
                    }
                  >
                    {activeComponents.map((c) => {
                      const assignedActive = salaryComponents.some(
                        (row) =>
                          row.salaryComponentId === c.id &&
                          row.isActiveComponent,
                      );
                      return (
                        <MenuItem
                          key={c.id}
                          value={c.id}
                          disabled={assignedActive}
                        >
                          {c.code} —{" "}
                          {(language === "ar" ? c.nameAr : c.nameEn) ||
                            c.nameEn ||
                            c.nameAr}
                        </MenuItem>
                      );
                    })}
                  </Select>
                  {errors.salaryComponentId && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, ms: 1.5 }}>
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
                helperText={
                  errors.effectiveTo?.message ??
                  (editingId
                    ? t("employeeSalaryComponent.effectiveToHint")
                    : "")
                }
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
            {/* The backend create operation always stores the component
                as active, so the active/inactive switch is only shown in
                edit mode where the PUT contract honors it (including
                reactivation of a deactivated row). */}
            {editingId != null && (
              <Grid size={{ xs: 12 }}>
                <FormControlLabel
                  control={<Switch {...register("isActiveComponent")} />}
                  label={t("employeeSalaryComponent.isActive")}
                />
              </Grid>
            )}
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
        loading={deleteEmployeeSalaryComponentMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setDeletingId(null);
        }}
      />
    </PageShell>
  );
}

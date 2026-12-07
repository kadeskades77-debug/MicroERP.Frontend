import { zodResolver } from "@hookform/resolvers/zod";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { useId, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import {
  hasPermission,
  permissions,
  useHasPermission,
} from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  FormError,
  PageHeader,
  PageShell,
  SectionCard,
} from "../../../../components";
import { getApiErrorMessage } from "../../../../services/api/apiError";
import { useAuthStore } from "../../../auth/store/authStore";
import { useEmployeeLookup } from "../../../employee/hooks/useEmployeeLookup";
import { usePayrollPeriods } from "../../hooks/usePayrollPeriods";
import { PayrollPeriodStatus } from "../../types/payroll.types";
import { createPayrollAdjustmentBatch } from "../api/payrollAdjustmentApi";
import { useSalaryComponents } from "../hooks/useSalaryComponents";
import {
  createBatchAdjustmentSchema,
  type CreateBatchAdjustmentFormData,
} from "../schemas/payrollAdjustmentSchema";
import type {
  BatchAdjustmentResultDto,
  CreatePayrollAdjustmentForAllEmployeesDto,
} from "../types/payrollAdjustment.types";
import {
  AdjustmentType,
  PayrollAdjustmentTargetingMode,
} from "../types/payrollAdjustment.types";

export function BatchAdjustmentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [result, setResult] = useState<BatchAdjustmentResultDto | null>(null);
  const confirmTitleId = useId();
  const confirmDescriptionId = useId();
  const [formData, setFormData] =
    useState<CreateBatchAdjustmentFormData | null>(null);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payroll.create,
  );
  const canViewEmployees = useHasPermission(permissions.employee.view);

  const {
    data: periods,
    isLoading: periodsLoading,
    isError: periodsError,
  } = usePayrollPeriods({ enabled: canCreate });
  const { data: components } = useSalaryComponents(canCreate);
  const {
    data: employeeLookup,
    isLoading: employeesLoading,
    isError: employeesError,
  } = useEmployeeLookup();

  const employees = employeeLookup?.data ?? [];

  const openPeriods = useMemo(
    () =>
      (periods?.data ?? []).filter(
        (period) => period.status === PayrollPeriodStatus.Open,
      ),
    [periods],
  );

  const schema = useMemo(() => createBatchAdjustmentSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CreateBatchAdjustmentFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      targetingMode: PayrollAdjustmentTargetingMode.SelectedEmployees,
      employeeIds: [],
      payrollPeriodId: 0,
      salaryComponentId: null,
      type: AdjustmentType.Bonus,
      title: "",
      notes: "",
      amount: 0,
    },
  });

  const watchType = useWatch({ control, name: "type" });
  const watchPayrollPeriodId = useWatch({
    control,
    name: "payrollPeriodId",
  });
  const watchSalaryComponentId = useWatch({
    control,
    name: "salaryComponentId",
  });
  const watchTargetingMode = useWatch({
    control,
    name: "targetingMode",
  });
  const watchEmployeeIds = useWatch({ control, name: "employeeIds" });

  const isSelectedMode =
    watchTargetingMode ===
    PayrollAdjustmentTargetingMode.SelectedEmployees;
  const employeeSelectionBlocked = isSelectedMode && !canViewEmployees;

  const employeeHelperText =
    errors.employeeIds?.message ??
    (employeesError
      ? t("adjustment.employeeLoadError")
      : !employeesLoading && employees.length === 0
        ? t("adjustment.noEmployees")
        : undefined);

  const employeeNoOptionsText = employeesError
    ? t("adjustment.employeeLoadError")
    : t("adjustment.noEmployees");

  const confirmMessage =
    formData &&
    formData.targetingMode ===
      PayrollAdjustmentTargetingMode.SelectedEmployees
      ? t("adjustment.batchConfirmSelectedMessage", {
          count: String(formData.employeeIds.length),
        })
      : t("adjustment.batchConfirmMessage");

  function employeeLookupText(employeeId: number): string {
    return (
      employees.find((employee) => Number(employee.value) === employeeId)
        ?.text ?? String(employeeId)
    );
  }

  function handleTargetingModeChange(value: string) {
    setValue(
      "targetingMode",
      Number(value) as PayrollAdjustmentTargetingMode,
      { shouldValidate: true },
    );
  }

  function onSubmit(data: CreateBatchAdjustmentFormData) {
    if (employeeSelectionBlocked) return;

    setServerError("");
    setFormData(data);
    setConfirmOpen(true);
  }

  async function handleConfirmBatch() {
    if (!formData || isSubmitting) return;

    setServerError("");
    setIsSubmitting(true);
    setConfirmOpen(false);

    const request: CreatePayrollAdjustmentForAllEmployeesDto = {
      payrollPeriodId: formData.payrollPeriodId,
      salaryComponentId: formData.salaryComponentId,
      type: formData.type,
      title: formData.title,
      notes: formData.notes,
      amount: formData.amount,
      targetingMode: formData.targetingMode,
      employeeIds:
        formData.targetingMode ===
        PayrollAdjustmentTargetingMode.SelectedEmployees
          ? formData.employeeIds
          : [],
    };

    try {
      const response = await createPayrollAdjustmentBatch(request);

      if (response.success && response.data) {
        setResult(response.data);
        showSuccess(
          t("adjustment.batchSuccess", {
            count: String(response.data.createdCount),
          }),
        );
      } else {
        setServerError(response.message || t("adjustment.batchError"));
      }
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        t("adjustment.batchError"),
      );
      setServerError(message);
      showError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!canCreate) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("adjustment.batchCreate")}
          subtitle={t("adjustment.batchInformation")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("adjustment.title"), to: "/payroll/adjustments" },
            { label: t("adjustment.batchCreate") },
          ]}
        />
        <AccessDenied action={
          <Button
            variant="contained"
            onClick={() => navigate("/payroll/adjustments")}
          >
            {t("common.back")}
          </Button>
        } />
      </PageShell>
    );
  }

  return (
    <PageShell width="form">
      <PageHeader
        title={t("adjustment.batchCreate")}
        subtitle={t("adjustment.batchInformation")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("adjustment.title"), to: "/payroll/adjustments" },
          { label: t("adjustment.batchCreate") },
        ]}
      />

      {result && (
        <SectionCard title={t("adjustment.batchResult")} sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ mb: 1.5 }}>
            {t("adjustment.batchSuccess", {
              count: String(result.createdCount),
            })}
          </Typography>

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 2,
              mb: 2,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              <strong>{result.requestedCount}</strong>
              {" — "}
              {t("adjustment.batchResultRequested")}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>{result.createdCount}</strong>
              {" — "}
              {t("adjustment.batchResultCreated")}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>{result.skippedDuplicateCount}</strong>
              {" — "}
              {t("adjustment.batchResultSkipped")}
            </Typography>
          </Box>

          {result.skipped.length > 0 ? (
            <>
              <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                {t("adjustment.batchSkippedListTitle")}
              </Typography>
              <List dense sx={{ py: 0 }}>
                {result.skipped.map((item) => (
                  <ListItem key={item.employeeId} sx={{ px: 0 }}>
                    <ListItemText
                      primary={employeeLookupText(item.employeeId)}
                      secondary={item.reason}
                    />
                  </ListItem>
                ))}
              </List>
            </>
          ) : (
            <Typography variant="body2" color="text.secondary">
              {t("adjustment.batchNoSkipped")}
            </Typography>
          )}

          {result.created.length > 0 && (
            <>
              <Typography
                variant="subtitle2"
                sx={{ mt: 1.5, mb: 0.5 }}
              >
                {t("adjustment.batchCreatedListTitle")}
              </Typography>
              <List dense sx={{ py: 0 }}>
                {result.created.map((item) => (
                  <ListItem key={item.id} sx={{ px: 0 }}>
                    <ListItemText
                      primary={
                        item.employeeName || String(item.employeeId)
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </>
          )}

          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              mt: 2,
            }}
          >
            <Button
              variant="outlined"
              onClick={() => navigate("/payroll/adjustments")}
              sx={{ color: "text.secondary" }}
            >
              {t("adjustment.title")}
            </Button>
          </Box>
        </SectionCard>
      )}

      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {serverError && <FormError message={serverError} />}

        <SectionCard
          title={t("adjustment.batchTargetingMode")}
          sx={{ mb: 3 }}
        >
          <FormControl
            component="fieldset"
            error={!!errors.targetingMode}
            disabled={isSubmitting}
            fullWidth
          >
            <RadioGroup
              aria-label={t("adjustment.batchTargetingMode")}
              name="batch-targeting-mode"
              value={watchTargetingMode}
              onChange={(_event, value) =>
                handleTargetingModeChange(value)
              }
            >
              <FormControlLabel
                value={PayrollAdjustmentTargetingMode.SelectedEmployees}
                control={<Radio />}
                label={t("adjustment.batchTargetingSelected")}
              />
              <FormControlLabel
                value={
                  PayrollAdjustmentTargetingMode.AllActiveEmployees
                }
                control={<Radio />}
                label={t("adjustment.batchTargetingAllActive")}
              />
            </RadioGroup>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              {isSelectedMode
                ? t("adjustment.batchTargetingSelectedHint")
                : t("adjustment.batchTargetingAllActiveHint")}
            </Typography>
            {errors.targetingMode && (
              <Typography
                variant="caption"
                color="error"
                sx={{ mt: 0.5 }}
              >
                {errors.targetingMode.message}
              </Typography>
            )}
          </FormControl>
        </SectionCard>

        {isSelectedMode && (
          <SectionCard
            title={t("adjustment.batchEmployeeSelection")}
            sx={{ mb: 3 }}
          >
            {!canViewEmployees && (
              <Typography
                variant="body2"
                color="error"
                sx={{ mb: 2 }}
                role="alert"
              >
                {t("adjustment.batchEmployeePermissionNeeded")}
              </Typography>
            )}

            <Controller
              name="employeeIds"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  multiple
                  options={employees}
                  disableCloseOnSelect
                  getOptionLabel={(option) => option.text}
                  isOptionEqualToValue={(option, value) =>
                    Number(option.value) === Number(value.value)
                  }
                  value={employees.filter((employee) =>
                    field.value.includes(Number(employee.value)),
                  )}
                  onChange={(_event, newValue) =>
                    field.onChange(
                      newValue.map((option) => Number(option.value)),
                    )
                  }
                  loading={employeesLoading}
                  disabled={isSubmitting || !canViewEmployees}
                  noOptionsText={employeeNoOptionsText}
                  loadingText={t("common.loading")}
                  renderValue={(tagValue, getItemProps) =>
                    tagValue.map((option, index) => (
                      <Chip
                        {...getItemProps({ index })}
                        key={index}
                        label={option.text}
                        size="small"
                      />
                    ))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={t("adjustment.employee")}
                      error={!!errors.employeeIds}
                      helperText={employeeHelperText}
                      placeholder={t("common.search")}
                    />
                  )}
                />
              )}
            />

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 1, display: "block" }}
              role="status"
            >
              {t("adjustment.batchSelectedCount", {
                count: String(watchEmployeeIds.length),
              })}
            </Typography>
          </SectionCard>
        )}

        <SectionCard
          title={t("adjustment.payrollPeriod")}
          sx={{ mb: 3 }}
        >
          {periodsLoading ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                minHeight: 56,
              }}
            >
              <CircularProgress size={20} />
              <Typography variant="body2" color="text.secondary">
                {t("common.loading")}
              </Typography>
            </Box>
          ) : periodsError ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                minHeight: 56,
                justifyContent: "center",
              }}
            >
              <Typography variant="body2" color="error" role="alert">
                {t("adjustment.periodLoadError")}
              </Typography>
              {errors.payrollPeriodId && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5 }}
                >
                  {errors.payrollPeriodId.message}
                </Typography>
              )}
            </Box>
          ) : openPeriods.length === 0 ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                minHeight: 56,
                justifyContent: "center",
              }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
                role="status"
              >
                {t("adjustment.noOpenPeriods")}
              </Typography>
              {errors.payrollPeriodId && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5 }}
                >
                  {errors.payrollPeriodId.message}
                </Typography>
              )}
            </Box>
          ) : (
            <FormControl fullWidth error={!!errors.payrollPeriodId}>
              <InputLabel>
                {t("adjustment.payrollPeriod")}
              </InputLabel>
              <Select
                value={watchPayrollPeriodId ?? ""}
                label={t("adjustment.payrollPeriod")}
                onChange={(e) =>
                  setValue("payrollPeriodId", Number(e.target.value))
                }
                disabled={isSubmitting}
              >
                {openPeriods.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.year}/{String(p.month).padStart(2, "0")}
                  </MenuItem>
                ))}
              </Select>
              {errors.payrollPeriodId && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5, ms: 1.5 }}
                >
                  {errors.payrollPeriodId.message}
                </Typography>
              )}
            </FormControl>
          )}
        </SectionCard>

        <SectionCard
          title={t("adjustment.adjustmentInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.salaryComponentId}>
                <InputLabel shrink>
                  {t("adjustment.salaryComponentOptional")}
                </InputLabel>
                <Select
                  value={watchSalaryComponentId ?? ""}
                  label={t("adjustment.salaryComponentOptional")}
                  displayEmpty
                  onChange={(e) => {
                    const selected = e.target.value as string | number;
                    setValue(
                      "salaryComponentId",
                      selected === "" ? null : Number(selected),
                      { shouldValidate: true },
                    );
                  }}
                  disabled={isSubmitting}
                >
                  <MenuItem value="">
                    <em>{t("adjustment.salaryComponentNone")}</em>
                  </MenuItem>
                  {components?.data?.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.code} — {c.nameEn}
                    </MenuItem>
                  ))}
                </Select>
                {errors.salaryComponentId && (
                  <Typography
                    variant="caption"
                    color="error"
                    sx={{ mt: 0.5, ms: 1.5 }}
                  >
                    {errors.salaryComponentId.message}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.type}>
                <InputLabel>{t("adjustment.type")}</InputLabel>
                <Select
                  value={watchType}
                  label={t("adjustment.type")}
                  onChange={(e) => setValue("type", e.target.value)}
                  disabled={isSubmitting}
                >
                  <MenuItem value={AdjustmentType.Bonus}>
                    {t("adjustment.typeBonus")}
                  </MenuItem>
                  <MenuItem value={AdjustmentType.Deduction}>
                    {t("adjustment.typeDeduction")}
                  </MenuItem>
                </Select>
                {errors.type && (
                  <Typography
                    variant="caption"
                    color="error"
                    sx={{ mt: 0.5, ms: 1.5 }}
                  >
                    {errors.type.message}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("adjustment.title")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.title}
                helperText={errors.title?.message}
                {...register("title")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("adjustment.amount")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.amount}
                helperText={errors.amount?.message}
                {...register("amount", { valueAsNumber: true })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("adjustment.notes")}
                fullWidth
                multiline
                rows={3}
                disabled={isSubmitting}
                {...register("notes")}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 1.5,
            mt: 3,
          }}
        >
          <Button
            variant="outlined"
            onClick={() => navigate("/payroll/adjustments")}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || employeeSelectionBlocked}
            color="warning"
            sx={{ minWidth: 140 }}
          >
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("adjustment.batchCreate")
            )}
          </Button>
        </Box>
      </Box>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        aria-labelledby={confirmTitleId}
        aria-describedby={confirmDescriptionId}
      >
        <DialogTitle id={confirmTitleId}>
          {t("adjustment.batchConfirmTitle")}
        </DialogTitle>
        <Divider />
        <DialogContent>
          <Typography id={confirmDescriptionId}>
            {confirmMessage}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleConfirmBatch}
            variant="contained"
            color="warning"
            disabled={isSubmitting}
          >
            {t("adjustment.batchConfirm")}
          </Button>
        </DialogActions>
      </Dialog>
    </PageShell>
  );
}

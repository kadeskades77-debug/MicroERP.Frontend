import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  FormError,
  PageError,
  PageHeader,
  PageShell,
  PageLoading,
  SectionCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useOvertime, useUpdateOvertime } from "../hooks/useOvertimes";
import {
  updateOvertimeSchema,
  type UpdateOvertimeFormData,
} from "../schemas/overtimeSchemas";
import type { EmployeeOvertimeDto, UpdateOvertimeDto } from "../types/attendance.types";
import { OvertimeType } from "../types/attendance.types";
import {
  getOvertimeListTitleKey,
  getOvertimeTypeLabel,
  isOvertimePending,
  resolveOvertimeListPath,
  toDateTimeLocal,
} from "../utils/overtime";

function toFormValues(record: EmployeeOvertimeDto): UpdateOvertimeFormData {
  return {
    startDateTime: toDateTimeLocal(record.startDateTime),
    endDateTime: toDateTimeLocal(record.endDateTime),
    type: record.type,
    reason: record.reason ?? "",
    hourlyRate: Number(record.hourlyRate),
    multiplier: Number(record.multiplier),
    amount: Number(record.amount),
  };
}

export function UpdateOvertimePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const updateOvertime = useUpdateOvertime();
  const [serverError, setServerError] = useState("");
  const [hydratedId, setHydratedId] = useState(0);

  // Originating list, carried forward from the detail page so "back" and the
  // breadcrumbs keep pointing at Pending / Unpaid / the full list.
  const listPath = resolveOvertimeListPath(location.state?.from);
  const listTitle = t(getOvertimeListTitleKey(listPath));

  const id = Number(params.id ?? 0);

  const canUpdate = hasPermission(currentUser?.permissions, permissions.overtime.update);

  const { data, isLoading, isError, error, refetch } = useOvertime(id);
  const record = data?.data;

  const schema = useMemo(() => updateOvertimeSchema(t), [t]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<UpdateOvertimeFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      startDateTime: "",
      endDateTime: "",
      type: OvertimeType.Normal,
      reason: "",
      hourlyRate: 0,
      multiplier: 1,
      amount: 0,
    },
  });

  useEffect(() => {
    if (record && hydratedId !== record.id) {
      reset(toFormValues(record));
      setHydratedId(record.id);
    }
  }, [record, hydratedId, reset]);

  const onSubmit = (data: UpdateOvertimeFormData) => {
    setServerError("");

    if (!record) return;

    const scheduleChanged =
      data.startDateTime !== toDateTimeLocal(record.startDateTime) ||
      data.endDateTime !== toDateTimeLocal(record.endDateTime) ||
      data.type !== record.type;

    const rateChanged = data.hourlyRate !== Number(record.hourlyRate);
    const multiplierChanged = data.multiplier !== Number(record.multiplier);
    const amountChanged = data.amount !== Number(record.amount);
    const reasonChanged = (data.reason || "") !== (record.reason || "");

    const calculationChanges = [rateChanged, multiplierChanged, amountChanged].filter(
      Boolean,
    ).length;

    if (scheduleChanged && calculationChanges > 0) {
      setServerError(t("attendance.overtime.scheduleAndCalculationChange"));
      return;
    }

    if (calculationChanges > 1) {
      setServerError(t("attendance.overtime.multipleCalculationChange"));
      return;
    }

    const dto: UpdateOvertimeDto = {};

    if (reasonChanged) {
      dto.reason = data.reason || "";
    }

    if (scheduleChanged) {
      dto.startDateTime = data.startDateTime;
      dto.endDateTime = data.endDateTime;
      dto.type = data.type;
    }

    if (rateChanged) dto.hourlyRate = data.hourlyRate;
    if (multiplierChanged) dto.multiplier = data.multiplier;
    if (amountChanged) dto.amount = data.amount;

    if (Object.keys(dto).length === 0) {
      setServerError(t("attendance.overtime.noChanges"));
      return;
    }

    updateOvertime.mutate(
      { id, dto },
      {
        onSuccess: (result) => {
          if (result.success) {
            navigate(`/attendance/overtime/${id}`, { state: { from: listPath } });
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          setServerError(t("attendance.overtime.updateError"));
          showError(t("attendance.overtime.updateError"));
        },
      },
    );
  };

  const notPending = record ? !isOvertimePending(record.status) : false;

  if (!canUpdate) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("attendance.overtime.updateTitle")}
          subtitle={t("attendance.overtime.updateSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: listTitle, to: listPath },
            { label: t("attendance.overtime.updateTitle") },
          ]}
        />
        <SectionCard>
          <AccessDenied
            action={
              <Button variant="contained" onClick={() => navigate(listPath)}>
                {t("attendance.overtime.backToList")}
              </Button>
            }
          />
        </SectionCard>
      </PageShell>
    );
  }

  if (isLoading) {
    return (
      <PageShell width="form">
        <PageLoading />
      </PageShell>
    );
  }

  if (isError) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("attendance.overtime.updateTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: listTitle, to: listPath },
            { label: t("attendance.overtime.updateTitle") },
          ]}
        />
        <PageError
          message={error?.message ?? t("attendance.loadError")}
          action={
            <Button size="small" onClick={() => void refetch()}>
              {t("common.retry")}
            </Button>
          }
        />
      </PageShell>
    );
  }

  if (!record) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("attendance.overtime.updateTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: listTitle, to: listPath },
            { label: t("attendance.overtime.updateTitle") },
          ]}
        />
        <PageError message={t("attendance.overtime.notFound")} />
      </PageShell>
    );
  }

  return (
    <PageShell width="form">
      <PageHeader
        title={t("attendance.overtime.updateTitle")}
        subtitle={t("attendance.overtime.updateSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: listTitle, to: listPath },
          { label: record.employeeName, to: `/attendance/overtime/${id}` },
          { label: t("attendance.overtime.updateTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/attendance/overtime/${id}`, { state: { from: listPath } })}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      {notPending && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {t("attendance.overtime.onlyPendingEdit")}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

        <SectionCard title={t("attendance.overtime.requestInfo")} sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.overtime.startDateTime")}
                type="datetime-local"
                fullWidth
                disabled={isSubmitting || notPending}
                error={!!errors.startDateTime}
                helperText={errors.startDateTime?.message}
                slotProps={{ inputLabel: { shrink: true } }}
                {...register("startDateTime")}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.overtime.endDateTime")}
                type="datetime-local"
                fullWidth
                disabled={isSubmitting || notPending}
                error={!!errors.endDateTime}
                helperText={errors.endDateTime?.message}
                slotProps={{ inputLabel: { shrink: true } }}
                {...register("endDateTime")}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.reports.overtimeType")}
                select
                fullWidth
                disabled={isSubmitting || notPending}
                error={!!errors.type}
                helperText={errors.type?.message}
                value={watch("type")}
                onChange={(event) =>
                  setValue("type", event.target.value as OvertimeType, {
                    shouldValidate: true,
                  })
                }
              >
                {Object.values(OvertimeType).map((value) => (
                  <MenuItem key={value} value={value}>
                    {getOvertimeTypeLabel(value, t)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.overtime.hourlyRate")}
                type="number"
                fullWidth
                disabled={isSubmitting || notPending}
                error={!!errors.hourlyRate}
                helperText={errors.hourlyRate?.message}
                slotProps={{ htmlInput: { step: "any", min: 0 } }}
                {...register("hourlyRate", { valueAsNumber: true })}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.reports.overtimeRate")}
                type="number"
                fullWidth
                disabled={isSubmitting || notPending}
                error={!!errors.multiplier}
                helperText={errors.multiplier?.message}
                slotProps={{ htmlInput: { step: "any", min: 0 } }}
                {...register("multiplier", { valueAsNumber: true })}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.reports.overtimeAmount")}
                type="number"
                fullWidth
                disabled={isSubmitting || notPending}
                error={!!errors.amount}
                helperText={errors.amount?.message}
                slotProps={{ htmlInput: { step: "any", min: 0 } }}
                {...register("amount", { valueAsNumber: true })}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("attendance.overtime.reason")}
                fullWidth
                multiline
                minRows={3}
                disabled={isSubmitting || notPending}
                error={!!errors.reason}
                helperText={errors.reason?.message}
                {...register("reason")}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <Alert severity="warning" sx={{ mb: 2 }}>
          <AlertTitle>{t("attendance.overtime.updateHintTitle")}</AlertTitle>
          {t("attendance.overtime.updateHint")}
        </Alert>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 3 }}>
          <Button
            variant="outlined"
            onClick={() => navigate(`/attendance/overtime/${id}`, { state: { from: listPath } })}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || notPending}
            sx={{ minWidth: 140 }}
          >
            {isSubmitting || updateOvertime.isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("attendance.overtime.update")
            )}
          </Button>
        </Box>
      </Box>
    </PageShell>
  );
}

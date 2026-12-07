import { useMemo } from "react";

import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Divider,
  FormControlLabel,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, PageHeader, PageShell, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useCreateWorkSchedule } from "../hooks/useCreateWorkSchedule";
import {
  createWorkScheduleSchema,
  type CreateWorkScheduleFormData,
} from "../schemas/workScheduleSchemas";

const toTimeOnly = <T extends string | undefined>(value: T): T =>
  typeof value === "string" && /^\d{2}:\d{2}$/.test(value)
    ? (`${value}:00` as T)
    : value;

export function CreateWorkSchedulePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.workSchedule.create,
  );

  const createMutation = useCreateWorkSchedule();

  const schema = useMemo(() => createWorkScheduleSchema(t), [t]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateWorkScheduleFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      isDefault: false,
      firstShiftStart: "08:00",
      firstShiftEnd: "12:00",
      isFirstShiftRequired: true,
      secondShiftEnabled: false,
      secondShiftStart: "14:00",
      secondShiftEnd: "17:00",
      isSecondShiftRequired: false,
      lateGraceMinutes: 0,
      earlyLeaveGraceMinutes: 0,
      minimumWorkMinutes: 420,
    },
  });

  if (!canCreate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("workSchedule.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("workSchedule.title"), to: "/work-schedules" },
            { label: t("workSchedule.createTitle") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: CreateWorkScheduleFormData) {
    createMutation.mutate(
      {
        name: data.name,
        firstShiftStart: toTimeOnly(data.firstShiftStart),
        firstShiftEnd: toTimeOnly(data.firstShiftEnd),
        secondShiftStart: data.secondShiftEnabled
          ? toTimeOnly(data.secondShiftStart)
          : undefined,
        secondShiftEnd: data.secondShiftEnabled
          ? toTimeOnly(data.secondShiftEnd)
          : undefined,
        lateGraceMinutes: data.lateGraceMinutes,
        earlyLeaveGraceMinutes: data.earlyLeaveGraceMinutes,
        minimumWorkMinutes: data.minimumWorkMinutes,
        isDefault: data.isDefault,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("workSchedule.createSuccess"));
            void navigate("/work-schedules");
          } else {
            showError(result.message || t("workSchedule.createError"));
          }
        },
        onError: (mutationError) => {
          showError(
            getApiErrorMessage(mutationError, t("workSchedule.createError")),
          );
        },
      },
    );
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("workSchedule.createTitle")}
        subtitle={t("workSchedule.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("workSchedule.title"), to: "/work-schedules" },
          { label: t("workSchedule.createTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("workSchedule.generalSection")}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("workSchedule.nameLabel")}
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <Controller
              name="isDefault"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label={t("workSchedule.setDefault")}
                />
              )}
            />
          </Box>
        </SectionCard>

        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("workSchedule.firstShiftSection")}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="firstShiftStart"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("workSchedule.startTime")}
                    type="time"
                    fullWidth
                    slotProps={{ inputLabel: { shrink: true } }}
                    error={!!errors.firstShiftStart}
                    helperText={errors.firstShiftStart?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="firstShiftEnd"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("workSchedule.endTime")}
                    type="time"
                    fullWidth
                    slotProps={{ inputLabel: { shrink: true } }}
                    error={!!errors.firstShiftEnd}
                    helperText={errors.firstShiftEnd?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
            {t("workSchedule.secondShiftSection")}
          </Typography>
          <Typography variant="body2" sx={{ mb: 2, color: "text.secondary" }}>
            {t("workSchedule.secondShiftOptional")}
          </Typography>

          <Controller
            name="secondShiftEnabled"
            control={control}
            render={({ field }) => (
              <>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value ?? false}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label={t("workSchedule.enableSecondShift")}
                  sx={{ mb: 2 }}
                />

                {field.value && (
                  <>
                    <Divider sx={{ mb: 2.5 }} />
                    <Grid container spacing={2.5}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller
                          name="secondShiftStart"
                          control={control}
                          render={({ field: startField }) => (
                            <TextField
                              {...startField}
                              label={t("workSchedule.startTime")}
                              type="time"
                              fullWidth
                              slotProps={{ inputLabel: { shrink: true } }}
                              error={!!errors.secondShiftStart}
                              helperText={errors.secondShiftStart?.message}
                            />
                          )}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller
                          name="secondShiftEnd"
                          control={control}
                          render={({ field: endField }) => (
                            <TextField
                              {...endField}
                              label={t("workSchedule.endTime")}
                              type="time"
                              fullWidth
                              slotProps={{ inputLabel: { shrink: true } }}
                              error={!!errors.secondShiftEnd}
                              helperText={errors.secondShiftEnd?.message}
                            />
                          )}
                        />
                      </Grid>
                    </Grid>
                  </>
                )}
              </>
            )}
          />
        </SectionCard>

        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("workSchedule.attendanceRulesSection")}
          </Typography>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="lateGraceMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("workSchedule.lateGraceLabel")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.lateGraceMinutes}
                    helperText={errors.lateGraceMinutes?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="earlyLeaveGraceMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("workSchedule.earlyLeaveGraceLabel")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 0 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.earlyLeaveGraceMinutes}
                    helperText={errors.earlyLeaveGraceMinutes?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="minimumWorkMinutes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("workSchedule.minimumWorkLabel")}
                    type="number"
                    fullWidth
                    slotProps={{ htmlInput: { min: 1 } }}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    error={!!errors.minimumWorkMinutes}
                    helperText={errors.minimumWorkMinutes?.message}
                  />
                )}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate("/work-schedules")}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || createMutation.isPending}
            startIcon={
              isSubmitting || createMutation.isPending ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {t("common.save")}
          </Button>
        </Box>
      </form>
    </PageShell>
  );
}

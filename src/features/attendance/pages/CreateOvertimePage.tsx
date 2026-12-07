import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  FormError,
  PageHeader,
  PageShell,
  SectionCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { useCreateOvertime } from "../hooks/useOvertimes";
import {
  createOvertimeSchema,
  type CreateOvertimeFormData,
} from "../schemas/overtimeSchemas";
import { OvertimeType } from "../types/attendance.types";
import {
  getOvertimeListTitleKey,
  getOvertimeTypeLabel,
  resolveOvertimeListPath,
} from "../utils/overtime";

export function CreateOvertimePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const createOvertime = useCreateOvertime();
  const [serverError, setServerError] = useState("");

  // List this form was opened from (router state) and the matching breadcrumb
  // label; deep links fall back to the section root.
  const listPath = resolveOvertimeListPath(location.state?.from);
  const listTitle = t(getOvertimeListTitleKey(listPath));

  const canCreate = hasPermission(currentUser?.permissions, permissions.overtime.create);

  const { data: employeeLookupData } = useEmployeeLookup();
  const employees = employeeLookupData?.data ?? [];

  const schema = useMemo(() => createOvertimeSchema(t), [t]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateOvertimeFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeId: 0,
      startDateTime: "",
      endDateTime: "",
      type: OvertimeType.Normal,
      reason: "",
    },
  });

  const employeeValue = watch("employeeId");

  const onSubmit = (data: CreateOvertimeFormData) => {
    setServerError("");

    createOvertime.mutate(
      {
        employeeId: data.employeeId,
        startDateTime: data.startDateTime,
        endDateTime: data.endDateTime,
        type: data.type,
        reason: data.reason ? data.reason : undefined,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            if (result.message) showSuccess(result.message);
            navigate(listPath);
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          setServerError(t("attendance.overtime.createError"));
          showError(t("attendance.overtime.createError"));
        },
      },
    );
  };

  if (!canCreate) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("attendance.overtime.createTitle")}
          subtitle={t("attendance.overtime.createSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: listTitle, to: listPath },
            { label: t("attendance.overtime.createTitle") },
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

  return (
    <PageShell width="form">
      <PageHeader
        title={t("attendance.overtime.createTitle")}
        subtitle={t("attendance.overtime.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.overtime.title"), to: "/attendance/overtime" },
          { label: t("attendance.overtime.createTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(listPath)}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

        <SectionCard title={t("attendance.overtime.recordInfo")} sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.employeeId} disabled={isSubmitting}>
                <InputLabel>{t("attendance.employee")}</InputLabel>
                <Select
                  label={t("attendance.employee")}
                  value={employeeValue > 0 ? String(employeeValue) : ""}
                  onChange={(event) =>
                    setValue("employeeId", Number(event.target.value), {
                      shouldValidate: true,
                    })
                  }
                >
                  <MenuItem value="">
                    <em>{t("attendance.overtime.selectEmployee")}</em>
                  </MenuItem>
                  {employees.map((employee) => (
                    <MenuItem key={employee.value} value={employee.value}>
                      {employee.text}
                    </MenuItem>
                  ))}
                </Select>
                {errors.employeeId && (
                  <FormHelperText>{errors.employeeId.message}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.reports.overtimeType")}
                select
                fullWidth
                disabled={isSubmitting}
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
                label={t("attendance.overtime.startDateTime")}
                type="datetime-local"
                fullWidth
                disabled={isSubmitting}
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
                disabled={isSubmitting}
                error={!!errors.endDateTime}
                helperText={errors.endDateTime?.message}
                slotProps={{ inputLabel: { shrink: true } }}
                {...register("endDateTime")}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("attendance.overtime.reason")}
                fullWidth
                multiline
                minRows={3}
                disabled={isSubmitting}
                error={!!errors.reason}
                helperText={errors.reason?.message}
                {...register("reason")}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <SectionCard title={t("attendance.overtime.createHintTitle")}>
          <Box sx={{ color: "text.secondary" }}>{t("attendance.overtime.createHint")}</Box>
        </SectionCard>

        <Box
          sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 3 }}
        >
          <Button
            variant="outlined"
            onClick={() => navigate(listPath)}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            sx={{ minWidth: 140 }}
          >
            {isSubmitting || createOvertime.isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("common.create")
            )}
          </Button>
        </Box>
      </Box>
    </PageShell>
  );
}

import { useEffect, useMemo, useState } from "react";

import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, FormError, PageError, PageHeader, PageLoading, PageShell, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useHoliday } from "../hooks/useHoliday";
import { useUpdateHoliday } from "../hooks/useUpdateHoliday";
import {
  updateHolidaySchema,
  type UpdateHolidayFormData,
} from "../schemas/holidaySchemas";
import { HolidayType } from "../types/holiday.types";

const HOLIDAY_TYPE_OPTIONS = [
  { value: HolidayType.Official, labelKey: "holiday.typeOfficial" },
  { value: HolidayType.Company, labelKey: "holiday.typeCompany" },
  { value: HolidayType.Public, labelKey: "holiday.typePublic" },
];

export function UpdateHolidayPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const holidayId = Number(id);

  const { data, isLoading, isError, error } = useHoliday(holidayId);
  const updateMutation = useUpdateHoliday();
  const [serverError, setServerError] = useState("");

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.holiday.update,
  );

  const holiday = data?.data;

  const schema = useMemo(() => updateHolidaySchema(t), [t]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateHolidayFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      startDate: "",
      endDate: "",
      type: HolidayType.Official,
      isRecurring: false,
      notes: "",
    },
  });

  useEffect(() => {
    if (holiday) {
      reset({
        name: holiday.name,
        startDate: holiday.startDate,
        endDate: holiday.endDate,
        type: holiday.type,
        isRecurring: holiday.isRecurring,
        notes: holiday.notes ?? "",
      });
    }
  }, [holiday, reset]);

  if (!canUpdate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("holiday.editTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("holiday.title"), to: "/holidays" },
            { label: t("holiday.editTitle") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  if (isLoading) return <PageLoading />;
  if (isError || !holiday)
    return (
      <PageError message={error?.message ?? t("holiday.loadError")} />
    );

  function onSubmit(data: UpdateHolidayFormData) {
    setServerError("");
    updateMutation.mutate(
      {
        id: holidayId,
        dto: {
          name: data.name,
          startDate: data.startDate,
          endDate: data.endDate,
          type: data.type as HolidayType | undefined,
          isRecurring: data.isRecurring,
          notes: data.notes || undefined,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("holiday.updateSuccess"));
            void navigate(`/holidays/${holidayId}`);
          } else {
            const msg = result.message || t("holiday.updateError");
            setServerError(msg);
            showError(msg);
          }
        },
        onError: () => {
          const msg = t("holiday.updateError");
          setServerError(msg);
          showError(msg);
        },
      },
    );
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("holiday.editTitle")}
        subtitle={holiday.name}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("holiday.title"), to: "/holidays" },
          { label: `#${holiday.id}` },
          { label: t("holiday.editTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        {serverError && <FormError message={serverError} />}
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("holiday.details")}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("holiday.name")}
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <Controller
              name="startDate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("holiday.startDate")}
                  type="date"
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                  error={!!errors.startDate}
                  helperText={errors.startDate?.message}
                />
              )}
            />

            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("holiday.endDate")}
                  type="date"
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                  error={!!errors.endDate}
                  helperText={errors.endDate?.message}
                />
              )}
            />

            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.type}>
                  <InputLabel>{t("holiday.type")}</InputLabel>
                  <Select
                    {...field}
                    label={t("holiday.type")}
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  >
                    {HOLIDAY_TYPE_OPTIONS.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        {t(opt.labelKey)}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.type && (
                    <FormHelperText>{errors.type.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />

            <Controller
              name="isRecurring"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value ?? false}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label={t("holiday.recurring")}
                />
              )}
            />

            <Controller
              name="notes"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("holiday.notes")}
                  multiline
                  rows={3}
                  fullWidth
                  error={!!errors.notes}
                  helperText={errors.notes?.message}
                />
              )}
            />
          </Box>
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate(`/holidays/${holidayId}`)}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || updateMutation.isPending}
            startIcon={
              isSubmitting || updateMutation.isPending ? (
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

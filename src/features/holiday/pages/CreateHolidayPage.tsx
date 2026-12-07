import { useMemo, useState } from "react";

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
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, FormError, PageHeader, PageShell, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useCreateHoliday } from "../hooks/useCreateHoliday";
import {
  createHolidaySchema,
  type CreateHolidayFormData,
} from "../schemas/holidaySchemas";
import { HolidayType } from "../types/holiday.types";

const HOLIDAY_TYPE_OPTIONS = [
  { value: HolidayType.Official, labelKey: "holiday.typeOfficial" },
  { value: HolidayType.Company, labelKey: "holiday.typeCompany" },
  { value: HolidayType.Public, labelKey: "holiday.typePublic" },
];

export function CreateHolidayPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.holiday.create,
  );

  const createMutation = useCreateHoliday();
  const [serverError, setServerError] = useState("");

  const schema = useMemo(() => createHolidaySchema(t), [t]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateHolidayFormData>({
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

  if (!canCreate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("holiday.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("holiday.title"), to: "/holidays" },
            { label: t("holiday.createTitle") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: CreateHolidayFormData) {
    setServerError("");
    createMutation.mutate(
      {
        name: data.name,
        startDate: data.startDate,
        endDate: data.endDate,
        type: data.type as HolidayType,
        isRecurring: data.isRecurring,
        notes: data.notes || undefined,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("holiday.createSuccess"));
            void navigate("/holidays");
          } else {
            const msg = result.message || t("holiday.createError");
            setServerError(msg);
            showError(msg);
          }
        },
        onError: () => {
          const msg = t("holiday.createError");
          setServerError(msg);
          showError(msg);
        },
      },
    );
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("holiday.createTitle")}
        subtitle={t("holiday.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("holiday.title"), to: "/holidays" },
          { label: t("holiday.createTitle") },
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
                    value={field.value}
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
                      checked={field.value}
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
            onClick={() => void navigate("/holidays")}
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

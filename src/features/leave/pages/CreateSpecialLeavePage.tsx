import { useMemo } from "react";

import {
  Box,
  Button,
  CircularProgress,
  FormControl,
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
import { AccessDenied, PageHeader, PageShell, SectionCard } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { getLocalizedName } from "../../employee/types/employee.types";
import { useCreateSpecialLeave } from "../hooks/useCreateSpecialLeave";
import {
  createSpecialLeaveSchema,
  type CreateSpecialLeaveFormData,
} from "../schemas/leaveSchemas";
import { SpecialLeaveType } from "../types/specialLeave.types";

const SPECIAL_LEAVE_TYPE_OPTIONS = [
  { value: SpecialLeaveType.Maternity, labelKey: "leave.typeMaternity" },
  { value: SpecialLeaveType.Paternity, labelKey: "leave.typePaternity" },
  {
    value: SpecialLeaveType.BereavementFirstDegree,
    labelKey: "leave.typeBereavement1st",
  },
  {
    value: SpecialLeaveType.BereavementSecondDegree,
    labelKey: "leave.typeBereavement2nd",
  },
  { value: SpecialLeaveType.Marriage, labelKey: "leave.typeMarriage" },
];

export function CreateSpecialLeavePage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.specialLeaveCreate,
  );

  const { data: employeeData, isLoading: employeesLoading } =
    useEmployeeLookup();
  const createMutation = useCreateSpecialLeave();

  const employees = employeeData?.data ?? [];

  const schema = useMemo(() => createSpecialLeaveSchema(t), [t]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateSpecialLeaveFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeId: 0,
      specialLeaveType: 0,
      startDate: "",
      reason: "",
    },
  });

  if (!canCreate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("specialLeave.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("specialLeave.title"), to: "/special-leave" },
            { label: t("specialLeave.createTitle") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: CreateSpecialLeaveFormData) {
    createMutation.mutate(
      {
        employeeId: data.employeeId,
        dto: {
          type: Number(data.specialLeaveType) as SpecialLeaveType,
          startDate: data.startDate,
          reason: data.reason || undefined,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("specialLeave.createSuccess"));
            void navigate("/special-leave");
          } else {
            showError(result.message || t("specialLeave.createError"));
          }
        },
        onError: (error) => {
          showError(
            getApiErrorMessage(error, t("specialLeave.createError")),
          );
        },
      },
    );
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("specialLeave.createTitle")}
        subtitle={t("specialLeave.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("specialLeave.title"), to: "/special-leave" },
          { label: t("specialLeave.createTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("specialLeave.details")}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="employeeId"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.employeeId}>
                  <InputLabel>{t("specialLeave.employee")}</InputLabel>
                  <Select
                    {...field}
                    label={t("specialLeave.employee")}
                    value={field.value || ""}
                    disabled={employeesLoading}
                    onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                  >
                    {employees.map((emp) => (
                      <MenuItem key={emp.value} value={Number(emp.value)}>
                        {getLocalizedName(emp, language)}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.employeeId && (
                    <FormHelperText>{errors.employeeId.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />

            <Controller
              name="specialLeaveType"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.specialLeaveType}>
                  <InputLabel>{t("specialLeave.type")}</InputLabel>
                  <Select
                    {...field}
                    label={t("specialLeave.type")}
                    value={field.value || ""}
                    onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                  >
                    {SPECIAL_LEAVE_TYPE_OPTIONS.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        {t(opt.labelKey)}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.specialLeaveType && (
                    <FormHelperText>
                      {errors.specialLeaveType.message}
                    </FormHelperText>
                  )}
                </FormControl>
              )}
            />

            <Controller
              name="startDate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("specialLeave.startDate")}
                  type="date"
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                  error={!!errors.startDate}
                  helperText={errors.startDate?.message}
                />
              )}
            />

            <Controller
              name="reason"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("specialLeave.reason")}
                  multiline
                  rows={3}
                  fullWidth
                  error={!!errors.reason}
                  helperText={errors.reason?.message}
                />
              )}
            />
          </Box>
        </SectionCard>

        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary">
            {t("specialLeave.backendNote")}
          </Typography>
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate("/special-leave")}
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

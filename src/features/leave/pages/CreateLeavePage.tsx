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
import { PageHeader, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useCreateLeave } from "../hooks/useCreateLeave";
import { useCurrentUserEmployeeId } from "../hooks/useCurrentUserEmployeeId";
import {
  createLeaveSchema,
  type CreateLeaveFormData,
} from "../schemas/leaveSchemas";
import { LeaveType } from "../types/leave.types";
import { LEAVE_TYPE_OPTIONS } from "../constants/leaveConstants";

export function CreateLeavePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.create,
  );

  const { data: myEmployeeId } = useCurrentUserEmployeeId();
  const createLeaveMutation = useCreateLeave();

  const schema = useMemo(() => createLeaveSchema(t), [t]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateLeaveFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      leaveType: LeaveType.Annual,
      startDate: "",
      endDate: "",
      reason: "",
    },
  });

  if (!canCreate) {
    return (
      <Box sx={{ maxWidth: 800 }}>
        <PageHeader
          title={t("leave.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leave.title"), to: "/leave-requests" },
            { label: t("leave.createTitle") },
          ]}
        />
        <SectionCard sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            {t("common.accessDenied")}
          </Typography>
        </SectionCard>
      </Box>
    );
  }

  function onSubmit(data: CreateLeaveFormData) {
    if (!myEmployeeId) {
      showError(t("leave.employeeNotFound"));
      return;
    }

    createLeaveMutation.mutate(
      {
        leaveType: Number(data.leaveType) as LeaveType,
        startDate: data.startDate,
        endDate: data.endDate,
        reason: data.reason || undefined,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("leave.createSuccess"));
            void navigate("/leave-requests");
          } else {
            showError(result.message || t("leave.createError"));
          }
        },
        onError: () => {
          showError(t("leave.createError"));
        },
      },
    );
  }

  return (
    <Box sx={{ maxWidth: 800 }}>
      <PageHeader
        title={t("leave.createTitle")}
        subtitle={t("leave.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leave.title"), to: "/leave-requests" },
          { label: t("leave.createTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("leave.requestDetails")}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="leaveType"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.leaveType}>
                  <InputLabel>{t("leave.leaveType")}</InputLabel>
                  <Select
                    {...field}
                    label={t("leave.leaveType")}
                    value={field.value}
                  >
                    {LEAVE_TYPE_OPTIONS.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        {t(opt.labelKey)}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.leaveType && (
                    <FormHelperText>{errors.leaveType.message}</FormHelperText>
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
                  label={t("leave.startDate")}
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
                  label={t("leave.endDate")}
                  type="date"
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                  error={!!errors.endDate}
                  helperText={errors.endDate?.message}
                />
              )}
            />

            <Controller
              name="reason"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("leave.reason")}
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

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate("/leave-requests")}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || createLeaveMutation.isPending}
            startIcon={
              isSubmitting || createLeaveMutation.isPending ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {t("common.save")}
          </Button>
        </Box>
      </form>
    </Box>
  );
}

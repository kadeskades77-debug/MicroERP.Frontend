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
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useLeave } from "../hooks/useLeave";
import { useUpdateLeave } from "../hooks/useUpdateLeave";
import {
  updateLeaveSchema,
  type UpdateLeaveFormData,
} from "../schemas/leaveSchemas";
import { LeaveStatus, LeaveType } from "../types/leave.types";
import { LEAVE_TYPE_OPTIONS } from "../constants/leaveConstants";

export function UpdateLeavePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const leaveId = Number(id);
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.update,
  );

  const { data: leaveData, isLoading, isError, error } = useLeave(leaveId);
  const updateMutation = useUpdateLeave();
  const schema = useMemo(() => updateLeaveSchema(t), [t]);

  const leave = leaveData?.data;
  const isPending = leave?.statusId === LeaveStatus.Pending;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateLeaveFormData>({
    resolver: zodResolver(schema),
    values: leave
      ? {
          leaveType: leave.leaveTypeId,
          startDate: leave.startDate,
          endDate: leave.endDate,
          reason: leave.reason ?? "",
        }
      : undefined,
  });

  if (isLoading) return <PageLoading />;
  if (isError || !leave)
    return <PageError message={error?.message ?? t("leave.loadError")} />;

  if (!canUpdate || !isPending) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("leave.editTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leave.title"), to: "/leave-requests" },
            { label: t("leave.editTitle") },
          ]}
        />
        <SectionCard sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            {!canUpdate ? t("common.accessDenied") : t("leave.cannotEdit")}
          </Typography>
        </SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: UpdateLeaveFormData) {
    updateMutation.mutate(
      {
        id: leaveId,
        data: {
          leaveType: data.leaveType ? Number(data.leaveType) as LeaveType : undefined,
          startDate: data.startDate || undefined,
          endDate: data.endDate || undefined,
          reason: data.reason || undefined,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("leave.updateSuccess"));
            void navigate(`/leave-requests/${leaveId}`);
          } else {
            showError(result.message || t("leave.updateError"));
          }
        },
        onError: () => {
          showError(t("leave.updateError"));
        },
      },
    );
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("leave.editTitle")}
        subtitle={t("leave.editSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leave.title"), to: "/leave-requests" },
          { label: t("leave.editTitle") },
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
                    value={field.value ?? ""}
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
            onClick={() => void navigate(`/leave-requests/${leaveId}`)}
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

import { useMemo } from "react";

import {
  Box,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { PageHeader, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { getLocalizedName } from "../../employee/types/employee.types";
import { useLeavePolicies } from "../hooks/useLeavePolicies";
import { useCreateEmployeeLeaveBalance } from "../hooks/useLeaveBalances";
import {
  createLeaveBalanceSchema,
  type CreateLeaveBalanceFormData,
} from "../schemas/leaveSchemas";
import { buildYearRange } from "../../../utils/buildYearRange";

export function CreateLeaveBalancePage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { employeeId: employeeIdParam } = useParams<{ employeeId: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const employeeId = Number(employeeIdParam);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.balanceCreate,
  );

  const createMutation = useCreateEmployeeLeaveBalance();
  const { data: employeeLookupData } = useEmployeeLookup();
  const { data: policiesData } = useLeavePolicies();

  const employees = employeeLookupData?.data ?? [];
  const yearOptions = buildYearRange();
  const currentYear = new Date().getFullYear();

  const allPolicies = useMemo(() => policiesData?.data ?? [], [policiesData]);

  const uniqueLeaveTypes = useMemo(() => {
    const seen = new Set<number>();
    return allPolicies
      .filter((p) => {
        if (seen.has(p.leaveType)) return false;
        seen.add(p.leaveType);
        return true;
      })
      .map((p) => ({
        value: p.leaveType,
        label: p.leaveTypeName || String(p.leaveType),
      }));
  }, [allPolicies]);

  const schema = useMemo(() => createLeaveBalanceSchema(t), [t]);

  const selectedEmployee = employees.find((e) => e.value === employeeId);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateLeaveBalanceFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      year: currentYear,
      leaveTypeId: 0,
      totalDays: 0,
    },
  });

  if (!canCreate) {
    return (
      <Box sx={{ maxWidth: 800 }}>
        <PageHeader
          title={t("leaveBalance.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leaveBalance.title"), to: "/leave-balances" },
            { label: t("leaveBalance.createTitle") },
          ]}
        />
        <SectionCard sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            {t("leaveBalance.noPermissionToCreate")}
          </Typography>
        </SectionCard>
      </Box>
    );
  }

  if (!employeeId || employeeId <= 0) {
    return (
      <Box sx={{ maxWidth: 800 }}>
        <PageHeader
          title={t("leaveBalance.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leaveBalance.title"), to: "/leave-balances" },
            { label: t("leaveBalance.createTitle") },
          ]}
        />
        <SectionCard sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            {t("leaveBalance.invalidEmployee")}
          </Typography>
        </SectionCard>
      </Box>
    );
  }

  function onSubmit(data: CreateLeaveBalanceFormData) {
    createMutation.mutate(
      {
        employeeId,
        dto: {
          year: data.year,
          leaveTypeId: data.leaveTypeId,
          totalDays: data.totalDays,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("leaveBalance.createSuccess"));
            void navigate(`/leave-balances/employee/${employeeId}`);
          } else {
            showError(result.message || t("leaveBalance.createError"));
          }
        },
        onError: () => {
          showError(t("leaveBalance.createError"));
        },
      },
    );
  }

  return (
    <Box sx={{ maxWidth: 800 }}>
      <PageHeader
        title={t("leaveBalance.createTitle")}
        subtitle={
          selectedEmployee
            ? getLocalizedName(selectedEmployee, language)
            : undefined
        }
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          {
            label: t("leaveBalance.title"),
            to: `/leave-balances/employee/${employeeId}`,
          },
          { label: t("leaveBalance.createTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("leaveBalance.balanceDetails")}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <TextField
              value={
                selectedEmployee
                  ? getLocalizedName(selectedEmployee, language)
                  : ""
              }
              label={t("leave.employee")}
              fullWidth
              disabled
              slotProps={{ input: { readOnly: true } }}
            />

            <Controller
              name="leaveTypeId"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label={t("leave.leaveType")}
                  fullWidth
                  value={field.value || ""}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  error={!!errors.leaveTypeId}
                  helperText={errors.leaveTypeId?.message}
                >
                  <MenuItem value={0} disabled>
                    {t("leaveBalance.selectLeaveType")}
                  </MenuItem>
                  {uniqueLeaveTypes.map((lt) => (
                    <MenuItem key={lt.value} value={lt.value}>
                      {lt.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="year"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      label={t("leave.year")}
                      fullWidth
                      value={field.value || ""}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      error={!!errors.year}
                      helperText={errors.year?.message}
                    >
                      {yearOptions.map((y) => (
                        <MenuItem key={y} value={y}>
                          {y}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="totalDays"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={t("leave.totalDays")}
                      type="number"
                      fullWidth
                      inputProps={{ min: 0 }}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      error={!!errors.totalDays}
                      helperText={errors.totalDays?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </Box>
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() =>
              void navigate(`/leave-balances/employee/${employeeId}`)
            }
            sx={{ borderColor: "divider", color: "text.secondary" }}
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
    </Box>
  );
}

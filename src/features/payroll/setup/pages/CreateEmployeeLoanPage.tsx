import { zodResolver } from "@hookform/resolvers/zod";
import { Autocomplete, Box, Button, CircularProgress, Grid, TextField } from "@mui/material";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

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
import { createEmployeeLoan } from "../api/employeeLoanApi";
import {
  createEmployeeLoanSchema,
  type CreateEmployeeLoanFormData,
} from "../schemas/employeeLoanSchema";
import type { CreateEmployeeLoanDto } from "../types/employeeLoan.types";
import { employeeLoanKeys } from "../query-keys";
import { payrollKeys } from "../../query-keys";

function toMonthStart(date: string): string {
  const match = /^(\d{4}-\d{2})-\d{2}$/.exec(date);
  return match ? `${match[1]}-01` : date;
}

export function CreateEmployeeLoanPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payrollLoan.create,
  );
  const canViewEmployees = useHasPermission(permissions.employee.view);

  const {
    data: employeeLookup,
    isLoading: employeesLoading,
    isError: employeesError,
  } = useEmployeeLookup();

  const employees = employeeLookup?.data ?? [];

  const schema = useMemo(() => createEmployeeLoanSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateEmployeeLoanFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeId: 0,
      title: t("loan.defaultTitle"),
      totalAmount: 0,
      monthlyDeduction: 0,
      startDate: "",
      notes: "",
    },
  });

  const employeeHelperText =
    errors.employeeId?.message ??
    (employeesError
      ? t("loan.employeeLoadError")
      : !canViewEmployees
        ? t("common.noPermission")
        : !employeesLoading && employees.length === 0
          ? t("loan.noEmployees")
          : undefined);

  const employeeNoOptionsText = employeesError
    ? t("loan.employeeLoadError")
    : !canViewEmployees
      ? t("common.noPermission")
      : t("loan.noEmployees");

  async function onSubmit(data: CreateEmployeeLoanFormData) {
    if (isSubmitting) return;
    setServerError("");
    setIsSubmitting(true);

    // Maps the six visible fields onto the backend CreateEmployeeLoanDto.
    // Monthly Deduction -> installmentAmount. numberOfInstallments is not
    // sent: the backend derives it from totalAmount / installmentAmount.
    const request: CreateEmployeeLoanDto = {
      employeeId: data.employeeId,
      title: data.title ?? "",
      totalAmount: data.totalAmount,
      installmentAmount: data.monthlyDeduction,
      startDate: toMonthStart(data.startDate),
      notes: data.notes,
    };

    try {
      const result = await createEmployeeLoan(request);
      if (result.success) {
        void queryClient.invalidateQueries({
          queryKey: employeeLoanKeys.all,
        });
        void queryClient.invalidateQueries({
          queryKey: payrollKeys.auditHistoryRoot(),
        });
        navigate("/payroll/loans");
      } else {
        setServerError(result.message);
      }
    } catch (error) {
      const message = getApiErrorMessage(error, t("loan.createError"));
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
          title={t("loan.createTitle")}
          subtitle={t("loan.createSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("loan.title"), to: "/payroll/loans" },
            { label: t("loan.createTitle") },
          ]}
        />
        <SectionCard>
          <AccessDenied action={<Button
              variant="contained"
              onClick={() => navigate("/payroll/loans")}
            >
              {t("common.back")}
            </Button>} />
        </SectionCard>
      </PageShell>
    );
  }

  return (
    <PageShell width="form">
      <PageHeader
        title={t("loan.createTitle")}
        subtitle={t("loan.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("loan.title"), to: "/payroll/loans" },
          { label: t("loan.createTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/payroll/loans")}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

        <SectionCard title={t("loan.loanInformation")} sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="employeeId"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    options={employees}
                    getOptionLabel={(option) => option.text}
                    isOptionEqualToValue={(option, value) =>
                      Number(option.value) === Number(value.value)
                    }
                    value={
                      employees.find(
                        (employee) => Number(employee.value) === field.value,
                      ) ?? null
                    }
                    onChange={(_event, newValue) => {
                      field.onChange(
                        newValue ? Number(newValue.value) : 0,
                      );
                    }}
                    loading={employeesLoading}
                    disabled={isSubmitting}
                    noOptionsText={employeeNoOptionsText}
                    loadingText={t("common.loading")}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={t("loan.employeeId")}
                        error={!!errors.employeeId}
                        helperText={employeeHelperText}
                        placeholder={t("common.search")}
                      />
                    )}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("loan.loanTitle")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.title}
                helperText={errors.title?.message}
                {...register("title")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("loan.loanAmount")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.totalAmount}
                helperText={errors.totalAmount?.message}
                slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                {...register("totalAmount", { valueAsNumber: true })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("loan.startDate")}
                type="date"
                fullWidth
                disabled={isSubmitting}
                slotProps={{ inputLabel: { shrink: true } }}
                error={!!errors.startDate}
                helperText={errors.startDate?.message ?? t("loan.startDateHint")}
                {...register("startDate")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("loan.monthlyDeduction")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.monthlyDeduction}
                helperText={errors.monthlyDeduction?.message}
                slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                {...register("monthlyDeduction", { valueAsNumber: true })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("loan.notes")}
                fullWidth
                multiline
                rows={3}
                disabled={isSubmitting}
                error={!!errors.notes}
                helperText={errors.notes?.message}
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
            onClick={() => navigate("/payroll/loans")}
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
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("common.save")
            )}
          </Button>
        </Box>
      </Box>
    </PageShell>
  );
}

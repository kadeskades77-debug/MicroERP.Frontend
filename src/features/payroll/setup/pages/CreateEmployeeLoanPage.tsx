import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { PageHeader, SectionCard } from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { createEmployeeLoan } from "../api/employeeLoanApi";
import {
  createEmployeeLoanSchema,
  type CreateEmployeeLoanFormData,
} from "../schemas/employeeLoanSchema";

export function CreateEmployeeLoanPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payrollLoan.create,
  );

  const schema = useMemo(() => createEmployeeLoanSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateEmployeeLoanFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeId: 0,
      title: "",
      totalAmount: 0,
      numberOfInstallments: 1,
      monthlyDeduction: 0,
      startDate: "",
      notes: "",
    },
  });

  async function onSubmit(data: CreateEmployeeLoanFormData) {
    setServerError("");
    setIsSubmitting(true);

    try {
      const result = await createEmployeeLoan(data);
      if (result.success) {
        navigate("/payroll/loans");
      } else {
        setServerError(result.message);
      }
    } catch {
      setServerError(t("loan.createError"));
      showError(t("loan.createError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!canCreate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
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
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("common.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("loan.noPermissionToCreate")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate("/payroll/loans")}
            >
              {t("common.back")}
            </Button>
          </Box>
        </SectionCard>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900 }}>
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
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {serverError}
          </Alert>
        )}

        <SectionCard title={t("loan.loanInformation")} sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("loan.employeeId")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.employeeId}
                helperText={errors.employeeId?.message}
                {...register("employeeId", { valueAsNumber: true })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("loan.title")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.title}
                helperText={errors.title?.message}
                {...register("title")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("loan.totalAmount")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.totalAmount}
                helperText={errors.totalAmount?.message}
                {...register("totalAmount", { valueAsNumber: true })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("loan.numberOfInstallments")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.numberOfInstallments}
                helperText={errors.numberOfInstallments?.message}
                {...register("numberOfInstallments", { valueAsNumber: true })}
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
                {...register("monthlyDeduction", { valueAsNumber: true })}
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
                helperText={errors.startDate?.message}
                {...register("startDate")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("loan.notes")}
                fullWidth
                multiline
                rows={3}
                disabled={isSubmitting}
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
            sx={{ borderColor: "divider", color: "text.secondary" }}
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
    </Box>
  );
}

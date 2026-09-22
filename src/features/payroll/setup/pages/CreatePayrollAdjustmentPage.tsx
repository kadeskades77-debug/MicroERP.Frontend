import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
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
import { usePayrollPeriods } from "../../hooks/usePayrollPeriods";
import { createPayrollAdjustment } from "../api/payrollAdjustmentApi";
import { useSalaryComponents } from "../hooks/useSalaryComponents";
import {
  createPayrollAdjustmentSchema,
  type CreatePayrollAdjustmentFormData,
} from "../schemas/payrollAdjustmentSchema";
import { AdjustmentType } from "../types/payrollAdjustment.types";

export function CreatePayrollAdjustmentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: periods } = usePayrollPeriods();
  const { data: components } = useSalaryComponents();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payroll.create,
  );

  const schema = useMemo(() => createPayrollAdjustmentSchema(t), [t]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreatePayrollAdjustmentFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeId: 0,
      payrollPeriodId: 0,
      salaryComponentId: 0,
      type: AdjustmentType.Bonus,
      title: "",
      notes: "",
      amount: 0,
    },
  });

  const watchType = watch("type");

  async function onSubmit(data: CreatePayrollAdjustmentFormData) {
    setServerError("");
    setIsSubmitting(true);

    try {
      const result = await createPayrollAdjustment(data);
      if (result.success) {
        navigate("/payroll/adjustments");
      } else {
        setServerError(result.message);
      }
    } catch {
      setServerError(t("adjustment.createError"));
      showError(t("adjustment.createError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!canCreate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("adjustment.createTitle")}
          subtitle={t("adjustment.createSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("adjustment.title"), to: "/payroll/adjustments" },
            { label: t("adjustment.createTitle") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("common.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("adjustment.noPermissionToCreate")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate("/payroll/adjustments")}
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
        title={t("adjustment.createTitle")}
        subtitle={t("adjustment.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("adjustment.title"), to: "/payroll/adjustments" },
          { label: t("adjustment.createTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/payroll/adjustments")}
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

        <SectionCard
          title={t("adjustment.adjustmentInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("adjustment.employeeId")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.employeeId}
                helperText={errors.employeeId?.message}
                {...register("employeeId", { valueAsNumber: true })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.payrollPeriodId}>
                <InputLabel>{t("adjustment.payrollPeriod")}</InputLabel>
                <Select
                  value={watch("payrollPeriodId") ?? ""}
                  label={t("adjustment.payrollPeriod")}
                  onChange={(e) =>
                    setValue("payrollPeriodId", e.target.value as number)
                  }
                  disabled={isSubmitting}
                >
                  {periods?.data?.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.year}/{String(p.month).padStart(2, "0")}
                    </MenuItem>
                  ))}
                </Select>
                {errors.payrollPeriodId && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {errors.payrollPeriodId.message}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.salaryComponentId}>
                <InputLabel>{t("adjustment.salaryComponent")}</InputLabel>
                <Select
                  value={watch("salaryComponentId") ?? ""}
                  label={t("adjustment.salaryComponent")}
                  onChange={(e) =>
                    setValue("salaryComponentId", e.target.value as number)
                  }
                  disabled={isSubmitting}
                >
                  {components?.data?.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.code} — {c.nameEn}
                    </MenuItem>
                  ))}
                </Select>
                {errors.salaryComponentId && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {errors.salaryComponentId.message}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.type}>
                <InputLabel>{t("adjustment.type")}</InputLabel>
                <Select
                  value={watchType}
                  label={t("adjustment.type")}
                  onChange={(e) => setValue("type", e.target.value as number)}
                  disabled={isSubmitting}
                >
                  <MenuItem value={AdjustmentType.Bonus}>
                    {t("adjustment.typeBonus")}
                  </MenuItem>
                  <MenuItem value={AdjustmentType.Deduction}>
                    {t("adjustment.typeDeduction")}
                  </MenuItem>
                </Select>
                {errors.type && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {errors.type.message}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("adjustment.title")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.title}
                helperText={errors.title?.message}
                {...register("title")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("adjustment.amount")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.amount}
                helperText={errors.amount?.message}
                {...register("amount", { valueAsNumber: true })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("adjustment.notes")}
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
            onClick={() => navigate("/payroll/adjustments")}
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

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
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
import { createSalaryComponent } from "../api/salaryComponentApi";
import {
  createSalaryComponentSchema,
  type CreateSalaryComponentFormData,
} from "../schemas/salaryComponentSchema";
import { CalculationType, SalaryComponentType } from "../types/salaryComponent.types";

export function CreateSalaryComponentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payroll.create,
  );

  const schema = useMemo(() => createSalaryComponentSchema(t), [t]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateSalaryComponentFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      nameAr: "",
      nameEn: "",
      code: "",
      type: SalaryComponentType.Allowance,
      calculationType: CalculationType.FixedAmount,
      isTaxable: false,
      isAttendanceRelated: false,
      isDefault: false,
    },
  });

  const watchType = watch("type");
  const watchCalculationType = watch("calculationType");

  async function onSubmit(data: CreateSalaryComponentFormData) {
    setServerError("");
    setIsSubmitting(true);

    try {
      const result = await createSalaryComponent(data);
      if (result.success) {
        navigate("/payroll/salary-components");
      } else {
        setServerError(result.message);
      }
    } catch {
      setServerError(t("salaryComponent.createError"));
      showError(t("salaryComponent.createError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!canCreate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("salaryComponent.createTitle")}
          subtitle={t("salaryComponent.createSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("salaryComponent.title"), to: "/payroll/salary-components" },
            { label: t("salaryComponent.createTitle") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("common.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("salaryComponent.noPermissionToCreate")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate("/payroll/salary-components")}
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
        title={t("salaryComponent.createTitle")}
        subtitle={t("salaryComponent.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("salaryComponent.title"), to: "/payroll/salary-components" },
          { label: t("salaryComponent.createTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/payroll/salary-components")}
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
          title={t("salaryComponent.componentInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("salaryComponent.code")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.code}
                helperText={errors.code?.message}
                {...register("code")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.type}>
                <InputLabel>{t("salaryComponent.type")}</InputLabel>
                <Select
                  value={watchType}
                  label={t("salaryComponent.type")}
                  onChange={(e) => setValue("type", e.target.value as number)}
                  disabled={isSubmitting}
                >
                  <MenuItem value={SalaryComponentType.Basic}>
                    {t("salaryComponent.typeBasic")}
                  </MenuItem>
                  <MenuItem value={SalaryComponentType.Allowance}>
                    {t("salaryComponent.typeAllowance")}
                  </MenuItem>
                  <MenuItem value={SalaryComponentType.Deduction}>
                    {t("salaryComponent.typeDeduction")}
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
                label={t("salaryComponent.nameEn")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.nameEn}
                helperText={errors.nameEn?.message}
                {...register("nameEn")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("salaryComponent.nameAr")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.nameAr}
                helperText={errors.nameAr?.message}
                {...register("nameAr")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.calculationType}>
                <InputLabel>{t("salaryComponent.calculationType")}</InputLabel>
                <Select
                  value={watchCalculationType}
                  label={t("salaryComponent.calculationType")}
                  onChange={(e) =>
                    setValue("calculationType", e.target.value as number)
                  }
                  disabled={isSubmitting}
                >
                  <MenuItem value={CalculationType.FixedAmount}>
                    {t("salaryComponent.calcFixed")}
                  </MenuItem>
                  <MenuItem value={CalculationType.Percentage}>
                    {t("salaryComponent.calcPercentage")}
                  </MenuItem>
                </Select>
                {errors.calculationType && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {errors.calculationType.message}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    {...register("isTaxable")}
                    disabled={isSubmitting}
                  />
                }
                label={t("salaryComponent.taxable")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    {...register("isAttendanceRelated")}
                    disabled={isSubmitting}
                  />
                }
                label={t("salaryComponent.attendanceRelated")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    {...register("isDefault")}
                    disabled={isSubmitting}
                  />
                }
                label={t("salaryComponent.default")}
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
            onClick={() => navigate("/payroll/salary-components")}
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

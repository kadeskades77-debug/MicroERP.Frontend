import { zodResolver } from "@hookform/resolvers/zod";
import {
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
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  FormError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
} from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  getSalaryComponent,
  updateSalaryComponent,
} from "../api/salaryComponentApi";
import {
  updateSalaryComponentSchema,
  type UpdateSalaryComponentFormData,
} from "../schemas/salaryComponentSchema";
import { CalculationType, SalaryComponentType } from "../types/salaryComponent.types";
import { payrollKeys } from "../../query-keys";

export function UpdateSalaryComponentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams<{ id: string }>();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const componentId = Number(id);

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.payroll.update,
  );

  const schema = useMemo(() => updateSalaryComponentSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<UpdateSalaryComponentFormData>({
    resolver: zodResolver(schema),
  });

  const watchType = useWatch({ control, name: "type" });
  const watchCalculationType = useWatch({
    control,
    name: "calculationType",
  });

  useEffect(() => {
    if (!componentId) return;

    getSalaryComponent(componentId)
      .then((result) => {
        if (result.success && result.data) {
          reset({
            nameAr: result.data.nameAr,
            nameEn: result.data.nameEn,
            code: result.data.code,
            type: result.data.type ?? SalaryComponentType.Allowance,
            calculationType:
              result.data.calculationType ?? CalculationType.FixedAmount,
            isTaxable: result.data.isTaxable,
            isAttendanceRelated: result.data.isAttendanceRelated,
            isDefault: result.data.isDefault,
          });
        } else {
          setLoadError(result.message || t("salaryComponent.loadError"));
        }
      })
      .catch(() => {
        setLoadError(t("salaryComponent.loadError"));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [componentId, reset, t]);

  async function onSubmit(data: UpdateSalaryComponentFormData) {
    setServerError("");
    setIsSubmitting(true);

    try {
      const result = await updateSalaryComponent(componentId, data);
      if (result.success) {
        void queryClient.invalidateQueries({
          queryKey: payrollKeys.auditHistoryRoot(),
        });
        navigate("/payroll/salary-components");
      } else {
        setServerError(result.message);
      }
    } catch {
      setServerError(t("salaryComponent.updateError"));
      showError(t("salaryComponent.updateError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return <PageLoading message={t("common.loading")} />;
  }

  if (loadError) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("salaryComponent.editTitle")}
          subtitle={t("salaryComponent.editSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("salaryComponent.title"), to: "/payroll/salary-components" },
            { label: t("salaryComponent.editTitle") },
          ]}
        />
        <FormError message={loadError} />
      </PageShell>
    );
  }

  if (!canUpdate) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("salaryComponent.editTitle")}
          subtitle={t("salaryComponent.editSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("salaryComponent.title"), to: "/payroll/salary-components" },
            { label: t("salaryComponent.editTitle") },
          ]}
        />
        <SectionCard>
          <AccessDenied action={<Button
              variant="contained"
              onClick={() => navigate("/payroll/salary-components")}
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
        title={t("salaryComponent.editTitle")}
        subtitle={t("salaryComponent.editSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("salaryComponent.title"), to: "/payroll/salary-components" },
          { label: t("salaryComponent.editTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/payroll/salary-components")}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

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
                  value={watchType ?? ""}
                  label={t("salaryComponent.type")}
                  onChange={(e) => setValue("type", e.target.value)}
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
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ms: 1.5 }}>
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
                  value={watchCalculationType ?? ""}
                  label={t("salaryComponent.calculationType")}
                  onChange={(e) =>
                    setValue("calculationType", e.target.value)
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
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ms: 1.5 }}>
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

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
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

import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { usePayrollPeriods } from "../../hooks/usePayrollPeriods";
import { createPayrollAdjustmentForAllEmployees } from "../api/payrollAdjustmentApi";
import { useSalaryComponents } from "../hooks/useSalaryComponents";
import {
  createBatchAdjustmentSchema,
  type CreateBatchAdjustmentFormData,
} from "../schemas/payrollAdjustmentSchema";
import { AdjustmentType } from "../types/payrollAdjustment.types";

export function BatchAdjustmentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formData, setFormData] =
    useState<CreateBatchAdjustmentFormData | null>(null);

  const { data: periods } = usePayrollPeriods();
  const { data: components } = useSalaryComponents();

  const schema = useMemo(() => createBatchAdjustmentSchema(t), [t]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateBatchAdjustmentFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      payrollPeriodId: 0,
      salaryComponentId: 0,
      type: AdjustmentType.Bonus,
      title: "",
      notes: "",
      amount: 0,
    },
  });

  const watchType = watch("type");

  function onSubmit(data: CreateBatchAdjustmentFormData) {
    setFormData(data);
    setConfirmOpen(true);
  }

  async function handleConfirmBatch() {
    if (!formData) return;

    setServerError("");
    setIsSubmitting(true);
    setConfirmOpen(false);

    try {
      const result = await createPayrollAdjustmentForAllEmployees(formData);
      if (result.success) {
        const count = result.data?.length ?? 0;
        showSuccess(
          t("adjustment.batchSuccess", { count: String(count) }),
        );
        navigate("/payroll/adjustments");
      } else {
        setServerError(result.message);
      }
    } catch {
      setServerError(t("adjustment.batchError"));
      showError(t("adjustment.batchError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Box sx={{ maxWidth: 900 }}>
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {serverError && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {serverError}
          </Alert>
        )}

        <SectionCard
          title={t("adjustment.batchInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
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
            color="warning"
            sx={{ minWidth: 140 }}
          >
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("adjustment.batchCreate")
            )}
          </Button>
        </Box>
      </Box>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>{t("adjustment.batchConfirmTitle")}</DialogTitle>
        <Divider />
        <DialogContent>
          <Typography>{t("adjustment.batchConfirmMessage")}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleConfirmBatch}
            variant="contained"
            color="warning"
          >
            {t("adjustment.batchConfirm")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function SectionCard({
  title,
  sx,
  children,
}: {
  title: string;
  sx?: object;
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={[
        {
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          p: 3,
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      <Typography variant="h6" sx={{ mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

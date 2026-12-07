import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useId, useMemo } from "react";
import { useForm } from "react-hook-form";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useUpdateEmployeeSalary } from "../hooks/useUpdateEmployeeSalary";
import { salarySchema, type SalaryFormData } from "../schemas/salarySchemaI18n";

interface UpdateSalaryDialogProps {
  open: boolean;
  employeeId: number;
  employeeName: string;
  currentSalary: number;
  onClose: () => void;
}

export function UpdateSalaryDialog({
  open,
  employeeId,
  employeeName,
  currentSalary,
  onClose,
}: UpdateSalaryDialogProps) {
  const { t } = useTranslation();
  const { showError } = useSnackbar();
  const changeSalary = useUpdateEmployeeSalary();
  const titleId = useId();
  const descriptionId = useId();

  const schema = useMemo(() => salarySchema(t), [t]);

  const salaryForm = useForm<SalaryFormData>({
    resolver: zodResolver(schema),
    defaultValues: { salary: currentSalary },
  });

  useEffect(() => {
    if (open) {
      salaryForm.reset({ salary: currentSalary });
    }
  }, [open, currentSalary, salaryForm]);

  function handleClose() {
    if (changeSalary.isPending) return;
    onClose();
  }

  function handleSubmit(data: SalaryFormData) {
    if (changeSalary.isPending) return;

    changeSalary.mutate(
      { id: employeeId, data: { salary: data.salary } },
      {
        onSuccess: (result) => {
          if (result.success) {
            handleClose();
          } else {
            showError(result.message || t("employee.changeSalaryError"));
          }
        },
        onError: (error) => {
          showError(
            getApiErrorMessage(error, t("employee.changeSalaryError")),
          );
        },
      },
    );
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <DialogTitle id={titleId} sx={{ fontWeight: 600 }}>{t("employee.changeSalary")}</DialogTitle>
      <DialogContent>
        <Typography
          id={descriptionId}
          variant="body2"
          sx={{ mb: 2, color: "text.secondary" }}
        >
          {t("employee.confirmChangeSalary")}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
          {employeeName}
        </Typography>
        <Box component="form" onSubmit={salaryForm.handleSubmit(handleSubmit)}>
          <TextField
            label={t("employee.newSalary")}
            type="number"
            fullWidth
            disabled={changeSalary.isPending}
            error={!!salaryForm.formState.errors.salary}
            helperText={salaryForm.formState.errors.salary?.message}
            {...salaryForm.register("salary", { valueAsNumber: true })}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button
          onClick={handleClose}
          disabled={changeSalary.isPending}
          sx={{ color: "text.secondary" }}
        >
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={salaryForm.handleSubmit(handleSubmit)}
          disabled={changeSalary.isPending}
        >
          {changeSalary.isPending ? <CircularProgress size={20} color="inherit" /> : t("common.save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

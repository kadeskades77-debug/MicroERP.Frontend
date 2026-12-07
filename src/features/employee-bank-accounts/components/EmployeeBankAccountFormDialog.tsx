import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useId, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useCreateEmployeeBankAccount } from "../hooks/useCreateEmployeeBankAccount";
import { useUpdateEmployeeBankAccount } from "../hooks/useUpdateEmployeeBankAccount";
import {
  employeeBankAccountSchema,
  type EmployeeBankAccountFormData,
} from "../schemas/employeeBankAccountSchemaI18n";
import type { EmployeeBankAccountDto } from "../types/employeeBankAccount.types";
import { maskSensitiveValue } from "../utils/maskSensitiveValue";

interface EmployeeBankAccountFormDialogProps {
  open: boolean;
  mode: "create" | "edit";
  employeeId: number;
  account: EmployeeBankAccountDto | null;
  onClose: () => void;
  onSaved: () => void;
}

const emptyValues: EmployeeBankAccountFormData = {
  bankName: "",
  branchName: "",
  accountNumber: "",
  iban: "",
  isPrimary: false,
  removeIban: false,
};

export function EmployeeBankAccountFormDialog({
  open,
  mode,
  employeeId,
  account,
  onClose,
  onSaved,
}: EmployeeBankAccountFormDialogProps) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const createAccount = useCreateEmployeeBankAccount();
  const updateAccount = useUpdateEmployeeBankAccount();
  const titleId = useId();

  const schema = useMemo(() => employeeBankAccountSchema(t), [t]);

  const form = useForm<EmployeeBankAccountFormData>({
    resolver: zodResolver(schema),
    defaultValues: emptyValues,
  });

  const isPending = createAccount.isPending || updateAccount.isPending;
  const removeIban = useWatch({
    control: form.control,
    name: "removeIban",
  });

  useEffect(() => {
    if (!open) return;

    if (mode === "edit" && account) {
      form.reset({
        bankName: account.bankName,
        branchName: account.branchName ?? "",
        accountNumber: "",
        iban: "",
        isPrimary: account.isPrimary,
        removeIban: false,
      });
      return;
    }

    form.reset(emptyValues);
  }, [open, mode, account, form]);

  function handleClose() {
    if (isPending) return;
    onClose();
  }

  function handleSubmit(data: EmployeeBankAccountFormData) {
    if (isPending) return;

    const bankName = data.bankName.trim();
    const branchName = data.branchName?.trim()
      ? data.branchName.trim()
      : null;
    const accountNumber = data.accountNumber.trim();

    if (mode === "create") {
      const iban = data.iban?.trim()
        ? data.iban.trim()
        : null;

      createAccount.mutate(
        {
          employeeId,
          data: {
            bankName,
            branchName,
            accountNumber,
            iban,
            isPrimary: data.isPrimary,
          },
        },
        {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(
                t("employeeBankAccounts.createSuccess"),
              );
              onSaved();
            } else {
              showError(
                result.message ||
                  t("employeeBankAccounts.createError"),
              );
            }
          },
          onError: (error) => {
            showError(
              getApiErrorMessage(
                error,
                t("employeeBankAccounts.createError"),
              ),
            );
          },
        },
      );
      return;
    }

    if (!account) return;

    // Never echo the (backend-masked) current IBAN back. A blank IBAN means
    // "keep the existing value" and must be sent as null.
    const iban = data.removeIban
      ? null
      : data.iban?.trim()
        ? data.iban.trim()
        : null;

    updateAccount.mutate(
      {
        employeeId,
        id: account.id,
        data: {
          bankName,
          branchName,
          accountNumber,
          iban,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("employeeBankAccounts.updateSuccess"));
            onSaved();
          } else {
            showError(
              result.message ||
                t("employeeBankAccounts.updateError"),
            );
          }
        },
        onError: (error) => {
          showError(
            getApiErrorMessage(
              error,
              t("employeeBankAccounts.updateError"),
            ),
          );
        },
      },
    );
  }

  const currentAccountMask =
    mode === "edit" && account
      ? (maskSensitiveValue(account.accountNumber) ?? "—")
      : null;
  const currentIbanMask =
    mode === "edit" && account?.iban
      ? (maskSensitiveValue(account.iban) ?? "—")
      : null;
  const errors = form.formState.errors;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby={titleId}
      aria-busy={isPending}
    >
      <DialogTitle
        id={titleId}
        sx={{ fontWeight: 600, fontSize: "1.125rem" }}
      >
        {mode === "create"
          ? t("employeeBankAccounts.addAccount")
          : t("employeeBankAccounts.editAccount")}
      </DialogTitle>

      <DialogContent>
        <Box
          component="form"
          onSubmit={form.handleSubmit(handleSubmit)}
          noValidate
          sx={{ pt: 1 }}
        >
          <Stack spacing={2.5}>
            <TextField
              label={t("employeeBankAccounts.bankName")}
              fullWidth
              required
              disabled={isPending}
              error={!!errors.bankName}
              helperText={errors.bankName?.message}
              {...form.register("bankName")}
            />

            <TextField
              label={t("employeeBankAccounts.branchName")}
              fullWidth
              disabled={isPending}
              error={!!errors.branchName}
              helperText={errors.branchName?.message}
              {...form.register("branchName")}
            />

            <TextField
              label={t("employeeBankAccounts.accountNumber")}
              fullWidth
              required
              disabled={isPending}
              autoComplete="off"
              error={!!errors.accountNumber}
              helperText={
                errors.accountNumber?.message ??
                (currentAccountMask
                  ? t("employeeBankAccounts.currentMasked", {
                      value: currentAccountMask,
                    })
                  : undefined)
              }
              {...form.register("accountNumber")}
            />

            {mode === "edit" && (
              <Typography
                variant="caption"
                sx={{ color: "text.secondary", mt: -2 }}
              >
                {t(
                  "employeeBankAccounts.accountNumberEditHint",
                )}
              </Typography>
            )}

            <TextField
              label={t("employeeBankAccounts.iban")}
              fullWidth
              disabled={isPending || removeIban}
              autoComplete="off"
              error={!!errors.iban}
              helperText={
                errors.iban?.message ??
                (currentIbanMask
                  ? `${t("employeeBankAccounts.currentMasked", {
                      value: currentIbanMask,
                    })} ${t("employeeBankAccounts.ibanEditHint")}`
                  : undefined)
              }
              {...form.register("iban")}
            />

            {mode === "edit" && account?.iban && (
              <Controller
                control={form.control}
                name="removeIban"
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value}
                        onChange={(_, checked) =>
                          field.onChange(checked)
                        }
                        disabled={isPending}
                      />
                    }
                    label={t(
                      "employeeBankAccounts.removeIban",
                    )}
                  />
                )}
              />
            )}

            {mode === "create" && (
              <Controller
                control={form.control}
                name="isPrimary"
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value}
                        onChange={(_, checked) =>
                          field.onChange(checked)
                        }
                        disabled={isPending}
                      />
                    }
                    label={t(
                      "employeeBankAccounts.isPrimary",
                    )}
                  />
                )}
              />
            )}
          </Stack>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button
          onClick={handleClose}
          disabled={isPending}
          sx={{ color: "text.secondary" }}
        >
          {t("common.cancel")}
        </Button>

        <Button
          onClick={form.handleSubmit(handleSubmit)}
          variant="contained"
          disabled={isPending || (mode === "edit" && !account)}
          sx={{ minWidth: 100 }}
        >
          {isPending ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            t("common.save")
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

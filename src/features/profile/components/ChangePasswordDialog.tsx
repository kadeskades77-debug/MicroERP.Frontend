import { zodResolver } from "@hookform/resolvers/zod";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { FormError } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useChangeMyPassword } from "../hooks/useChangeMyPassword";
import {
  changePasswordSchema,
  type ChangePasswordFormData,
} from "../schemas/changePasswordSchema";

interface ChangePasswordDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ChangePasswordDialog({
  open,
  onClose,
}: ChangePasswordDialogProps) {
  const { t } = useTranslation();
  const { showSuccess } = useSnackbar();
  const changePassword = useChangeMyPassword();
  const [serverError, setServerError] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const schema = useMemo(() => changePasswordSchema(t), [t]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    }
  }, [open, reset]);

  const isPending = changePassword.isPending;

  const clearLocalState = () => {
    reset({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setServerError("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handleClose = () => {
    if (isPending) return;
    clearLocalState();
    onClose();
  };

  const onSubmit = (data: ChangePasswordFormData) => {
    if (isPending) return;
    setServerError("");

    changePassword.mutate(
      {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            clearLocalState();
            showSuccess(t("myProfile.changePasswordSuccess"));
            onClose();
          } else {
            setServerError(result.message);
          }
        },
        onError: (error) => {
          setServerError(
            getApiErrorMessage(
              error,
              t("myProfile.changePasswordError"),
            ),
          );
        },
      },
    );
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="change-password-dialog-title"
    >
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <DialogTitle
          id="change-password-dialog-title"
          sx={{ fontWeight: 600 }}
        >
          {t("myProfile.changePassword")}
        </DialogTitle>
        <DialogContent>
          {serverError && <FormError message={serverError} />}
          <TextField
            label={t("myProfile.currentPassword")}
            type={showCurrentPassword ? "text" : "password"}
            fullWidth
            autoComplete="current-password"
            disabled={isPending}
            error={!!errors.currentPassword}
            helperText={errors.currentPassword?.message}
            sx={{ mt: 1 }}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={
                        showCurrentPassword
                          ? t("login.hidePassword")
                          : t("login.showPassword")
                      }
                      onClick={() =>
                        setShowCurrentPassword((value) => !value)
                      }
                      onMouseDown={(event) =>
                        event.preventDefault()
                      }
                      edge="end"
                      size="small"
                    >
                      {showCurrentPassword ? (
                        <VisibilityOff fontSize="small" />
                      ) : (
                        <Visibility fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
            {...register("currentPassword")}
          />
          <TextField
            label={t("myProfile.newPassword")}
            type={showNewPassword ? "text" : "password"}
            fullWidth
            autoComplete="new-password"
            disabled={isPending}
            error={!!errors.newPassword}
            helperText={errors.newPassword?.message}
            sx={{ mt: 2 }}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={
                        showNewPassword
                          ? t("login.hidePassword")
                          : t("login.showPassword")
                      }
                      onClick={() =>
                        setShowNewPassword((value) => !value)
                      }
                      onMouseDown={(event) =>
                        event.preventDefault()
                      }
                      edge="end"
                      size="small"
                    >
                      {showNewPassword ? (
                        <VisibilityOff fontSize="small" />
                      ) : (
                        <Visibility fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
            {...register("newPassword")}
          />
          <TextField
            label={t("myProfile.confirmNewPassword")}
            type={showConfirmPassword ? "text" : "password"}
            fullWidth
            autoComplete="new-password"
            disabled={isPending}
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
            sx={{ mt: 2 }}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={
                        showConfirmPassword
                          ? t("login.hidePassword")
                          : t("login.showPassword")
                      }
                      onClick={() =>
                        setShowConfirmPassword((value) => !value)
                      }
                      onMouseDown={(event) =>
                        event.preventDefault()
                      }
                      edge="end"
                      size="small"
                    >
                      {showConfirmPassword ? (
                        <VisibilityOff fontSize="small" />
                      ) : (
                        <Visibility fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
            {...register("confirmPassword")}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={handleClose}
            disabled={isPending}
            sx={{ color: "text.secondary", minWidth: 100 }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isPending}
            sx={{ minWidth: 160 }}
          >
            {isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("myProfile.changePassword")
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

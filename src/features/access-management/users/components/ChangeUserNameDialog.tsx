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
  TextField,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useChangeUserName } from "../hooks/useChangeUserName";
import {
  changeUserNameSchema,
  type ChangeUserNameFormData,
} from "../schemas/changeUserNameSchema";

interface ChangeUserNameDialogProps {
  open: boolean;
  userId: string;
  currentUserName: string;
  onClose: () => void;
}

export function ChangeUserNameDialog({
  open,
  userId,
  currentUserName,
  onClose,
}: ChangeUserNameDialogProps) {
  const { t } = useTranslation();
  const { showSuccess } = useSnackbar();
  const changeUserName = useChangeUserName();
  const [serverError, setServerError] = useState("");

  const schema = useMemo(() => changeUserNameSchema(t), [t]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangeUserNameFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      userName: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({ userName: "" });
    }
  }, [open, reset]);

  const isPending = changeUserName.isPending;

  const handleClose = () => {
    if (isPending) return;
    setServerError("");
    onClose();
  };

  const onSubmit = (data: ChangeUserNameFormData) => {
    if (isPending) return;
    setServerError("");

    changeUserName.mutate(
      { userId, data },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("users.changeUsernameSuccess"));
            setServerError("");
            onClose();
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          setServerError(t("users.changeUsernameError"));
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
    >
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <DialogTitle sx={{ fontWeight: 600 }}>
          {t("users.changeUsername")}
        </DialogTitle>
        <DialogContent>
          {serverError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {serverError}
            </Alert>
          )}
          <TextField
            label={t("users.currentUsername")}
            fullWidth
            value={currentUserName}
            slotProps={{
              input: {
                readOnly: true,
              },
            }}
            sx={{ mt: 1 }}
          />
          <TextField
            label={t("users.newUsername")}
            fullWidth
            disabled={isPending}
            error={!!errors.userName}
            helperText={errors.userName?.message}
            sx={{ mt: 2 }}
            {...register("userName")}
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
              t("users.changeUsername")
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

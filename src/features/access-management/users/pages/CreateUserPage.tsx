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
import { useCreateUser } from "../hooks/useCreateUser";
import {
  createUserSchema,
  type CreateUserFormData,
} from "../schemas/createUserSchema";

export function CreateUserPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const createUser = useCreateUser();
  const [serverError, setServerError] = useState("");
  const [createdPassword, setCreatedPassword] = useState<string | null>(null);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.identity.userRegister,
  );

  const schema = useMemo(() => createUserSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: CreateUserFormData) => {
    setServerError("");

    createUser.mutate(data, {
      onSuccess: (result) => {
        if (result.success && result.data) {
          setCreatedPassword(result.data.password);
          showSuccess(t("users.createSuccess"));
        } else {
          setServerError(result.message);
        }
      },
      onError: () => {
        const msg = t("users.createError");
        setServerError(msg);
        showError(msg);
      },
    });
  };

  if (!canCreate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("users.createUser")}
          subtitle={t("users.createUserSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("users.title"), to: "/admin/users" },
            { label: t("users.createUser") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("employee.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("users.noPermissionToCreate")}
            </Typography>
            <Button variant="contained" onClick={() => navigate("/admin/users")}>
              {t("employee.back")}
            </Button>
          </Box>
        </SectionCard>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900 }}>
      <PageHeader
        title={t("users.createUser")}
        subtitle={t("users.createUserSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("users.title"), to: "/admin/users" },
          { label: t("users.createUser") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/admin/users")}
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

        {createdPassword && (
          <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              {t("users.createdPasswordNotice")}
            </Typography>
            <TextField
              value={createdPassword}
              size="small"
              fullWidth
              slotProps={{ input: { readOnly: true } }}
            />
          </Alert>
        )}

        <SectionCard title={t("users.userInformation")} sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("users.fullName")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.fullName}
                helperText={errors.fullName?.message}
                {...register("fullName")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("users.email")}
                type="email"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register("email")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("users.password")}
                type="password"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.password}
                helperText={errors.password?.message}
                {...register("password")}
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
            onClick={() => navigate("/admin/users")}
            disabled={isSubmitting}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || !!createdPassword}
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

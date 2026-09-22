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
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { PageError, PageHeader, PageLoading, SectionCard } from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { useUser } from "../hooks/useUser";
import { useUpdateUser } from "../hooks/useUpdateUser";
import {
  updateUserSchema,
  type UpdateUserFormData,
} from "../schemas/updateUserSchema";

export function UpdateUserPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const { userId } = useParams<{ userId: string }>();
  const { data, isLoading, isError, error } = useUser(userId ?? "");
  const updateUser = useUpdateUser();
  const [serverError, setServerError] = useState("");

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.identity.userChangeEmail,
  );

  const user = data?.data;

  const schema = useMemo(() => updateUserSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateUserFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user?.fullName ?? "",
      email: user?.email ?? "",
    },
    values: user
      ? {
          fullName: user.fullName,
          email: user.email,
        }
      : undefined,
  });

  const onSubmit = (data: UpdateUserFormData) => {
    if (!userId) return;
    setServerError("");

    updateUser.mutate(
      { userId, data },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("users.updateSuccess"));
            navigate(`/admin/users/${userId}`);
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          const msg = t("users.updateError");
          setServerError(msg);
          showError(msg);
        },
      },
    );
  };

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !user) {
    return <PageError message={error?.message ?? t("users.loadError")} />;
  }

  if (!canUpdate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("users.editUser")}
          subtitle={t("users.editUserSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("users.title"), to: "/admin/users" },
            { label: user.fullName, to: `/admin/users/${userId}` },
            { label: t("users.editUser") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("employee.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("users.noPermissionToUpdate")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate(`/admin/users/${userId}`)}
            >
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
        title={t("users.editUser")}
        subtitle={t("users.editUserSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("users.title"), to: "/admin/users" },
          { label: user.fullName, to: `/admin/users/${userId}` },
          { label: t("users.editUser") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/admin/users/${userId}`)}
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
            onClick={() => navigate(`/admin/users/${userId}`)}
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

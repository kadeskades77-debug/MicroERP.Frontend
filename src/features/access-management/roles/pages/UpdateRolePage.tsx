import { zodResolver } from "@hookform/resolvers/zod";
import {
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
import { AccessDenied, FormError, PageError, PageHeader, PageLoading, PageShell, SectionCard } from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { useRole } from "../hooks/useRole";
import { useUpdateRole } from "../hooks/useUpdateRole";
import {
  updateRoleSchema,
  type UpdateRoleFormData,
} from "../schemas/updateRoleSchema";

export function UpdateRolePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const { roleId } = useParams<{ roleId: string }>();
  const { data, isLoading, isError, error } = useRole(roleId ?? "");
  const updateRole = useUpdateRole();
  const [serverError, setServerError] = useState("");

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.roleUpdate,
  );

  const role = data?.data;

  const schema = useMemo(() => updateRoleSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateRoleFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: role?.name ?? "",
      description: role?.description ?? "",
    },
    values: role
      ? {
          name: role.name,
          description: role.description ?? "",
        }
      : undefined,
  });

  const onSubmit = (data: UpdateRoleFormData) => {
    if (!roleId) return;
    setServerError("");

    updateRole.mutate(
      { roleId, data },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("roles.updateSuccess"));
            navigate(`/admin/roles/${roleId}`);
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          const msg = t("roles.updateError");
          setServerError(msg);
          showError(msg);
        },
      },
    );
  };

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !role) {
    return <PageError message={error?.message ?? t("roles.loadError")} />;
  }

  if (role.isSystem) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("roles.editRole")}
          subtitle={t("roles.editRoleSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("roles.title"), to: "/admin/roles" },
            { label: role.name, to: `/admin/roles/${roleId}` },
            { label: t("roles.editRole") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("roles.systemRoleNoEdit")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate(`/admin/roles/${roleId}`)}
            >
              {t("employee.back")}
            </Button>
          </Box>
        </SectionCard>
      </PageShell>
    );
  }

  if (!canUpdate) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("roles.editRole")}
          subtitle={t("roles.editRoleSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("roles.title"), to: "/admin/roles" },
            { label: role.name, to: `/admin/roles/${roleId}` },
            { label: t("roles.editRole") },
          ]}
        />
        <SectionCard>
          <AccessDenied action={<Button
              variant="contained"
              onClick={() => navigate(`/admin/roles/${roleId}`)}
            >
              {t("employee.back")}
            </Button>} />
        </SectionCard>
      </PageShell>
    );
  }

  return (
    <PageShell width="form">
      <PageHeader
        title={t("roles.editRole")}
        subtitle={t("roles.editRoleSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("roles.title"), to: "/admin/roles" },
          { label: role.name, to: `/admin/roles/${roleId}` },
          { label: t("roles.editRole") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/admin/roles/${roleId}`)}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

        <SectionCard title={t("roles.roleInformation")} sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("roles.name")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.name}
                helperText={errors.name?.message}
                {...register("name")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("roles.description")}
                fullWidth
                multiline
                rows={3}
                disabled={isSubmitting}
                error={!!errors.description}
                helperText={errors.description?.message}
                {...register("description")}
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
            onClick={() => navigate(`/admin/roles/${roleId}`)}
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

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
import { usePermission } from "../hooks/usePermission";
import { useUpdatePermission } from "../hooks/useUpdatePermission";
import {
  updatePermissionSchema,
  type UpdatePermissionFormData,
} from "../schemas/updatePermissionSchema";

export function UpdatePermissionPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const { permissionId } = useParams<{ permissionId: string }>();
  const numericId = Number(permissionId);
  const { data, isLoading, isError, error } = usePermission(numericId);
  const updatePermission = useUpdatePermission();
  const [serverError, setServerError] = useState("");

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionUpdate,
  );

  const permission = data?.data;

  const schema = useMemo(() => updatePermissionSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePermissionFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: permission?.name ?? "",
      description: permission?.description ?? "",
    },
    values: permission
      ? {
          name: permission.name,
          description: permission.description ?? "",
        }
      : undefined,
  });

  const onSubmit = (data: UpdatePermissionFormData) => {
    if (!numericId) return;
    setServerError("");

    updatePermission.mutate(
      { permissionId: numericId, data },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("permissions.updateSuccess"));
            navigate(`/admin/permissions/${numericId}`);
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          const msg = t("permissions.updateError");
          setServerError(msg);
          showError(msg);
        },
      },
    );
  };

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !permission) {
    return <PageError message={error?.message ?? t("permissions.loadError")} />;
  }

  if (!canUpdate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("permissions.editPermission")}
          subtitle={t("permissions.editPermissionSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("permissions.title"), to: "/admin/permissions" },
            { label: permission.name, to: `/admin/permissions/${permissionId}` },
            { label: t("permissions.editPermission") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("employee.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("permissions.noPermissionToUpdate")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate(`/admin/permissions/${permissionId}`)}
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
        title={t("permissions.editPermission")}
        subtitle={t("permissions.editPermissionSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("permissions.title"), to: "/admin/permissions" },
          { label: permission.name, to: `/admin/permissions/${permissionId}` },
          { label: t("permissions.editPermission") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/admin/permissions/${permissionId}`)}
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

        <SectionCard title={t("permissions.permissionInformation")} sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("permissions.name")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.name}
                helperText={errors.name?.message}
                {...register("name")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("permissions.keyLabel")}
                fullWidth
                disabled
                value={permission.key}
                slotProps={{
                  input: {
                    readOnly: true,
                  },
                }}
                helperText={t("permissions.keyReadOnly")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("permissions.description")}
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
            onClick={() => navigate(`/admin/permissions/${permissionId}`)}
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

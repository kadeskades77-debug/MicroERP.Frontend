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
import { usePermissionGroup } from "../hooks/usePermissionGroup";
import { useUpdatePermissionGroup } from "../hooks/useUpdatePermissionGroup";
import {
  updatePermissionGroupSchema,
  type UpdatePermissionGroupFormData,
} from "../schemas/updatePermissionGroupSchema";

export function UpdatePermissionGroupPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const { groupId } = useParams<{ groupId: string }>();
  const numericId = Number(groupId);
  const { data, isLoading, isError, error } = usePermissionGroup(numericId);
  const updateGroup = useUpdatePermissionGroup();
  const [serverError, setServerError] = useState("");

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionGroupUpdate,
  );

  const group = data?.data;

  const schema = useMemo(() => updatePermissionGroupSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePermissionGroupFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: group?.name ?? "",
      key: group?.key ?? "",
      description: group?.description ?? "",
    },
    values: group
      ? {
          name: group.name,
          key: group.key,
          description: group.description ?? "",
        }
      : undefined,
  });

  const onSubmit = (data: UpdatePermissionGroupFormData) => {
    if (!numericId) return;
    setServerError("");

    updateGroup.mutate(
      { groupId: numericId, data },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("permissionGroups.updateSuccess"));
            navigate(`/admin/permission-groups/${numericId}`);
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          const msg = t("permissionGroups.updateError");
          setServerError(msg);
          showError(msg);
        },
      },
    );
  };

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !group) {
    return <PageError message={error?.message ?? t("permissionGroups.loadError")} />;
  }

  if (group.isSystem) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("permissionGroups.editPermissionGroup")}
          subtitle={t("permissionGroups.editPermissionGroupSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("permissionGroups.title"), to: "/admin/permission-groups" },
            { label: group.name, to: `/admin/permission-groups/${groupId}` },
            { label: t("permissionGroups.editPermissionGroup") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("permissionGroups.systemGroupNoEdit")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate(`/admin/permission-groups/${groupId}`)}
            >
              {t("employee.back")}
            </Button>
          </Box>
        </SectionCard>
      </Box>
    );
  }

  if (!canUpdate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("permissionGroups.editPermissionGroup")}
          subtitle={t("permissionGroups.editPermissionGroupSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("permissionGroups.title"), to: "/admin/permission-groups" },
            { label: group.name, to: `/admin/permission-groups/${groupId}` },
            { label: t("permissionGroups.editPermissionGroup") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("employee.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("permissionGroups.noPermissionToUpdate")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate(`/admin/permission-groups/${groupId}`)}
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
        title={t("permissionGroups.editPermissionGroup")}
        subtitle={t("permissionGroups.editPermissionGroupSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("permissionGroups.title"), to: "/admin/permission-groups" },
          { label: group.name, to: `/admin/permission-groups/${groupId}` },
          { label: t("permissionGroups.editPermissionGroup") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/admin/permission-groups/${groupId}`)}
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

        <SectionCard title={t("permissionGroups.groupInformation")} sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("permissionGroups.name")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.name}
                helperText={errors.name?.message}
                {...register("name")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("permissionGroups.keyLabel")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.key}
                helperText={errors.key?.message}
                {...register("key")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("permissionGroups.description")}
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
            onClick={() => navigate(`/admin/permission-groups/${groupId}`)}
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

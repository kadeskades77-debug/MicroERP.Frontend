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
import { useCreatePermissionGroup } from "../hooks/useCreatePermissionGroup";
import {
  createPermissionGroupSchema,
  type CreatePermissionGroupFormData,
} from "../schemas/createPermissionGroupSchema";

export function CreatePermissionGroupPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const createGroup = useCreatePermissionGroup();
  const [serverError, setServerError] = useState("");

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionGroupCreate,
  );

  const schema = useMemo(() => createPermissionGroupSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreatePermissionGroupFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      key: "",
      description: "",
    },
  });

  const onSubmit = (data: CreatePermissionGroupFormData) => {
    setServerError("");

    createGroup.mutate(data, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("permissionGroups.createSuccess"));
          navigate("/admin/permission-groups");
        } else {
          setServerError(result.message);
        }
      },
      onError: () => {
        const msg = t("permissionGroups.createError");
        setServerError(msg);
        showError(msg);
      },
    });
  };

  if (!canCreate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("permissionGroups.createPermissionGroup")}
          subtitle={t("permissionGroups.createPermissionGroupSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("permissionGroups.title"), to: "/admin/permission-groups" },
            { label: t("permissionGroups.createPermissionGroup") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("employee.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("permissionGroups.noPermissionToCreate")}
            </Typography>
            <Button variant="contained" onClick={() => navigate("/admin/permission-groups")}>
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
        title={t("permissionGroups.createPermissionGroup")}
        subtitle={t("permissionGroups.createPermissionGroupSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("permissionGroups.title"), to: "/admin/permission-groups" },
          { label: t("permissionGroups.createPermissionGroup") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/admin/permission-groups")}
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
            onClick={() => navigate("/admin/permission-groups")}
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

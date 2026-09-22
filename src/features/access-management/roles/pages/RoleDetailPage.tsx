import {
  Box,
  Button,
  Chip,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  ConfirmDialog,
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
  StatusBadge,
} from "../../../../components";
import { useRole } from "../hooks/useRole";
import { useDeleteRole } from "../hooks/useDeleteRole";
import { ManagePermissionGroupsDialog } from "../components/ManagePermissionGroupsDialog";

export function RoleDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { roleId } = useParams<{ roleId: string }>();
  const { showSuccess, showError } = useSnackbar();

  const { data, isLoading, isError, error } = useRole(roleId ?? "");
  const deleteRole = useDeleteRole();

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.roleUpdate,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.roleDelete,
  );
  const canManageGroups = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.roleUpdate,
  );

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [groupsDialogOpen, setGroupsDialogOpen] = useState(false);

  const role = data?.data;

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !role) {
    return <PageError message={error?.message ?? t("roles.loadError")} />;
  }

  const canEditOrDelete = !role.isSystem;

  function handleDeleteConfirm() {
    if (!roleId) return;
    deleteRole.mutate(roleId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("roles.deleteSuccess"));
          setDeleteDialogOpen(false);
          navigate("/admin/roles");
        } else {
          showError(result.message || t("roles.deleteError"));
        }
      },
      onError: () => {
        showError(t("roles.deleteError"));
      },
    });
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={role.name}
        subtitle={role.description ?? undefined}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("roles.title"), to: "/admin/roles" },
          { label: role.name },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => navigate("/admin/roles")}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("employee.back")}
            </Button>
            {canUpdate && canEditOrDelete && (
              <Button
                variant="contained"
                onClick={() => navigate(`/admin/roles/${roleId}/edit`)}
              >
                {t("employee.edit")}
              </Button>
            )}
            {canDelete && canEditOrDelete && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setDeleteDialogOpen(true)}
              >
                {t("roles.deleteRole")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {role.name}
          </Typography>
          <StatusBadge
            label={
              role.isSystem
                ? t("roles.system")
                : t("roles.custom")
            }
            variant={role.isSystem ? "info" : "default"}
          />
        </Box>
        {role.description && (
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
            {role.description}
          </Typography>
        )}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("roles.permissionGroupsCount")}:
          </Typography>
          <Chip
            label={role.permissionGroupKeys.length}
            size="small"
            variant="outlined"
            sx={{ fontWeight: 500 }}
          />
        </Box>
      </SectionCard>

      <SectionCard
        title={t("roles.permissionGroups")}
        action={
          canManageGroups ? (
            <Button
              variant="outlined"
              size="small"
              onClick={() => setGroupsDialogOpen(true)}
              sx={{ textTransform: "none" }}
            >
              {t("roles.manageGroups")}
            </Button>
          ) : undefined
        }
        sx={{ mb: 3 }}
      >
        {role.permissionGroupKeys.length > 0 ? (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            {role.permissionGroupKeys.map((key) => (
              <Chip
                key={key}
                label={key}
                color="info"
                variant="outlined"
                sx={{ fontWeight: 500 }}
              />
            ))}
          </Box>
        ) : (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("roles.noGroups")}
          </Typography>
        )}
      </SectionCard>

      {canManageGroups && (
        <ManagePermissionGroupsDialog
          open={groupsDialogOpen}
          roleId={role.id}
          roleName={role.name}
          onClose={() => setGroupsDialogOpen(false)}
        />
      )}

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("roles.deleteTitle")}
        message={t("roles.deleteMessage")}
        itemName={role.name}
        confirmLabel={t("roles.deleteRole")}
        confirmColor="error"
        loading={deleteRole.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </Box>
  );
}

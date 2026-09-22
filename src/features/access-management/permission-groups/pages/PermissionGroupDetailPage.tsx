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
import { usePermissionGroup } from "../hooks/usePermissionGroup";
import { useDeletePermissionGroup } from "../hooks/useDeletePermissionGroup";
import { ManagePermissionsDialog } from "../components/ManagePermissionsDialog";

export function PermissionGroupDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { groupId } = useParams<{ groupId: string }>();
  const numericId = Number(groupId);
  const { showSuccess, showError } = useSnackbar();

  const { data, isLoading, isError, error } = usePermissionGroup(numericId);
  const deleteGroup = useDeletePermissionGroup();

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionGroupUpdate,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionGroupDelete,
  );

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);

  const group = data?.data;

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !group) {
    return <PageError message={error?.message ?? t("permissionGroups.loadError")} />;
  }

  const canEditOrDelete = !group.isSystem;

  function handleDeleteConfirm() {
    if (!numericId) return;
    deleteGroup.mutate(numericId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("permissionGroups.deleteSuccess"));
          setDeleteDialogOpen(false);
          navigate("/admin/permission-groups");
        } else {
          showError(result.message || t("permissionGroups.deleteError"));
        }
      },
      onError: () => {
        showError(t("permissionGroups.deleteError"));
      },
    });
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={group.name}
        subtitle={group.description ?? undefined}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("permissionGroups.title"), to: "/admin/permission-groups" },
          { label: group.name },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => navigate("/admin/permission-groups")}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("employee.back")}
            </Button>
            {canUpdate && canEditOrDelete && (
              <Button
                variant="contained"
                onClick={() =>
                  navigate(`/admin/permission-groups/${groupId}/edit`)
                }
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
                {t("permissionGroups.deletePermissionGroup")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {group.name}
          </Typography>
          <StatusBadge
            label={
              group.isSystem
                ? t("permissionGroups.system")
                : t("permissionGroups.custom")
            }
            variant={group.isSystem ? "info" : "default"}
          />
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 500 }}>
              {t("permissionGroups.keyLabel")}:
            </Typography>
            <Chip label={group.key} size="small" variant="outlined" sx={{ fontWeight: 500 }} />
          </Box>
          {group.description && (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {group.description}
            </Typography>
          )}
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("permissionGroups.permissionsCount")}:
          </Typography>
          <Chip
            label={group.permissions.length}
            size="small"
            variant="outlined"
            sx={{ fontWeight: 500 }}
          />
        </Box>
      </SectionCard>

      <SectionCard
        title={t("permissionGroups.permissions")}
        action={
          canUpdate && canEditOrDelete ? (
            <Button
              variant="outlined"
              size="small"
              onClick={() => setPermissionsDialogOpen(true)}
              sx={{ textTransform: "none" }}
            >
              {t("permissionGroups.managePermissionsButton")}
            </Button>
          ) : undefined
        }
        sx={{ mb: 3 }}
      >
        {group.permissions.length > 0 ? (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            {group.permissions.map((key) => (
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
            {t("permissionGroups.noPermissions")}
          </Typography>
        )}
      </SectionCard>

      {canUpdate && canEditOrDelete && (
        <ManagePermissionsDialog
          open={permissionsDialogOpen}
          groupId={group.id}
          groupName={group.name}
          currentPermissionKeys={group.permissions}
          onClose={() => setPermissionsDialogOpen(false)}
        />
      )}

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("permissionGroups.deleteTitle")}
        message={t("permissionGroups.deleteMessage")}
        itemName={group.name}
        confirmLabel={t("permissionGroups.deletePermissionGroup")}
        confirmColor="error"
        loading={deleteGroup.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </Box>
  );
}

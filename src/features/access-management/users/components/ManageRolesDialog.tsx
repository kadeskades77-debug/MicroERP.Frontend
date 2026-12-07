import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";

import {
  hasPermission,
  isProtectedSuperAdminRoleName,
  permissions,
} from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../../auth/store/authStore";
import { getAuthenticatedUserId } from "../../../auth/utils/tokenClaims";
import { useUserRoles, useAvailableRoles } from "../hooks/useUserRoles";
import { useAssignUserRoles, useRemoveUserRoles } from "../hooks/useUserRoleMutations";

const SUPER_ADMIN_ROLE = "SuperAdmin";

interface ManageRolesDialogProps {
  open: boolean;
  userId: string;
  userName: string;
  onClose: () => void;
}

export function ManageRolesDialog({
  open,
  userId,
  userName,
  onClose,
}: ManageRolesDialogProps) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();

  const isRoleSuperAdmin =
    currentUser?.roles.some(
      (role) => role.trim().toLowerCase() === SUPER_ADMIN_ROLE.toLowerCase(),
    ) ?? false;
  const canAssign = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.userRoleAssignUsers,
  );
  const canRemove = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.userRoleDelete,
  );
  const actorUserId = useMemo(() => getAuthenticatedUserId(), []);
  // The same actor-role scope serves assignment AND removal: removal is
  // authorized for non-SuperAdmin actors only for roles they personally
  // hold.
  const needsActorScope = !isRoleSuperAdmin && (canAssign || canRemove);

  const {
    data: userRolesData,
    isLoading: rolesLoading,
    isError: rolesError,
  } = useUserRoles(userId);
  const {
    data: availableRolesData,
    isLoading: availableLoading,
    isError: availableError,
  } = useAvailableRoles();
  const {
    data: actorRolesData,
    isLoading: isLoadingActorScope,
    isError: isActorScopeError,
  } = useUserRoles(needsActorScope && open ? actorUserId ?? "" : "");
  const assignRoles = useAssignUserRoles();
  const removeRoles = useRemoveUserRoles();

  const currentRoles = userRolesData?.data ?? [];
  const allRoles = availableRolesData?.data ?? [];
  const actorRoleIds = new Set(
    (actorRolesData?.data ?? []).map((r) => r.id),
  );
  const isSuperAdmin = isRoleSuperAdmin;
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);

  // The API returns failures as HTTP 400/403 with a message body, so
  // surface that message when present. A UI permission check never
  // guarantees backend authorization — the backend decides.
  function apiErrorMessage(error: unknown, fallback: string): string {
    const err = error as {
      response?: { status?: number; data?: { message?: string } };
    };
    const serverMessage = err?.response?.data?.message;
    if (serverMessage) return serverMessage;
    const status = err?.response?.status;
    if (status === 401 || status === 403) return t("users.roleAuthError");
    return fallback;
  }

  const currentRoleIds = currentRoles.map((r) => r.id);
  const availableToAdd = canAssign
    ? allRoles.filter(
        (r) =>
          !currentRoleIds.includes(r.id) &&
          !isProtectedSuperAdminRoleName(r.name) &&
          (isSuperAdmin || actorRoleIds.has(r.id)),
      )
    : [];
  const availableIdSet = new Set(availableToAdd.map((r) => r.id));
  const validSelectedIds = selectedToAdd.filter((id) =>
    availableIdSet.has(id),
  );

  function handleToggleAdd(roleId: string) {
    if (!canAssign) return;

    setSelectedToAdd((prev) => {
      const pruned = prev.filter((id) => availableIdSet.has(id));
      return pruned.includes(roleId)
        ? pruned.filter((id) => id !== roleId)
        : [...pruned, roleId];
    });
  }

  function handleAssign() {
    if (!canAssign || validSelectedIds.length === 0) return;
    assignRoles.mutate(
      { userId, roleIds: validSelectedIds },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("users.roleAssignSuccess"));
            setSelectedToAdd([]);
          } else {
            showError(result.message || t("users.roleAssignError"));
          }
        },
        onError: (error) => {
          showError(apiErrorMessage(error, t("users.roleAssignError")));
        },
      },
    );
  }

  // Non-SuperAdmin removal is limited to roles the actor personally
  // holds. While the actor-role scope is loading or failed, fail closed
  // so an unauthorized removal action is never exposed.
  function canRemoveRole(roleId: string) {
    if (!canRemove) return false;
    if (isSuperAdmin) return true;
    if (!needsActorScope) return false;
    return !isActorScopeError && actorRoleIds.has(roleId);
  }

  function handleRemove(roleId: string) {
    if (!canRemoveRole(roleId)) return;
    removeRoles.mutate(
      { userId, roleIds: [roleId] },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("users.roleRemoveSuccess"));
          } else {
            showError(result.message || t("users.roleRemoveError"));
          }
        },
        onError: (error) => {
          showError(apiErrorMessage(error, t("users.roleRemoveError")));
        },
      },
    );
  }

  const isLoading =
    rolesLoading ||
    availableLoading ||
    (needsActorScope && open && isLoadingActorScope);
  const isMutating = assignRoles.isPending || removeRoles.isPending;

  function handleClose() {
    setSelectedToAdd([]);
    onClose();
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600 }}>
        {t("users.manageRoles")}
      </DialogTitle>
      <DialogContent>
        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={24} />
          </Box>
        ) : (
          <>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
              {userName}
            </Typography>

            {currentRoles.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "block", mb: 1 }}>
                  {t("users.currentRoles")}
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {currentRoles.map((role) => (
                    <Chip
                      key={role.id}
                      label={role.name}
                      color="primary"
                      variant="outlined"
                      onDelete={
                        canRemoveRole(role.id) &&
                        !isProtectedSuperAdminRoleName(role.name)
                          ? () => handleRemove(role.id)
                          : undefined
                      }
                      disabled={isMutating}
                      sx={{ fontWeight: 500 }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {canAssign && availableToAdd.length > 0 && (
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "block", mb: 1 }}>
                  {t("users.availableRoles")}
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {availableToAdd.map((role) => (
                    <Chip
                      key={role.id}
                      label={role.name}
                      variant={validSelectedIds.includes(role.id) ? "filled" : "outlined"}
                      color={validSelectedIds.includes(role.id) ? "primary" : "default"}
                      onClick={() => handleToggleAdd(role.id)}
                      disabled={isMutating}
                      sx={{ fontWeight: 500, cursor: "pointer" }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {rolesError ||
            availableError ||
            (needsActorScope && open && isActorScopeError) ? (
              <Typography variant="body2" sx={{ color: "error.main", py: 2 }}>
                {t("users.rolesLoadError")}
              </Typography>
            ) : currentRoles.length === 0 && availableToAdd.length === 0 ? (
              <Typography variant="body2" sx={{ color: "text.secondary", py: 2 }}>
                {t("common.noData")}
              </Typography>
            ) : null}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={handleClose} sx={{ color: "text.secondary" }}>
          {t("common.cancel")}
        </Button>
        {canAssign && validSelectedIds.length > 0 && (
          <Button
            variant="contained"
            onClick={handleAssign}
            disabled={isMutating}
            sx={{ minWidth: 100 }}
          >
            {isMutating ? <CircularProgress size={20} color="inherit" /> : t("users.assignRoles")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

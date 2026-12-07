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
  isProtectedSuperAdminGroupKey,
  permissions,
} from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { ConfirmDialog } from "../../../../components";
import { getApiErrorMessage } from "../../../../services/api/apiError";
import { useAuthStore } from "../../../auth/store/authStore";
import { getAuthenticatedUserId } from "../../../auth/utils/tokenClaims";
import { useAllPermissionGroups } from "../hooks/useAllPermissionGroups";
import { useUserEffectivePermissionGroups } from "../hooks/useUserEffectivePermissionGroups";
import { useUserPermissionGroups } from "../hooks/useUserPermissionGroups";
import {
  useAddUserPermissionGroups,
  useRemoveAllUserPermissionGroups,
  useRemoveUserPermissionGroup,
} from "../hooks/useUserPermissionGroupMutations";

const SUPER_ADMIN_ROLE = "SuperAdmin";

interface ManagePermissionGroupsDialogProps {
  open: boolean;
  userId: string;
  userName: string;
  onClose: () => void;
}

export function ManagePermissionGroupsDialog({
  open,
  userId,
  userName,
  onClose,
}: ManagePermissionGroupsDialogProps) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();

  const isRoleSuperAdmin =
    currentUser?.roles.some(
      (role) => role.trim().toLowerCase() === SUPER_ADMIN_ROLE.toLowerCase(),
    ) ?? false;
  const canAssign = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.userPermissionGroupAssignUsers,
  );
  const canRemove = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.userPermissionGroupDelete,
  );
  const actorUserId = useMemo(() => getAuthenticatedUserId(), []);
  // Assignment ownership stays direct-only (the backend Add rule);
  // removal ownership mirrors the backend Remove rule and therefore
  // uses the actor's effective groups (direct OR role-derived).
  const needsAddActorScope = !isRoleSuperAdmin && canAssign;
  const needsRemoveActorScope = !isRoleSuperAdmin && canRemove;
  const needsActorScope = needsAddActorScope || needsRemoveActorScope;
  const scopeUnavailable = needsActorScope && !actorUserId;

  const {
    data: allGroupsData,
    isLoading: isLoadingAll,
    isError: isGroupsError,
  } = useAllPermissionGroups();
  const {
    data: currentGroupsData,
    isLoading: isLoadingCurrent,
    isError: isCurrentError,
  } = useUserPermissionGroups(userId);
  const {
    data: actorGroupsData,
    isLoading: isLoadingAddScope,
    isError: isAddScopeError,
  } = useUserPermissionGroups(
    needsAddActorScope && open ? actorUserId ?? "" : "",
  );
  const {
    data: actorEffectiveGroupsData,
    isLoading: isLoadingRemoveScope,
    isError: isRemoveScopeError,
  } = useUserEffectivePermissionGroups(
    needsRemoveActorScope && open ? actorUserId ?? "" : "",
  );
  const addGroups = useAddUserPermissionGroups();
  const removeGroup = useRemoveUserPermissionGroup();
  const removeAllGroups = useRemoveAllUserPermissionGroups();

  const allGroups = allGroupsData?.data ?? [];
  const currentKeys = currentGroupsData?.data ?? [];
  const currentSet = new Set(currentKeys);
  const actorKeys = new Set(actorGroupsData?.data ?? []);
  const actorEffectiveKeys = new Set(
    (actorEffectiveGroupsData?.data ?? []).map((group) => group.key),
  );
  const isSuperAdmin = isRoleSuperAdmin;
  const availableToAdd = canAssign
    ? allGroups.filter(
        (group) =>
          !currentSet.has(group.key) &&
          !isProtectedSuperAdminGroupKey(group.key) &&
          (isSuperAdmin || actorKeys.has(group.key)),
      )
    : [];
  const currentDisplay = allGroups.filter((group) =>
    currentSet.has(group.key),
  );
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);
  const [confirmBulkOpen, setConfirmBulkOpen] = useState(false);
  const availableKeySet = new Set(
    availableToAdd.map((group) => group.key),
  );
  const validSelectedKeys = selectedToAdd.filter((key) =>
    availableKeySet.has(key),
  );

  function canRemoveGroup(key: string, isRequired: boolean) {
    if (!canRemove) return false;
    if (isProtectedSuperAdminGroupKey(key)) return false;
    if (isRequired) return false;
    return isSuperAdmin || actorEffectiveKeys.has(key);
  }

  // Bulk-removal targets: this user's optional, non-protected groups.
  // The action is offered only when the actor owns EVERY target
  // through direct OR role-derived membership (the actor's effective
  // groups) or through the SuperAdmin role — holding
  // UserPermissionGroup.Delete alone is never assumed to be enough.
  // The Backend re-validates ownership of every target before deleting
  // anything; nothing is removed optimistically before the Backend
  // confirms.
  const removableCurrent = currentDisplay.filter(
    (group) =>
      !group.isRequired &&
      !isProtectedSuperAdminGroupKey(group.key),
  );
  const canBulkRemove =
    canRemove &&
    removableCurrent.length > 0 &&
    (isSuperAdmin ||
      removableCurrent.every((group) =>
        actorEffectiveKeys.has(group.key),
      ));

  function handleToggleAdd(key: string) {
    if (!canAssign) return;

    setSelectedToAdd((prev) => {
      const pruned = prev.filter((k) => availableKeySet.has(k));
      return pruned.includes(key)
        ? pruned.filter((k) => k !== key)
        : [...pruned, key];
    });
  }

  function handleAssign() {
    if (!canAssign || validSelectedKeys.length === 0) return;
    addGroups.mutate(
      { userId, keys: validSelectedKeys },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("users.groupAssignSuccess"));
            setSelectedToAdd([]);
          } else {
            showError(result.message || t("users.groupAssignError"));
          }
        },
        onError: (error) =>
          showError(
            getApiErrorMessage(error, t("users.groupAssignError")),
          ),
      },
    );
  }

  function handleRemove(key: string, isRequired: boolean) {
    if (!canRemoveGroup(key, isRequired)) return;
    removeGroup.mutate(
      { userId, key },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("users.groupRemoveSuccess"));
          } else {
            showError(result.message || t("users.groupRemoveError"));
          }
        },
        onError: (error) =>
          showError(
            getApiErrorMessage(error, t("users.groupRemoveError")),
          ),
      },
    );
  }

  function handleBulkRemove() {
    if (!canBulkRemove) return;
    removeAllGroups.mutate(userId, {
      onSuccess: (result) => {
        if (result.success) {
          // The mutation hook invalidates the assigned-groups,
          // user-detail and effective-permission queries on success;
          // the displayed state refreshes from those queries instead
          // of being cleared optimistically here.
          showSuccess(t("users.groupRemoveAllSuccess"));
          setConfirmBulkOpen(false);
        } else {
          showError(result.message || t("users.groupRemoveAllError"));
        }
      },
      onError: (error) =>
        showError(
          getApiErrorMessage(error, t("users.groupRemoveAllError")),
        ),
    });
  }

  const isMutating =
    addGroups.isPending ||
    removeGroup.isPending ||
    removeAllGroups.isPending;
  const isLoadingScope =
    needsActorScope &&
    open &&
    (isLoadingAddScope || isLoadingRemoveScope);
  const isLoading = isLoadingAll || isLoadingCurrent || isLoadingScope;
  const hasQueryError =
    isGroupsError ||
    isCurrentError ||
    scopeUnavailable ||
    (needsAddActorScope && open && isAddScopeError) ||
    (needsRemoveActorScope && open && isRemoveScopeError);

  function handleClose() {
    setSelectedToAdd([]);
    setConfirmBulkOpen(false);
    onClose();
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600 }}>
        {t("users.managePermissionGroups")}
      </DialogTitle>
      <DialogContent>
        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={24} />
          </Box>
        ) : hasQueryError ? (
          <Typography variant="body2" sx={{ color: "error.main", py: 2 }}>
            {t("permissionGroups.loadError")}
          </Typography>
        ) : (
          <>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
              {userName}
            </Typography>

            {currentDisplay.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "block", mb: 1 }}>
                  {t("users.currentGroups")}
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {currentDisplay.map((group) => (
                    <Chip
                      key={group.key}
                      label={group.name}
                      color="primary"
                      variant="outlined"
                      onDelete={
                        canRemoveGroup(group.key, group.isRequired)
                          ? () => handleRemove(group.key, group.isRequired)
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
                  {t("users.availableGroups")}
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {availableToAdd.map((group) => (
                    <Chip
                      key={group.key}
                      label={group.name}
                      variant={validSelectedKeys.includes(group.key) ? "filled" : "outlined"}
                      color={validSelectedKeys.includes(group.key) ? "primary" : "default"}
                      onClick={() => handleToggleAdd(group.key)}
                      disabled={isMutating}
                      sx={{ fontWeight: 500, cursor: "pointer" }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {currentDisplay.length === 0 && availableToAdd.length === 0 && (
              <Typography variant="body2" sx={{ color: "text.secondary", py: 2 }}>
                {t("common.noData")}
              </Typography>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={handleClose} sx={{ color: "text.secondary" }}>
          {t("common.cancel")}
        </Button>
        {canBulkRemove && (
          <Button
            variant="outlined"
            color="error"
            onClick={() => setConfirmBulkOpen(true)}
            disabled={isMutating}
            sx={{ minWidth: 100 }}
          >
            {t("users.groupRemoveAll")}
          </Button>
        )}
        {canAssign && validSelectedKeys.length > 0 && (
          <Button
            variant="contained"
            onClick={handleAssign}
            disabled={isMutating}
            sx={{ minWidth: 100 }}
          >
            {isMutating ? <CircularProgress size={20} color="inherit" /> : t("users.assignGroups")}
          </Button>
        )}
      </DialogActions>
      <ConfirmDialog
        open={confirmBulkOpen}
        title={t("users.groupRemoveAllConfirmTitle")}
        message={t("users.groupRemoveAllConfirmMessage")}
        confirmLabel={t("users.groupRemoveAll")}
        confirmColor="error"
        loading={removeAllGroups.isPending}
        onConfirm={handleBulkRemove}
        onCancel={() => setConfirmBulkOpen(false)}
      />
    </Dialog>
  );
}

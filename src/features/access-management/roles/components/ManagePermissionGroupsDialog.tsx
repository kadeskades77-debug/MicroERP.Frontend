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
import { useState } from "react";

import { isProtectedSuperAdminGroupKey } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useAllPermissionGroups } from "../hooks/useAllPermissionGroups";
import { useRolePermissionGroups } from "../hooks/useRolePermissionGroups";
import {
  useAddRolePermissionGroups,
  useRemoveRolePermissionGroup,
} from "../hooks/useRolePermissionGroupMutations";

interface ManagePermissionGroupsDialogProps {
  open: boolean;
  roleId: string;
  roleName: string;
  onClose: () => void;
}

export function ManagePermissionGroupsDialog({
  open,
  roleId,
  roleName,
  onClose,
}: ManagePermissionGroupsDialogProps) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const { data: allGroupsData, isLoading: isLoadingAll } = useAllPermissionGroups();
  const { data: currentData, isLoading: isLoadingCurrent } = useRolePermissionGroups(roleId);
  const addGroups = useAddRolePermissionGroups();
  const removeGroup = useRemoveRolePermissionGroup();

  const allGroups = allGroupsData?.data ?? [];
  const currentKeys = currentData?.data?.permissionGroupKeys ?? [];
  const currentSet = new Set(currentKeys);
  const availableToAdd = allGroups.filter(
    (g) => !currentSet.has(g.key) && !isProtectedSuperAdminGroupKey(g.key),
  );
  const currentDisplay = allGroups.filter((g) => currentSet.has(g.key));
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);

  function handleToggleAdd(key: string) {
    setSelectedToAdd((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  function handleClose() {
    setSelectedToAdd([]);
    onClose();
  }

  function handleAssign() {
    if (selectedToAdd.length === 0) return;
    addGroups.mutate(
      { roleId, permissionGroupKeys: selectedToAdd },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("roles.groupAssignSuccess"));
            setSelectedToAdd([]);
          } else {
            showError(result.message || t("roles.groupAssignError"));
          }
        },
        onError: () => showError(t("roles.groupAssignError")),
      },
    );
  }

  function handleRemove(key: string) {
    removeGroup.mutate(
      { roleId, permissionGroupKey: key },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("roles.groupRemoveSuccess"));
          } else {
            showError(result.message || t("roles.groupRemoveError"));
          }
        },
        onError: () => showError(t("roles.groupRemoveError")),
      },
    );
  }

  const isMutating = addGroups.isPending || removeGroup.isPending;
  const isLoading = isLoadingAll || isLoadingCurrent;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600 }}>
        {t("roles.managePermissionGroups")}
      </DialogTitle>
      <DialogContent>
        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={24} />
          </Box>
        ) : (
          <>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
              {roleName}
            </Typography>

            {currentDisplay.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "block", mb: 1 }}>
                  {t("roles.currentGroups")}
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {currentDisplay.map((group) => (
                    <Chip
                      key={group.key}
                      label={group.name}
                      color="primary"
                      variant="outlined"
                      onDelete={
                        isProtectedSuperAdminGroupKey(group.key)
                          ? undefined
                          : () => handleRemove(group.key)
                      }
                      disabled={isMutating}
                      sx={{ fontWeight: 500 }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {availableToAdd.length > 0 && (
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "block", mb: 1 }}>
                  {t("roles.availableGroups")}
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {availableToAdd.map((group) => (
                    <Chip
                      key={group.key}
                      label={group.name}
                      variant={selectedToAdd.includes(group.key) ? "filled" : "outlined"}
                      color={selectedToAdd.includes(group.key) ? "primary" : "default"}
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
          {t("common.close")}
        </Button>
        {selectedToAdd.length > 0 && (
          <Button
            variant="contained"
            onClick={handleAssign}
            disabled={isMutating}
            sx={{ minWidth: 100 }}
          >
            {isMutating ? <CircularProgress size={20} color="inherit" /> : t("roles.assignGroups")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

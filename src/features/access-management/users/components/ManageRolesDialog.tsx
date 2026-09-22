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

import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useUserRoles, useAvailableRoles } from "../hooks/useUserRoles";
import { useAssignUserRoles, useRemoveUserRoles } from "../hooks/useUserRoleMutations";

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
  const { data: userRolesData, isLoading: rolesLoading } = useUserRoles(userId);
  const { data: availableRolesData, isLoading: availableLoading } = useAvailableRoles();
  const assignRoles = useAssignUserRoles();
  const removeRoles = useRemoveUserRoles();

  const currentRoles = userRolesData?.data ?? [];
  const allRoles = availableRolesData?.data ?? [];
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);

  const currentRoleIds = currentRoles.map((r) => r.id);
  const availableToAdd = allRoles.filter((r) => !currentRoleIds.includes(r.id));

  function handleToggleAdd(roleId: string) {
    setSelectedToAdd((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId],
    );
  }

  function handleAssign() {
    if (selectedToAdd.length === 0) return;
    assignRoles.mutate(
      { userId, roleIds: selectedToAdd },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("users.roleAssignSuccess"));
            setSelectedToAdd([]);
          } else {
            showError(result.message || t("users.roleAssignError"));
          }
        },
        onError: () => {
          showError(t("users.roleAssignError"));
        },
      },
    );
  }

  function handleRemove(roleId: string) {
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
        onError: () => {
          showError(t("users.roleRemoveError"));
        },
      },
    );
  }

  const isLoading = rolesLoading || availableLoading;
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
                      onDelete={() => handleRemove(role.id)}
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
                  {t("users.availableRoles")}
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {availableToAdd.map((role) => (
                    <Chip
                      key={role.id}
                      label={role.name}
                      variant={selectedToAdd.includes(role.id) ? "filled" : "outlined"}
                      color={selectedToAdd.includes(role.id) ? "primary" : "default"}
                      onClick={() => handleToggleAdd(role.id)}
                      disabled={isMutating}
                      sx={{ fontWeight: 500, cursor: "pointer" }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {currentRoles.length === 0 && availableToAdd.length === 0 && (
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
        {selectedToAdd.length > 0 && (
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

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
import { useAllPermissionGroups } from "../hooks/useAllPermissionGroups";
import { useUserPermissionGroups } from "../hooks/useUserPermissionGroups";
import { useAddUserPermissionGroups, useRemoveUserPermissionGroup } from "../hooks/useUserPermissionGroupMutations";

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
  const { data: allGroupsData, isLoading: isLoadingAll } = useAllPermissionGroups();
  const { data: currentGroupsData, isLoading: isLoadingCurrent } = useUserPermissionGroups(userId);
  const addGroups = useAddUserPermissionGroups();
  const removeGroup = useRemoveUserPermissionGroup();

  const allGroups = allGroupsData?.data ?? [];
  const currentKeys = currentGroupsData?.data ?? [];
  const currentSet = new Set(currentKeys);
  const availableToAdd = allGroups.filter((g) => !currentSet.has(g.key));
  const currentDisplay = allGroups.filter((g) => currentSet.has(g.key));
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);

  function handleToggleAdd(key: string) {
    setSelectedToAdd((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  function handleAssign() {
    if (selectedToAdd.length === 0) return;
    addGroups.mutate(
      { userId, keys: selectedToAdd },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("users.groupAssignSuccess"));
            setSelectedToAdd([]);
          } else {
            showError(result.message || t("users.groupAssignError"));
          }
        },
        onError: () => showError(t("users.groupAssignError")),
      },
    );
  }

  function handleRemove(key: string) {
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
        onError: () => showError(t("users.groupRemoveError")),
      },
    );
  }

  const isMutating = addGroups.isPending || removeGroup.isPending;
  const isLoading = isLoadingAll || isLoadingCurrent;

  function handleClose() {
    setSelectedToAdd([]);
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
                      onDelete={() => handleRemove(group.key)}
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
                  {t("users.availableGroups")}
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
          {t("common.cancel")}
        </Button>
        {selectedToAdd.length > 0 && (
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
    </Dialog>
  );
}

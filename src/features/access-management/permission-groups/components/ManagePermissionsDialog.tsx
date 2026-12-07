import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";

import { isProtectedSuperAdminPermissionKey } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useAvailablePermissions } from "../hooks/useAvailablePermissions";
import {
  useAddPermissionsToGroup,
  useRemovePermissionsFromGroup,
} from "../hooks/usePermissionGroupMutations";
import type { PermissionDto } from "../types/permissionGroup.types";

interface ManagePermissionsDialogProps {
  open: boolean;
  groupId: number;
  groupName: string;
  currentPermissionKeys: string[];
  onClose: () => void;
}

export function ManagePermissionsDialog({
  open,
  groupId,
  groupName,
  currentPermissionKeys,
  onClose,
}: ManagePermissionsDialogProps) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const { data: availableData, isLoading: isLoadingAvailable } =
    useAvailablePermissions(groupId);
  const addPermissions = useAddPermissionsToGroup();
  const removePermissions = useRemovePermissionsFromGroup();

  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);
  const [selectedToRemove, setSelectedToRemove] = useState<string[]>([]);
  const [availableSearch, setAvailableSearch] = useState("");
  const [currentSearch, setCurrentSearch] = useState("");

  const availablePermissions = useMemo(() => {
    const perms = (availableData?.data ?? []).filter(
      (p) => !isProtectedSuperAdminPermissionKey(p.key),
    );
    if (!availableSearch.trim()) return perms;
    const q = availableSearch.toLowerCase();
    return perms.filter(
      (p) =>
        p.key.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q),
    );
  }, [availableData, availableSearch]);

  const visibleCurrentKeys = useMemo(
    () =>
      currentPermissionKeys.filter(
        (key) => !isProtectedSuperAdminPermissionKey(key),
      ),
    [currentPermissionKeys],
  );

  const filteredCurrentKeys = useMemo(() => {
    if (!currentSearch.trim()) return visibleCurrentKeys;
    const q = currentSearch.toLowerCase();
    return visibleCurrentKeys.filter((k) => k.toLowerCase().includes(q));
  }, [visibleCurrentKeys, currentSearch]);

  function handleToggleAdd(key: string) {
    setSelectedToAdd((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  function handleToggleRemove(key: string) {
    setSelectedToRemove((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  function handleClose() {
    setSelectedToAdd([]);
    setSelectedToRemove([]);
    setAvailableSearch("");
    setCurrentSearch("");
    onClose();
  }

  function handleAdd() {
    if (selectedToAdd.length === 0) return;
    addPermissions.mutate(
      { groupId, permissionKeys: selectedToAdd },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("permissionGroups.permissionAssignSuccess"));
            setSelectedToAdd([]);
          } else {
            showError(result.message || t("permissionGroups.permissionAssignError"));
          }
        },
        onError: () => showError(t("permissionGroups.permissionAssignError")),
      },
    );
  }

  function handleRemove() {
    if (selectedToRemove.length === 0) return;
    removePermissions.mutate(
      { groupId, permissionKeys: selectedToRemove },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("permissionGroups.permissionRemoveSuccess"));
            setSelectedToRemove([]);
          } else {
            showError(result.message || t("permissionGroups.permissionRemoveError"));
          }
        },
        onError: () => showError(t("permissionGroups.permissionRemoveError")),
      },
    );
  }

  const isMutating = addPermissions.isPending || removePermissions.isPending;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 600 }}>
        {t("permissionGroups.managePermissions")}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
          {groupName}
        </Typography>

        {isLoadingAvailable ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={24} />
          </Box>
        ) : (
          <Box sx={{ display: "flex", gap: 3, flexDirection: { xs: "column", md: "row" } }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "block", mb: 1 }}>
                {t("permissionGroups.currentPermissions")} ({visibleCurrentKeys.length})
              </Typography>
              <TextField
                size="small"
                placeholder={t("common.search")}
                value={currentSearch}
                onChange={(e) => setCurrentSearch(e.target.value)}
                fullWidth
                sx={{ mb: 1, "& .MuiOutlinedInput-root": { backgroundColor: "background.default" } }}
              />
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, maxHeight: 300, overflow: "auto" }}>
                {filteredCurrentKeys.map((key) => (
                  <Chip
                    key={key}
                    label={key}
                    color={selectedToRemove.includes(key) ? "error" : "primary"}
                    variant={selectedToRemove.includes(key) ? "filled" : "outlined"}
                    onClick={() => handleToggleRemove(key)}
                    disabled={isMutating}
                    sx={{ fontWeight: 500, cursor: "pointer" }}
                  />
                ))}
                {filteredCurrentKeys.length === 0 && (
                  <Typography variant="body2" sx={{ color: "text.secondary", py: 1 }}>
                    {t("common.noData")}
                  </Typography>
                )}
              </Box>
              {selectedToRemove.length > 0 && (
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  onClick={handleRemove}
                  disabled={isMutating}
                  sx={{ mt: 1 }}
                >
                  {isMutating ? <CircularProgress size={16} color="inherit" /> : t("permissionGroups.removeSelected", { count: String(selectedToRemove.length) })}
                </Button>
              )}
            </Box>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "block", mb: 1 }}>
                {t("permissionGroups.availablePermissions")} ({availablePermissions.length})
              </Typography>
              <TextField
                size="small"
                placeholder={t("common.search")}
                value={availableSearch}
                onChange={(e) => setAvailableSearch(e.target.value)}
                fullWidth
                sx={{ mb: 1, "& .MuiOutlinedInput-root": { backgroundColor: "background.default" } }}
              />
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, maxHeight: 300, overflow: "auto" }}>
                {availablePermissions.map((perm: PermissionDto) => (
                  <Chip
                    key={perm.key}
                    label={perm.key}
                    variant={selectedToAdd.includes(perm.key) ? "filled" : "outlined"}
                    color={selectedToAdd.includes(perm.key) ? "primary" : "default"}
                    onClick={() => handleToggleAdd(perm.key)}
                    disabled={isMutating}
                    sx={{ fontWeight: 500, cursor: "pointer" }}
                  />
                ))}
                {availablePermissions.length === 0 && (
                  <Typography variant="body2" sx={{ color: "text.secondary", py: 1 }}>
                    {t("common.noData")}
                  </Typography>
                )}
              </Box>
              {selectedToAdd.length > 0 && (
                <Button
                  variant="contained"
                  size="small"
                  onClick={handleAdd}
                  disabled={isMutating}
                  sx={{ mt: 1 }}
                >
                  {isMutating ? <CircularProgress size={16} color="inherit" /> : t("permissionGroups.addSelected", { count: String(selectedToAdd.length) })}
                </Button>
              )}
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={handleClose} sx={{ color: "text.secondary" }}>
          {t("common.close")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

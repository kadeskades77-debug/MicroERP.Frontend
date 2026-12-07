import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useId, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  ConfirmDialog,
  DetailRow,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
  StatusBadge,
  TableRegion,
} from "../../../../components";
import { useUser } from "../hooks/useUser";
import { getInitials } from "../../../employee/utils/photoUtils";
import { useUserEffectivePermissions } from "../hooks/useUserEffectivePermissions";
import { useUserRoles } from "../hooks/useUserRoles";
import { useActivateUser, useDeactivateUser } from "../hooks/useUserActivation";
import { useLockUser, useUnlockUser } from "../hooks/useUserLock";
import { useResetUserPassword } from "../hooks/useResetUserPassword";
import { ManageRolesDialog } from "../components/ManageRolesDialog";
import { ManagePermissionGroupsDialog } from "../components/ManagePermissionGroupsDialog";
import { ChangeUserNameDialog } from "../components/ChangeUserNameDialog";
import type { EffectivePermissionDto } from "../types/user.types";

interface EffectivePermissionsContentProps {
  permissions: EffectivePermissionDto[];
  search: string;
  onSearchChange: (value: string) => void;
  t: (key: string, params?: Record<string, string>) => string;
}

function EffectivePermissionsContent({
  permissions,
  search,
  onSearchChange,
  t,
}: EffectivePermissionsContentProps) {
  const filtered = useMemo(() => {
    if (!search.trim()) return permissions;
    const q = search.toLowerCase();
    return permissions.filter(
      (p) =>
        p.key.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        (p.description?.toLowerCase().includes(q) ?? false),
    );
  }, [permissions, search]);

  if (permissions.length === 0) {
    return (
      <Box sx={{ py: 3, textAlign: "center" }}>
        <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary", mb: 0.5 }}>
          {t("users.noEffectivePermissions")}
        </Typography>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {t("users.noEffectivePermissionsDescription")}
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Box sx={{ mb: 2, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
        <Chip
          label={t("users.effectivePermissionsCount", { count: String(permissions.length) })}
          size="small"
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 500 }}
        />
        <TextField
          size="small"
          placeholder={t("users.searchPlaceholder")}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          sx={{ minWidth: 200, maxWidth: 280 }}
        />
      </Box>

      {filtered.length === 0 ? (
        <Typography variant="body2" sx={{ color: "text.secondary", py: 2 }}>
          {t("common.noData")}
        </Typography>
      ) : (
        <TableRegion label={t("users.effectiveAccess")}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>
                  {t("users.effectivePermissionKey")}
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>
                  {t("users.effectivePermissionName")}
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>
                  {t("users.effectivePermissionDescription")}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.key}>
                  <TableCell>
                    <Chip label={p.key} size="small" variant="outlined" sx={{ fontWeight: 500 }} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{p.name}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                      {p.description ?? "—"}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableRegion>
      )}
    </>
  );
}

export function UserDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { userId } = useParams<{ userId: string }>();
  const { showSuccess, showError } = useSnackbar();

  const { data, isLoading, isError, error } = useUser(userId ?? "");
  const {
    data: effectiveData,
    isLoading: isLoadingEffective,
    isError: isEffectiveError,
  } = useUserEffectivePermissions(userId ?? "");
  const activateMutation = useActivateUser();
  const deactivateMutation = useDeactivateUser();
  const lockMutation = useLockUser();
  const unlockMutation = useUnlockUser();

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.identity.userChangeEmail,
  );
  const canManageRoles = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.userRoleView,
  );
  // F-UGR3B-03: role membership on this page comes only from the
  // dedicated authorized endpoint. UserDetailDto.Roles may be empty
  // for actors without RolePermission.UserRole.View and must never be
  // read as "this user has no roles".
  const {
    data: rolesData,
    isLoading: isLoadingRoles,
    isError: isRolesError,
  } = useUserRoles(canManageRoles ? userId ?? "" : "");
  const canManageGroups = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionGroupView,
  );
  const canViewGroupsPage =
    hasPermission(
      currentUser?.permissions,
      permissions.rolePermission.userPermissionGroupView,
    ) ||
    hasPermission(
      currentUser?.permissions,
      permissions.rolePermission.permissionGroupView,
    );
  const canViewEffective = hasPermission(
    currentUser?.permissions,
    permissions.identity.userView,
  );
  const canActivate = hasPermission(
    currentUser?.permissions,
    permissions.identity.userActivationActivate,
  );
  const canDeactivate = hasPermission(
    currentUser?.permissions,
    permissions.identity.userActivationDeactivate,
  );
  const canLock = hasPermission(
    currentUser?.permissions,
    permissions.identity.userLockLock,
  );
  const canUnlock = hasPermission(
    currentUser?.permissions,
    permissions.identity.userLockUnlock,
  );
  const canResetPassword = hasPermission(
    currentUser?.permissions,
    permissions.identity.userPasswordReset,
  );
  const canChangeUserName = hasPermission(
    currentUser?.permissions,
    permissions.identity.userChangeUserName,
  );

  const [rolesDialogOpen, setRolesDialogOpen] = useState(false);
  const [groupsDialogOpen, setGroupsDialogOpen] = useState(false);
  const [effectiveSearch, setEffectiveSearch] = useState("");
  const [activationDialogOpen, setActivationDialogOpen] = useState(false);
  const [lockDialogOpen, setLockDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetResultPassword, setResetResultPassword] = useState<string | null>(null);
  const [changeUserNameDialogOpen, setChangeUserNameDialogOpen] = useState(false);
  const resetResultTitleId = useId();
  const resetResultDescriptionId = useId();
  const resetMutation = useResetUserPassword();

  const user = data?.data;

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !user) {
    return <PageError message={error?.message ?? t("users.loadError")} />;
  }

  const isActivating = user.isActive;
  const canPerformActivation = isActivating ? canDeactivate : canActivate;
  const isLocked = user.isLockedOut;
  const canPerformLock = isLocked ? canUnlock : canLock;

  function handleActivationConfirm() {
    if (!userId) return;
    const mutation = isActivating ? deactivateMutation : activateMutation;
    mutation.mutate(userId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(
            isActivating
              ? t("users.deactivateSuccess")
              : t("users.activateSuccess"),
          );
          setActivationDialogOpen(false);
        } else {
          showError(
            result.message ||
              (isActivating
                ? t("users.deactivateError")
                : t("users.activateError")),
          );
        }
      },
      onError: () => {
        showError(
          isActivating
            ? t("users.deactivateError")
            : t("users.activateError"),
        );
      },
    });
  }

  function handleLockConfirm() {
    if (!userId) return;
    const mutation = isLocked ? unlockMutation : lockMutation;
    mutation.mutate(userId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(
            isLocked
              ? t("users.unlockSuccess")
              : t("users.lockSuccess"),
          );
          setLockDialogOpen(false);
        } else {
          showError(
            result.message ||
              (isLocked
                ? t("users.unlockError")
                : t("users.lockError")),
          );
        }
      },
      onError: () => {
        showError(
          isLocked
            ? t("users.unlockError")
            : t("users.lockError"),
        );
      },
    });
  }

  function handleResetPasswordConfirm() {
    if (!userId) return;
    resetMutation.mutate(userId, {
      onSuccess: (result) => {
        if (result.success && result.data) {
          showSuccess(t("users.resetPasswordSuccess"));
          setResetDialogOpen(false);
          setResetResultPassword(result.data.password);
        } else {
          showError(result.message || t("users.resetPasswordError"));
        }
      },
      onError: () => {
        showError(t("users.resetPasswordError"));
      },
    });
  }

  function handleCopyPassword() {
    if (!resetResultPassword) return;
    void navigator.clipboard.writeText(resetResultPassword);
    showSuccess(t("users.passwordCopied"));
  }

  function handleResetResultClose() {
    setResetResultPassword(null);
  }

  return (
    <PageShell width="detail">
      <PageHeader
        title={user.fullName}
        subtitle={`@${user.userName}`}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("users.title"), to: "/admin/users" },
          { label: user.fullName },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => navigate("/admin/users")}
              sx={{ color: "text.secondary" }}
            >
              {t("employee.back")}
            </Button>
            {canUpdate && (
              <Button
                variant="contained"
                onClick={() => navigate(`/admin/users/${userId}/edit`)}
              >
                {t("employee.edit")}
              </Button>
            )}
            {canPerformActivation && (
              <Button
                variant="outlined"
                color={isActivating ? "warning" : "success"}
                onClick={() => setActivationDialogOpen(true)}
              >
                {isActivating
                  ? t("users.deactivateUser")
                  : t("users.activateUser")}
              </Button>
            )}
            {canPerformLock && (
              <Button
                variant="outlined"
                color={isLocked ? "success" : "warning"}
                onClick={() => setLockDialogOpen(true)}
              >
                {isLocked
                  ? t("users.unlockUser")
                  : t("users.lockUser")}
              </Button>
            )}
            {canResetPassword && (
              <Button
                variant="outlined"
                color="warning"
                onClick={() => setResetDialogOpen(true)}
              >
                {t("users.resetPassword")}
              </Button>
            )}
            {canChangeUserName && (
              <Button
                variant="outlined"
                onClick={() => setChangeUserNameDialogOpen(true)}
              >
                {t("users.changeUsername")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: { xs: "flex-start", sm: "center" },
            flexDirection: { xs: "column", sm: "row" },
            gap: 3,
            mb: 3,
          }}
        >
          <Avatar
            sx={{
              width: 72,
              height: 72,
              fontSize: "1.5rem",
              fontWeight: 700,
              bgcolor: "primary.light",
              color: "primary.dark",
              flexShrink: 0,
            }}
          >
            {getInitials(user.fullName)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5, flexWrap: "wrap" }}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {user.fullName}
              </Typography>
              <StatusBadge
                label={
                  user.isLockedOut
                    ? t("users.locked")
                    : user.isActive
                      ? t("users.active")
                      : t("users.inactive")
                }
                variant={
                  user.isLockedOut
                    ? "warning"
                    : user.isActive
                      ? "active"
                      : "default"
                }
              />
            </Box>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {user.email}
            </Typography>
            {user.employeeName && (
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {t("users.employee")}: {user.employeeName}
              </Typography>
            )}
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("users.email")} value={user.email} sx={{ py: 0.5 }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("users.userName")} value={user.userName} sx={{ py: 0.5 }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("users.status")}
              value={
                <StatusBadge
                  label={
                    user.isLockedOut
                      ? t("users.locked")
                      : user.isActive
                        ? t("users.active")
                        : t("users.inactive")
                  }
                  variant={
                    user.isLockedOut
                      ? "warning"
                      : user.isActive
                        ? "active"
                        : "default"
                  }
                />
              }
              sx={{ py: 0.5 }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("users.employee")}
              value={user.employeeName ?? "—"}
              sx={{ py: 0.5 }}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("users.roles")}
        action={
          canManageRoles ? (
            <Button
              variant="outlined"
              size="small"
              onClick={() => setRolesDialogOpen(true)}
              sx={{ textTransform: "none" }}
            >
              {t("users.manageRoles")}
            </Button>
          ) : undefined
        }
        sx={{ mb: 3 }}
      >
        {!canManageRoles ? (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("users.rolesNoAccess")}
          </Typography>
        ) : isLoadingRoles ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
            <CircularProgress size={24} />
          </Box>
        ) : isRolesError ? (
          <Typography variant="body2" sx={{ color: "error.main" }}>
            {t("users.rolesLoadError")}
          </Typography>
        ) : (rolesData?.data?.length ?? 0) > 0 ? (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            {(rolesData?.data ?? []).map((role) => (
              <Chip
                key={role.id}
                label={role.name}
                color="primary"
                variant="outlined"
                sx={{ fontWeight: 500 }}
              />
            ))}
          </Box>
        ) : (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("users.noRoles")}
          </Typography>
        )}
      </SectionCard>

      <SectionCard
        title={t("users.permissionGroups")}
        action={
          canManageGroups || canViewGroupsPage ? (
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {canViewGroupsPage && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() =>
                    navigate(`/admin/users/${userId}/permission-groups`)
                  }
                  sx={{ textTransform: "none" }}
                >
                  {t("users.viewPermissionGroupsPage")}
                </Button>
              )}
              {canManageGroups && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setGroupsDialogOpen(true)}
                  sx={{ textTransform: "none" }}
                >
                  {t("users.manageGroups")}
                </Button>
              )}
            </Box>
          ) : undefined
        }
      >
        {user.directPermissionGroupKeys.length > 0 ? (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            {user.directPermissionGroupKeys.map((key) => (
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
            {t("users.noGroups")}
          </Typography>
        )}
      </SectionCard>

      {canViewEffective && (
        <SectionCard
          title={t("users.effectiveAccess")}
          sx={{ mb: 3 }}
        >
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
            {t("users.effectiveAccessDescription")}
          </Typography>

          {isLoadingEffective ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress size={24} />
            </Box>
          ) : isEffectiveError ? (
            <Typography variant="body2" sx={{ color: "error.main", py: 2 }}>
              {t("users.effectivePermissionsError")}
            </Typography>
          ) : (
            <EffectivePermissionsContent
              permissions={effectiveData?.data ?? []}
              search={effectiveSearch}
              onSearchChange={setEffectiveSearch}
              t={t}
            />
          )}
        </SectionCard>
      )}

      {canManageRoles && (
        <ManageRolesDialog
          open={rolesDialogOpen}
          userId={user.id}
          userName={user.fullName}
          onClose={() => setRolesDialogOpen(false)}
        />
      )}

      {canManageGroups && (
        <ManagePermissionGroupsDialog
          open={groupsDialogOpen}
          userId={user.id}
          userName={user.fullName}
          onClose={() => setGroupsDialogOpen(false)}
        />
      )}

      <ConfirmDialog
        open={activationDialogOpen}
        title={
          isActivating
            ? t("users.deactivateTitle")
            : t("users.activateTitle")
        }
        message={
          isActivating
            ? t("users.deactivateMessage")
            : t("users.activateMessage")
        }
        itemName={user.fullName}
        confirmLabel={
          isActivating
            ? t("users.deactivateUser")
            : t("users.activateUser")
        }
        confirmColor={isActivating ? "warning" : "success"}
        loading={activateMutation.isPending || deactivateMutation.isPending}
        onConfirm={handleActivationConfirm}
        onCancel={() => setActivationDialogOpen(false)}
      />

      <ConfirmDialog
        open={lockDialogOpen}
        title={
          isLocked
            ? t("users.unlockTitle")
            : t("users.lockTitle")
        }
        message={
          isLocked
            ? t("users.unlockMessage")
            : t("users.lockMessage")
        }
        itemName={user.fullName}
        confirmLabel={
          isLocked
            ? t("users.unlockUser")
            : t("users.lockUser")
        }
        confirmColor={isLocked ? "success" : "warning"}
        loading={lockMutation.isPending || unlockMutation.isPending}
        onConfirm={handleLockConfirm}
        onCancel={() => setLockDialogOpen(false)}
      />

      <ConfirmDialog
        open={resetDialogOpen}
        title={t("users.resetPasswordTitle")}
        message={t("users.resetPasswordMessage")}
        itemName={user.fullName}
        confirmLabel={t("users.resetPassword")}
        confirmColor="warning"
        loading={resetMutation.isPending}
        onConfirm={handleResetPasswordConfirm}
        onCancel={() => setResetDialogOpen(false)}
      />

      {canChangeUserName && (
        <ChangeUserNameDialog
          open={changeUserNameDialogOpen}
          userId={user.id}
          currentUserName={user.userName}
          onClose={() => setChangeUserNameDialogOpen(false)}
        />
      )}

      <Dialog
        open={resetResultPassword !== null}
        onClose={handleResetResultClose}
        maxWidth="sm"
        fullWidth
        aria-labelledby={resetResultTitleId}
        aria-describedby={resetResultDescriptionId}
      >
        <DialogTitle id={resetResultTitleId} sx={{ fontWeight: 600 }}>
          {t("users.newPassword")}
        </DialogTitle>
        <DialogContent>
          <Typography
            id={resetResultDescriptionId}
            variant="body2"
            sx={{ color: "text.secondary", mb: 2 }}
          >
            {t("users.newPasswordMessage")}
          </Typography>
          <TextField
            fullWidth
            value={resetResultPassword ?? ""}
            slotProps={{
              input: {
                readOnly: true,
                endAdornment: (
                  <InputAdornment position="end">
                    <Tooltip title={t("users.copyPassword")}>
                      <IconButton onClick={handleCopyPassword} edge="end" size="small">
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>
                          {t("users.copyPassword")}
                        </Typography>
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              "& .MuiInputBase-input": {
                fontFamily: "monospace",
                fontWeight: 600,
                letterSpacing: "0.05em",
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={handleResetResultClose}
            variant="contained"
            sx={{ minWidth: 100 }}
          >
            {t("common.close")}
          </Button>
        </DialogActions>
      </Dialog>
    </PageShell>
  );
}

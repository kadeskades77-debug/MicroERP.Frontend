import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  FormControlLabel,
  FormGroup,
  Typography,
} from "@mui/material";
import { isAxiosError } from "axios";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  hasPermission,
  isProtectedSuperAdminGroupKey,
  permissions,
} from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { getApiErrorMessage } from "../../../../services/api/apiError";
import {
  DetailRow,
  PageHeader,
  PageShell,
  SectionCard,
  StatusBadge,
} from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { getAuthenticatedUserId } from "../../../auth/utils/tokenClaims";
import { useAllPermissionGroups } from "../hooks/useAllPermissionGroups";
import {
  useAddUserPermissionGroups,
  useRemoveUserPermissionGroup,
} from "../hooks/useUserPermissionGroupMutations";
import { useUser } from "../hooks/useUser";
import { useUserEffectivePermissionGroups } from "../hooks/useUserEffectivePermissionGroups";
import { useUserPermissionGroups } from "../hooks/useUserPermissionGroups";
import type { EffectivePermissionGroupSource } from "../types/user.types";

const SUPER_ADMIN_ROLE = "SuperAdmin";

interface EffectiveGroupEntry {
  key: string;
  name: string;
  source: EffectivePermissionGroupSource;
  inCatalog: boolean;
  isRequired: boolean;
}

const SOURCE_LABEL_KEYS: Record<
  EffectivePermissionGroupSource,
  string
> = {
  Direct: "users.sourceDirect",
  RoleDerived: "users.sourceRoleDerived",
  Both: "users.sourceBoth",
};

const SOURCE_COLORS: Record<
  EffectivePermissionGroupSource,
  "primary" | "info" | "success"
> = {
  Direct: "primary",
  RoleDerived: "info",
  Both: "success",
};

function isForbiddenError(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 403;
}

function SectionSpinner() {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
      <CircularProgress size={24} />
    </Box>
  );
}

export function UserPermissionGroupsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { userId = "" } = useParams<{ userId: string }>();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();

  const isSuperAdmin =
    currentUser?.roles.some(
      (role) => role.trim().toLowerCase() === SUPER_ADMIN_ROLE.toLowerCase(),
    ) ?? false;

  const canViewUser = hasPermission(
    currentUser?.permissions,
    permissions.identity.userView,
  );
  const canViewAssigned = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.userPermissionGroupView,
  );
  const canViewCatalog = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionGroupView,
  );
  const canAssign = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.userPermissionGroupAssignUsers,
  );
  const canRemove = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.userPermissionGroupDelete,
  );

  const {
    data: userData,
    isLoading: userLoading,
    isError: userError,
    error: userFetchError,
  } = useUser(userId, canViewUser);
  const {
    data: assignedData,
    isLoading: assignedLoading,
    isError: assignedError,
    error: assignedFetchError,
  } = useUserPermissionGroups(userId, canViewAssigned);
  const {
    data: effectiveData,
    isLoading: effectiveLoading,
    isError: effectiveError,
    error: effectiveFetchError,
  } = useUserEffectivePermissionGroups(
    userId,
    canViewAssigned && canViewUser,
  );
  const {
    data: catalogData,
    isLoading: catalogLoading,
    isError: catalogError,
    error: catalogFetchError,
  } = useAllPermissionGroups(canViewCatalog);

  const actorUserId = useMemo(() => getAuthenticatedUserId(), []);
  // Assignment ownership stays direct-only (the backend Add rule);
  // removal ownership mirrors the backend Remove rule and therefore
  // uses the actor's effective groups (direct OR role-derived).
  const needsAssignScope = !isSuperAdmin && canAssign;
  const needsRemoveScope = !isSuperAdmin && canRemove;
  const {
    data: actorScopeData,
    isError: assignScopeError,
  } = useUserPermissionGroups(
    needsAssignScope && actorUserId ? actorUserId : "",
    needsAssignScope,
  );
  const {
    data: actorEffectiveScopeData,
    isError: removeScopeError,
  } = useUserEffectivePermissionGroups(
    needsRemoveScope && actorUserId ? actorUserId : "",
    needsRemoveScope,
  );
  const assignScopeUnavailable =
    needsAssignScope && (!actorUserId || assignScopeError);
  const removeScopeUnavailable =
    needsRemoveScope && (!actorUserId || removeScopeError);

  const user = userData?.data ?? null;
  const assignedKeys = useMemo(
    () => assignedData?.data ?? [],
    [assignedData],
  );
  const catalog = useMemo(() => catalogData?.data ?? [], [catalogData]);
  const catalogByKey = useMemo(
    () => new Map(catalog.map((group) => [group.key, group])),
    [catalog],
  );
  const assignedSet = useMemo(() => new Set(assignedKeys), [assignedKeys]);
  const actorKeys = useMemo(
    () => new Set(actorScopeData?.data ?? []),
    [actorScopeData],
  );
  const actorEffectiveKeys = useMemo(
    () =>
      new Set(
        (actorEffectiveScopeData?.data ?? []).map((group) => group.key),
      ),
    [actorEffectiveScopeData],
  );

  const directEntries = useMemo<EffectiveGroupEntry[]>(
    () =>
      assignedKeys.map((key) => {
        const catalogGroup = catalogByKey.get(key);
        return {
          key,
          name: catalogGroup?.name ?? key,
          source: "Direct",
          inCatalog: catalogGroup !== undefined,
          isRequired: catalogGroup?.isRequired ?? false,
        };
      }),
    [assignedKeys, catalogByKey],
  );

  const effectiveEntries = useMemo(() => {
    const seen = new Set<number>();
    const entries: EffectiveGroupEntry[] = [];
    for (const group of effectiveData?.data ?? []) {
      if (seen.has(group.permissionGroupId)) continue;
      seen.add(group.permissionGroupId);
      const catalogGroup = catalogByKey.get(group.key);
      entries.push({
        key: group.key,
        name: group.name || catalogGroup?.name || group.key,
        source: group.source,
        inCatalog: catalogGroup !== undefined,
        isRequired: catalogGroup?.isRequired ?? false,
      });
    }
    return entries;
  }, [effectiveData, catalogByKey]);

  const readsEffective = canViewUser;
  const displayEntries = readsEffective ? effectiveEntries : directEntries;
  const sectionLoading = readsEffective
    ? effectiveLoading
    : assignedLoading;
  const sectionError = readsEffective ? effectiveError : assignedError;
  const sectionFetchError = readsEffective
    ? effectiveFetchError
    : assignedFetchError;

  const assignableGroups = useMemo(() => {
    if (!canViewCatalog || !canAssign) return [];
    return catalog.filter(
      (group) =>
        !assignedSet.has(group.key) &&
        !isProtectedSuperAdminGroupKey(group.key) &&
        (isSuperAdmin || actorKeys.has(group.key)),
    );
  }, [
    canViewCatalog,
    canAssign,
    catalog,
    assignedSet,
    isSuperAdmin,
    actorKeys,
  ]);
  const assignableKeySet = useMemo(
    () => new Set(assignableGroups.map((group) => group.key)),
    [assignableGroups],
  );

  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [inspectedKey, setInspectedKey] = useState<string | null>(null);
  const validSelectedKeys = selectedKeys.filter((key) =>
    assignableKeySet.has(key),
  );
  const inspectedGroup = inspectedKey
    ? catalogByKey.get(inspectedKey)
    : undefined;

  const addGroups = useAddUserPermissionGroups();
  const removeGroup = useRemoveUserPermissionGroup();
  const isMutating = addGroups.isPending || removeGroup.isPending;

  function canRemoveGroup(
    key: string,
    isRequired: boolean,
    source: EffectivePermissionGroupSource,
  ): boolean {
    if (source !== "Direct") return false;
    if (!canRemove) return false;
    if (isProtectedSuperAdminGroupKey(key)) return false;
    if (isRequired) return false;
    if (removeScopeUnavailable) return false;
    if (isSuperAdmin) return true;
    return actorEffectiveKeys.has(key);
  }

  function handleToggleSelect(key: string) {
    setInspectedKey(key);
    setSelectedKeys((prev) =>
      prev.includes(key)
        ? prev.filter((item) => item !== key)
        : [...prev, key],
    );
  }

  function handleAssign() {
    if (!canAssign || validSelectedKeys.length === 0) return;
    addGroups.mutate(
      { userId, keys: validSelectedKeys },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("users.groupAssignSuccess"));
            setSelectedKeys([]);
          } else {
            showError(result.message || t("users.groupAssignError"));
          }
        },
        onError: (error) =>
          showError(getApiErrorMessage(error, t("users.groupAssignError"))),
      },
    );
  }

  function handleRemove(key: string) {
    if (!canRemove) return;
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
          showError(getApiErrorMessage(error, t("users.groupRemoveError"))),
      },
    );
  }

  const catalogAccessible = canViewCatalog && !catalogError;
  const hasUnknownAssignedKeys =
    catalogAccessible &&
    !catalogLoading &&
    displayEntries.some((entry) => !entry.inCatalog);

  function renderUserInformation() {
    if (!canViewUser) {
      return (
        <Typography variant="body2" color="text.secondary">
          {t("users.userInfoAccessDenied")}
        </Typography>
      );
    }
    if (userLoading) return <SectionSpinner />;
    if (userError) {
      return (
        <Typography variant="body2" color="error">
          {isForbiddenError(userFetchError)
            ? t("users.userInfoAccessDenied")
            : getApiErrorMessage(userFetchError, t("users.loadError"))}
        </Typography>
      );
    }
    if (!user) return null;

    const statusLabel = user.isLockedOut
      ? t("users.locked")
      : user.isActive
        ? t("users.active")
        : t("users.inactive");

    return (
      <Box>
        <DetailRow
          label={t("users.fullName")}
          value={user.fullName}
          sx={{ py: 0.5 }}
        />
        <DetailRow
          label={t("users.email")}
          value={user.email}
          sx={{ py: 0.5 }}
        />
        <DetailRow
          label={t("users.userName")}
          value={user.userName}
          sx={{ py: 0.5 }}
        />
        <DetailRow
          label={t("users.status")}
          value={
            <StatusBadge
              label={statusLabel}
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
      </Box>
    );
  }

  function renderAssignedSection() {
    if (!canViewAssigned) {
      return (
        <Typography variant="body2" color="text.secondary">
          {t("users.assignedGroupsAccessDenied")}
        </Typography>
      );
    }
    if (sectionLoading) return <SectionSpinner />;
    if (sectionError) {
      return (
        <Typography variant="body2" color="error">
          {isForbiddenError(sectionFetchError)
            ? t("users.assignedGroupsAccessDenied")
            : getApiErrorMessage(
                sectionFetchError,
                t("users.assignedGroupsLoadError"),
              )}
        </Typography>
      );
    }
    if (displayEntries.length === 0) {
      return (
        <Typography variant="body2" color="text.secondary">
          {t("users.noGroups")}
        </Typography>
      );
    }

    return (
      <>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
          {displayEntries.map((entry) => {
            const removable = canRemoveGroup(
              entry.key,
              entry.isRequired,
              entry.source,
            );
            const isInspected = inspectedKey === entry.key;
            const sourceLabel = t(SOURCE_LABEL_KEYS[entry.source]);
            return (
              <Box
                key={entry.key}
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.5,
                }}
              >
                <Chip
                  label={entry.name}
                  color={isInspected ? "secondary" : "primary"}
                  variant="outlined"
                  role="button"
                  tabIndex={0}
                  aria-pressed={isInspected}
                  aria-label={`${entry.name} — ${t("permissionGroups.permissions")}`}
                  onClick={() => setInspectedKey(entry.key)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setInspectedKey(entry.key);
                    }
                  }}
                  onDelete={
                    removable ? () => handleRemove(entry.key) : undefined
                  }
                  disabled={isMutating}
                  sx={{ fontWeight: 500, cursor: "pointer" }}
                />
                <Chip
                  label={sourceLabel}
                  size="small"
                  variant="outlined"
                  color={SOURCE_COLORS[entry.source]}
                  aria-label={`${entry.name} — ${sourceLabel}`}
                  sx={{ fontWeight: 500 }}
                />
              </Box>
            );
          })}
        </Box>

        {hasUnknownAssignedKeys && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 1 }}
          >
            {t("users.unknownAssignedGroup")}
          </Typography>
        )}

        {canRemove && removeScopeUnavailable && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 1 }}
          >
            {t("users.ownershipInfoUnavailable")}
          </Typography>
        )}
      </>
    );
  }

  function renderCatalogSection() {
    if (!canViewCatalog) {
      return (
        <Typography variant="body2" color="text.secondary">
          {t("users.catalogAccessDenied")}
        </Typography>
      );
    }
    if (catalogLoading) return <SectionSpinner />;
    if (catalogError) {
      return (
        <Typography variant="body2" color="error">
          {isForbiddenError(catalogFetchError)
            ? t("users.catalogAccessDenied")
            : getApiErrorMessage(catalogFetchError, t("permissionGroups.loadError"))}
        </Typography>
      );
    }

    if (!canAssign) {
      if (catalog.length === 0) {
        return (
          <Typography variant="body2" color="text.secondary">
            {t("permissionGroups.noGroups")}
          </Typography>
        );
      }
      return (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
          {catalog.map((group) => (
            <Chip
              key={group.key}
              label={group.name}
              variant={
                inspectedKey === group.key ? "filled" : "outlined"
              }
              color={inspectedKey === group.key ? "secondary" : "default"}
              role="button"
              tabIndex={0}
              aria-pressed={inspectedKey === group.key}
              onClick={() => setInspectedKey(group.key)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setInspectedKey(group.key);
                }
              }}
              sx={{ fontWeight: 500, cursor: "pointer" }}
            />
          ))}
        </Box>
      );
    }

    return (
      <>
        {assignScopeUnavailable && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 1 }}
          >
            {t("users.ownershipInfoUnavailable")}
          </Typography>
        )}

        {assignableGroups.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t("users.noAssignableGroups")}
          </Typography>
        ) : (
          <FormGroup aria-label={t("users.availableGroups")}>
            {assignableGroups.map((group) => (
              <FormControlLabel
                key={group.key}
                control={
                  <Checkbox
                    checked={validSelectedKeys.includes(group.key)}
                    onChange={() => handleToggleSelect(group.key)}
                    name={group.key}
                  />
                }
                label={
                  <Box
                    component="span"
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      minWidth: 0,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 600, lineHeight: 1.3 }}
                    >
                      {group.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ wordBreak: "break-all" }}
                    >
                      {group.key}
                    </Typography>
                  </Box>
                }
              />
            ))}
          </FormGroup>
        )}
      </>
    );
  }

  function renderInspector() {
    if (!inspectedKey) return null;

    return (
      <SectionCard
        title={t("permissionGroups.permissions")}
        subtitle={
          inspectedGroup
            ? `${inspectedGroup.name} (${inspectedGroup.key})`
            : inspectedKey
        }
        sx={{ mb: 3 }}
      >
        {!canViewCatalog ? (
          <Typography variant="body2" color="text.secondary">
            {t("users.catalogAccessDenied")}
          </Typography>
        ) : catalogLoading ? (
          <SectionSpinner />
        ) : catalogError ? (
          <Typography variant="body2" color="error">
            {isForbiddenError(catalogFetchError)
              ? t("users.catalogAccessDenied")
              : getApiErrorMessage(
                  catalogFetchError,
                  t("permissionGroups.loadError"),
                )}
          </Typography>
        ) : inspectedGroup ? (
          inspectedGroup.permissions.length > 0 ? (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
              {inspectedGroup.permissions.map((permissionKey) => (
                <Chip
                  key={permissionKey}
                  label={permissionKey}
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 500 }}
                />
              ))}
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              {t("permissionGroups.noPermissions")}
            </Typography>
          )
        ) : (
          <Typography variant="body2" color="text.secondary">
            {t("users.unknownAssignedGroup")}
          </Typography>
        )}
      </SectionCard>
    );
  }

  return (
    <PageShell width="detail">
      <PageHeader
        title={user?.fullName ?? t("users.permissionGroupsPageTitle")}
        subtitle={
          user ? `@${user.userName}` : t("users.permissionGroupsPageSubtitle")
        }
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("users.title"), to: "/admin/users" },
          ...(user
            ? [
                {
                  label: user.fullName,
                  to: `/admin/users/${userId}`,
                },
              ]
            : []),
          { label: t("users.permissionGroupsPageTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/admin/users/${userId}`)}
            sx={{ color: "text.secondary" }}
          >
            {t("employee.back")}
          </Button>
        }
      />

      <SectionCard title={t("users.userInformation")} sx={{ mb: 3 }}>
        {renderUserInformation()}
      </SectionCard>

      <SectionCard title={t("users.currentGroups")} sx={{ mb: 3 }}>
        {renderAssignedSection()}
      </SectionCard>

      <SectionCard
        title={t("users.availableGroups")}
        action={
          canAssign &&
          canViewCatalog &&
          !catalogError &&
          validSelectedKeys.length > 0 ? (
            <Button
              variant="contained"
              size="small"
              onClick={handleAssign}
              disabled={isMutating}
            >
              {t("users.assignGroups")}
            </Button>
          ) : undefined
        }
        sx={{ mb: 3 }}
      >
        {renderCatalogSection()}
      </SectionCard>

      {renderInspector()}
    </PageShell>
  );
}

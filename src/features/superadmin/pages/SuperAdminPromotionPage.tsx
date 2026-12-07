import {
  Avatar,
  Box,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useMemo, useState } from "react";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { typeScale } from "../../../app/theme/tokens";
import {
  ConfirmDialog,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  SearchField,
  SectionCard,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { getInitials } from "../../employee/utils/photoUtils";
import { useAuthStore } from "../../auth/store/authStore";
import { getAuthenticatedUserId } from "../../auth/utils/tokenClaims";
import {
  useGrantPromoter,
  useGrantPromotionManager,
  usePromoteToSuperAdmin,
  useRevokePromoter,
  useRevokePromotionManager,
} from "../hooks/useSuperAdminPromotionMutations";
import { useSuperAdminUsers } from "../hooks/useSuperAdminUsers";
import type { SuperAdminPromotionUserDto } from "../types/promotion.types";

type PendingActionKind =
  | "promote"
  | "grantPromoter"
  | "revokePromoter"
  | "grantManager"
  | "revokeManager";

interface PendingAction {
  kind: PendingActionKind;
  user: SuperAdminPromotionUserDto;
}

export function SuperAdminPromotionPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const actorUserId = useMemo(() => getAuthenticatedUserId(), []);

  const [searchText, setSearchText] = useState("");
  const [pending, setPending] = useState<PendingAction | null>(null);

  const canPromote = hasPermission(
    currentUser?.permissions,
    permissions.superAdmin.promote,
  );
  const canManage = hasPermission(
    currentUser?.permissions,
    permissions.superAdmin.managePromoters,
  );

  const { data, isLoading, isError, error } = useSuperAdminUsers();
  const promoteMutation = usePromoteToSuperAdmin();
  const grantPromoterMutation = useGrantPromoter();
  const revokePromoterMutation = useRevokePromoter();
  const grantManagerMutation = useGrantPromotionManager();
  const revokeManagerMutation = useRevokePromotionManager();

  const isMutating =
    promoteMutation.isPending ||
    grantPromoterMutation.isPending ||
    revokePromoterMutation.isPending ||
    grantManagerMutation.isPending ||
    revokeManagerMutation.isPending;

  const users = data?.data ?? [];
  const search = searchText.trim().toLowerCase();
  const visibleUsers = search
    ? users.filter(
        (user) =>
          user.fullName.toLowerCase().includes(search) ||
          (user.email ?? "").toLowerCase().includes(search),
      )
    : users;

  function successKey(kind: PendingActionKind): string {
    switch (kind) {
      case "promote":
        return "superadmin.promotion.promoteSuccess";
      case "grantPromoter":
        return "superadmin.promotion.grantPromoterSuccess";
      case "revokePromoter":
        return "superadmin.promotion.revokePromoterSuccess";
      case "grantManager":
        return "superadmin.promotion.grantManagerSuccess";
      case "revokeManager":
        return "superadmin.promotion.revokeManagerSuccess";
    }
  }

  function confirmConfig(kind: PendingActionKind): {
    title: string;
    message: string;
    confirmLabel: string;
    confirmColor: "error" | "warning" | "primary" | "success";
  } {
    switch (kind) {
      case "promote":
        return {
          title: t("superadmin.promotion.confirmPromoteTitle"),
          message: t("superadmin.promotion.confirmPromoteMessage"),
          confirmLabel: t("superadmin.promotion.promote"),
          confirmColor: "warning",
        };
      case "grantPromoter":
        return {
          title: t("superadmin.promotion.confirmGrantPromoterTitle"),
          message: t("superadmin.promotion.confirmGrantPromoterMessage"),
          confirmLabel: t("superadmin.promotion.grantPromoter"),
          confirmColor: "primary",
        };
      case "revokePromoter":
        return {
          title: t("superadmin.promotion.confirmRevokePromoterTitle"),
          message: t("superadmin.promotion.confirmRevokePromoterMessage"),
          confirmLabel: t("superadmin.promotion.revokePromoter"),
          confirmColor: "error",
        };
      case "grantManager":
        return {
          title: t("superadmin.promotion.confirmGrantManagerTitle"),
          message: t("superadmin.promotion.confirmGrantManagerMessage"),
          confirmLabel: t("superadmin.promotion.grantManager"),
          confirmColor: "primary",
        };
      case "revokeManager":
        return {
          title: t("superadmin.promotion.confirmRevokeManagerTitle"),
          message: t("superadmin.promotion.confirmRevokeManagerMessage"),
          confirmLabel: t("superadmin.promotion.revokeManager"),
          confirmColor: "error",
        };
    }
  }

  function handleConfirm() {
    if (!pending) return;
    const { kind, user } = pending;
    const options = {
      onSuccess: (result: { success: boolean; message: string }) => {
        setPending(null);
        if (result.success) {
          showSuccess(t(successKey(kind)));
        } else {
          showError(result.message || t("superadmin.promotion.actionError"));
        }
      },
      onError: () => {
        setPending(null);
        showError(t("superadmin.promotion.actionError"));
      },
    };

    switch (kind) {
      case "promote":
        promoteMutation.mutate(user.id, options);
        break;
      case "grantPromoter":
        grantPromoterMutation.mutate(user.id, options);
        break;
      case "revokePromoter":
        revokePromoterMutation.mutate(user.id, options);
        break;
      case "grantManager":
        grantManagerMutation.mutate(user.id, options);
        break;
      case "revokeManager":
        revokeManagerMutation.mutate(user.id, options);
        break;
    }
  }

  function promoteBlockedReason(
    user: SuperAdminPromotionUserDto,
  ): string | null {
    if (!user.isActive) return t("superadmin.promotion.promoteInactiveBlocked");
    if (user.id === actorUserId)
      return t("superadmin.promotion.promoteSelfBlocked");
    return null;
  }

  const pendingConfig = pending ? confirmConfig(pending.kind) : null;

  return (
    <PageShell padding="page">
      <PageHeader
        title={t("superadmin.promotion.title")}
        subtitle={t("superadmin.promotion.subtitle")}
        breadcrumbs={[
          { label: t("superadmin.dashboard"), to: "/superadmin" },
          { label: t("superadmin.promotion.title") },
        ]}
      />

      <SectionCard sx={{ mb: 3 }}>
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            fontSize: typeScale.body.fontSize,
            maxWidth: 720,
          }}
        >
          {t("superadmin.promotion.intro")}
        </Typography>
        {!canPromote && !canManage && (
          <Typography
            variant="body2"
            sx={{ mt: 2, color: "warning.main", maxWidth: 720 }}
          >
            {t("superadmin.promotion.noCapability")}
          </Typography>
        )}
      </SectionCard>

      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        <FilterBar>
          <SearchField
            placeholder={t("superadmin.promotion.searchPlaceholder")}
            value={searchText}
            onChange={setSearchText}
          />
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={4} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={error?.message ?? t("superadmin.promotion.loadError")}
            />
          </Box>
        )}

        {!isLoading && !isError && visibleUsers.length === 0 && (
          <EmptyState
            title={t("superadmin.promotion.noUsers")}
            description={t("superadmin.promotion.noUsersDescription")}
          />
        )}

        {!isLoading && !isError && visibleUsers.length > 0 && (
          <TableRegion label={t("superadmin.promotion.title")}>
            <Table
              size={isMobile ? "small" : "medium"}
              sx={{ minWidth: { xs: 560, sm: 880 } }}
            >
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: { xs: "auto", md: "30%" } }}>
                    {t("superadmin.promotion.userColumn")}
                  </TableCell>
                  <TableCell sx={{ width: "12%" }}>
                    {t("superadmin.promotion.statusColumn")}
                  </TableCell>
                  <TableCell sx={{ width: "26%" }}>
                    {t("superadmin.promotion.rolesColumn")}
                  </TableCell>
                  <TableCell sx={{ width: { xs: 140, md: 320 }, textAlign: "end" }}>
                    {t("superadmin.promotion.actionsColumn")}
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {visibleUsers.map((user) => {
                  const blockedReason = promoteBlockedReason(user);
                  const promoteButton = (
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={isMutating || blockedReason !== null}
                      onClick={() => setPending({ kind: "promote", user })}
                    >
                      {t("superadmin.promotion.promote")}
                    </Button>
                  );

                  return (
                    <TableRow key={user.id} hover>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Avatar
                            sx={{
                              width: 36,
                              height: 36,
                              fontSize: "0.8125rem",
                              fontWeight: 600,
                              bgcolor: "primary.light",
                              color: "primary.dark",
                            }}
                          >
                            {getInitials(user.fullName)}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600, lineHeight: 1.3 }}
                            >
                              {user.fullName}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                color: "text.secondary",
                                fontSize: "0.75rem",
                                display: "block",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {user.email ?? "—"}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <StatusBadge
                          label={
                            user.isActive
                              ? t("superadmin.promotion.active")
                              : t("superadmin.promotion.inactive")
                          }
                          variant={user.isActive ? "active" : "default"}
                        />
                      </TableCell>

                      <TableCell>
                        <Box
                          sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}
                        >
                          {user.isSuperAdmin && (
                            <StatusBadge
                              label={t("superadmin.promotion.superAdminBadge")}
                              variant="info"
                            />
                          )}
                          {user.isPromoter && (
                            <StatusBadge
                              label={t("superadmin.promotion.promoterBadge")}
                              variant="warning"
                            />
                          )}
                          {user.isPromotionManager && (
                            <StatusBadge
                              label={t("superadmin.promotion.managerBadge")}
                              variant="default"
                            />
                          )}
                          {!user.isSuperAdmin &&
                            !user.isPromoter &&
                            !user.isPromotionManager && (
                              <Typography
                                variant="caption"
                                sx={{ color: "text.secondary" }}
                              >
                                —
                              </Typography>
                            )}
                        </Box>
                      </TableCell>

                      <TableCell sx={{ textAlign: "end" }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            flexWrap: "wrap",
                            gap: 0.75,
                          }}
                        >
                          {canPromote && !user.isSuperAdmin && (
                            <>
                              {blockedReason !== null ? (
                                <Tooltip title={blockedReason}>
                                  <span>{promoteButton}</span>
                                </Tooltip>
                              ) : (
                                promoteButton
                              )}
                            </>
                          )}

                          {canManage && (
                            <>
                              <Button
                                size="small"
                                variant="outlined"
                                color={
                                  user.isPromoter ? "error" : "primary"
                                }
                                disabled={isMutating}
                                onClick={() =>
                                  setPending({
                                    kind: user.isPromoter
                                      ? "revokePromoter"
                                      : "grantPromoter",
                                    user,
                                  })
                                }
                              >
                                {user.isPromoter
                                  ? t("superadmin.promotion.revokePromoter")
                                  : t("superadmin.promotion.grantPromoter")}
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                color={
                                  user.isPromotionManager
                                    ? "error"
                                    : "primary"
                                }
                                disabled={isMutating}
                                onClick={() =>
                                  setPending({
                                    kind: user.isPromotionManager
                                      ? "revokeManager"
                                      : "grantManager",
                                    user,
                                  })
                                }
                              >
                                {user.isPromotionManager
                                  ? t("superadmin.promotion.revokeManager")
                                  : t("superadmin.promotion.grantManager")}
                              </Button>
                            </>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </Card>

      {pending && pendingConfig && (
        <ConfirmDialog
          open
          title={pendingConfig.title}
          message={pendingConfig.message}
          itemName={pending.user.fullName}
          confirmLabel={pendingConfig.confirmLabel}
          confirmColor={pendingConfig.confirmColor}
          loading={isMutating}
          onConfirm={handleConfirm}
          onCancel={() => setPending(null)}
        />
      )}
    </PageShell>
  );
}

import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Pagination,
  Skeleton,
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
import { useId, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useAuthStore } from "../../../auth/store/authStore";
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, SearchField, StatusBadge, TableRegion } from "../../../../components";
import { rowKeyboardProps } from "../../../../components/tableRowKeyboard";
import { useRoles } from "../hooks/useRoles";
import { ManagePermissionGroupsDialog } from "../components/ManagePermissionGroupsDialog";

const PAGE_SIZE = 20;

const visuallyHiddenSx = {
  position: "absolute",
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

export function RoleListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { currentUser } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const tableTitleId = useId();

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [groupsDialogRoleId, setGroupsDialogRoleId] = useState<string | null>(null);
  const [groupsDialogRoleName, setGroupsDialogRoleName] = useState("");

  const { data, isLoading, isError, error } = useRoles();
  const hasTotalRoles = data !== undefined;
  const totalRoles = data?.data?.length ?? 0;

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.roleCreate,
  );
  const canView = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.roleView,
  );
  const canManageGroups = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.roleUpdate,
  );

  const filteredRoles = useMemo(() => {
    const allRoles = data?.data ?? [];
    if (!searchText.trim()) return allRoles;
    const q = searchText.toLowerCase();
    return allRoles.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.description?.toLowerCase().includes(q) ?? false),
    );
  }, [data, searchText]);

  const totalPages = Math.max(1, Math.ceil(filteredRoles.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRoles = filteredRoles.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function handleSearchChange(value: string) {
    setSearchText(value);
    setPage(1);
  }

  function handleOpenGroups(roleId: string, roleName: string) {
    setGroupsDialogRoleId(roleId);
    setGroupsDialogRoleName(roleName);
  }

  function handleCloseGroups() {
    setGroupsDialogRoleId(null);
    setGroupsDialogRoleName("");
  }

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          title={t("roles.title")}
          subtitle={t("roles.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("roles.title") },
          ]}
        />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        titleId={tableTitleId}
        title={t("roles.title")}
        subtitle={t("roles.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("roles.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/admin/roles/new")}
              startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
            >
              {t("roles.createRole")}
            </Button>
          ) : undefined
        }
      />

      {hasTotalRoles ? (
        <Typography variant="body2" sx={{ mb: 2, color: "text.secondary" }}>
          {t("roles.totalRoles", { count: String(totalRoles) })}
        </Typography>
      ) : isError ? (
        <Typography
          variant="body2"
          role="alert"
          sx={{ mb: 2, color: "error.main" }}
        >
          {t("roles.totalCountError")}
        </Typography>
      ) : (
        <Typography variant="body2" sx={{ mb: 2 }}>
          <Box
            component="span"
            role="status"
            aria-live="polite"
            sx={visuallyHiddenSx}
          >
            {t("common.loading")}
          </Box>
          <Skeleton
            variant="text"
            sx={{ width: { xs: 140, sm: 180 } }}
            aria-hidden="true"
          />
        </Typography>
      )}

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <FilterBar>
          <SearchField
            placeholder={t("roles.searchPlaceholder")}
            value={searchText}
            onChange={handleSearchChange}
          />
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={5} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("roles.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && filteredRoles.length === 0 && (
          <EmptyState
            title={t("roles.noRoles")}
            description={t("roles.noRolesDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/admin/roles/new")}
                >
                  {t("roles.createRole")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && filteredRoles.length > 0 && (
          <>
            <TableRegion labelId={tableTitleId}>
              <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 540, sm: 700 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: { xs: "auto", md: "30%" } }}>
                      {t("roles.name")}
                    </TableCell>
                    {!isMobile && (
                      <TableCell sx={{ width: "25%" }}>
                        {t("roles.description")}
                      </TableCell>
                    )}
                    <TableCell sx={{ width: "12%" }}>
                      {t("roles.type")}
                    </TableCell>
                    {!isMobile && (
                      <TableCell sx={{ width: "13%" }}>
                        {t("roles.permissionGroupsCount")}
                      </TableCell>
                    )}
                    <TableCell
                      sx={{ width: { xs: 80, md: 120 }, textAlign: "end" }}
                    >
                      {t("employee.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {pagedRoles.map((role) => (
                    <TableRow
                      key={role.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": {
                          backgroundColor: "action.hover",
                        },
                      }}
                      {...rowKeyboardProps(() => navigate(`/admin/roles/${role.id}`))}
                      onClick={() => navigate(`/admin/roles/${role.id}`)}
                    >
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600, lineHeight: 1.3 }}
                        >
                          {role.name}
                        </Typography>
                      </TableCell>

                      {!isMobile && (
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              color: "text.secondary",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {role.description ?? "—"}
                          </Typography>
                        </TableCell>
                      )}

                      <TableCell>
                        <StatusBadge
                          label={
                            role.isSystem
                              ? t("roles.system")
                              : t("roles.custom")
                          }
                          variant={role.isSystem ? "info" : "default"}
                        />
                      </TableCell>

                      {!isMobile && (
                        <TableCell>
                          <Chip
                            label={role.permissionGroupKeys.length}
                            size="small"
                            variant="outlined"
                            sx={{ fontWeight: 500 }}
                          />
                        </TableCell>
                      )}

                      <TableCell sx={{ textAlign: "end" }} onClick={(e) => e.stopPropagation()}>
                        {canManageGroups && (
                          <Tooltip title={t("roles.manageGroups")}>
                            <IconButton
                              size="small"
                              onClick={() => handleOpenGroups(role.id, role.name)}
                              aria-label={t("roles.manageGroups")}
                              sx={{ color: "text.secondary" }}
                            >
                              +
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title={t("employee.view")}>
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/admin/roles/${role.id}`)}
                            aria-label={t("employee.view")}
                            sx={{ color: "text.secondary" }}
                          >
                            →
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>

            {totalPages > 1 && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  p: 2,
                  borderTop: 1,
                  borderColor: "divider",
                }}
              >
                <Pagination
                  count={totalPages}
                  page={safePage}
                  onChange={(_e, newPage) => setPage(newPage)}
                  color="primary"
                  size={isMobile ? "small" : "medium"}
                />
              </Box>
            )}
          </>
        )}
      </Card>

      {groupsDialogRoleId && (
        <ManagePermissionGroupsDialog
          open
          roleId={groupsDialogRoleId}
          roleName={groupsDialogRoleName}
          onClose={handleCloseGroups}
        />
      )}
    </PageShell>
  );
}

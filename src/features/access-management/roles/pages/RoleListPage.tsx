import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  StatusBadge,
} from "../../../../components";
import { useRoles } from "../hooks/useRoles";
import { ManagePermissionGroupsDialog } from "../components/ManagePermissionGroupsDialog";

const PAGE_SIZE = 20;

export function RoleListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { currentUser } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [groupsDialogRoleId, setGroupsDialogRoleId] = useState<string | null>(null);
  const [groupsDialogRoleName, setGroupsDialogRoleName] = useState("");

  const { data, isLoading, isError, error } = useRoles();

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

  const allRoles = data?.data ?? [];

  const filteredRoles = useMemo(() => {
    if (!searchText.trim()) return allRoles;
    const q = searchText.toLowerCase();
    return allRoles.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.description?.toLowerCase().includes(q) ?? false),
    );
  }, [allRoles, searchText]);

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
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("roles.title")}
          subtitle={t("roles.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("roles.title") },
          ]}
        />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <Box sx={{ py: 8, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("employee.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("roles.noPermission")}
            </Typography>
          </Box>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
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

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            p: 2.5,
            borderBottom: 1,
            borderColor: "divider",
            flexWrap: "wrap",
          }}
        >
          <TextField
            size="small"
            placeholder={t("roles.searchPlaceholder")}
            value={searchText}
            onChange={(e) => handleSearchChange(e.target.value)}
            sx={{
              minWidth: { xs: "100%", sm: 280 },
              "& .MuiOutlinedInput-root": {
                backgroundColor: "background.default",
              },
            }}
          />
        </Box>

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
            <TableContainer sx={{ overflowX: "auto" }}>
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
            </TableContainer>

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
    </Box>
  );
}

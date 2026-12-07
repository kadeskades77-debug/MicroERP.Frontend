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
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useAuthStore } from "../../../auth/store/authStore";
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, SearchField, StatusBadge, TableRegion } from "../../../../components";
import { rowKeyboardProps } from "../../../../components/tableRowKeyboard";
import { usePermissionGroups } from "../hooks/usePermissionGroups";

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

export function PermissionGroupListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { currentUser } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = usePermissionGroups(
    searchText || undefined,
  );
  const {
    data: totalGroupsData,
    isError: isTotalError,
  } = usePermissionGroups();
  const hasTotalGroups = totalGroupsData !== undefined;
  const totalGroups = totalGroupsData?.data?.length ?? 0;

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionGroupCreate,
  );
  const canView = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionGroupView,
  );

  const filteredGroups = useMemo(() => {
    const allGroups = data?.data ?? [];
    if (!searchText.trim()) return allGroups;
    const q = searchText.toLowerCase();
    return allGroups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.key.toLowerCase().includes(q) ||
        (g.description?.toLowerCase().includes(q) ?? false),
    );
  }, [data, searchText]);

  const totalPages = Math.max(1, Math.ceil(filteredGroups.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedGroups = filteredGroups.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function handleSearchChange(value: string) {
    setSearchText(value);
    setPage(1);
  }

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          title={t("permissionGroups.title")}
          subtitle={t("permissionGroups.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("permissionGroups.title") },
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
        title={t("permissionGroups.title")}
        subtitle={t("permissionGroups.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("permissionGroups.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/admin/permission-groups/new")}
              startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
            >
              {t("permissionGroups.createPermissionGroup")}
            </Button>
          ) : undefined
        }
      />

      {hasTotalGroups ? (
        <Typography variant="body2" sx={{ mb: 2, color: "text.secondary" }}>
          {t("permissionGroups.totalGroups", { count: String(totalGroups) })}
        </Typography>
      ) : isTotalError ? (
        <Typography
          variant="body2"
          role="alert"
          sx={{ mb: 2, color: "error.main" }}
        >
          {t("permissionGroups.totalCountError")}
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
            placeholder={t("permissionGroups.searchPlaceholder")}
            value={searchText}
            onChange={handleSearchChange}
          />
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={5} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("permissionGroups.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && filteredGroups.length === 0 && (
          <EmptyState
            title={t("permissionGroups.noGroups")}
            description={t("permissionGroups.noGroupsDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/admin/permission-groups/new")}
                >
                  {t("permissionGroups.createPermissionGroup")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && filteredGroups.length > 0 && (
          <>
            <TableRegion label={t("permissionGroups.title")}>
              <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 540, sm: 700 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: { xs: "auto", md: "25%" } }}>
                      {t("permissionGroups.name")}
                    </TableCell>
                    <TableCell sx={{ width: "20%" }}>
                      {t("permissionGroups.key")}
                    </TableCell>
                    {!isMobile && (
                      <TableCell sx={{ width: "15%" }}>
                        {t("permissionGroups.description")}
                      </TableCell>
                    )}
                    <TableCell sx={{ width: "10%" }}>
                      {t("permissionGroups.type")}
                    </TableCell>
                    {!isMobile && (
                      <TableCell sx={{ width: "10%" }}>
                        {t("permissionGroups.permissionsCount")}
                      </TableCell>
                    )}
                    <TableCell
                      sx={{ width: { xs: 80, md: 100 }, textAlign: "end" }}
                    >
                      {t("employee.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {pagedGroups.map((group) => (
                    <TableRow
                      key={group.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": {
                          backgroundColor: "action.hover",
                        },
                      }}
                      {...rowKeyboardProps(() =>
                        navigate(`/admin/permission-groups/${group.id}`),
                      )}
                      onClick={() =>
                        navigate(`/admin/permission-groups/${group.id}`)
                      }
                    >
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600, lineHeight: 1.3 }}
                        >
                          {group.name}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={group.key}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 500 }}
                        />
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
                            {group.description ?? "—"}
                          </Typography>
                        </TableCell>
                      )}

                      <TableCell>
                        <StatusBadge
                          label={
                            group.isSystem
                              ? t("permissionGroups.system")
                              : t("permissionGroups.custom")
                          }
                          variant={group.isSystem ? "info" : "default"}
                        />
                      </TableCell>

                      {!isMobile && (
                        <TableCell>
                          <Chip
                            label={group.permissions.length}
                            size="small"
                            variant="outlined"
                            sx={{ fontWeight: 500 }}
                          />
                        </TableCell>
                      )}

                      <TableCell sx={{ textAlign: "end" }} onClick={(e) => e.stopPropagation()}>
                        <Tooltip title={t("employee.view")}>
                          <IconButton
                            size="small"
                            onClick={() =>
                              navigate(`/admin/permission-groups/${group.id}`)
                            }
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
    </PageShell>
  );
}

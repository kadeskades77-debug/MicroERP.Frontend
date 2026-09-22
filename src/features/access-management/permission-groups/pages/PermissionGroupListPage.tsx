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
import { usePermissionGroups } from "../hooks/usePermissionGroups";

const PAGE_SIZE = 20;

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

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionGroupCreate,
  );
  const canView = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionGroupView,
  );

  const allGroups = data?.data ?? [];

  const filteredGroups = useMemo(() => {
    if (!searchText.trim()) return allGroups;
    const q = searchText.toLowerCase();
    return allGroups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.key.toLowerCase().includes(q) ||
        (g.description?.toLowerCase().includes(q) ?? false),
    );
  }, [allGroups, searchText]);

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
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("permissionGroups.title")}
          subtitle={t("permissionGroups.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("permissionGroups.title") },
          ]}
        />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <Box sx={{ py: 8, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("employee.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("permissionGroups.noPermission")}
            </Typography>
          </Box>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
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
            placeholder={t("permissionGroups.searchPlaceholder")}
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
            <TableContainer sx={{ overflowX: "auto" }}>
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
    </Box>
  );
}

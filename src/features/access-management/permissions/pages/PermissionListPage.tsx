import {
  Box,
  Card,
  Chip,
  IconButton,
  Pagination,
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
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, SearchField, TableRegion } from "../../../../components";
import { rowKeyboardProps } from "../../../../components/tableRowKeyboard";
import { usePermissions } from "../hooks/usePermissions";

const PAGE_SIZE = 20;

export function PermissionListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { currentUser } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = usePermissions(
    searchText || undefined,
  );

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionView,
  );

  const filteredPermissions = useMemo(() => {
    const allPermissions = data?.data ?? [];
    if (!searchText.trim()) return allPermissions;
    const q = searchText.toLowerCase();
    return allPermissions.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.key.toLowerCase().includes(q) ||
        (p.description?.toLowerCase().includes(q) ?? false),
    );
  }, [data, searchText]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPermissions.length / PAGE_SIZE),
  );
  const safePage = Math.min(page, totalPages);
  const pagedPermissions = filteredPermissions.slice(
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
          title={t("permissions.title")}
          subtitle={t("permissions.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("permissions.title") },
          ]}
        />
        <Card
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        title={t("permissions.title")}
        subtitle={t("permissions.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("permissions.title") },
        ]}
      />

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
            placeholder={t("permissions.searchPlaceholder")}
            value={searchText}
            onChange={handleSearchChange}
          />
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={5} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={error?.message ?? t("permissions.loadError")}
            />
          </Box>
        )}

        {!isLoading && !isError && filteredPermissions.length === 0 && (
          <EmptyState
            title={t("permissions.noPermissions")}
            description={t("permissions.noPermissionsDescription")}
          />
        )}

        {!isLoading && !isError && filteredPermissions.length > 0 && (
          <>
            <TableRegion label={t("permissions.title")}>
              <Table
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 540, sm: 700 } }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: { xs: "auto", md: "30%" } }}>
                      {t("permissions.name")}
                    </TableCell>
                    <TableCell sx={{ width: "25%" }}>
                      {t("permissions.key")}
                    </TableCell>
                    {!isMobile && (
                      <TableCell sx={{ width: "30%" }}>
                        {t("permissions.description")}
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
                  {pagedPermissions.map((perm) => (
                    <TableRow
                      key={perm.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": {
                          backgroundColor: "action.hover",
                        },
                      }}
                      {...rowKeyboardProps(() =>
                        navigate(`/admin/permissions/${perm.id}`),
                      )}
                      onClick={() =>
                        navigate(`/admin/permissions/${perm.id}`)
                      }
                    >
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600, lineHeight: 1.3 }}
                        >
                          {perm.name}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={perm.key}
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
                            {perm.description ?? "—"}
                          </Typography>
                        </TableCell>
                      )}

                      <TableCell
                        sx={{ textAlign: "end" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Tooltip title={t("employee.view")}>
                          <IconButton
                            size="small"
                            onClick={() =>
                              navigate(`/admin/permissions/${perm.id}`)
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

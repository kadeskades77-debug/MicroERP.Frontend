import {
  Avatar,
  Box,
  Button,
  Card,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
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
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useAuthStore } from "../../../auth/store/authStore";
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, SearchField, StatusBadge, TableRegion } from "../../../../components";
import { rowKeyboardProps } from "../../../../components/tableRowKeyboard";
import { useUsers } from "../hooks/useUsers";
import { getInitials } from "../../../employee/utils/photoUtils";

export function UserListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { currentUser } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);

  const isActiveFilter = activeFilter === "all" ? undefined : activeFilter === "active";

  const { data, isLoading, isError, error } = useUsers({
    search: searchText || undefined,
    isActive: isActiveFilter,
    pageNumber: page,
    pageSize,
  });

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.identity.userRegister,
  );
  const canView = hasPermission(
    currentUser?.permissions,
    permissions.identity.userView,
  );

  const pagedData = data?.data;
  const users = pagedData?.items ?? [];
  const totalPages = pagedData?.totalPages ?? 1;

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          title={t("users.title")}
          subtitle={t("users.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("users.title") },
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
        title={t("users.title")}
        subtitle={t("users.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("users.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/admin/users/new")}
              startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
            >
              {t("users.createUser")}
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
        <FilterBar>
          <SearchField
            placeholder={t("users.searchPlaceholder")}
            value={searchText}
            onChange={(value) => {
              setSearchText(value);
              setPage(1);
            }}
          />

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("users.status")}</InputLabel>
            <Select
              value={activeFilter}
              label={t("users.status")}
              onChange={(e) => { setActiveFilter(e.target.value); setPage(1); }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="all">{t("users.all")}</MenuItem>
              <MenuItem value="active">{t("users.active")}</MenuItem>
              <MenuItem value="inactive">{t("users.inactive")}</MenuItem>
            </Select>
          </FormControl>
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={7} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("users.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && users.length === 0 && (
          <EmptyState
            title={t("users.noUsers")}
            description={t("users.noUsersDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/admin/users/new")}
                >
                  {t("users.createUser")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && users.length > 0 && (
          <>
            <TableRegion label={t("users.title")}>
              <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 640, sm: 800 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: { xs: "auto", md: "25%" } }}>
                      {t("users.user")}
                    </TableCell>
                    {!isMobile && (
                      <TableCell sx={{ width: "20%" }}>
                        {t("users.email")}
                      </TableCell>
                    )}
                    {!isMobile && (
                      <TableCell sx={{ width: "15%" }}>
                        {t("users.employee")}
                      </TableCell>
                    )}
                    <TableCell sx={{ width: "10%" }}>
                      {t("users.status")}
                    </TableCell>
                    <TableCell
                      sx={{ width: { xs: 80, md: 100 }, textAlign: "end" }}
                    >
                      {t("employee.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {users.map((user) => (
                    <TableRow
                      key={user.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": {
                          backgroundColor: "action.hover",
                        },
                      }}
                      {...rowKeyboardProps(() => navigate(`/admin/users/${user.id}`))}
                      onClick={() => navigate(`/admin/users/${user.id}`)}
                    >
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
                              sx={{ color: "text.secondary", fontSize: "0.75rem" }}
                            >
                              {user.userName}
                            </Typography>
                          </Box>
                        </Box>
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
                            {user.email}
                          </Typography>
                        </TableCell>
                      )}

                      {!isMobile && (
                        <TableCell>
                          <Typography variant="body2" sx={{ color: "text.secondary" }}>
                            {user.employeeName ?? "—"}
                          </Typography>
                        </TableCell>
                      )}

                      <TableCell>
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
                      </TableCell>

                      <TableCell sx={{ textAlign: "end" }} onClick={(e) => e.stopPropagation()}>
                        <Tooltip title={t("employee.view")}>
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/admin/users/${user.id}`)}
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
                  page={page}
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

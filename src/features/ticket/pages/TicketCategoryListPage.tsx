import { useMemo, useState } from "react";

import {
  Box,
  Button,
  Card,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  SearchField,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useDeleteTicketCategory } from "../hooks/useDeleteTicketCategory";
import { useTicketCategories } from "../hooks/useTicketCategories";
import type { TicketCategoryDto } from "../types/ticket.types";

export function TicketCategoryListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const { data, isLoading, isError, error } = useTicketCategories();
  const deleteCategory = useDeleteTicketCategory();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] =
    useState<TicketCategoryDto | null>(null);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.ticket.categoryCreate,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.ticket.categoryUpdate,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.ticket.categoryDelete,
  );

  const allCategories = useMemo(() => {
    const items = data?.data ?? [];
    const search = searchText.trim().toLowerCase();

    return items.filter((category) => {
      const matchesSearch =
        search === "" ||
        category.name.toLowerCase().includes(search) ||
        (category.description ?? "")
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "" ||
        (statusFilter === "active" && category.isActive) ||
        (statusFilter === "inactive" && !category.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [data, searchText, statusFilter]);

  const totalCount = allCategories.length;
  const categories = allCategories.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const hasActiveFilters = searchText !== "" || statusFilter !== "";

  function handleResetFilters() {
    setSearchText("");
    setStatusFilter("");
    setPage(0);
  }

  function handleChangePage(_event: unknown, newPage: number) {
    setPage(newPage);
  }

  function handleChangeRowsPerPage(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }

  function handleDeleteClick(category: TicketCategoryDto) {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!categoryToDelete) return;

    deleteCategory.mutate(categoryToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("ticket.categories.deleteSuccess"));
        } else {
          showError(
            result.message || t("ticket.categories.deleteError"),
          );
        }
        setDeleteDialogOpen(false);
        setCategoryToDelete(null);
      },
      onError: () => {
        showError(t("ticket.categories.deleteError"));
        setDeleteDialogOpen(false);
        setCategoryToDelete(null);
      },
    });
  }

  function handleDeleteCancel() {
    setDeleteDialogOpen(false);
    setCategoryToDelete(null);
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("ticket.categories.title")}
        subtitle={t("ticket.categories.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("ticket.title"), to: "/tickets" },
          { label: t("ticket.categories.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/tickets/categories/new")}
              startIcon={
                <Box component="span" sx={{ fontSize: "1.1em" }}>
                  +
                </Box>
              }
            >
              {t("ticket.categories.create")}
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
        <FilterBar sx={{ alignItems: "center" }}>
          <SearchField
            placeholder={t("ticket.categories.searchPlaceholder")}
            value={searchText}
            onChange={(value) => {
              setSearchText(value);
              setPage(0);
            }}
          />

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>
              {t("ticket.categories.filterStatus")}
            </InputLabel>
            <Select
              value={statusFilter}
              label={t("ticket.categories.filterStatus")}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value="active">
                {t("ticket.categories.statusActive")}
              </MenuItem>
              <MenuItem value="inactive">
                {t("ticket.categories.statusInactive")}
              </MenuItem>
            </Select>
          </FormControl>

          {hasActiveFilters && (
            <Button
              variant="outlined"
              onClick={handleResetFilters}
              sx={{ color: "text.secondary" }}
            >
              {t("ticket.categories.clearFilters")}
            </Button>
          )}

          {hasActiveFilters && (
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", ms: "auto" }}
            >
              {t("ticket.categories.resultCount", {
                count: String(totalCount),
              })}
            </Typography>
          )}
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={isMobile ? 4 : 6} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={error?.message ?? t("ticket.categories.loadError")}
            />
          </Box>
        )}

        {!isLoading && !isError && allCategories.length === 0 && (
          <EmptyState
            title={t("ticket.categories.noCategories")}
            description={
              hasActiveFilters
                ? t("ticket.categories.noCategoriesFiltered")
                : t("ticket.categories.noCategoriesDescription")
            }
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/tickets/categories/new")}
                >
                  {t("ticket.categories.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && allCategories.length > 0 && (
          <>
            <TableRegion label={t("ticket.categories.title")}>
              <Table
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 600, sm: 750 } }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: { xs: "auto", md: "25%" } }}>
                      {t("ticket.categories.name")}
                    </TableCell>
                    <TableCell sx={{ width: { xs: "40%", md: "40%" } }}>
                      {t("ticket.categories.description")}
                    </TableCell>
                    <TableCell align="center" sx={{ width: "15%" }}>
                      {t("ticket.categories.status")}
                    </TableCell>
                    <TableCell
                      sx={{ width: { xs: 80, md: 120 } }}
                      align="right"
                    >
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {categories.map((category) => (
                    <TableRow
                      key={category.id}
                      hover
                      sx={{
                        cursor: canUpdate ? "pointer" : "default",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                      {...rowKeyboardProps(() => {
                        if (canUpdate) {
                          void navigate(
                            `/tickets/categories/${category.id}/edit`,
                          );
                        }
                      })}
                      onClick={() => {
                        if (canUpdate) {
                          void navigate(
                            `/tickets/categories/${category.id}/edit`,
                          );
                        }
                      }}
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {category.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {category.description || "—"}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <StatusBadge
                          label={
                            category.isActive
                              ? t("ticket.categories.statusActive")
                              : t("ticket.categories.statusInactive")
                          }
                          variant={category.isActive ? "success" : "default"}
                        />
                      </TableCell>
                      <TableCell
                        align="right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          {canUpdate && (
                            <Tooltip
                              title={t("ticket.categories.edit")}
                            >
                              <IconButton
                                size="small"
                                onClick={() =>
                                  navigate(
                                    `/tickets/categories/${category.id}/edit`,
                                  )
                                }
                                aria-label={t("ticket.categories.edit")}
                                sx={{ color: "text.secondary" }}
                              >
                                →
                              </IconButton>
                            </Tooltip>
                          )}

                          {canDelete && (
                            <Tooltip
                              title={t("ticket.categories.delete")}
                            >
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteClick(category)}
                                aria-label={t("ticket.categories.delete")}
                                sx={{ color: "error.main" }}
                              >
                                🗑
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 20, 50]}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("ticket.categories.deleteTitle")}
        message={t("ticket.categories.confirmDelete")}
        itemName={categoryToDelete?.name}
        confirmLabel={t("ticket.categories.delete")}
        confirmColor="error"
        loading={deleteCategory.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </PageShell>
  );
}

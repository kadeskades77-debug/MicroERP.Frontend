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
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  StatusBadge,
} from "../../../components";
import { useDeleteDepartment } from "../hooks/useDeleteDepartment";
import { useDepartments } from "../hooks/useDepartments";
import { getLocalizedName } from "../types/department.types";

export function DepartmentListPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState(
    "",
  );
  const [managerFilter, setManagerFilter] = useState(
    "",
  );

  const filters = {
    search: searchText || undefined,
    isActive: statusFilter === "active" ? true : statusFilter === "inactive" ? false : undefined,
    hasManager: managerFilter === "yes" ? true : managerFilter === "no" ? false : undefined,
  };

  const { data, isLoading, isError, error } = useDepartments(filters);
  const { currentUser } = useAuthStore();
  const deleteDepartment = useDeleteDepartment();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [departmentToDelete, setDepartmentToDelete] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.department.create,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.department.delete,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.department.update,
  );
  const canView = hasPermission(
    currentUser?.permissions,
    permissions.department.view,
  );

  const departments = data?.data ?? [];

  function handleDeleteClick(id: number, name: string) {
    setDepartmentToDelete({ id, name });
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!departmentToDelete) return;

    deleteDepartment.mutate(departmentToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("department.deleteSuccess"));
        } else {
          showError(result.message || t("department.deleteError"));
        }
        setDeleteDialogOpen(false);
        setDepartmentToDelete(null);
      },
      onError: () => {
        showError(t("department.deleteError"));
        setDeleteDialogOpen(false);
        setDepartmentToDelete(null);
      },
    });
  }

  function handleDeleteCancel() {
    setDeleteDialogOpen(false);
    setDepartmentToDelete(null);
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("department.title")}
        subtitle={t("department.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("department.title") },
        ]}
        actions={
          <>
            {canDelete && (
              <Button
                variant="outlined"
                onClick={() => navigate("/admin/departments/deleted")}
                sx={{ borderColor: "divider", color: "text.secondary" }}
              >
                {t("department.deletedTitle")}
              </Button>
            )}
            {canCreate && (
              <Button
                variant="contained"
                onClick={() => navigate("/admin/departments/new")}
                startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
              >
                {t("department.create")}
              </Button>
            )}
          </>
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
            placeholder={t("department.searchPlaceholder")}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            sx={{
              minWidth: { xs: "100%", sm: 280 },
              "& .MuiOutlinedInput-root": {
                backgroundColor: "background.default",
              },
            }}
          />

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("department.filterStatus")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("department.filterStatus")}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("department.all")}</MenuItem>
              <MenuItem value="active">{t("department.active")}</MenuItem>
              <MenuItem value="inactive">{t("department.inactive")}</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("department.filterHasManager")}</InputLabel>
            <Select
              value={managerFilter}
              label={t("department.filterHasManager")}
              onChange={(e) => setManagerFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("department.filterAllManagers")}</MenuItem>
              <MenuItem value="yes">{t("department.filterWithManager")}</MenuItem>
              <MenuItem value="no">{t("department.filterWithoutManager")}</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {isLoading && <LoadingSkeleton rows={5} columns={6} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("department.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && departments.length === 0 && (
          <EmptyState
            title={t("department.noDepartments")}
            description={t("department.noDepartmentsDescription")}
            action={
              canCreate && (
                <Button
                  variant="contained"
                  onClick={() => navigate("/admin/departments/new")}
                >
                  {t("department.create")}
                </Button>
              )
            }
          />
        )}

        {!isLoading && !isError && departments.length > 0 && (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table
              size={isMobile ? "small" : "medium"}
              sx={{ minWidth: { xs: 600, sm: 750 } }}
            >
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: { xs: "auto", md: "20%" } }}>
                    {t("department.code")}
                  </TableCell>
                  <TableCell sx={{ width: { xs: "35%", md: "25%" } }}>
                    {t("department.nameEn")}
                  </TableCell>
                  {!isMobile && (
                    <TableCell sx={{ width: "20%" }}>
                      {t("department.nameAr")}
                    </TableCell>
                  )}
                  <TableCell sx={{ width: "15%" }}>
                    {t("department.manager")}
                  </TableCell>
                  <TableCell sx={{ width: "10%" }}>
                    {t("department.employeeCount")}
                  </TableCell>
                  <TableCell sx={{ width: "10%" }}>
                    {t("department.status")}
                  </TableCell>
                  <TableCell
                    sx={{ width: { xs: 100, md: 120 }, textAlign: "end" }}
                  >
                    {t("department.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {departments.map((dept) => (
                  <TableRow
                    key={dept.id}
                    hover
                    sx={{
                      cursor: "pointer",
                      "&:hover": {
                        backgroundColor: "action.hover",
                      },
                    }}
                    onClick={() => navigate(`/admin/departments/${dept.id}`)}
                  >
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
                      >
                        {dept.code}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {dept.nameEn}
                      </Typography>
                    </TableCell>

                    {!isMobile && (
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {dept.nameAr}
                        </Typography>
                      </TableCell>
                    )}

                    <TableCell>
                      <Typography variant="body2" sx={{ color: dept.managerName ? "text.primary" : "text.secondary" }}>
                        {dept.managerName ?? `— ${t("department.noManager")}`}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {dept.employeeCount}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <StatusBadge
                        label={dept.isActive ? t("department.active") : t("department.inactive")}
                        variant={dept.isActive ? "active" : "default"}
                      />
                    </TableCell>

                    <TableCell sx={{ textAlign: "end" }} onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                        {canView && (
                          <Tooltip title={t("department.view")}>
                            <IconButton
                              size="small"
                              onClick={() => navigate(`/admin/departments/${dept.id}`)}
                              aria-label={t("department.view")}
                              sx={{ color: "text.secondary" }}
                            >
                              →
                            </IconButton>
                          </Tooltip>
                        )}

                        {canUpdate && (
                          <Tooltip title={t("department.edit")}>
                            <IconButton
                              size="small"
                              onClick={() => navigate(`/admin/departments/${dept.id}/edit`)}
                              aria-label={t("department.edit")}
                              sx={{ color: "text.secondary" }}
                            >
                              ✎
                            </IconButton>
                          </Tooltip>
                        )}

                        {canDelete && (
                          <Tooltip title={t("department.delete")}>
                            <IconButton
                              size="small"
                              onClick={() =>
                                handleDeleteClick(
                                  dept.id,
                                  getLocalizedName(dept, language),
                                )
                              }
                              aria-label={t("department.delete")}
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
          </TableContainer>
        )}
      </Card>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("department.deleteTitle")}
        message={t("department.deleteMessage")}
        itemName={departmentToDelete?.name}
        confirmLabel={t("department.delete")}
        confirmColor="error"
        loading={deleteDepartment.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </Box>
  );
}

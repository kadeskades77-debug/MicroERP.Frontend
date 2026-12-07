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
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatNumber, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { getApiErrorMessage } from "../../../services/api/apiError";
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
import { ChangeEmployeeStatusDialog } from "../components/ChangeEmployeeStatusDialog";
import { EmployeeAvatar } from "../components/EmployeeAvatar";
import { useDeleteEmployee } from "../hooks/useDeleteEmployee";
import { useEmployees } from "../hooks/useEmployees";
import {
  EmployeeStatus,
  type EmployeeSearchBy,
} from "../types/employee.types";
import {
  getEmployeeStatusLabel,
  getEmployeeStatusVariant,
} from "../utils/employeeStatus";

export function EmployeeListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [searchText, setSearchText] = useState("");
  const [searchBy, setSearchBy] = useState<EmployeeSearchBy>("Name");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const [debouncedSearchText, setDebouncedSearchText] = useState("");
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    searchDebounceRef.current = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 300);

    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, [searchText]);

  const { data, isLoading, isError, error } = useEmployees({
    search: debouncedSearchText || undefined,
    searchBy: debouncedSearchText ? searchBy : undefined,
  });

  const { currentUser } = useAuthStore();

  const deleteEmployee = useDeleteEmployee();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<{
    id: number;
    fullName: string;
  } | null>(null);

  const [employeeToChangeStatus, setEmployeeToChangeStatus] = useState<{
    id: number;
    fullName: string;
    status: EmployeeStatus;
  } | null>(null);

  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.employee.delete,
  );

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employee.create,
  );

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employee.update,
  );

  const employees = useMemo(() => {
    const rows = data?.data ?? [];

    return [...rows].sort((a, b) => {
      const byName = a.fullName.localeCompare(b.fullName, "en");
      return byName !== 0 ? byName : a.id - b.id;
    });
  }, [data]);

  const hasActiveSearch = searchText !== "";

  const pagedEmployees = employees.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  function handleSearchChange(value: string) {
    setSearchText(value);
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

  function handleStatusClick(
    id: number,
    fullName: string,
    currentStatus: EmployeeStatus,
  ) {
    setEmployeeToChangeStatus({ id, fullName, status: currentStatus });
  }

  function handleStatusClose() {
    setEmployeeToChangeStatus(null);
  }

  function handleDeleteClick(id: number, fullName: string) {
    setEmployeeToDelete({ id, fullName });
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!employeeToDelete) return;

    deleteEmployee.mutate(employeeToDelete.id, {
      onSuccess: () => {
        setDeleteDialogOpen(false);
        setEmployeeToDelete(null);
        showSuccess(t("employee.deleteSuccess"));
      },
      onError: (error) => {
        setDeleteDialogOpen(false);
        setEmployeeToDelete(null);
        showError(getApiErrorMessage(error, t("employee.deleteError")));
      },
    });
  }

  function handleDeleteCancel() {
    setDeleteDialogOpen(false);
    setEmployeeToDelete(null);
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("employee.title")}
        subtitle={t("employee.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("employee.title") },
        ]}
        actions={
          <>
            {canDelete && (
              <Button
                variant="outlined"
                onClick={() => navigate("/employees/deleted")}
                sx={{ color: "text.secondary" }}
              >
                {t("employee.deletedTitle")}
              </Button>
            )}
            {canCreate && (
              <Button
                variant="contained"
                onClick={() => navigate("/employees/new")}
                startIcon={
                  <Box component="span" sx={{ fontSize: "1.1em" }}>
                    +
                  </Box>
                }
              >
                {t("employee.create")}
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
        <FilterBar label={t("employee.title")}>
          <SearchField
            placeholder={t("employee.search")}
            value={searchText}
            onChange={handleSearchChange}
          />

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("employee.searchBy")}</InputLabel>
            <Select
              value={searchBy}
              label={t("employee.searchBy")}
              onChange={(e) =>
                setSearchBy(e.target.value as EmployeeSearchBy)
              }
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="Name">
                {t("employee.searchByName")}
              </MenuItem>
              <MenuItem value="Email">
                {t("employee.searchByEmail")}
              </MenuItem>
              <MenuItem value="Username">
                {t("employee.searchByUsername")}
              </MenuItem>
              <MenuItem value="Phone">
                {t("employee.searchByPhone")}
              </MenuItem>
              <MenuItem value="Department">
                {t("employee.searchByDepartment")}
              </MenuItem>
            </Select>
          </FormControl>
        </FilterBar>

        {isLoading && (
          <LoadingSkeleton rows={5} columns={isMobile ? 4 : 8} />
        )}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("employee.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && employees.length === 0 && (
          <EmptyState
            title={t("employee.noEmployees")}
            description={
              hasActiveSearch
                ? t("employee.noEmployeesFiltered")
                : t("employee.noEmployeesDescription")
            }
            action={
              canCreate && (
                <Button
                  variant="contained"
                  onClick={() => navigate("/employees/new")}
                >
                  {t("employee.create")}
                </Button>
              )
            }
          />
        )}

        {!isLoading && !isError && employees.length > 0 && (
          <>
            <TableRegion label={t("employee.title")}>
              <Table
                aria-label={t("employee.title")}
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 600, sm: 900 } }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell>{t("employee.fullName")}</TableCell>
                    {!isMobile && (
                      <TableCell>{t("employee.email")}</TableCell>
                    )}
                    {!isMobile && (
                      <TableCell>{t("employee.phone")}</TableCell>
                    )}
                    <TableCell>{t("employee.departmentName")}</TableCell>
                    {!isMobile && (
                      <TableCell>{t("employee.positionName")}</TableCell>
                    )}
                    <TableCell sx={{ textAlign: "end" }}>
                      {t("employee.salary")}
                    </TableCell>
                    <TableCell>{t("employee.status")}</TableCell>
                    <TableCell
                      sx={{ textAlign: "end", width: { xs: 80, md: 100 } }}
                    >
                      {t("employee.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {pagedEmployees.map((emp) => (
                    <TableRow
                      key={emp.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": {
                          backgroundColor: "action.hover",
                        },
                      }}
                      {...rowKeyboardProps(() => navigate(`/employees/${emp.id}`))}
                      onClick={() => navigate(`/employees/${emp.id}`)}
                    >
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <EmployeeAvatar
                            employeeId={emp.id}
                            fullName={emp.fullName}
                          />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 600, lineHeight: 1.3 }}
                            >
                              {emp.fullName}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ color: "text.secondary", fontSize: "0.75rem" }}
                            >
                              {emp.userName}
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
                            {emp.email ?? "—"}
                          </Typography>
                        </TableCell>
                      )}

                      {!isMobile && (
                        <TableCell>
                          <Typography variant="body2" sx={{ color: "text.secondary" }}>
                            {emp.phone}
                          </Typography>
                        </TableCell>
                      )}

                      <TableCell>
                        <Typography variant="body2">
                          {emp.departmentName}
                        </Typography>
                      </TableCell>

                      {!isMobile && (
                        <TableCell>
                          <Typography variant="body2" sx={{ color: "text.secondary" }}>
                            {emp.positionName ?? "—"}
                          </Typography>
                        </TableCell>
                      )}

                      <TableCell sx={{ textAlign: "end" }}>
                        <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                          {formatNumber(emp.salary)}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <StatusBadge
                          label={getEmployeeStatusLabel(emp.status, t)}
                          variant={getEmployeeStatusVariant(emp.status)}
                        />
                      </TableCell>

                      <TableCell
                        sx={{ textAlign: "end" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                          <Tooltip title={t("employee.view")}>
                            <IconButton
                              size="small"
                              aria-label={t("employee.view")}
                              onClick={() => navigate(`/employees/${emp.id}`)}
                              sx={{ color: "text.secondary" }}
                            >
                              →
                            </IconButton>
                          </Tooltip>

                          {canUpdate && (
                            <Tooltip title={t("employee.changeStatus")}>
                              <IconButton
                                size="small"
                                aria-label={t("employee.changeStatus")}
                                onClick={() =>
                                  handleStatusClick(
                                    emp.id,
                                    emp.fullName,
                                    emp.status,
                                  )
                                }
                                sx={{ color: "warning.main" }}
                              >
                                ●
                              </IconButton>
                            </Tooltip>
                          )}

                          {canDelete && (
                            <Tooltip title={t("employee.delete")}>
                              <IconButton
                                size="small"
                                aria-label={t("employee.delete")}
                                onClick={() =>
                                  handleDeleteClick(emp.id, emp.fullName)
                                }
                                sx={{ color: "error.main" }}
                              >
                                ×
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
              count={employees.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 20, 50]}
              labelRowsPerPage={t("common.rowsPerPage")}
              labelDisplayedRows={({ from, to, count }) =>
                t("common.displayedRows", {
                  from: String(from),
                  to: String(to),
                  count: String(count),
                })
              }
              sx={{
                borderTop: 1,
                borderColor: "divider",
              }}
            />
          </>
        )}
      </Card>

      {employeeToChangeStatus && (
        <ChangeEmployeeStatusDialog
          open
          employeeId={employeeToChangeStatus.id}
          employeeName={employeeToChangeStatus.fullName}
          currentStatus={employeeToChangeStatus.status}
          onClose={handleStatusClose}
        />
      )}

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("employee.delete")}
        message={t("employee.confirmDelete")}
        itemName={employeeToDelete?.fullName}
        confirmLabel={t("employee.delete")}
        confirmColor="error"
        loading={deleteEmployee.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </PageShell>
  );
}

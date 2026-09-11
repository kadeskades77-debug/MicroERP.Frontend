import {
  Avatar,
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
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  StatusBadge,
} from "../../../components";
import { useDeleteEmployee } from "../hooks/useDeleteEmployee";
import { useEmployees } from "../hooks/useEmployees";
import { useUpdateEmployeeStatus } from "../hooks/useUpdateEmployeeStatus";
import {
  EmployeeStatus,
  type EmployeeSearchBy,
} from "../types/employee.types";

function getStatusVariant(status: EmployeeStatus) {
  switch (status) {
    case EmployeeStatus.Active:
      return "active" as const;
    case EmployeeStatus.Suspended:
      return "warning" as const;
    case EmployeeStatus.Resigned:
      return "danger" as const;
    case EmployeeStatus.OnLeave:
      return "info" as const;
    default:
      return "default" as const;
  }
}

function getStatusLabel(status: EmployeeStatus, t: (key: string) => string) {
  switch (status) {
    case EmployeeStatus.Active:
      return t("employee.statusActive");
    case EmployeeStatus.OnLeave:
      return t("employee.statusOnLeave");
    case EmployeeStatus.Deactivated:
      return t("employee.statusDeactivated");
    case EmployeeStatus.Suspended:
      return t("employee.statusSuspended");
    case EmployeeStatus.Resigned:
      return t("employee.statusResigned");
    default:
      return "—";
  }
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function EmployeeListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [searchText, setSearchText] = useState("");
  const [searchBy, setSearchBy] = useState<EmployeeSearchBy>("Name");

  const { data, isLoading, isError, error } = useEmployees({
    search: searchText || undefined,
    searchBy: searchText ? searchBy : undefined,
  });

  const { currentUser } = useAuthStore();

  const deleteEmployee = useDeleteEmployee();
  const changeStatus = useUpdateEmployeeStatus();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<{
    id: number;
    fullName: string;
  } | null>(null);

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [employeeToChangeStatus, setEmployeeToChangeStatus] = useState<{
    id: number;
    fullName: string;
  } | null>(null);
  const [selectedStatus, setSelectedStatus] =
    useState<EmployeeStatus>(EmployeeStatus.Active);

  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.employee.delete,
  );

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employee.update,
  );

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employee.view,
  );

  const employees = data?.data ?? [];

  function handleStatusClick(id: number, fullName: string, currentStatus: EmployeeStatus) {
    setEmployeeToChangeStatus({ id, fullName });
    setSelectedStatus(currentStatus);
    setStatusDialogOpen(true);
  }

  function handleStatusCancel() {
    setStatusDialogOpen(false);
    setEmployeeToChangeStatus(null);
  }

  function handleStatusConfirm() {
    if (!employeeToChangeStatus) return;

    changeStatus.mutate(
      {
        id: employeeToChangeStatus.id,
        data: { status: selectedStatus },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            handleStatusCancel();
          } else {
            alert(result.message || t("employee.changeStatusError"));
          }
        },
        onError: () => {
          alert(t("employee.changeStatusError"));
        },
      },
    );
  }

  function handleDeleteClick(id: number, fullName: string) {
    setEmployeeToDelete({ id, fullName });
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!employeeToDelete) return;

    deleteEmployee.mutate(employeeToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          setDeleteDialogOpen(false);
          setEmployeeToDelete(null);
        } else {
          setDeleteDialogOpen(false);
          setEmployeeToDelete(null);
          alert(result.message || t("employee.deleteError"));
        }
      },
      onError: () => {
        setDeleteDialogOpen(false);
        setEmployeeToDelete(null);
        alert(t("employee.deleteError"));
      },
    });
  }

  function handleDeleteCancel() {
    setDeleteDialogOpen(false);
    setEmployeeToDelete(null);
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("employee.title")}
        subtitle={t("employee.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("employee.title") },
        ]}
        actions={
          <>
            {canView && (
              <Button
                variant="outlined"
                onClick={() => navigate("/employees/deleted")}
                sx={{ borderColor: "divider", color: "text.secondary" }}
              >
                {t("employee.deletedTitle")}
              </Button>
            )}
            <Button
              variant="contained"
              onClick={() => navigate("/employees/new")}
              startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
            >
              {t("employee.create")}
            </Button>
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
            placeholder={t("employee.search")}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            sx={{
              minWidth: 280,
              "& .MuiOutlinedInput-root": {
                backgroundColor: "background.default",
              },
            }}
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
        </Box>

        {isLoading && <LoadingSkeleton rows={5} columns={8} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("employee.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && employees.length === 0 && (
          <EmptyState
            title={t("employee.noEmployees")}
            description={t("employee.noEmployeesDescription")}
            action={
              canView && (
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
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t("employee.fullName")}</TableCell>
                  <TableCell>{t("employee.email")}</TableCell>
                  <TableCell>{t("employee.phone")}</TableCell>
                  <TableCell>{t("employee.departmentName")}</TableCell>
                  <TableCell>{t("employee.positionName")}</TableCell>
                  <TableCell align="right">{t("employee.salary")}</TableCell>
                  <TableCell>{t("employee.status")}</TableCell>
                  <TableCell align="right">{t("employee.actions")}</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {employees.map((emp) => (
                  <TableRow
                    key={emp.id}
                    hover
                    sx={{
                      cursor: "pointer",
                      "&:hover": {
                        backgroundColor: "action.hover",
                      },
                    }}
                    onClick={() => navigate(`/employees/${emp.id}`)}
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
                          {getInitials(emp.fullName)}
                        </Avatar>
                        <Box>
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

                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {emp.email ?? "—"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {emp.phone}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">
                        {emp.departmentName}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {emp.positionName ?? "—"}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                        {emp.salary.toLocaleString()}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <StatusBadge
                        label={getStatusLabel(emp.status, t)}
                        variant={getStatusVariant(emp.status)}
                      />
                    </TableCell>

                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                        <Tooltip title={t("employee.view")}>
                          <IconButton
                            size="small"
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
          </TableContainer>
        )}
      </Card>

      <ConfirmDialog
        open={statusDialogOpen}
        title={t("employee.changeStatus")}
        message={t("employee.confirmChangeStatus")}
        itemName={employeeToChangeStatus?.fullName}
        confirmLabel={t("employee.changeStatus")}
        confirmColor="warning"
        loading={changeStatus.isPending}
        onConfirm={handleStatusConfirm}
        onCancel={handleStatusCancel}
      />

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
    </Box>
  );
}

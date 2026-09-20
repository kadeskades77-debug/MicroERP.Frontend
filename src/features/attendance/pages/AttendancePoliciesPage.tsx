import { useMemo, useState } from "react";

import {
  Box,
  Button,
  Card,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  StatusBadge,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import {
  useAttendancePolicies,
  useDeleteAttendancePolicy,
} from "../hooks/useAttendancePolicies";
import type { AttendancePolicyDto } from "../types/attendance.types";

export function AttendancePoliciesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.attendance.create,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.attendance.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.attendance.update,
  );

  const [nameFilter, setNameFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [policyToDelete, setPolicyToDelete] =
    useState<AttendancePolicyDto | null>(null);

  const { data, isLoading, isError, error } = useAttendancePolicies();
  const deleteMutation = useDeleteAttendancePolicy();

  const allPolicies: AttendancePolicyDto[] = useMemo(() => {
    if (!data?.data) return [];
    return data.data;
  }, [data]);

  const filteredPolicies = useMemo(() => {
    return allPolicies.filter((policy) => {
      const matchesName =
        nameFilter === "" ||
        policy.name.toLowerCase().includes(nameFilter.toLowerCase());
      const matchesStatus =
        statusFilter === "" ||
        (statusFilter === "active" && policy.isActive) ||
        (statusFilter === "inactive" && !policy.isActive);
      return matchesName && matchesStatus;
    });
  }, [allPolicies, nameFilter, statusFilter]);

  const totalCount = filteredPolicies.length;
  const policies = filteredPolicies.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const hasActiveFilters = nameFilter !== "" || statusFilter !== "";

  function handleResetFilters() {
    setNameFilter("");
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

  function handleDeleteClick(policy: AttendancePolicyDto) {
    setPolicyToDelete(policy);
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!policyToDelete) return;
    deleteMutation.mutate(policyToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("attendance.policy.deleteSuccess"));
          setDeleteDialogOpen(false);
          setPolicyToDelete(null);
        } else {
          showError(
            result.message || t("attendance.policy.deleteError"),
          );
        }
      },
      onError: () => {
        showError(t("attendance.policy.deleteError"));
      },
    });
  }

  if (isLoading) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("attendance.policy.title")}
          subtitle={t("attendance.policy.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("attendance.policy.title") },
          ]}
        />
        <LoadingSkeleton rows={5} columns={7} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("attendance.policy.title")}
        subtitle={t("attendance.policy.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.policy.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/attendance/policies/new")}
            >
              {t("attendance.policy.create")}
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
            alignItems: "center",
          }}
        >
          <TextField
            size="small"
            placeholder={t("attendance.policy.searchPlaceholder")}
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setPage(0);
            }}
            sx={{ minWidth: 200, backgroundColor: "background.default" }}
          />

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("attendance.policy.filterStatus")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("attendance.policy.filterStatus")}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("attendance.policy.filterAllStatus")}</MenuItem>
              <MenuItem value="active">{t("attendance.policy.filterActive")}</MenuItem>
              <MenuItem value="inactive">{t("attendance.policy.filterInactive")}</MenuItem>
            </Select>
          </FormControl>

          {hasActiveFilters && (
            <Button
              variant="outlined"
              onClick={handleResetFilters}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("attendance.policy.clearFilters")}
            </Button>
          )}

          {hasActiveFilters && (
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", ml: "auto" }}
            >
              {t("attendance.policy.showing")} {totalCount}{" "}
              {t("attendance.policy.of")} {allPolicies.length}{" "}
              {t("attendance.policy.records")}
            </Typography>
          )}
        </Box>

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={error?.message ?? t("attendance.policy.loadError")}
            />
          </Box>
        )}

        {!isLoading && !isError && allPolicies.length === 0 && (
          <EmptyState
            title={t("attendance.policy.noPolicies")}
            description={
              hasActiveFilters
                ? t("attendance.policy.noPoliciesFiltered")
                : t("attendance.policy.noPoliciesDescription")
            }
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/attendance/policies/new")}
                >
                  {t("attendance.policy.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && allPolicies.length > 0 && (
          <>
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: { xs: 700, sm: 1000 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("attendance.policy.name")}</TableCell>
                    <TableCell>{t("attendance.policy.workStartHour")}</TableCell>
                    <TableCell>{t("attendance.policy.workEndHour")}</TableCell>
                    <TableCell align="center">
                      {t("attendance.policy.gracePeriodMinutes")}
                    </TableCell>
                    <TableCell align="center">
                      {t("attendance.policy.maxLateMinutes")}
                    </TableCell>
                    <TableCell align="center">
                      {t("attendance.policy.maxAbsentDays")}
                    </TableCell>
                    <TableCell align="center">
                      {t("attendance.policy.overtimeRate")}
                    </TableCell>
                    <TableCell align="center">
                      {t("attendance.policy.status")}
                    </TableCell>
                    <TableCell sx={{ width: 100 }} align="right">
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {policies.map((policy) => (
                    <TableRow
                      key={policy.id}
                      hover
                      sx={{
                        cursor: canUpdate ? "pointer" : "default",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                      onClick={() =>
                        canUpdate &&
                        void navigate(`/attendance/policies/${policy.id}/edit`)
                      }
                    >
                      <TableCell>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {policy.name}
                          </Typography>
                          {policy.isActive && (
                            <Chip
                              label={t("attendance.policy.active")}
                              size="small"
                              color="success"
                              variant="outlined"
                              sx={{
                                fontWeight: 500,
                                fontSize: "0.6875rem",
                                height: 22,
                              }}
                            />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {policy.workStartHour}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {policy.workEndHour}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.gracePeriodMinutes}{" "}
                          {t("attendance.policy.minutes")}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.maxLateMinutes}{" "}
                          {t("attendance.policy.minutes")}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.maxAbsentDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.overtimeRate}x
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <StatusBadge
                          label={
                            policy.isActive
                              ? t("attendance.policy.active")
                              : t("attendance.policy.inactive")
                          }
                          variant={policy.isActive ? "active" : "default"}
                        />
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                          {canUpdate && (
                            <Tooltip title={t("attendance.policy.edit")}>
                              <Button
                                size="small"
                                onClick={() =>
                                  void navigate(
                                    `/attendance/policies/${policy.id}/edit`,
                                  )
                                }
                                sx={{
                                  color: "text.secondary",
                                  minWidth: 0,
                                  px: 1,
                                }}
                              >
                                →
                              </Button>
                            </Tooltip>
                          )}
                          {canDelete && (
                            <Tooltip title={t("attendance.policy.delete")}>
                              <Button
                                size="small"
                                color="error"
                                onClick={() => handleDeleteClick(policy)}
                                sx={{
                                  minWidth: 0,
                                  px: 1,
                                }}
                              >
                                ✕
                              </Button>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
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
        title={t("attendance.policy.deleteTitle")}
        message={
          policyToDelete?.isActive
            ? t("attendance.policy.deleteDefaultMessage")
            : t("attendance.policy.deleteMessage")
        }
        itemName={policyToDelete?.name}
        confirmLabel={t("attendance.policy.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setPolicyToDelete(null);
        }}
      />
    </Box>
  );
}

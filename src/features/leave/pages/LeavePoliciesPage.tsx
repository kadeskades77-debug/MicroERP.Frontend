import { useMemo, useState } from "react";

import {
  Box,
  Button,
  Card,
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
  useLeavePolicies,
  useDeleteLeavePolicy,
} from "../hooks/useLeavePolicies";
import { LEAVE_TYPE_KEYS } from "../constants/leaveConstants";
import type { LeavePolicyDto } from "../types/leavePolicy.types";

export function LeavePoliciesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.leavePolicy.create,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.leavePolicy.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.leavePolicy.delete,
  );
  const canView = hasPermission(
    currentUser?.permissions,
    permissions.leavePolicy.view,
  );

  const [leaveTypeFilter, setLeaveTypeFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [policyToDelete, setPolicyToDelete] =
    useState<LeavePolicyDto | null>(null);

  const { data, isLoading, isError, error } = useLeavePolicies();
  const deleteMutation = useDeleteLeavePolicy();

  const allPolicies: LeavePolicyDto[] = useMemo(() => {
    if (!data?.data) return [];
    return data.data;
  }, [data]);

  const filteredPolicies = useMemo(() => {
    return allPolicies.filter((policy) => {
      const matchesLeaveType =
        leaveTypeFilter === "" ||
        String(policy.leaveType) === leaveTypeFilter;
      const matchesStatus =
        statusFilter === "" ||
        (statusFilter === "active" && policy.isActive) ||
        (statusFilter === "inactive" && !policy.isActive);
      return matchesLeaveType && matchesStatus;
    });
  }, [allPolicies, leaveTypeFilter, statusFilter]);

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("leavePolicy.title")}
          subtitle={t("leavePolicy.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leavePolicy.title") },
          ]}
        />
        <Card
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
          <Box sx={{ py: 8, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("common.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("common.noPermission")}
            </Typography>
          </Box>
        </Card>
      </Box>
    );
  }

  const totalCount = filteredPolicies.length;
  const policies = filteredPolicies.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const hasActiveFilters = leaveTypeFilter !== "" || statusFilter !== "";

  function handleResetFilters() {
    setLeaveTypeFilter("");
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

  function handleDeleteClick(policy: LeavePolicyDto) {
    setPolicyToDelete(policy);
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!policyToDelete) return;
    deleteMutation.mutate(policyToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("leavePolicy.deleteSuccess"));
          setDeleteDialogOpen(false);
          setPolicyToDelete(null);
        } else {
          showError(
            result.message || t("leavePolicy.deleteError"),
          );
        }
      },
      onError: () => {
        showError(t("leavePolicy.deleteError"));
      },
    });
  }

  function getLeaveTypeLabel(leaveType: number): string {
    const key = LEAVE_TYPE_KEYS[leaveType];
    return key ? t(key) : String(leaveType);
  }

  if (isLoading) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("leavePolicy.title")}
          subtitle={t("leavePolicy.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leavePolicy.title") },
          ]}
        />
        <LoadingSkeleton rows={5} columns={7} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("leavePolicy.title")}
        subtitle={t("leavePolicy.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leavePolicy.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/leave-policies/new")}
            >
              {t("leavePolicy.create")}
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
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("leavePolicy.filterLeaveType")}</InputLabel>
            <Select
              value={leaveTypeFilter}
              label={t("leavePolicy.filterLeaveType")}
              onChange={(e) => {
                setLeaveTypeFilter(e.target.value);
                setPage(0);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("leavePolicy.filterAllTypes")}</MenuItem>
              {Object.entries(LEAVE_TYPE_KEYS).map(([value, key]) => (
                <MenuItem key={value} value={value}>
                  {t(key)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("leavePolicy.filterStatus")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("leavePolicy.filterStatus")}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("leavePolicy.filterAllStatus")}</MenuItem>
              <MenuItem value="active">{t("leavePolicy.filterActive")}</MenuItem>
              <MenuItem value="inactive">{t("leavePolicy.filterInactive")}</MenuItem>
            </Select>
          </FormControl>

          {hasActiveFilters && (
            <Button
              variant="outlined"
              onClick={handleResetFilters}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("leavePolicy.clearFilters")}
            </Button>
          )}

          {hasActiveFilters && (
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", ml: "auto" }}
            >
              {t("leavePolicy.showing")} {totalCount}{" "}
              {t("leavePolicy.of")} {allPolicies.length}{" "}
              {t("leavePolicy.records")}
            </Typography>
          )}
        </Box>

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={error?.message ?? t("leavePolicy.loadError")}
            />
          </Box>
        )}

        {!isLoading && !isError && allPolicies.length === 0 && (
          <EmptyState
            title={t("leavePolicy.noPolicies")}
            description={
              hasActiveFilters
                ? t("leavePolicy.noPoliciesFiltered")
                : t("leavePolicy.noPoliciesDescription")
            }
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/leave-policies/new")}
                >
                  {t("leavePolicy.create")}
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
                    <TableCell>{t("leavePolicy.leaveType")}</TableCell>
                    <TableCell align="center">
                      {t("leavePolicy.daysPerMonth")}
                    </TableCell>
                    <TableCell align="center">
                      {t("leavePolicy.maxDaysPerYear")}
                    </TableCell>
                    <TableCell align="center">
                      {t("leavePolicy.allowNegativeBalance")}
                    </TableCell>
                    <TableCell align="center">
                      {t("leavePolicy.maxNegativeDays")}
                    </TableCell>
                    <TableCell align="center">
                      {t("leavePolicy.requiresBalance")}
                    </TableCell>
                    <TableCell align="center">
                      {t("leavePolicy.status")}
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
                        void navigate(`/leave-policies/${policy.id}/edit`)
                      }
                    >
                      <TableCell>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {policy.leaveTypeName || getLeaveTypeLabel(policy.leaveType)}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.daysPerMonth}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.maxDaysPerYear}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <StatusBadge
                          label={
                            policy.allowNegativeBalance
                              ? t("common.yes")
                              : t("common.no")
                          }
                          variant={policy.allowNegativeBalance ? "active" : "default"}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Typography
                          variant="body2"
                          sx={{
                            color: policy.allowNegativeBalance
                              ? "text.primary"
                              : "text.disabled",
                          }}
                        >
                          {policy.allowNegativeBalance
                            ? policy.maxNegativeDays
                            : "—"}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <StatusBadge
                          label={
                            policy.requiresBalance
                              ? t("common.yes")
                              : t("common.no")
                          }
                          variant={policy.requiresBalance ? "active" : "default"}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <StatusBadge
                          label={
                            policy.isActive
                              ? t("leavePolicy.active")
                              : t("leavePolicy.inactive")
                          }
                          variant={policy.isActive ? "active" : "default"}
                        />
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                          {canUpdate && (
                            <Tooltip title={t("leavePolicy.edit")}>
                              <Button
                                size="small"
                                onClick={() =>
                                  void navigate(
                                    `/leave-policies/${policy.id}/edit`,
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
                            <Tooltip title={t("leavePolicy.delete")}>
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
        title={t("leavePolicy.deleteTitle")}
        message={t("leavePolicy.deleteMessage")}
        itemName={policyToDelete?.leaveTypeName}
        confirmLabel={t("leavePolicy.delete")}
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

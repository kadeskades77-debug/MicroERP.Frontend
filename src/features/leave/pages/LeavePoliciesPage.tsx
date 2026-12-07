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
import { AccessDenied, ConfirmDialog, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, StatusBadge, TableRegion } from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useAuthStore } from "../../auth/store/authStore";
import {
  useLeavePolicies,
  useDeleteLeavePolicy,
} from "../hooks/useLeavePolicies";
import { LEAVE_TYPE_KEYS } from "../constants/leaveConstants";
import type { LeavePolicyDto } from "../types/leavePolicy.types";
import { getLeavePolicyErrorMessage } from "../utils/leavePolicyError";
import { getLeaveTypeLabel, isSpecialLeaveType } from "../utils/leaveUtils";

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

  const { data, isLoading, isError, error, refetch } = useLeavePolicies({
    enabled: canView,
  });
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

  // Details table presentation only: Special Leave types come first
  // (descending by leave type id), every other leave type keeps the
  // list's existing order. The policy list itself (API/hook order) is
  // unchanged.
  const orderedPolicies = useMemo(() => {
    const special: LeavePolicyDto[] = [];
    const regular: LeavePolicyDto[] = [];

    for (const policy of filteredPolicies) {
      if (isSpecialLeaveType(policy.leaveTypeId)) {
        special.push(policy);
      } else {
        regular.push(policy);
      }
    }

    special.sort((a, b) => b.leaveTypeId - a.leaveTypeId);

    return [...special, ...regular];
  }, [filteredPolicies]);

  if (!canView) {
    return (
      <PageShell width="list">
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
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  const totalCount = orderedPolicies.length;
  const maxPage = Math.max(0, Math.ceil(totalCount / rowsPerPage) - 1);
  const clampedPage = Math.min(page, maxPage);
  const policies = orderedPolicies.slice(
    clampedPage * rowsPerPage,
    clampedPage * rowsPerPage + rowsPerPage,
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
      onSuccess: () => {
        showSuccess(t("leavePolicy.deleteSuccess"));
        setDeleteDialogOpen(false);
        setPolicyToDelete(null);
      },
      onError: (deleteError) => {
        showError(
          getLeavePolicyErrorMessage(
            deleteError,
            "leavePolicy.deleteError",
            t,
          ),
        );
      },
    });
  }

  if (isLoading) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("leavePolicy.title")}
          subtitle={t("leavePolicy.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leavePolicy.title") },
          ]}
        />
        <LoadingSkeleton rows={5} columns={9} />
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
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
        <FilterBar sx={{ alignItems: "center" }} label={t("leavePolicy.title")}>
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
              sx={{ color: "text.secondary" }}
            >
              {t("leavePolicy.clearFilters")}
            </Button>
          )}

          {hasActiveFilters && (
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", ms: "auto" }}
            >
              {t("leavePolicy.showing")} {totalCount}{" "}
              {t("leavePolicy.of")} {allPolicies.length}{" "}
              {t("leavePolicy.records")}
            </Typography>
          )}
        </FilterBar>

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={getLeavePolicyErrorMessage(
                error,
                "leavePolicy.loadError",
                t,
              )}
              action={
                <Button
                  variant="contained"
                  onClick={() => void refetch()}
                >
                  {t("common.retry")}
                </Button>
              }
            />
          </Box>
        )}

        {!isLoading && !isError && totalCount === 0 && !hasActiveFilters && (
          <EmptyState
            title={t("leavePolicy.noPolicies")}
            description={t("leavePolicy.noPoliciesDescription")}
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

        {!isLoading && !isError && totalCount === 0 && hasActiveFilters && (
          <EmptyState
            title={t("leavePolicy.noPoliciesFiltered")}
            action={
              <Button
                variant="outlined"
                onClick={handleResetFilters}
              >
                {t("leavePolicy.clearFilters")}
              </Button>
            }
          />
        )}

        {!isLoading && !isError && totalCount > 0 && (
          <>
            <TableRegion label={t("leavePolicy.title")}>
              <Table sx={{ minWidth: { xs: 780, sm: 1120 } }}>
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
                      {t("leavePolicy.maximumDaysPerRequestLabel")}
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
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                      {...rowKeyboardProps(
                        () => {
                          void navigate(`/leave-policies/${policy.id}`);
                        },
                        `${getLeaveTypeLabel(policy.leaveTypeId, t)} — ${
                          policy.isActive
                            ? t("leavePolicy.active")
                            : t("leavePolicy.inactive")
                        }`,
                      )}
                      onClick={() => void navigate(`/leave-policies/${policy.id}`)}
                    >
                      <TableCell>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {getLeaveTypeLabel(policy.leaveTypeId, t)}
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
                          {isSpecialLeaveType(policy.leaveTypeId)
                            ? "—"
                            : policy.maximumDaysPerYear}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.maximumDaysPerRequest}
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
                              : "text.secondary",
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
                            <Tooltip title={t("common.edit")}>
                              <Button
                                size="small"
                                aria-label={t("common.edit")}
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
                            <Tooltip title={t("common.delete")}>
                              <Button
                                size="small"
                                color="error"
                                aria-label={t("common.delete")}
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
            </TableRegion>
            <TablePagination
              component="div"
              count={totalCount}
              page={clampedPage}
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
        itemName={
          policyToDelete
            ? getLeaveTypeLabel(policyToDelete.leaveTypeId, t)
            : undefined
        }
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setPolicyToDelete(null);
        }}
      />
    </PageShell>
  );
}

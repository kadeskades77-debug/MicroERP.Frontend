import { useId, useMemo, useState } from "react";

import {
  Box,
  Button,
  Card,
  Chip,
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
import {
  ConfirmDialog,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  SearchField,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useAuthStore } from "../../auth/store/authStore";
import {
  useAttendancePolicies,
  useDeleteAttendancePolicy,
} from "../hooks/useAttendancePolicies";
import type { AttendancePolicyDto } from "../types/attendance.types";

export function AttendancePoliciesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const tableTitleId = useId();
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
    permissions.attendance.delete,
  );

  const [nameFilter, setNameFilter] = useState("");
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
    return allPolicies.filter(
      (policy) =>
        nameFilter === "" ||
        policy.name.toLowerCase().includes(nameFilter.toLowerCase()),
    );
  }, [allPolicies, nameFilter]);

  const totalCount = filteredPolicies.length;
  const policies = filteredPolicies.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const hasActiveFilters = nameFilter !== "";

  function handleResetFilters() {
    setNameFilter("");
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
      <PageShell>
        <PageHeader
          title={t("attendance.policy.title")}
          subtitle={t("attendance.policy.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("attendance.policy.title") },
          ]}
        />
        <LoadingSkeleton rows={5} columns={7} />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        titleId={tableTitleId}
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
        <FilterBar sx={{ alignItems: "center" }}>
          <SearchField
            placeholder={t("attendance.policy.searchPlaceholder")}
            value={nameFilter}
            onChange={(value) => {
              setNameFilter(value);
              setPage(0);
            }}
          />

          {hasActiveFilters && (
            <Button
              variant="outlined"
              onClick={handleResetFilters}
              sx={{ color: "text.secondary" }}
            >
              {t("attendance.policy.clearFilters")}
            </Button>
          )}

          {hasActiveFilters && (
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", marginInlineStart: "auto" }}
            >
              {t("attendance.policy.showing")} {totalCount}{" "}
              {t("attendance.policy.of")} {allPolicies.length}{" "}
              {t("attendance.policy.records")}
            </Typography>
          )}
        </FilterBar>

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={error?.message ?? t("attendance.policy.loadError")}
            />
          </Box>
        )}

        {!isLoading && !isError && filteredPolicies.length === 0 && (
          <EmptyState
            title={
              hasActiveFilters
                ? t("attendance.policy.noResultsTitle")
                : t("attendance.policy.noPolicies")
            }
            description={
              hasActiveFilters
                ? t("attendance.policy.noPoliciesFiltered")
                : t("attendance.policy.noPoliciesDescription")
            }
            action={
              hasActiveFilters ? (
                <Button
                  variant="outlined"
                  onClick={handleResetFilters}
                >
                  {t("attendance.policy.clearFilters")}
                </Button>
              ) : canCreate ? (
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

        {!isLoading && !isError && filteredPolicies.length > 0 && (
          <>
            <TableRegion labelId={tableTitleId}>
              <Table sx={{ minWidth: { xs: 700, sm: 1000 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("attendance.policy.name")}</TableCell>
                    <TableCell align="center">
                      {t("attendance.policy.lateGraceMinutes")}
                    </TableCell>
                    <TableCell align="center">
                      {t("attendance.policy.lateMinutesPerPenaltyPoint")}
                    </TableCell>
                    <TableCell align="center">
                      {t("attendance.policy.lostTimeGraceMinutes")}
                    </TableCell>
                    <TableCell align="center">
                      {t("attendance.policy.minimumWorkMinutes")}
                    </TableCell>
                    <TableCell align="center">
                      {t("attendance.policy.absentPenaltyPoints")}
                    </TableCell>
                    <TableCell align="center">
                      {t("attendance.policy.isDefault")}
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
                      {...(canUpdate
                        ? rowKeyboardProps(() =>
                            void navigate(
                              `/attendance/policies/${policy.id}/edit`,
                            ),
                          )
                        : {})}
                      onClick={() =>
                        canUpdate &&
                        void navigate(`/attendance/policies/${policy.id}/edit`)
                      }
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {policy.name}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.lateGraceMinutes}{" "}
                          {t("attendance.policy.minutes")}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.lateMinutesPerPenaltyPoint}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.lostTimeGraceMinutes}{" "}
                          {t("attendance.policy.minutes")}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.minimumWorkMinutes}{" "}
                          {t("attendance.policy.minutes")}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {policy.absentPenaltyPoints}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {policy.isDefault ? (
                          <Chip
                            label={t("attendance.policy.default")}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{
                              fontWeight: 500,
                              fontSize: "0.6875rem",
                              height: 22,
                            }}
                          />
                        ) : (
                          <Typography
                            variant="body2"
                            sx={{ color: "text.secondary" }}
                          >
                            —
                          </Typography>
                        )}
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
            </TableRegion>
            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 20, 50]}
              sx={{ borderTop: 1, borderColor: "divider" }}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("attendance.policy.deleteTitle")}
        message={t("attendance.policy.deleteMessage")}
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
    </PageShell>
  );
}

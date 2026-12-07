import { useState } from "react";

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
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, StatusBadge, TableRegion } from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useApproveLeave } from "../hooks/useApproveLeave";
import { useCurrentUserEmployeeId } from "../hooks/useCurrentUserEmployeeId";
import { useEmployeeLeaves } from "../hooks/useEmployeeLeaves";
import { LeaveStatus, LeaveType } from "../types/leave.types";
import type { LeaveListDto } from "../types/leave.types";
import { LEAVE_STATUS_KEYS, LEAVE_TYPE_KEYS } from "../constants/leaveConstants";
import { getStatusVariant } from "../utils/leaveUtils";

type BlockReasonKey = "leave.periodEnded" | "leave.periodStarted";

/**
 * Date-only guard shared with the backend approval rule: a Pending leave
 * cannot be approved once its period has started (StartDate < today) or
 * ended (EndDate < today). Compares yyyy-MM-dd strings so local time
 * zones cannot shift the result; returns which explanation to show.
 */
function getBlockReasonKey(
  startDate: string,
  endDate: string,
  todayIso: string,
): BlockReasonKey | null {
  if (startDate >= todayIso && endDate >= todayIso) return null;
  return endDate < todayIso ? "leave.periodEnded" : "leave.periodStarted";
}

export function LeaveListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const approveMutation = useApproveLeave();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.view,
  );
  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.create,
  );
  const canApprove = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.approvalApprove,
  );

  const {
    data: myEmployee,
    isLoading: myEmployeeLoading,
    isError: myEmployeeIsError,
    error: myEmployeeError,
  } = useCurrentUserEmployeeId();

  const employeeId = myEmployee ?? 0;
  const {
    data: leavesData,
    isLoading,
    isError,
    error,
  } = useEmployeeLeaves(employeeId);

  const leaves = leavesData?.data ?? [];

  // UTC date-only string — same convention as LeaveDetailPage's
  // canCancelThis check, immune to local-time drift.
  const todayIso = new Date().toISOString().split("T")[0];

  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");

  const filteredLeaves = leaves.filter((leave: LeaveListDto) => {
    if (statusFilter && leave.statusId !== Number(statusFilter)) return false;
    if (typeFilter && leave.leaveTypeId !== Number(typeFilter)) return false;
    return true;
  });

  function handleApprove(leaveId: number) {
    approveMutation.mutate(leaveId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("leave.approveSuccess"));
        } else {
          showError(result.message || t("leave.approveError"));
        }
      },
      onError: () => showError(t("leave.approveError")),
    });
  }

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("leave.title")}
          subtitle={t("leave.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leave.title") },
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

  if (myEmployeeLoading) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("leave.title")}
          subtitle={t("leave.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leave.title") },
          ]}
        />
        <LoadingSkeleton rows={5} columns={6} />
      </PageShell>
    );
  }

  if (myEmployeeIsError) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("leave.title")}
          subtitle={t("leave.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leave.title") },
          ]}
        />
        <Card
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
          <Box sx={{ p: 3 }}>
            <PageError
              message={getApiErrorMessage(
                myEmployeeError,
                t("leave.loadError"),
              )}
            />
          </Box>
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("leave.title")}
        subtitle={t("leave.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leave.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/leave-requests/new")}
            >
              {t("leave.createRequest")}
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
        <FilterBar label={t("leave.title")}>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("leave.filterStatus")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("leave.filterStatus")}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value={String(LeaveStatus.Pending)}>
                {t("leave.statusPending")}
              </MenuItem>
              <MenuItem value={String(LeaveStatus.Approved)}>
                {t("leave.statusApproved")}
              </MenuItem>
              <MenuItem value={String(LeaveStatus.Rejected)}>
                {t("leave.statusRejected")}
              </MenuItem>
              <MenuItem value={String(LeaveStatus.Cancelled)}>
                {t("leave.statusCancelled")}
              </MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("leave.filterType")}</InputLabel>
            <Select
              value={typeFilter}
              label={t("leave.filterType")}
              onChange={(e) => setTypeFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {Object.entries(LEAVE_TYPE_KEYS)
                .filter(([key]) => Number(key) !== LeaveType.Unknown)
                .map(([key, labelKey]) => (
                  <MenuItem key={key} value={key}>
                    {t(labelKey)}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={6} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("leave.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && filteredLeaves.length === 0 && (
          <EmptyState
            title={t("leave.noLeaves")}
            description={t("leave.noLeavesDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/leave-requests/new")}
                >
                  {t("leave.createRequest")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && filteredLeaves.length > 0 && (
          <TableRegion label={t("leave.title")}>
            <Table sx={{ minWidth: { xs: 600, sm: 750 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("leave.employee")}</TableCell>
                  <TableCell>{t("leave.leaveType")}</TableCell>
                  <TableCell>{t("leave.startDate")}</TableCell>
                  <TableCell>{t("leave.endDate")}</TableCell>
                  <TableCell align="right">{t("leave.totalDays")}</TableCell>
                  <TableCell align="right">{t("leave.status")}</TableCell>
                  <TableCell sx={{ width: 100 }} align="right">
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredLeaves.map((leave: LeaveListDto) => {
                  const blockReasonKey =
                    leave.statusId === LeaveStatus.Pending
                      ? getBlockReasonKey(
                          leave.startDate,
                          leave.endDate,
                          todayIso,
                        )
                      : null;
                  const cannotApprove = blockReasonKey !== null;
                  return (
                    <TableRow
                      key={leave.id}
                      hover
                      sx={
                        cannotApprove
                          ? {
                              cursor: "pointer",
                              // Subtle danger tint for pending rows whose
                              // period has started or ended. Alpha scales
                              // up in dark mode because error.main is
                              // lightened there — never a solid fill.
                              backgroundColor: (theme) =>
                                alpha(
                                  theme.palette.error.main,
                                  theme.palette.mode === "dark" ? 0.14 : 0.06,
                                ),
                              "&:hover": {
                                backgroundColor: (theme) =>
                                  alpha(
                                    theme.palette.error.main,
                                    theme.palette.mode === "dark"
                                      ? 0.2
                                      : 0.12,
                                  ),
                              },
                            }
                          : {
                              cursor: "pointer",
                              "&:hover": { backgroundColor: "action.hover" },
                            }
                      }
                      {...rowKeyboardProps(() => navigate(`/leave-requests/${leave.id}`))}
                      onClick={() => navigate(`/leave-requests/${leave.id}`)}
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {leave.employeeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {leave.leaveType}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {leave.startDate}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {leave.endDate}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}
                        >
                          {leave.totalDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                            flexWrap: "wrap",
                          }}
                        >
                          <StatusBadge
                            label={t(LEAVE_STATUS_KEYS[leave.statusId] ?? leave.status)}
                            variant={getStatusVariant(leave.statusId)}
                          />
                          {cannotApprove && (
                            <StatusBadge
                              label={t("leave.cannotApprove")}
                              variant="danger"
                            />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                          <Tooltip title={t("leave.viewDetails")}>
                            <IconButton
                              size="small"
                              aria-label={t("leave.viewDetails")}
                              onClick={() => navigate(`/leave-requests/${leave.id}`)}
                              sx={{ color: "text.secondary" }}
                            >
                              →
                            </IconButton>
                          </Tooltip>
                          {canApprove &&
                            leave.statusId === LeaveStatus.Pending && (
                              <Tooltip
                                title={
                                  blockReasonKey
                                    ? t(blockReasonKey)
                                    : t("leave.approve")
                                }
                              >
                                <span>
                                  <IconButton
                                    size="small"
                                    aria-label={t("leave.approve")}
                                    onClick={() => handleApprove(leave.id)}
                                    disabled={
                                      approveMutation.isPending || cannotApprove
                                    }
                                    sx={{ color: "success.main" }}
                                  >
                                    ✓
                                  </IconButton>
                                </span>
                              </Tooltip>
                            )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </Card>
    </PageShell>
  );
}

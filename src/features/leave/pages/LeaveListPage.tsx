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
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  StatusBadge,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useCurrentUserEmployeeId } from "../hooks/useCurrentUserEmployeeId";
import { useEmployeeLeaves } from "../hooks/useEmployeeLeaves";
import { LeaveStatus, LeaveType } from "../types/leave.types";
import type { LeaveListDto } from "../types/leave.types";
import { LEAVE_TYPE_KEYS } from "../constants/leaveConstants";
import { getStatusVariant } from "../utils/leaveUtils";

export function LeaveListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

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

  const { data: myEmployee, isLoading: myEmployeeLoading } =
    useCurrentUserEmployeeId();

  const employeeId = myEmployee ?? 0;
  const {
    data: leavesData,
    isLoading,
    isError,
    error,
  } = useEmployeeLeaves(employeeId);

  const leaves = leavesData?.data ?? [];

  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");

  const filteredLeaves = leaves.filter((leave: LeaveListDto) => {
    if (statusFilter && leave.statusId !== Number(statusFilter)) return false;
    if (typeFilter && leave.leaveTypeId !== Number(typeFilter)) return false;
    return true;
  });

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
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

  if (myEmployeeLoading) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("leave.title")}
          subtitle={t("leave.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leave.title") },
          ]}
        />
        <LoadingSkeleton rows={5} columns={6} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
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
        </Box>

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
          <TableContainer sx={{ overflowX: "auto" }}>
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
                {filteredLeaves.map((leave: LeaveListDto) => (
                  <TableRow
                    key={leave.id}
                    hover
                    sx={{
                      cursor: "pointer",
                      "&:hover": { backgroundColor: "action.hover" },
                    }}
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
                      <StatusBadge
                        label={leave.status}
                        variant={getStatusVariant(leave.statusId)}
                      />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                        <Tooltip title={t("leave.viewDetails")}>
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/leave-requests/${leave.id}`)}
                            sx={{ color: "text.secondary" }}
                          >
                            →
                          </IconButton>
                        </Tooltip>
                        {canApprove &&
                          leave.statusId === LeaveStatus.Pending && (
                            <Tooltip title={t("leave.approve")}>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  navigate(`/leave-requests/${leave.id}`)
                                }
                                sx={{ color: "success.main" }}
                              >
                                ✓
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
    </Box>
  );
}

import { useState } from "react";

import CheckCircle from "@mui/icons-material/CheckCircle";
import EventBusy from "@mui/icons-material/EventBusy";
import GroupWork from "@mui/icons-material/GroupWork";
import Pending from "@mui/icons-material/Pending";
import Cancel from "@mui/icons-material/Cancel";
import {
  Box,
  FormControl,
  LinearProgress,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  SectionCard,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { useEmployeeLeaves } from "../../leave/hooks/useEmployeeLeaves";
import { useLeaveSummary } from "../../leave/hooks/useLeaveSummary";
import { useEmployeeLeaveBalance } from "../../leave/hooks/useEmployeeLeaveBalance";
import type { LeaveBalanceDto, LeaveListDto } from "../../leave/types/leave.types";

function getLeaveStatusVariant(status: string): "active" | "warning" | "danger" | "info" | "default" {
  const s = status.toLowerCase();
  if (s === "approved") return "active";
  if (s === "pending") return "warning";
  if (s === "rejected") return "danger";
  if (s === "cancelled") return "default";
  return "info";
}

function buildYearRange(): number[] {
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let y = currentYear + 1; y >= currentYear - 5; y--) {
    years.push(y);
  }
  return years;
}

interface Props {
  employeeId: number;
}

export function EmployeeLeaveSection({ employeeId }: Props) {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.view,
  );

  const now = new Date();
  const currentYear = now.getFullYear();
  const yearOptions = buildYearRange();

  const [selectedYear, setSelectedYear] = useState(currentYear);

  const { data: leavesData, isLoading: leavesLoading, isError: leavesError, error: leavesErrorObj } =
    useEmployeeLeaves(employeeId);

  const { data: summaryData } =
    useLeaveSummary({ year: selectedYear, employeeId });

  const { data: balanceData, isLoading: balanceLoading } =
    useEmployeeLeaveBalance(employeeId, selectedYear);

  if (!canView) return null;

  const leaves = leavesData?.data ?? [];
  const summary = summaryData;
  const balances = balanceData?.data ?? [];

  const totalAllocated = balances.reduce((sum, b) => sum + b.totalDays, 0);
  const totalUsed = balances.reduce((sum, b) => sum + b.usedDays, 0);
  const totalRemaining = balances.reduce((sum, b) => sum + b.remainingDays, 0);

  return (
    <SectionCard
      title={t("employee.leaveTitle")}
      subtitle={t("employee.leaveSubtitle")}
      action={
        <FormControl size="small" sx={{ minWidth: 90 }}>
          <Select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value as number)}
            inputProps={{ "aria-label": t("employee.leave.year") }}
          >
            {yearOptions.map((y) => (
              <MenuItem key={y} value={y}>
                {y}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      }
    >
      {leavesLoading && <LoadingSkeleton rows={3} columns={5} />}

      {leavesError && (
        <Box sx={{ py: 2 }}>
          <PageError message={leavesErrorObj?.message ?? t("employee.loadError")} />
        </Box>
      )}

      {!leavesLoading && !leavesError && (
        <>
          {/* Leave Summary Stats */}
          {summary && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600, fontSize: "0.8125rem", color: "text.secondary" }}>
                {t("employee.leaveSummary")}
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
                {[
                  { key: "totalRequests", value: summary.totalRequests, icon: <GroupWork fontSize="small" />, color: "primary.main" },
                  { key: "approved", value: summary.approved, icon: <CheckCircle fontSize="small" />, color: "success.main" },
                  { key: "pending", value: summary.pending, icon: <Pending fontSize="small" />, color: "warning.main" },
                  { key: "rejected", value: summary.rejected, icon: <Cancel fontSize="small" />, color: "error.main" },
                  { key: "cancelled", value: summary.cancelled, icon: <EventBusy fontSize="small" />, color: "text.secondary" },
                ].map((item) => (
                  <Box
                    key={item.key}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      px: 1.5,
                      py: 0.75,
                      borderRadius: 1.5,
                      bgcolor: "action.hover",
                      minWidth: 100,
                    }}
                  >
                    <Box sx={{ color: item.color, display: "flex" }}>{item.icon}</Box>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2, fontSize: "0.875rem" }}>
                        {item.value}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.6875rem" }}>
                        {t(`employee.leave.${item.key}`)}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          {/* Leave Balance */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600, fontSize: "0.8125rem", color: "text.secondary" }}>
              {t("employee.leaveBalance")}
            </Typography>

            {balanceLoading ? (
              <LoadingSkeleton rows={2} columns={3} />
            ) : balances.length === 0 ? (
              <Box sx={{ py: 2, textAlign: "center" }}>
                <Typography variant="body2" color="text.secondary">
                  {t("employee.leaveNoBalance")}
                </Typography>
              </Box>
            ) : (
              <>
                {/* Summary Row */}
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
                  {[
                    { key: "totalBalanceDays", value: totalAllocated, color: "info.main" },
                    { key: "usedDays", value: totalUsed, color: "warning.main" },
                    { key: "remainingDays", value: totalRemaining, color: "success.main" },
                  ].map((item) => (
                    <Box
                      key={item.key}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        px: 1.5,
                        py: 0.75,
                        borderRadius: 1.5,
                        bgcolor: "action.hover",
                        minWidth: 100,
                      }}
                    >
                      <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: item.color }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2, fontSize: "0.875rem" }}>
                          {item.value}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.6875rem" }}>
                          {t(`employee.leave.${item.key}`)}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>

                {/* Per Leave Type Cards */}
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                  {balances.map((balance: LeaveBalanceDto) => {
                    const usagePercent = balance.totalDays > 0
                      ? Math.round((balance.usedDays / balance.totalDays) * 100)
                      : 0;

                    return (
                      <Box
                        key={balance.id}
                        sx={{
                          p: 2,
                          borderRadius: 1.5,
                          border: 1,
                          borderColor: "divider",
                          bgcolor: "background.paper",
                        }}
                      >
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1.5 }}>
                          {balance.leaveType}
                        </Typography>

                        <Box sx={{ display: "flex", gap: 3, mb: 1.5 }}>
                          <Box>
                            <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                              {t("employee.leave.totalBalanceDays")}
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                              {balance.totalDays}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                              {t("employee.leave.usedDays")}
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                              {balance.usedDays}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                              {t("employee.leave.remainingDays")}
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                              {balance.remainingDays}
                            </Typography>
                          </Box>
                        </Box>

                        <LinearProgress
                          variant="determinate"
                          value={usagePercent}
                          color={usagePercent >= 90 ? "error" : usagePercent >= 70 ? "warning" : "primary"}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            bgcolor: "action.hover",
                          }}
                        />
                      </Box>
                    );
                  })}
                </Box>
              </>
            )}
          </Box>

          {/* Leave Requests Table */}
          {leaves.length === 0 ? (
            <EmptyState
              title={t("employee.leaveNoRequests")}
              description={t("employee.leaveNoRequestsDescription")}
            />
          ) : (
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600, fontSize: "0.8125rem", color: "text.secondary" }}>
                {t("employee.leaveRequests")}
              </Typography>
              <TableRegion label={t("employee.leaveRequests")}>
                <Table
                  size="small"
                  aria-label={t("employee.leaveRequests")}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell>{t("employee.leave.type")}</TableCell>
                      <TableCell>{t("employee.leave.from")}</TableCell>
                      <TableCell>{t("employee.leave.to")}</TableCell>
                      <TableCell sx={{ textAlign: "end" }}>
                        {t("employee.leave.days")}
                      </TableCell>
                      <TableCell sx={{ textAlign: "end" }}>
                        {t("employee.leave.status")}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {leaves.map((leave: LeaveListDto) => (
                      <TableRow key={leave.id} hover>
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
                        <TableCell sx={{ textAlign: "end" }}>
                          <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                            {leave.totalDays}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ textAlign: "end" }}>
                          <StatusBadge
                            label={leave.status}
                            variant={getLeaveStatusVariant(leave.status)}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableRegion>
            </Box>
          )}
        </>
      )}
    </SectionCard>
  );
}

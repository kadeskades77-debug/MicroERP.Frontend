import { useMemo, useState } from "react";

import CheckCircle from "@mui/icons-material/CheckCircle";
import EventBusy from "@mui/icons-material/EventBusy";
import People from "@mui/icons-material/People";
import TrendingUp from "@mui/icons-material/TrendingUp";
import {
  Box,
  Card,
  FormControl,
  Grid,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  StatCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import { getLocalizedName } from "../../employee/types/employee.types";
import { useLeaveBalanceReports } from "../hooks/useLeaveBalanceReports";
import { useLeaveBalanceSummary } from "../hooks/useLeaveBalanceSummary";
import { LeaveType } from "../types/leave.types";
import type { LeaveBalanceReportFilterDto } from "../types/leave.types";
import { buildYearRange } from "../../../utils/buildYearRange";
import { LEAVE_TYPE_KEYS } from "../constants/leaveConstants";
import { getUsageColor } from "../utils/leaveUtils";

export function LeaveBalanceReportsPage() {
  const { t, language } = useTranslation();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.view,
  );

  const currentYear = new Date().getFullYear();
  const yearOptions = buildYearRange();

  const [employeeId, setEmployeeId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [leaveType, setLeaveType] = useState<string>("");
  const [year, setYear] = useState<number>(currentYear);

  const filter: LeaveBalanceReportFilterDto = useMemo(
    () => ({
      ...(employeeId ? { employeeId: Number(employeeId) } : {}),
      ...(departmentId ? { departmentId: Number(departmentId) } : {}),
      ...(leaveType ? { leaveType: Number(leaveType) as LeaveType } : {}),
      ...(year ? { year } : {}),
    }),
    [employeeId, departmentId, leaveType, year],
  );

  const { data: reportsData, isLoading: reportsLoading, isError: reportsError, error: reportsErrorObj } =
    useLeaveBalanceReports(filter);
  const { data: summaryData, isLoading: summaryLoading, isError: summaryError, error: summaryErrorObj } =
    useLeaveBalanceSummary(filter);

  const { data: employeeLookupData } = useEmployeeLookup();
  const { data: departmentLookupData } = useDepartmentLookup();

  const employees = employeeLookupData?.data ?? [];
  const departments = departmentLookupData?.data ?? [];
  const reports = reportsData?.data ?? [];
  const summary = summaryData?.data;

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("leaveBalanceReports.title")}
          subtitle={t("leaveBalanceReports.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leave.title"), to: "/leave-requests" },
            { label: t("leaveBalanceReports.title") },
          ]}
        />
        <EmptyState
          title={t("common.accessDenied")}
          description={t("common.noPermission")}
        />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("leaveBalanceReports.title")}
        subtitle={t("leaveBalanceReports.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leave.title"), to: "/leave-requests" },
          { label: t("leaveBalanceReports.title") },
        ]}
      />

      {/* ── Summary Cards ── */}
      {summaryLoading && !summaryError && (
        <Box sx={{ mb: 3 }}>
          <LoadingSkeleton rows={1} columns={4} />
        </Box>
      )}

      {summaryError && (
        <Box sx={{ mb: 3 }}>
          <PageError message={summaryErrorObj?.message ?? t("leave.loadError")} />
        </Box>
      )}

      {!summaryLoading && !summaryError && summary && (
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <StatCard
                icon={<People fontSize="small" />}
                label={t("leaveBalanceReports.totalEmployees")}
                value={summary.totalEmployees}
                color="#4F46E5"
                lightColor="rgba(79,70,229,0.1)"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <StatCard
                icon={<TrendingUp fontSize="small" />}
                label={t("leaveBalanceReports.totalBalanceDays")}
                value={summary.totalBalanceDays}
                color="#16A34A"
                lightColor="rgba(22,163,74,0.1)"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <StatCard
                icon={<EventBusy fontSize="small" />}
                label={t("leaveBalanceReports.usedDays")}
                value={summary.usedDays}
                color="#D97706"
                lightColor="rgba(217,119,6,0.1)"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <StatCard
                icon={<CheckCircle fontSize="small" />}
                label={t("leaveBalanceReports.remainingDays")}
                value={summary.remainingDays}
                color="#16A34A"
                lightColor="rgba(22,163,74,0.1)"
              />
            </Grid>
          </Grid>
        </Box>
      )}

      {/* ── Filters ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 3,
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
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t("leave.employee")}</InputLabel>
            <Select
              value={employeeId}
              label={t("leave.employee")}
              onChange={(e) => setEmployeeId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {employees.map((emp) => (
                <MenuItem key={emp.value} value={emp.value}>
                  {getLocalizedName(emp, language)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t("employee.department")}</InputLabel>
            <Select
              value={departmentId}
              label={t("employee.department")}
              onChange={(e) => setDepartmentId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {departments.map((dept) => (
                <MenuItem key={dept.value} value={dept.value}>
                  {getLocalizedName(dept, language)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("leave.filterType")}</InputLabel>
            <Select
              value={leaveType}
              label={t("leave.filterType")}
              onChange={(e) => setLeaveType(e.target.value)}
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

          <FormControl size="small" sx={{ minWidth: 100 }}>
            <InputLabel>{t("leave.year")}</InputLabel>
            <Select
              value={year}
              label={t("leave.year")}
              onChange={(e) => setYear(e.target.value as number)}
              sx={{ backgroundColor: "background.default" }}
            >
              {yearOptions.map((y) => (
                <MenuItem key={y} value={y}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Card>

      {/* ── Report Table ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        {reportsLoading && <LoadingSkeleton rows={5} columns={7} />}

        {reportsError && (
          <Box sx={{ p: 3 }}>
            <PageError message={reportsErrorObj?.message ?? t("leave.loadError")} />
          </Box>
        )}

        {!reportsLoading && !reportsError && reports.length === 0 && (
          <EmptyState
            title={t("leaveBalanceReports.noReports")}
            description={t("leaveBalanceReports.noReportsDescription")}
          />
        )}

        {!reportsLoading && !reportsError && reports.length > 0 && (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: { xs: 800, sm: 1000 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("leave.employee")}</TableCell>
                  <TableCell>{t("employee.department")}</TableCell>
                  <TableCell>{t("leave.leaveType")}</TableCell>
                  <TableCell align="right">{t("leave.year")}</TableCell>
                  <TableCell align="right">{t("leave.totalDays")}</TableCell>
                  <TableCell align="right">{t("leave.usedDays")}</TableCell>
                  <TableCell align="right">{t("leave.remainingDays")}</TableCell>
                  <TableCell>{t("leaveBalanceReports.usagePercentage")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reports.map((report, index) => (
                   <TableRow key={`${report.employeeName}-${report.leaveType}-${report.year}-${index}`} hover>
                     <TableCell>
                       <Typography variant="body2" sx={{ fontWeight: 500 }}>
                         {report.employeeName}
                       </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {report.department}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                         {LEAVE_TYPE_KEYS[report.leaveType] ? t(LEAVE_TYPE_KEYS[report.leaveType]) : String(report.leaveType)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                        {report.year}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}
                      >
                        {report.totalDays}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {report.usedDays}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {report.remainingDays}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ minWidth: 140 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Box sx={{ flexGrow: 1 }}>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(report.usagePercentage, 100)}
                            color={getUsageColor(report.usagePercentage)}
                            sx={{
                              height: 6,
                              borderRadius: 3,
                              backgroundColor: "action.hover",
                            }}
                          />
                        </Box>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums", minWidth: 40, textAlign: "right" }}
                        >
                          {report.usagePercentage}%
                        </Typography>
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

import { useMemo, useState } from "react";

import CheckCircle from "@mui/icons-material/CheckCircle";
import Cancel from "@mui/icons-material/Cancel";
import Pending from "@mui/icons-material/Pending";
import EventNote from "@mui/icons-material/EventNote";
import TrendingUp from "@mui/icons-material/TrendingUp";
import Warning from "@mui/icons-material/Warning";
import {
  Box,
  Card,
  FormControl,
  Grid,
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
  StatusBadge,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import { getLocalizedName } from "../../employee/types/employee.types";
import { useLeaveReports } from "../hooks/useLeaveReports";
import { useLeaveSummary } from "../hooks/useLeaveSummary";
import { LeaveStatus, LeaveType } from "../types/leave.types";
import type { LeaveReportFilterDto } from "../types/leave.types";
import { buildYearRange } from "../../../utils/buildYearRange";
import { LEAVE_TYPE_KEYS, LEAVE_STATUS_KEYS } from "../constants/leaveConstants";
import { getStatusVariant } from "../utils/leaveUtils";

export function LeaveReportsPage() {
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
  const [status, setStatus] = useState<string>("");
  const [year, setYear] = useState<number>(currentYear);
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  const filter: LeaveReportFilterDto = useMemo(
    () => ({
      ...(employeeId ? { employeeId: Number(employeeId) } : {}),
      ...(departmentId ? { departmentId: Number(departmentId) } : {}),
      ...(leaveType ? { leaveType: Number(leaveType) as LeaveType } : {}),
      ...(status ? { status: Number(status) as LeaveStatus } : {}),
      ...(year ? { year } : {}),
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    }),
    [employeeId, departmentId, leaveType, status, year, fromDate, toDate],
  );

  const { data: reportsData, isLoading: reportsLoading, isError: reportsError, error: reportsErrorObj } =
    useLeaveReports(filter);
  const { data: summaryData, isLoading: summaryLoading, isError: summaryError, error: summaryErrorObj } =
    useLeaveSummary(filter);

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
          title={t("leaveReports.title")}
          subtitle={t("leaveReports.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leave.title"), to: "/leave-requests" },
            { label: t("leaveReports.title") },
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
        title={t("leaveReports.title")}
        subtitle={t("leaveReports.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leave.title"), to: "/leave-requests" },
          { label: t("leaveReports.title") },
        ]}
      />

      {/* ── Summary Cards ── */}
      {summaryLoading && !summaryError && (
        <Box sx={{ mb: 3 }}>
          <LoadingSkeleton rows={1} columns={5} />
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
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<EventNote fontSize="small" />}
                label={t("leaveReports.totalRequests")}
                value={summary.totalRequests}
                color="#4F46E5"
                lightColor="rgba(79,70,229,0.1)"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<CheckCircle fontSize="small" />}
                label={t("leaveReports.approved")}
                value={summary.approved}
                color="#16A34A"
                lightColor="rgba(22,163,74,0.1)"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<Pending fontSize="small" />}
                label={t("leaveReports.pending")}
                value={summary.pending}
                color="#D97706"
                lightColor="rgba(217,119,6,0.1)"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<Cancel fontSize="small" />}
                label={t("leaveReports.rejected")}
                value={summary.rejected}
                color="#DC2626"
                lightColor="rgba(220,38,38,0.1)"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<Warning fontSize="small" />}
                label={t("leaveReports.cancelled")}
                value={summary.cancelled}
                color="#6B7280"
                lightColor="rgba(107,114,128,0.1)"
              />
            </Grid>
          </Grid>

          <Grid container spacing={{ xs: 1.5, sm: 2 }} sx={{ mt: { xs: 0, sm: 0.5 } }}>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<TrendingUp fontSize="small" />}
                label={t("leaveReports.totalDays")}
                value={summary.totalDays}
                color="#4F46E5"
                lightColor="rgba(79,70,229,0.1)"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<EventNote fontSize="small" />}
                label={t("leaveReports.sickDays")}
                value={summary.sickDays}
                color="#DC2626"
                lightColor="rgba(220,38,38,0.1)"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<Warning fontSize="small" />}
                label={t("leaveReports.emergencyDays")}
                value={summary.emergencyDays}
                color="#D97706"
                lightColor="rgba(217,119,6,0.1)"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<CheckCircle fontSize="small" />}
                label={t("leaveReports.annualDays")}
                value={summary.annualDays}
                color="#16A34A"
                lightColor="rgba(22,163,74,0.1)"
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 2 }}>
              <StatCard
                icon={<Cancel fontSize="small" />}
                label={t("leaveReports.unpaidDays")}
                value={summary.unpaidDays}
                color="#6B7280"
                lightColor="rgba(107,114,128,0.1)"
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

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("leave.filterStatus")}</InputLabel>
            <Select
              value={status}
              label={t("leave.filterStatus")}
              onChange={(e) => setStatus(e.target.value)}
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

          <TextField
            size="small"
            type="date"
            label={t("leaveReports.fromDate")}
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            sx={{ minWidth: 150 }}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <TextField
            size="small"
            type="date"
            label={t("leaveReports.toDate")}
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            sx={{ minWidth: 150 }}
            slotProps={{ inputLabel: { shrink: true } }}
          />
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
        {reportsLoading && <LoadingSkeleton rows={5} columns={8} />}

        {reportsError && (
          <Box sx={{ p: 3 }}>
            <PageError message={reportsErrorObj?.message ?? t("leave.loadError")} />
          </Box>
        )}

        {!reportsLoading && !reportsError && reports.length === 0 && (
          <EmptyState
            title={t("leaveReports.noReports")}
            description={t("leaveReports.noReportsDescription")}
          />
        )}

        {!reportsLoading && !reportsError && reports.length > 0 && (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: { xs: 900, sm: 1100 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("leaveReports.employeeCode")}</TableCell>
                  <TableCell>{t("leave.employee")}</TableCell>
                  <TableCell>{t("employee.department")}</TableCell>
                  <TableCell>{t("leave.leaveType")}</TableCell>
                  <TableCell align="right">{t("leave.status")}</TableCell>
                  <TableCell>{t("leave.startDate")}</TableCell>
                  <TableCell>{t("leave.endDate")}</TableCell>
                  <TableCell align="right">{t("leave.totalDays")}</TableCell>
                  <TableCell align="right">{t("leave.sickDays")}</TableCell>
                  <TableCell align="right">{t("leave.emergencyDays")}</TableCell>
                  <TableCell align="right">{t("leave.annualDays")}</TableCell>
                  <TableCell align="right">{t("leave.unpaidDays")}</TableCell>
                  <TableCell>{t("leave.reason")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reports.map((report, index) => (
                  <TableRow key={`${report.employeeCode}-${report.startDate}-${index}`} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {report.employeeCode}
                      </Typography>
                    </TableCell>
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
                      <StatusBadge
                        label={LEAVE_STATUS_KEYS[report.status] ? t(LEAVE_STATUS_KEYS[report.status]) : String(report.status)}
                        variant={getStatusVariant(report.status)}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {report.startDate}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {report.endDate}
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
                        {report.sickDays}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {report.emergencyDays}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {report.annualDays}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {report.unpaidDays}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                          maxWidth: 200,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {report.reason ?? "—"}
                      </Typography>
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

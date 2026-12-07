import { useMemo, useState } from "react";

import CheckCircle from "@mui/icons-material/CheckCircle";
import EventBusy from "@mui/icons-material/EventBusy";
import People from "@mui/icons-material/People";
import TrendingUp from "@mui/icons-material/TrendingUp";
import FileDownload from "@mui/icons-material/FileDownload";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import {
  Box,
  Button,
  Card,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha, lighten } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, ConfirmDialog, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, StatCard, TableRegion } from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { getLocalizedName } from "../../employee/types/employee.types";
import {
  useEmployeeLeaveBalances,
  useDeleteEmployeeLeaveBalance,
} from "../hooks/useLeaveBalances";
import { useLeaveBalanceReports } from "../hooks/useLeaveBalanceReports";
import { useLeaveBalanceSummary } from "../hooks/useLeaveBalanceSummary";
import type {
  LeaveBalanceDto,
  LeaveBalanceReportFilterDto,
} from "../types/leave.types";
import { buildYearRange } from "../../../utils/buildYearRange";
import { radius, typeScale } from "../../../app/theme/tokens";
import { getLeaveTypeLabel, getUsageColor } from "../utils/leaveUtils";
import {
  handleExportLeaveBalances,
  handleExportLeaveBalancesPdf,
} from "../utils/exportLeaveBalances";

export function LeaveBalanceListPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const accent = (main: string) => (isDark ? lighten(main, 0.3) : main);
  const accentTint = (main: string) => alpha(main, isDark ? 0.3 : 0.1);
  const kpiAccent = (main: string) => ({
    color: accent(main),
    lightColor: accentTint(main),
  });

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.balanceView,
  );
  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.balanceCreate,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.balanceUpdate,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.balanceDelete,
  );

  const currentYear = new Date().getFullYear();
  const yearOptions = buildYearRange();

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number>(0);
  const [year, setYear] = useState<number>(currentYear);
  const [exporting, setExporting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [balanceToDelete, setBalanceToDelete] =
    useState<LeaveBalanceDto | null>(null);

  const isAllEmployees = selectedEmployeeId === 0;

  const summaryFilter: LeaveBalanceReportFilterDto = useMemo(
    () => ({
      ...(selectedEmployeeId ? { employeeId: selectedEmployeeId } : {}),
      ...(year ? { year } : {}),
    }),
    [selectedEmployeeId, year],
  );

  const {
    data: balancesData,
    isLoading: balancesLoading,
    isError: balancesError,
    error: balancesErrorObj,
  } = useEmployeeLeaveBalances(selectedEmployeeId, year);
  const {
    data: reportsData,
    isLoading: reportsLoading,
    isError: reportsError,
    error: reportsErrorObj,
  } = useLeaveBalanceReports(summaryFilter, { enabled: isAllEmployees });
  const {
    data: summaryData,
    isLoading: summaryLoading,
    isError: summaryError,
    error: summaryErrorObj,
  } = useLeaveBalanceSummary(summaryFilter);
  const deleteMutation = useDeleteEmployeeLeaveBalance();

  const { data: employeeLookupData } = useEmployeeLookup();

  const employees = employeeLookupData?.data ?? [];
  const balances = balancesData?.data ?? [];
  const reports = reportsData ?? [];
  const summary = summaryData;

  function handleDeleteClick(balance: LeaveBalanceDto) {
    setBalanceToDelete(balance);
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!balanceToDelete || !selectedEmployeeId) return;
    deleteMutation.mutate(
      { employeeId: selectedEmployeeId, balanceId: balanceToDelete.id },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("leaveBalance.deleteSuccess"));
            setDeleteDialogOpen(false);
            setBalanceToDelete(null);
          } else {
            showError(result.message || t("leaveBalance.deleteError"));
          }
        },
        onError: () => {
          showError(t("leaveBalance.deleteError"));
        },
      },
    );
  }

  async function handleExportExcel() {
    if (exporting) return;
    setExporting(true);
    try {
      await handleExportLeaveBalances(summaryFilter);
      showSuccess(t("attendance.performance.exportSuccess"));
    } catch {
      showError(t("attendance.performance.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (exporting) return;
    setExporting(true);
    try {
      await handleExportLeaveBalancesPdf(summaryFilter);
      showSuccess(t("attendance.performance.exportSuccess"));
    } catch {
      showError(t("attendance.performance.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("leaveBalance.title")}
          subtitle={t("leaveBalance.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leave.title"), to: "/leave-requests" },
            { label: t("leaveBalance.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("leaveBalance.title")}
        subtitle={t("leaveBalance.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leave.title"), to: "/leave-requests" },
          { label: t("leaveBalance.title") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Tooltip title={t("leaveBalanceReports.exportReport")}>
              <span>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={
                    exporting ? (
                      <CircularProgress size={16} />
                    ) : (
                      <FileDownload />
                    )
                  }
                  onClick={handleExportExcel}
                  disabled={exporting}
                >
                  {t("leaveBalanceReports.exportReport")}
                </Button>
              </span>
            </Tooltip>
            <Tooltip title={t("leaveBalanceReports.exportReportPdf")}>
              <span>
                <Button
                  variant="outlined"
                  size="small"
                  color="error"
                  startIcon={
                    exporting ? (
                      <CircularProgress size={16} />
                    ) : (
                      <PictureAsPdf />
                    )
                  }
                  onClick={handleExportPdf}
                  disabled={exporting}
                >
                  {t("leaveBalanceReports.exportReportPdf")}
                </Button>
              </span>
            </Tooltip>
            {canCreate && selectedEmployeeId > 0 && (
              <Button
                variant="contained"
                onClick={() =>
                  navigate(
                    `/leave-balances/employee/${selectedEmployeeId}/new`,
                  )
                }
              >
                {t("leaveBalance.create")}
              </Button>
            )}
          </Box>
        }
      />

      {/* ── Summary Cards ── */}
      {summaryLoading && !summaryError && (
        <Box sx={{ mb: 3 }}>
          <LoadingSkeleton rows={1} columns={4} />
        </Box>
      )}

      {summaryError && (
        <Box sx={{ mb: 3 }}>
          <PageError
            message={summaryErrorObj?.message ?? t("leave.loadError")}
          />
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
                {...kpiAccent(theme.palette.primary.main)}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <StatCard
                icon={<TrendingUp fontSize="small" />}
                label={t("leaveBalanceReports.totalBalanceDays")}
                value={summary.totalBalanceDays}
                {...kpiAccent(theme.palette.success.main)}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <StatCard
                icon={<EventBusy fontSize="small" />}
                label={t("leaveBalanceReports.usedDays")}
                value={summary.usedDays}
                {...kpiAccent(theme.palette.warning.main)}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 4, md: 3 }}>
              <StatCard
                icon={<CheckCircle fontSize="small" />}
                label={t("leaveBalanceReports.remainingDays")}
                value={summary.remainingDays}
                {...kpiAccent(theme.palette.success.main)}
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
        <FilterBar sx={{ alignItems: "center" }} label={t("leaveBalance.title")}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>{t("leave.employee")}</InputLabel>
            <Select
              value={selectedEmployeeId}
              label={t("leave.employee")}
              onChange={(e) => setSelectedEmployeeId(Number(e.target.value))}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value={0}>{t("common.all")}</MenuItem>
              {employees.map((emp) => (
                <MenuItem key={emp.value} value={emp.value}>
                  {getLocalizedName(emp, language)}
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
        </FilterBar>
      </Card>

      {/* ── Balances Table ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        {isAllEmployees && reportsLoading && (
          <LoadingSkeleton rows={5} columns={8} />
        )}

        {isAllEmployees && reportsError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={reportsErrorObj?.message ?? t("leave.loadError")}
            />
          </Box>
        )}

        {isAllEmployees &&
          !reportsLoading &&
          !reportsError &&
          reports.length === 0 && (
            <EmptyState
              title={t("leaveBalanceReports.noReports")}
              description={t("leaveBalanceReports.noReportsDescription")}
            />
          )}

        {selectedEmployeeId > 0 && balancesLoading && (
          <LoadingSkeleton rows={5} columns={8} />
        )}

        {selectedEmployeeId > 0 && balancesError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={balancesErrorObj?.message ?? t("leave.loadError")}
            />
          </Box>
        )}

        {selectedEmployeeId > 0 && !balancesLoading && !balancesError && balances.length === 0 && (
          <EmptyState
            title={t("leaveBalance.noBalances")}
            description={t("leaveBalance.noBalancesDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() =>
                    navigate(
                      `/leave-balances/employee/${selectedEmployeeId}/new`,
                    )
                  }
                >
                  {t("leaveBalance.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {selectedEmployeeId > 0 && !balancesLoading && !balancesError && balances.length > 0 && (
          <TableRegion label={t("leaveBalance.title")}>
            <Table sx={{ minWidth: { xs: 800, sm: 1100 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("leave.employee")}</TableCell>
                  <TableCell>{t("leave.leaveType")}</TableCell>
                  <TableCell align="right">{t("leave.year")}</TableCell>
                  <TableCell align="right">{t("leave.totalDays")}</TableCell>
                  <TableCell align="right">{t("leave.usedDays")}</TableCell>
                  <TableCell align="right">
                    {t("leave.remainingDays")}
                  </TableCell>
                  <TableCell>
                    {t("leaveBalanceReports.usagePercentage")}
                  </TableCell>
                  {(canUpdate || canDelete) && (
                    <TableCell sx={{ width: 100 }} align="right">
                      {t("common.actions")}
                    </TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {balances.map((balance) => {
                  const usagePercent =
                    balance.totalDays > 0
                      ? Math.round(
                          (balance.usedDays / balance.totalDays) * 100,
                        )
                      : 0;

                  return (
                    <TableRow
                      key={balance.id}
                      hover
                      sx={{
                        cursor: canUpdate ? "pointer" : "default",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                      {...rowKeyboardProps(() => {
                        if (canUpdate) {
                          void navigate(
                            `/leave-balances/employee/${selectedEmployeeId}/${balance.id}/edit`,
                          );
                        }
                      })}
                      onClick={() =>
                        canUpdate &&
                        void navigate(
                          `/leave-balances/employee/${selectedEmployeeId}/${balance.id}/edit`,
                        )
                      }
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {balance.employeeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {getLeaveTypeLabel(balance.leaveTypeId, t)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {balance.year}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 500,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {balance.totalDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {balance.usedDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 500,
                            fontVariantNumeric: "tabular-nums",
                            color:
                              balance.remainingDays < 0
                                ? "error.main"
                                : "success.main",
                          }}
                        >
                          {balance.remainingDays}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ minWidth: 140 }}>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                          }}
                        >
                          <Box sx={{ flexGrow: 1 }}>
                            <LinearProgress
                              variant="determinate"
                              value={Math.min(usagePercent, 100)}
                              color={getUsageColor(usagePercent)}
                              sx={{
                                height: 6,
                                borderRadius: 3,
                                backgroundColor: "action.hover",
                              }}
                            />
                          </Box>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 500,
                              fontVariantNumeric: "tabular-nums",
                              minWidth: 40,
                              textAlign: "right",
                            }}
                          >
                            {usagePercent}%
                          </Typography>
                        </Box>
                      </TableCell>
                      {(canUpdate || canDelete) && (
                        <TableCell
                          align="right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              gap: 0.5,
                              justifyContent: "flex-end",
                            }}
                          >
                            {canUpdate && (
                              <Tooltip title={t("common.edit")}>
                                <Button
                                  size="small"
                                  aria-label={t("common.edit")}
                                  onClick={() =>
                                    void navigate(
                                      `/leave-balances/employee/${selectedEmployeeId}/${balance.id}/edit`,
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
                                  onClick={() => handleDeleteClick(balance)}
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
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableRegion>
        )}

        {isAllEmployees &&
          !reportsLoading &&
          !reportsError &&
          reports.length > 0 && (
            <TableRegion label={t("leaveBalanceReports.title")}>
              <Table sx={{ minWidth: { xs: 800, sm: 1100 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("leave.employee")}</TableCell>
                    <TableCell>{t("employee.department")}</TableCell>
                    <TableCell>{t("leave.leaveType")}</TableCell>
                    <TableCell align="right">{t("leave.year")}</TableCell>
                    <TableCell align="right">{t("leave.totalDays")}</TableCell>
                    <TableCell align="right">{t("leave.usedDays")}</TableCell>
                    <TableCell align="right">
                      {t("leave.remainingDays")}
                    </TableCell>
                    <TableCell>
                      {t("leaveBalanceReports.usagePercentage")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reports.map((report, index) => (
                    <TableRow
                      key={`${report.employeeId}-${report.leaveType}-${report.year}-${index}`}
                      hover
                    >
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: typeScale.body.fontWeight }}
                        >
                          {report.employeeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {report.department}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: typeScale.body.fontWeight }}
                        >
                          {getLeaveTypeLabel(report.leaveType, t)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {report.year}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: typeScale.body.fontWeight,
                            fontVariantNumeric: "tabular-nums",
                          }}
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
                          sx={{
                            fontVariantNumeric: "tabular-nums",
                            color:
                              report.remainingDays < 0
                                ? "error.main"
                                : "success.main",
                          }}
                        >
                          {report.remainingDays}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ minWidth: 140 }}>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                          }}
                        >
                          <Box sx={{ flexGrow: 1 }}>
                            <LinearProgress
                              variant="determinate"
                              value={Math.min(report.usagePercentage, 100)}
                              color={getUsageColor(report.usagePercentage)}
                              sx={{
                                height: 6,
                                borderRadius: radius.pill,
                                backgroundColor: "action.hover",
                              }}
                            />
                          </Box>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: typeScale.body.fontWeight,
                              fontVariantNumeric: "tabular-nums",
                              minWidth: 40,
                              textAlign: "right",
                            }}
                          >
                            {report.usagePercentage}%
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
          )}
      </Card>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("leaveBalance.deleteTitle")}
        message={t("leaveBalance.deleteMessage")}
        itemName={
          balanceToDelete
            ? `${balanceToDelete.employeeName} - ${getLeaveTypeLabel(balanceToDelete.leaveTypeId, t)}`
            : undefined
        }
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setBalanceToDelete(null);
        }}
      />
    </PageShell>
  );
}

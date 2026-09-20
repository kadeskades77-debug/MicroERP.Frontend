import { useState } from "react";

import EmojiEvents from "@mui/icons-material/EmojiEvents";
import FileDownload from "@mui/icons-material/FileDownload";
import Warning from "@mui/icons-material/Warning";
import {
  Box,
  Button,
  Card,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useTopLateEmployees, useTopAbsentEmployees } from "../hooks/useAttendanceReports";
import {
  handleExportTopLateEmployees,
  handleExportTopAbsentEmployees,
} from "../utils/exportReports";

function formatMinutes(minutes: number): string {
  if (minutes === 0) return "0m";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

type TopTab = "late" | "absent";

export function TopLateAbsentEmployeesPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.attendance.view,
  );

  const [activeTab, setActiveTab] = useState<TopTab>("late");
  const [topN, setTopN] = useState<number>(10);
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [exporting, setExporting] = useState(false);

  const from = dateFrom || undefined;
  const to = dateTo || undefined;

  const { data: lateData, isLoading: lateLoading, isError: lateError, error: lateErrorObj } =
    useTopLateEmployees(from, to, topN);
  const { data: absentData, isLoading: absentLoading, isError: absentError, error: absentErrorObj } =
    useTopAbsentEmployees(from, to, topN);

  const topLate = lateData?.data ?? [];
  const topAbsent = absentData?.data ?? [];

  async function handleExport() {
    if (exporting) return;
    setExporting(true);
    try {
      if (activeTab === "late" && topLate.length > 0) {
        await handleExportTopLateEmployees(from, to, topN);
      } else if (activeTab === "absent" && topAbsent.length > 0) {
        await handleExportTopAbsentEmployees(from, to, topN);
      }
      showSuccess(t("attendance.performance.exportSuccess"));
    } catch {
      showError(t("attendance.performance.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("attendance.reports.topEmployees")}
          subtitle={t("attendance.reports.topEmployeesDescription")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("attendance.reports.title"), to: "/attendance/reports" },
            { label: t("attendance.reports.topEmployees") },
          ]}
        />
        <EmptyState
          title={t("common.accessDenied")}
          description={t("common.noPermission")}
        />
      </Box>
    );
  }

  const isLoading = activeTab === "late" ? lateLoading : absentLoading;
  const isError = activeTab === "late" ? lateError : absentError;
  const errorObj = activeTab === "late" ? lateErrorObj : absentErrorObj;
  const items = activeTab === "late" ? topLate : topAbsent;

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("attendance.reports.topEmployees")}
        subtitle={t("attendance.reports.topEmployeesDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.reports.title"), to: "/attendance/reports" },
          { label: t("attendance.reports.topEmployees") },
        ]}
        actions={
          <Button
            variant="outlined"
            size="small"
            startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
            onClick={handleExport}
            disabled={exporting || items.length === 0}
          >
            {t("attendance.performance.exportReport")}
          </Button>
        }
      />

      {/* ── Tabs ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 2,
        }}
      >
        <Tabs
          value={activeTab}
          onChange={(_e, v) => setActiveTab(v)}
          sx={{
            px: 2,
            minHeight: 44,
            "& .MuiTab-root": { minHeight: 44, textTransform: "none", fontWeight: 500 },
          }}
        >
          <Tab
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Warning fontSize="small" sx={{ color: "warning.main" }} />
                {t("attendance.reports.topLate")}
              </Box>
            }
            value="late"
          />
          <Tab
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Warning fontSize="small" sx={{ color: "error.main" }} />
                {t("attendance.reports.topAbsent")}
              </Box>
            }
            value="absent"
          />
        </Tabs>
      </Card>

      {/* ── Filters ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 2,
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
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <InputLabel>{t("attendance.reports.topN")}</InputLabel>
            <Select
              value={topN}
              label={t("attendance.reports.topN")}
              onChange={(e) => setTopN(e.target.value as number)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value={5}>5</MenuItem>
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={15}>15</MenuItem>
              <MenuItem value={20}>20</MenuItem>
              <MenuItem value={25}>25</MenuItem>
            </Select>
          </FormControl>

          <TextField
            size="small"
            type="date"
            label={t("attendance.dateFrom")}
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            sx={{ minWidth: 150 }}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <TextField
            size="small"
            type="date"
            label={t("attendance.dateTo")}
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            sx={{ minWidth: 150 }}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Box>
      </Card>

      {/* ── Table ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        {isLoading && <LoadingSkeleton rows={5} columns={activeTab === "late" ? 6 : 5} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={errorObj?.message ?? t("attendance.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && items.length === 0 && (
          <EmptyState
            icon={<EmojiEvents sx={{ fontSize: "3rem" }} />}
            title={t("attendance.reports.noTopData")}
            description={t("attendance.reports.noDataDescription")}
          />
        )}

        {!isLoading && !isError && items.length > 0 && (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 500, sm: 700 } }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: 50 }}>#</TableCell>
                  <TableCell>{t("attendance.employee")}</TableCell>
                  <TableCell>{t("attendance.department")}</TableCell>
                  {activeTab === "late" ? (
                    <>
                      <TableCell align="right">{t("attendance.reports.lateDays")}</TableCell>
                      <TableCell align="right">{t("attendance.reports.totalLateMinutes")}</TableCell>
                      <TableCell align="right">{t("attendance.reports.totalLostMinutes")}</TableCell>
                      <TableCell align="right">{t("attendance.reports.avgLateMinutes")}</TableCell>
                      <TableCell align="right">{t("attendance.reports.avgLostMinutes")}</TableCell>
                    </>
                  ) : (
                    <>
                      <TableCell align="right">{t("attendance.reports.absentDays")}</TableCell>
                      <TableCell align="right">{t("attendance.reports.penaltyPoints")}</TableCell>
                    </>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((emp, index) => (
                  <TableRow key={emp.employeeId} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        {index < 3 ? (
                          <EmojiEvents
                            fontSize="small"
                            sx={{
                              color: index === 0 ? "warning.main" : index === 1 ? "grey.500" : "warning.light",
                            }}
                          />
                        ) : (
                          <Typography variant="body2" sx={{ color: "text.secondary", ml: 0.5 }}>
                            {index + 1}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {emp.employeeName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {emp.departmentName}
                      </Typography>
                    </TableCell>
                    {activeTab === "late" && "totalLateMinutes" in emp ? (
                      <>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                            {emp.lateDays}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "warning.main" }}
                          >
                            {formatMinutes(emp.totalLateMinutes)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                            {formatMinutes(emp.totalLostMinutes)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                            {formatMinutes(emp.averageLateMinutes)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                            {formatMinutes(emp.averageLostMinutes)}
                          </Typography>
                        </TableCell>
                      </>
                    ) : "absentDays" in emp ? (
                      <>
                        <TableCell align="right">
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "error.main" }}
                          >
                            {emp.absentDays}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                            {emp.penaltyPoints}
                          </Typography>
                        </TableCell>
                      </>
                    ) : null}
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

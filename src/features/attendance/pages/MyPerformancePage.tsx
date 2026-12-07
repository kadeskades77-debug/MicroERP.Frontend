import { useMemo, useState } from "react";

import DownloadIcon from "@mui/icons-material/Download";
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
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
import { AccessDenied, EmptyState, LoadingSkeleton, PageError, PageHeader, PageShell, SectionCard, TableRegion } from "../../../components";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { sanitizeFilename, triggerDownload } from "../../../utils/downloadUtils";
import { buildYearRange } from "../../../utils/buildYearRange";
import { useAuthStore } from "../../auth/store/authStore";
import { exportMyPerformance } from "../api/myPerformanceApi";
import { useMyPerformance } from "../hooks/useMyPerformance";
import { useMyPerformanceHistory } from "../hooks/useMyPerformanceHistory";

const MONTH_KEYS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
] as const;

const METRIC_KEYS = [
  { field: "attendanceScore", labelKey: "score" },
  { field: "presentDays", labelKey: "presentDays" },
  { field: "absentDays", labelKey: "absentDays" },
  { field: "earlyLeaveDays", labelKey: "earlyLeaveDays" },
  { field: "annualLeaveDays", labelKey: "annualLeaveDays" },
  { field: "sickLeaveDays", labelKey: "sickLeaveDays" },
  { field: "unpaidLeaveDays", labelKey: "unpaidLeaveDays" },
  { field: "partialAttendanceDays", labelKey: "partialAttendanceDays" },
  { field: "missingCheckInCount", labelKey: "missingCheckInCount" },
  { field: "missingCheckOutCount", labelKey: "missingCheckOutCount" },
  { field: "totalLateMinutes", labelKey: "totalLateMinutes" },
  { field: "totalLostTimeMinutes", labelKey: "totalLostTimeMinutes" },
  { field: "totalEarlyLeaveMinutes", labelKey: "totalEarlyLeaveMinutes" },
  { field: "totalPenaltyPoints", labelKey: "totalPenaltyPoints" },
] as const;

const HISTORY_COLUMNS = [
  { field: "attendanceScore", labelKey: "score" },
  { field: "presentDays", labelKey: "presentDays" },
  { field: "absentDays", labelKey: "absentDays" },
  { field: "totalLateMinutes", labelKey: "totalLateMinutes" },
  { field: "totalPenaltyPoints", labelKey: "totalPenaltyPoints" },
] as const;

function monthLabelKey(month: number): string {
  return `attendance.months.${MONTH_KEYS[month - 1] ?? "jan"}`;
}

export function MyPerformancePage() {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();
  const { showSuccess, showError } = useSnackbar();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.profile.attendanceMy,
  );

  const yearOptions = useMemo(() => buildYearRange(), []);
  const [selectedYear, setSelectedYear] = useState(() =>
    new Date().getFullYear(),
  );
  const [selectedMonth, setSelectedMonth] = useState(
    () => new Date().getMonth() + 1,
  );
  const [exporting, setExporting] = useState(false);

  const performance = useMyPerformance(selectedYear, selectedMonth, canView);
  const history = useMyPerformanceHistory(canView);

  const monthLabel = t(monthLabelKey(selectedMonth));
  const periodLabel = `${monthLabel} ${selectedYear}`;

  const performanceData =
    performance.data?.success && performance.data.data
      ? performance.data.data
      : null;
  const historyRows = history.data?.success
    ? (history.data.data ?? [])
    : [];

  async function handleExport() {
    if (exporting) return;
    setExporting(true);
    try {
      const blob = await exportMyPerformance(selectedYear, selectedMonth);
      triggerDownload(
        blob,
        sanitizeFilename(
          `Performance-${selectedYear}-${String(selectedMonth).padStart(2, "0")}.xlsx`,
        ),
      );
      showSuccess(t("myPerformance.exportSuccess"));
    } catch (error) {
      showError(
        getApiErrorMessage(error, t("myPerformance.exportFailed")),
      );
    } finally {
      setExporting(false);
    }
  }

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("myPerformance.title")}
          subtitle={t("myPerformance.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("myPerformance.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("myPerformance.title")}
        subtitle={t("myPerformance.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("myPerformance.title") },
        ]}
        actions={
          <Button
            variant="outlined"
            size="small"
            startIcon={
              exporting ? <CircularProgress size={16} /> : <DownloadIcon />
            }
            onClick={handleExport}
            disabled={exporting}
          >
            {t("myPerformance.exportButton")}
          </Button>
        }
      />

      <SectionCard title={t("myPerformance.filtersTitle")} titleComponent="h2">
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <FormControl
            size="small"
            sx={{ flex: "1 1 220px", minWidth: { xs: "100%", sm: 220 } }}
          >
            <InputLabel id="my-performance-year-label">
              {t("myPerformance.year")}
            </InputLabel>
            <Select
              labelId="my-performance-year-label"
              id="my-performance-year"
              label={t("myPerformance.year")}
              value={selectedYear}
              onChange={(event) =>
                setSelectedYear(event.target.value as number)
              }
            >
              {yearOptions.map((year) => (
                <MenuItem key={year} value={year}>
                  {year}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl
            size="small"
            sx={{ flex: "1 1 220px", minWidth: { xs: "100%", sm: 220 } }}
          >
            <InputLabel id="my-performance-month-label">
              {t("myPerformance.month")}
            </InputLabel>
            <Select
              labelId="my-performance-month-label"
              id="my-performance-month"
              label={t("myPerformance.month")}
              value={selectedMonth}
              onChange={(event) =>
                setSelectedMonth(event.target.value as number)
              }
            >
              {MONTH_KEYS.map((monthKey, index) => (
                <MenuItem key={monthKey} value={index + 1}>
                  {t(`attendance.months.${monthKey}`)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </SectionCard>

      <Box sx={{ mt: 3 }}>
        <SectionCard
          title={t("myPerformance.summaryTitle")}
          subtitle={periodLabel}
          titleComponent="h2"
        >
          {performance.isLoading && <LoadingSkeleton rows={2} columns={5} />}

          {performance.isError && (
            <PageError
              message={getApiErrorMessage(
                performance.error,
                t("myPerformance.summaryLoadError"),
              )}
            />
          )}

          {!performance.isLoading &&
            !performance.isError &&
            performance.data &&
            !performance.data.success && (
              <EmptyState
                title={t("myPerformance.summaryEmpty")}
                description={
                  performance.data.message ||
                  t("myPerformance.summaryEmptyDescription")
                }
              />
            )}

          {!performance.isLoading &&
            !performance.isError &&
            performance.data?.success &&
            !performanceData && (
              <EmptyState
                title={t("myPerformance.summaryEmpty")}
                description={t("myPerformance.summaryEmptyDescription")}
              />
            )}

          {!performance.isLoading &&
            !performance.isError &&
            performanceData && (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    sm: "repeat(3, minmax(0, 1fr))",
                    md: "repeat(5, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                {METRIC_KEYS.map((metric) => (
                  <Box
                    key={metric.field}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      border: 1,
                      borderColor: "divider",
                      bgcolor: "background.paper",
                      minWidth: 0,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        color: "text.secondary",
                        display: "block",
                        mb: 0.5,
                      }}
                    >
                      {t(`myPerformance.${metric.labelKey}`)}
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        fontSize: "1rem",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {performanceData[metric.field]}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}

          {!performance.isLoading &&
            !performance.isError &&
            performanceData?.notes && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  {`${t("myPerformance.notes")}: ${performanceData.notes}`}
                </Typography>
              </Box>
            )}
        </SectionCard>
      </Box>

      <Box sx={{ mt: 3 }}>
        <SectionCard
          title={t("myPerformance.historyTitle")}
          titleComponent="h2"
          noPadding
        >
          {history.isLoading && (
            <Box sx={{ p: 3 }}>
              <LoadingSkeleton rows={6} columns={6} />
            </Box>
          )}

          {history.isError && (
            <Box sx={{ p: 3 }}>
              <PageError
                message={getApiErrorMessage(
                  history.error,
                  t("myPerformance.historyLoadError"),
                )}
              />
            </Box>
          )}

          {!history.isLoading &&
            !history.isError &&
            history.data &&
            !history.data.success && (
              <Box sx={{ p: 3 }}>
                <PageError
                  message={
                    history.data.message ||
                    t("myPerformance.historyLoadError")
                  }
                />
              </Box>
            )}

          {!history.isLoading &&
            !history.isError &&
            history.data?.success &&
            historyRows.length === 0 && (
              <EmptyState
                title={t("myPerformance.historyEmpty")}
                description={t("myPerformance.historyEmptyDescription")}
              />
            )}

          {!history.isLoading &&
            !history.isError &&
            history.data?.success &&
            historyRows.length > 0 && (
              <TableRegion label={t("myPerformance.historyTitle")}>
                <Table
                  size="small"
                  aria-label={t("myPerformance.historyTitle")}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell>{t("myPerformance.period")}</TableCell>
                      {HISTORY_COLUMNS.map((column) => (
                        <TableCell key={column.field} align="right">
                          {t(`myPerformance.${column.labelKey}`)}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {historyRows.map((row, index) => (
                      <TableRow
                        key={`${row.year}-${row.month}-${index}`}
                        hover
                      >
                        <TableCell>
                          {`${t(monthLabelKey(row.month))} ${row.year}`}
                        </TableCell>
                        {HISTORY_COLUMNS.map((column) => (
                          <TableCell
                            key={column.field}
                            align="right"
                          >
                            {row[column.field]}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableRegion>
            )}
        </SectionCard>
      </Box>
    </PageShell>
  );
}

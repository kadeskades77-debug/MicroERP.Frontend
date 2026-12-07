import { useMemo, useState } from "react";

import {
  Box,
  Button,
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
import { AccessDenied, EmptyState, LoadingSkeleton, PageError, PageHeader, PageShell, SectionCard, StatusBadge, TableRegion } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { buildYearRange } from "../../../utils/buildYearRange";
import { useAuthStore } from "../../auth/store/authStore";
import { useMyAttendance } from "../hooks/useMyAttendance";
import { useMyAttendanceMonthlySummary } from "../hooks/useMyAttendanceMonthlySummary";
import { AttendanceStatus } from "../types/attendance.types";
import type { MyAttendanceFilterDto } from "../types/myAttendance.types";
import {
  getAttendanceStatusLabel,
  getAttendanceStatusVariant,
} from "../utils/attendanceStatus";

const STATUS_OPTIONS = Object.values(AttendanceStatus);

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

const SUMMARY_METRIC_KEYS = [
  "totalDays",
  "presentDays",
  "absentDays",
  "leaveDays",
  "weekendDays",
  "workedMinutes",
  "expectedMinutes",
  "lateMinutes",
  "earlyLeaveMinutes",
  "lostTimeMinutes",
] as const;

function formatTimeOnly(value: string | null): string {
  if (!value) return "-";

  const separatorIndex = value.indexOf("T");
  const time = separatorIndex >= 0 ? value.slice(separatorIndex + 1) : value;

  return time.slice(0, 5);
}

function padMonth(value: number): string {
  return String(value).padStart(2, "0");
}

function lastDayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function MyAttendancePage() {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();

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
  const [selectedStatus, setSelectedStatus] = useState<number | "">("");

  const filter = useMemo<MyAttendanceFilterDto>(
    () => ({
      dateFrom: `${selectedYear}-${padMonth(selectedMonth)}-01`,
      dateTo: `${selectedYear}-${padMonth(selectedMonth)}-${padMonth(
        lastDayOfMonth(selectedYear, selectedMonth),
      )}`,
      status: typeof selectedStatus === "number" ? selectedStatus : undefined,
    }),
    [selectedYear, selectedMonth, selectedStatus],
  );

  const records = useMyAttendance(filter, canView);
  const summary = useMyAttendanceMonthlySummary(
    selectedYear,
    selectedMonth,
    canView,
  );

  const monthLabel = t(`attendance.months.${MONTH_KEYS[selectedMonth - 1]}`);
  const periodLabel = `${monthLabel} ${selectedYear}`;

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("myAttendance.title")}
          subtitle={t("myAttendance.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("myAttendance.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  const rows = records.data?.success ? (records.data.data ?? []) : [];
  const summaryData =
    summary.data?.success && summary.data.data ? summary.data.data : null;

  return (
    <PageShell width="list">
      <PageHeader
        title={t("myAttendance.title")}
        subtitle={t("myAttendance.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("myAttendance.title") },
        ]}
      />

      <SectionCard title={t("myAttendance.filtersTitle")} titleComponent="h2">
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
            <InputLabel id="my-attendance-year-label">
              {t("myAttendance.year")}
            </InputLabel>
            <Select
              labelId="my-attendance-year-label"
              id="my-attendance-year"
              label={t("myAttendance.year")}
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
            <InputLabel id="my-attendance-month-label">
              {t("myAttendance.month")}
            </InputLabel>
            <Select
              labelId="my-attendance-month-label"
              id="my-attendance-month"
              label={t("myAttendance.month")}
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

          <FormControl
            size="small"
            sx={{ flex: "1 1 220px", minWidth: { xs: "100%", sm: 220 } }}
          >
            <InputLabel id="my-attendance-status-label">
              {t("myAttendance.status")}
            </InputLabel>
            <Select
              labelId="my-attendance-status-label"
              id="my-attendance-status"
              label={t("myAttendance.status")}
              value={selectedStatus}
              onChange={(event) =>
                setSelectedStatus(event.target.value as number | "")
              }
            >
              <MenuItem value="">
                {t("myAttendance.allStatuses")}
              </MenuItem>
              {STATUS_OPTIONS.map((value) => (
                <MenuItem key={value} value={value}>
                  {getAttendanceStatusLabel(value, t)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </SectionCard>

      <Box sx={{ mt: 3 }}>
        <SectionCard
          title={t("myAttendance.summaryTitle")}
          subtitle={periodLabel}
          titleComponent="h2"
        >
          {summary.isLoading && <LoadingSkeleton rows={2} columns={5} />}

          {summary.isError && (
            <PageError
              message={getApiErrorMessage(
                summary.error,
                t("myAttendance.summaryLoadError"),
              )}
            />
          )}

          {!summary.isLoading &&
            !summary.isError &&
            !summaryData && (
              <EmptyState
                title={t("myAttendance.summaryEmpty")}
                description={t("myAttendance.summaryEmptyDescription")}
              />
            )}

          {!summary.isLoading && !summary.isError && summaryData && (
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
              {SUMMARY_METRIC_KEYS.map((metricKey) => (
                <Box
                  key={metricKey}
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
                    {t(`myAttendance.${metricKey}`)}
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      fontSize: "1rem",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {summaryData[metricKey]}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </SectionCard>
      </Box>

      <Box sx={{ mt: 3 }}>
        <SectionCard
          title={t("myAttendance.recordsTitle")}
          subtitle={periodLabel}
          titleComponent="h2"
          noPadding
        >
          {records.isLoading && (
            <Box sx={{ p: 3 }}>
              <LoadingSkeleton rows={6} columns={9} />
            </Box>
          )}

          {records.isError && (
            <Box sx={{ p: 3 }}>
              <PageError
                message={getApiErrorMessage(
                  records.error,
                  t("myAttendance.loadError"),
                )}
              />
            </Box>
          )}

          {!records.isLoading &&
            !records.isError &&
            records.data &&
            !records.data.success && (
              <Box sx={{ p: 3 }}>
                <PageError
                  message={
                    records.data.message || t("myAttendance.loadError")
                  }
                />
              </Box>
            )}

          {!records.isLoading &&
            !records.isError &&
            records.data?.success &&
            rows.length === 0 && (
              <EmptyState
                title={t("myAttendance.recordsEmpty")}
                description={t("myAttendance.recordsEmptyDescription")}
                action={
                  selectedStatus !== "" ? (
                    <Button
                      variant="outlined"
                      onClick={() => setSelectedStatus("")}
                    >
                      {t("common.clear")}
                    </Button>
                  ) : undefined
                }
              />
            )}

          {!records.isLoading &&
            !records.isError &&
            records.data?.success &&
            rows.length > 0 && (
              <TableRegion label={t("myAttendance.recordsTitle")}>
                <Table
                  size="small"
                  aria-label={t("myAttendance.recordsTitle")}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell>{t("myAttendance.date")}</TableCell>
                      <TableCell align="center">
                        {t("myAttendance.status")}
                      </TableCell>
                      <TableCell align="center">
                        {t("myAttendance.checkIn")}
                      </TableCell>
                      <TableCell align="center">
                        {t("myAttendance.checkOut")}
                      </TableCell>
                      <TableCell align="right">
                        {t("myAttendance.expectedMinutes")}
                      </TableCell>
                      <TableCell align="right">
                        {t("myAttendance.workedMinutes")}
                      </TableCell>
                      <TableCell align="right">
                        {t("myAttendance.lateMinutes")}
                      </TableCell>
                      <TableCell align="right">
                        {t("myAttendance.earlyLeaveMinutes")}
                      </TableCell>
                      <TableCell align="right">
                        {t("myAttendance.lostTimeMinutes")}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => {
                      return (
                        <TableRow key={row.id} hover>
                          <TableCell align="center">{row.date}</TableCell>
                          <TableCell align="center">
                            <StatusBadge
                              label={getAttendanceStatusLabel(row.status, t)}
                              variant={getAttendanceStatusVariant(row.status)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="center">
                            {formatTimeOnly(row.checkIn)}
                          </TableCell>
                          <TableCell align="center">
                            {formatTimeOnly(row.checkOut)}
                          </TableCell>
                          <TableCell align="right">
                            {row.expectedMinutes}
                          </TableCell>
                          <TableCell align="right">
                            {row.workedMinutes}
                          </TableCell>
                          <TableCell align="right">
                            {row.lateMinutes}
                          </TableCell>
                          <TableCell align="right">
                            {row.earlyLeaveMinutes}
                          </TableCell>
                          <TableCell align="right">
                            {row.lostTimeMinutes}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableRegion>
            )}
        </SectionCard>
      </Box>
    </PageShell>
  );
}

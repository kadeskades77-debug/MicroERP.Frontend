import { useMemo, useState } from "react";

import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import {
  Box,
  Button,
  Card,
  Chip,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha, lighten } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { semantic } from "../../../app/theme/tokens";
import {
  EmptyState,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useHolidays } from "../hooks/useHolidays";
import { HolidayType } from "../types/holiday.types";
import type { HolidayDto } from "../types/holiday.types";

interface CalendarHolidayEntry extends HolidayDto {
  _isStart?: boolean;
  _isEnd?: boolean;
  _isMiddle?: boolean;
}

const HOLIDAY_TYPE_KEYS: Record<number, string> = {
  [HolidayType.Official]: "holiday.typeOfficial",
  [HolidayType.Company]: "holiday.typeCompany",
  [HolidayType.Public]: "holiday.typePublic",
};

const HOLIDAY_TYPE_COLORS: Record<number, "primary" | "secondary" | "success" | "warning" | "error" | "info"> = {
  [HolidayType.Official]: "primary",
  [HolidayType.Company]: "secondary",
  [HolidayType.Public]: "success",
};

const MONTH_KEYS = [
  "holiday.months.january",
  "holiday.months.february",
  "holiday.months.march",
  "holiday.months.april",
  "holiday.months.may",
  "holiday.months.june",
  "holiday.months.july",
  "holiday.months.august",
  "holiday.months.september",
  "holiday.months.october",
  "holiday.months.november",
  "holiday.months.december",
];

const WEEKDAY_KEYS = [
  "holiday.weekdays.sun",
  "holiday.weekdays.mon",
  "holiday.weekdays.tue",
  "holiday.weekdays.wed",
  "holiday.weekdays.thu",
  "holiday.weekdays.fri",
  "holiday.weekdays.sat",
];

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function getHolidayTypeLabel(type: HolidayType, t: (key: string) => string): string {
  return HOLIDAY_TYPE_KEYS[type] ? t(HOLIDAY_TYPE_KEYS[type]) : String(type);
}

function getHolidayTypeColor(type: HolidayType): "primary" | "secondary" | "success" | "warning" | "error" | "info" {
  return HOLIDAY_TYPE_COLORS[type] ?? "info";
}

export function HolidayCalendarPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isRtl = theme.direction === "rtl";

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.holiday.create,
  );

  const now = new Date();
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(now.getMonth());
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [recurringFilter, setRecurringFilter] = useState<string>("");

  const filter = useMemo(
    () => ({
      year: currentYear,
      ...(typeFilter !== "" ? { type: Number(typeFilter) as HolidayType } : {}),
      ...(recurringFilter !== "" ? { isRecurring: recurringFilter === "true" } : {}),
    }),
    [currentYear, typeFilter, recurringFilter],
  );

  const { data, isLoading, isError, error } = useHolidays(filter, 1, 100);

  const holidays = useMemo(
    () => data?.data?.items ?? [],
    [data],
  );

  const monthNames = MONTH_KEYS.map((key) => t(key));
  const weekdayNames = WEEKDAY_KEYS.map((key) => t(key));

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const calendarDays = useMemo(() => {
    const days: Array<{ date: Date; dateKey: string; day: number; isCurrentMonth: boolean }> = [];

    const prevMonthDays = getDaysInMonth(currentYear, currentMonth - 1);
    for (let i = firstDay - 1; i >= 0; i--) {
      const day = prevMonthDays - i;
      const date = new Date(currentYear, currentMonth - 1, day);
      days.push({ date, dateKey: formatDateKey(date), day, isCurrentMonth: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(currentYear, currentMonth, d);
      days.push({ date, dateKey: formatDateKey(date), day: d, isCurrentMonth: true });
    }

    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      const date = new Date(currentYear, currentMonth + 1, d);
      days.push({ date, dateKey: formatDateKey(date), day: d, isCurrentMonth: false });
    }

    return days;
  }, [currentYear, currentMonth, daysInMonth, firstDay]);

  const holidaysByDate = useMemo(() => {
    const map = new Map<string, CalendarHolidayEntry[]>();

    for (const holiday of holidays) {
      const start = parseDate(holiday.startDate);
      const end = parseDate(holiday.endDate);

      const startKey = formatDateKey(start);
      const endKey = formatDateKey(end);

      if (startKey === endKey) {
        if (!map.has(startKey)) map.set(startKey, []);
        map.get(startKey)!.push(holiday);
      } else {
        if (!map.has(startKey)) map.set(startKey, []);
        map.get(startKey)!.push({ ...holiday, _isStart: true });

        if (!map.has(endKey)) map.set(endKey, []);
        map.get(endKey)!.push({ ...holiday, _isEnd: true });

        const current = new Date(start);
        current.setDate(current.getDate() + 1);
        while (current <= end) {
          const key = formatDateKey(current);
          if (!map.has(key)) map.set(key, []);
          map.get(key)!.push({ ...holiday, _isMiddle: true });
          current.setDate(current.getDate() + 1);
        }
      }
    }

    return map;
  }, [holidays]);

  function goToPrevMonth() {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  }

  function goToNextMonth() {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  }

  function goToToday() {
    const today = new Date();
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
  }

  const todayKey = formatDateKey(new Date());
  const currentYearOptions = Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i);

  return (
    <PageShell width="list">
      <PageHeader
        title={t("holiday.calendarTitle")}
        subtitle={t("holiday.calendarSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("holiday.title"), to: "/holidays" },
          { label: t("holiday.calendarTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              onClick={() => void navigate("/holidays")}
              sx={{ color: "text.secondary" }}
            >
              {t("holiday.listView")}
            </Button>
            {canCreate && (
              <Button
                variant="contained"
                onClick={() => void navigate("/holidays/new")}
              >
                {t("holiday.create")}
              </Button>
            )}
          </Box>
        }
      />

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          overflow: "hidden",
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
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, me: 2 }}>
            <IconButton size="small" onClick={goToPrevMonth} aria-label={t("holiday.previousMonth")}>
              {isRtl ? <ChevronRight /> : <ChevronLeft />}
            </IconButton>
            <Typography variant="h6" sx={{ fontWeight: 600, minWidth: 180, textAlign: "center" }}>
              {monthNames[currentMonth]} {currentYear}
            </Typography>
            <IconButton size="small" onClick={goToNextMonth} aria-label={t("holiday.nextMonth")}>
              {isRtl ? <ChevronLeft /> : <ChevronRight />}
            </IconButton>
            <Button size="small" variant="text" onClick={goToToday} sx={{ ms: 1 }}>
              {t("holiday.today")}
            </Button>
          </Box>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{t("holiday.filterYear")}</InputLabel>
            <Select
              value={String(currentYear)}
              label={t("holiday.filterYear")}
              onChange={(e) => setCurrentYear(Number(e.target.value))}
              sx={{ backgroundColor: "background.default" }}
            >
              {currentYearOptions.map((y) => (
                <MenuItem key={y} value={String(y)}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("holiday.filterType")}</InputLabel>
            <Select
              value={typeFilter}
              label={t("holiday.filterType")}
              onChange={(e) => setTypeFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {Object.entries(HOLIDAY_TYPE_KEYS).map(([key, labelKey]) => (
                <MenuItem key={key} value={key}>
                  {t(labelKey)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("holiday.filterRecurring")}</InputLabel>
            <Select
              value={recurringFilter}
              label={t("holiday.filterRecurring")}
              onChange={(e) => setRecurringFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value="true">{t("holiday.yes")}</MenuItem>
              <MenuItem value="false">{t("holiday.no")}</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {isLoading && (
          <Box sx={{ p: 3 }}>
            <PageLoading />
          </Box>
        )}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("holiday.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && holidays.length === 0 && (
          <EmptyState
            title={t("holiday.noHolidays")}
            description={t("holiday.noHolidaysDescription")}
          />
        )}

        {!isLoading && !isError && holidays.length > 0 && (
          <Box sx={{ p: { xs: 1, sm: 2 } }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: "1px",
                backgroundColor: "divider",
                borderRadius: 1,
                overflow: "hidden",
              }}
            >
              {weekdayNames.map((dayName) => (
                <Box
                  key={dayName}
                  sx={{
                    backgroundColor: "background.paper",
                    p: { xs: 1, sm: 1.5 },
                    textAlign: "center",
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      fontSize: { xs: "0.625rem", sm: "0.6875rem" },
                    }}
                  >
                    {dayName}
                  </Typography>
                </Box>
              ))}

              {calendarDays.map((cell) => {
                const dayHolidays = holidaysByDate.get(cell.dateKey) ?? [];
                const isToday = cell.dateKey === todayKey;

                return (
                  <Box
                    key={cell.dateKey}
                    sx={{
                      backgroundColor: "background.paper",
                      minHeight: { xs: 64, sm: 96, md: 120 },
                      p: { xs: 0.5, sm: 1 },
                      display: "flex",
                      flexDirection: "column",
                      opacity: cell.isCurrentMonth ? 1 : 0.4,
                      position: "relative",
                      "&:hover": {
                        backgroundColor: "action.hover",
                      },
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: isToday ? 700 : 400,
                        color: isToday ? "primary.main" : "text.secondary",
                        mb: 0.5,
                        fontSize: { xs: "0.6875rem", sm: "0.75rem" },
                        ...(isToday && {
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 24,
                          height: 24,
                          borderRadius: "50%",
                          // 6C-B: raw brand primary so the white day number
                          // keeps 6.29:1 — on the lifted main it is 2.54:1.
                          backgroundColor: semantic.brand.primary,
                          color: "primary.contrastText",
                        }),
                      }}
                    >
                      {cell.day}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 0.25,
                        flex: 1,
                        overflow: "hidden",
                      }}
                    >
                      {dayHolidays.slice(0, 3).map((holiday) => {
                        const isStart = holiday._isStart;
                        const isEnd = holiday._isEnd;
                        const isMiddle = holiday._isMiddle;

                        if (isMiddle) {
                          return (
                            <Box
                              key={`${holiday.id}-mid-${cell.dateKey}`}
                              sx={{
                                height: 4,
                                borderRadius: 2,
                                backgroundColor: isDark
                                  ? alpha(
                                      lighten(
                                        theme.palette[getHolidayTypeColor(holiday.type)].main,
                                        0.4,
                                      ),
                                      0.85,
                                    )
                                  : alpha(
                                      theme.palette[getHolidayTypeColor(holiday.type)].main,
                                      0.75,
                                    ),
                              }}
                            />
                          );
                        }

                        return (
                          <Tooltip
                            key={`${holiday.id}-${cell.dateKey}`}
                            title={
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  {holiday.name}
                                </Typography>
                                <Typography variant="caption">
                                  {holiday.startDate} — {holiday.endDate}
                                </Typography>
                                <br />
                                <Typography variant="caption">
                                   {getHolidayTypeLabel(holiday.type, t)}
                                  {holiday.isRecurring ? ` · ${t("holiday.yes")}` : ""}
                                </Typography>
                              </Box>
                            }
                            arrow
                          >
                            <Chip
                              label={
                                <Typography
                                  variant="caption"
                                  sx={{
                                    fontSize: { xs: "0.5625rem", sm: "0.625rem" },
                                    fontWeight: 500,
                                    lineHeight: 1,
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    maxWidth: { xs: 50, sm: 100, md: 140 },
                                  }}
                                >
                                  {isStart
                                    ? holiday.name
                                    : isEnd
                                      ? `← ${holiday.name}`
                                      : holiday.name}
                                </Typography>
                              }
                              size="small"
                              color={getHolidayTypeColor(holiday.type)}
                              variant={isStart ? "filled" : "outlined"}
                              onClick={() => void navigate(`/holidays/${holiday.id}`)}
                              sx={{
                                height: { xs: 18, sm: 22 },
                                cursor: "pointer",
                                "& .MuiChip-label": { px: { xs: 0.5, sm: 1 } },
                                ...(isStart && {
                                  borderTopLeftRadius: 6,
                                  borderBottomLeftRadius: 6,
                                  borderTopRightRadius: 0,
                                  borderBottomRightRadius: 0,
                                }),
                                ...(isEnd && {
                                  borderTopLeftRadius: 0,
                                  borderBottomLeftRadius: 0,
                                  borderTopRightRadius: 6,
                                  borderBottomRightRadius: 6,
                                }),
                              }}
                            />
                          </Tooltip>
                        );
                      })}
                      {dayHolidays.length > 3 && (
                        <Typography
                          variant="caption"
                          sx={{
                            color: "text.secondary",
                            fontSize: "0.5625rem",
                            textAlign: "center",
                            mt: 0.25,
                          }}
                        >
                          +{dayHolidays.length - 3}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}
      </Card>
    </PageShell>
  );
}

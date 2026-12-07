import { useMemo } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Box, useMediaQuery, useTheme } from "@mui/material";
import { lighten } from "@mui/material/styles";

import { useTranslation } from "../../../app/i18n";
import { formatPercent } from "../utils/format";
import type { AttendanceTrendDto } from "../../attendance/types/attendance.types";

interface AttendanceTrendChartProps {
  data: AttendanceTrendDto[];
  totalEmployees?: number | null;
}

function parseIsoDate(isoDate: string): Date | null {
  const [datePart] = isoDate.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  if (!year || !month || !day) return null;
  const parsed = new Date(year, month - 1, day);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatAxisDate(
  isoDate: string,
  locale: string,
  sameMonth: boolean,
): string {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) {
    return isoDate;
  }

  return parsed.toLocaleDateString(
    locale,
    sameMonth ? { day: "numeric" } : { month: "short", day: "numeric" },
  );
}

function formatTooltipDate(isoDate: string, locale: string): string {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) {
    return isoDate;
  }

  return parsed.toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function AttendanceTrendChart({
  data,
  totalEmployees,
}: AttendanceTrendChartProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const seriesColor = (main: string) => (isDark ? lighten(main, 0.4) : main);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { t, language } = useTranslation();
  const locale = language === "ar" ? "ar-EG-u-nu-latn" : "en-GB";

  const sameMonth = useMemo(() => {
    if (data.length === 0) return false;
    const monthPrefix = data[0].date.split("T")[0].slice(0, 7);
    return data.every(
      (row) => row.date.split("T")[0].slice(0, 7) === monthPrefix,
    );
  }, [data]);

  const chartData = useMemo(
    () =>
      data.map((row) => {
        const rate =
          typeof totalEmployees === "number" && totalEmployees > 0
            ? Math.round((row.present / totalEmployees) * 100)
            : null;

        return {
          date: row.date,
          label: formatAxisDate(row.date, locale, sameMonth),
          present: row.present,
          absent: row.absent,
          onLeave: row.onLeave,
          rate,
        };
      }),
    [data, locale, sameMonth, totalEmployees],
  );

  const gridColor = theme.palette.divider;
  const textColor = theme.palette.text.secondary;
  const summary = `${t("dashboard.attendance.trend")}: ${t(
    "dashboard.attendance.attendanceRate",
  )} ${t("dashboard.attendance.present")} / ${t("dashboard.attendance.absent")}`;

  return (
    <Box
      sx={{ width: "100%", height: 300 }}
      role="img"
      aria-label={summary}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 5, right: 0, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: textColor }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={24}
          />
          <YAxis
            yAxisId="count"
            tick={{ fontSize: 11, fill: textColor }}
            tickLine={false}
            axisLine={false}
            width={48}
            allowDecimals={false}
          />
          <YAxis
            yAxisId="rate"
            orientation="right"
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: textColor }}
            tickLine={false}
            axisLine={false}
            width={36}
            tickFormatter={(value: number) => formatPercent(value)}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: theme.palette.background.paper,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 8,
              fontSize: 12,
              boxShadow: isDark
                ? "0 4px 12px rgba(0,0,0,0.4)"
                : "0 4px 12px rgba(0,0,0,0.1)",
            }}
            labelStyle={{ fontWeight: 600, marginBottom: 4 }}
            labelFormatter={(_, payload) => {
              const date = payload?.[0]?.payload?.date;
              return date ? formatTooltipDate(date, locale) : "";
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
          <Bar
            yAxisId="count"
            dataKey="present"
            name={t("dashboard.attendance.present")}
            fill={seriesColor(theme.palette.success.main)}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
            isAnimationActive={!reduceMotion}
          />
          <Bar
            yAxisId="count"
            dataKey="absent"
            name={t("dashboard.attendance.absent")}
            fill={seriesColor(theme.palette.error.main)}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
            isAnimationActive={!reduceMotion}
          />
          <Line
            yAxisId="rate"
            type="monotone"
            dataKey="rate"
            name={t("dashboard.attendance.attendanceRate")}
            stroke={seriesColor(theme.palette.primary.main)}
            strokeWidth={2.5}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
            isAnimationActive={!reduceMotion}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </Box>
  );
}

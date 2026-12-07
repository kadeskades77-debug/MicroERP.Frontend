import { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Box, Button, Typography, useMediaQuery, useTheme } from "@mui/material";
import { alpha, lighten } from "@mui/material/styles";
import { useTranslation } from "../../../app/i18n";
import { primitives } from "../../../app/theme/tokens";
import type { WorkforceHistoryItem } from "../../workforce-history/types/workforceHistory.types";

type TimePeriod = "3m" | "6m" | "12m" | "all";

const PERIOD_MONTHS: Record<TimePeriod, number> = {
  "3m": 3,
  "6m": 6,
  "12m": 12,
  "all": 0,
};

interface WorkforceOverviewChartProps {
  data: WorkforceHistoryItem[];
  totalEmployees: number | null;
  title?: string;
  subtitle?: string;
  emptyLabel?: string;
}

export function WorkforceOverviewChart({
  data,
  totalEmployees,
  title,
  subtitle,
  emptyLabel,
}: WorkforceOverviewChartProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { t, language } = useTranslation();
  const [period, setPeriod] = useState<TimePeriod>("12m");

  const chartTitle = title ?? t("dashboard.workforce.overviewTitle");
  const chartSubtitle = subtitle ?? t("dashboard.kpi.totalEmployees");
  const chartEmptyLabel = emptyLabel ?? t("dashboard.workforce.noData");
  const periodLabels: Record<TimePeriod, string> = {
    "3m": t("dashboard.workforce.periodMonths", { count: "3" }),
    "6m": t("dashboard.workforce.periodMonths", { count: "6" }),
    "12m": t("dashboard.workforce.periodMonths", { count: "12" }),
    "all": t("common.all"),
  };
  const monthLocale = language === "ar" ? "ar-EG-u-nu-latn" : "en-GB";

  const chartData = useMemo(() => {
    const formatMonth = (year: number, month: number) =>
      new Date(year, month - 1, 1).toLocaleDateString(monthLocale, {
        month: "short",
        year: "numeric",
      });

    if (!data || data.length === 0) return [];

    const sorted = [...data].sort(
      (a, b) => a.year - b.year || a.month - b.month,
    );

    if (period === "all") {
      return sorted.map((d) => ({
        label: formatMonth(d.year, d.month),
        employeeCount: d.employeeCount,
        sortKey: d.year * 100 + d.month,
      }));
    }

    const monthsToKeep = PERIOD_MONTHS[period];
    const latest = sorted[sorted.length - 1];
    const cutoffYear = latest.year;
    const cutoffMonth = latest.month - monthsToKeep + 1;
    const cutoffKey = (cutoffYear + (cutoffMonth <= 0 ? -1 : 0)) * 100 + (cutoffMonth <= 0 ? 12 + cutoffMonth : cutoffMonth);

    return sorted
      .filter((d) => d.year * 100 + d.month >= cutoffKey)
      .map((d) => ({
        label: formatMonth(d.year, d.month),
        employeeCount: d.employeeCount,
        sortKey: d.year * 100 + d.month,
      }));
  }, [data, period, monthLocale]);

  const trend = useMemo(() => {
    if (chartData.length < 2) return null;
    const first = chartData[0].employeeCount;
    const last = chartData[chartData.length - 1].employeeCount;
    if (first === 0) return null;
    const pct = ((last - first) / first) * 100;
    return { value: Math.abs(pct), direction: pct >= 0 ? ("up" as const) : ("down" as const) };
  }, [chartData]);

  const gridColor = theme.palette.divider;
  const textColor = theme.palette.text.secondary;
  // Dark-mode lift for the primary series so the stroke meets 3:1 against the
  // dark card surface (same convention as Attendance/Payroll trend charts).
  const seriesColor = (main: string) => (isDark ? lighten(main, 0.4) : main);
  const workforceColor = seriesColor(theme.palette.primary.main);

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 1 }}>
        <Box>
          <Typography
            variant="h6"
            component="h3"
            sx={{ fontWeight: 600, fontSize: "1rem" }}
          >
            {chartTitle}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.8125rem" }}>
            {chartSubtitle}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 0.5 }}>
          {(["3m", "6m", "12m", "all"] as TimePeriod[]).map((p) => (
            <Button
              key={p}
              size="small"
              onClick={() => setPeriod(p)}
              aria-pressed={period === p}
              sx={{
                minWidth: "auto",
                px: 1.5,
                py: 0.5,
                fontSize: "0.75rem",
                fontWeight: period === p ? 600 : 400,
                // D5: selected caption on the dark alpha-tint chip needs a
                // stronger lift than accent()'s 0.4 (2.11:1 → 5.74:1 at 0.5).
                color:
                  period === p
                    ? isDark
                      ? lighten(theme.palette.primary.main, 0.5)
                      : "primary.main"
                    : "text.secondary",
                bgcolor: period === p ? (isDark ? alpha(theme.palette.primary.main, 0.15) : "primary.light") : "transparent",
                borderRadius: 1.5,
                textTransform: "none",
                "&:hover": {
                  bgcolor: period === p
                    ? (isDark ? alpha(theme.palette.primary.main, 0.2) : "primary.light")
                    : (isDark ? alpha(theme.palette.common.white, 0.05) : alpha(theme.palette.common.black, 0.04)),
                },
              }}
            >
              {periodLabels[p]}
            </Button>
          ))}
        </Box>
      </Box>

      <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, mb: 2 }}>
        <Typography
          variant="h4"
          component="div"
          sx={{ fontWeight: 700, fontSize: "1.5rem" }}
        >
          {totalEmployees ?? "\u2014"}
        </Typography>
        {trend && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: trend.direction === "up" ? "success.main" : "error.main",
                fontSize: "0.8125rem",
              }}
            >
              {trend.direction === "up" ? "\u2191" : "\u2193"} {trend.value.toFixed(1)}%
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.8125rem" }}>
              {periodLabels[period]}
            </Typography>
          </Box>
        )}
      </Box>

      <Box
        sx={{ width: "100%", height: 280 }}
        {...(chartData.length > 0
          ? {
              role: "img",
              "aria-label":
                totalEmployees === null
                  ? `${chartTitle} — ${chartSubtitle}`
                  : `${chartTitle} — ${chartSubtitle}: ${totalEmployees}`,
            }
          : {})}
      >
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="workforceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={workforceColor} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={workforceColor} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: textColor }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 11, fill: textColor }}
                tickLine={false}
                axisLine={false}
                width={40}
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
                formatter={(value: number) => [value, t("navigation.employees")]}
                labelFormatter={(label: string) => label}
              />
              <Area
                type="monotone"
                dataKey="employeeCount"
                stroke={workforceColor}
                strokeWidth={2.5}
                fill="url(#workforceGradient)"
                dot={false}
                activeDot={{
                  r: 5,
                  fill: workforceColor,
                  stroke: isDark ? primitives.slate[950] : primitives.white,
                  strokeWidth: 2,
                }}
                isAnimationActive={!reduceMotion}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
            <Typography variant="body2" color="text.secondary">
              {chartEmptyLabel}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

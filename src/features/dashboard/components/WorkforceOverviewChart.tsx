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
import { Box, Button, Typography, useTheme } from "@mui/material";
import type { WorkforceHistoryItem } from "../../workforce-history/types/workforceHistory.types";

type TimePeriod = "3m" | "6m" | "12m" | "all";

const PERIOD_LABELS: Record<TimePeriod, string> = {
  "3m": "3 months",
  "6m": "6 months",
  "12m": "12 months",
  "all": "All",
};

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

interface WorkforceOverviewChartProps {
  data: WorkforceHistoryItem[];
  totalEmployees: number;
}

export function WorkforceOverviewChart({ data, totalEmployees }: WorkforceOverviewChartProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [period, setPeriod] = useState<TimePeriod>("12m");

  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const sorted = [...data].sort(
      (a, b) => a.year - b.year || a.month - b.month,
    );

    if (period === "all") {
      return sorted.map((d) => ({
        label: `${MONTH_NAMES[d.month - 1]} ${d.year}`,
        employeeCount: d.employeeCount,
        sortKey: d.year * 100 + d.month,
      }));
    }

    const monthsToKeep = period === "3m" ? 3 : period === "6m" ? 6 : 12;
    const latest = sorted[sorted.length - 1];
    const cutoffYear = latest.year;
    const cutoffMonth = latest.month - monthsToKeep + 1;
    const cutoffKey = (cutoffYear + (cutoffMonth <= 0 ? -1 : 0)) * 100 + (cutoffMonth <= 0 ? 12 + cutoffMonth : cutoffMonth);

    return sorted
      .filter((d) => d.year * 100 + d.month >= cutoffKey)
      .map((d) => ({
        label: `${MONTH_NAMES[d.month - 1]} ${d.year}`,
        employeeCount: d.employeeCount,
        sortKey: d.year * 100 + d.month,
      }));
  }, [data, period]);

  const trend = useMemo(() => {
    if (chartData.length < 2) return null;
    const first = chartData[0].employeeCount;
    const last = chartData[chartData.length - 1].employeeCount;
    if (first === 0) return null;
    const pct = ((last - first) / first) * 100;
    return { value: Math.abs(pct), direction: pct >= 0 ? ("up" as const) : ("down" as const) };
  }, [chartData]);

  const gridColor = isDark ? "#1E293B" : "#E2E8F0";
  const textColor = isDark ? "#94A3B8" : "#64748B";

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 1 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "1rem" }}>
            Workforce Overview
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.8125rem" }}>
            Total Employees
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 0.5 }}>
          {(["3m", "6m", "12m", "all"] as TimePeriod[]).map((p) => (
            <Button
              key={p}
              size="small"
              onClick={() => setPeriod(p)}
              sx={{
                minWidth: "auto",
                px: 1.5,
                py: 0.5,
                fontSize: "0.75rem",
                fontWeight: period === p ? 600 : 400,
                color: period === p ? "primary.main" : "text.secondary",
                bgcolor: period === p ? (isDark ? "rgba(79,70,229,0.15)" : "primary.light") : "transparent",
                borderRadius: 1.5,
                textTransform: "none",
                "&:hover": {
                  bgcolor: period === p
                    ? (isDark ? "rgba(79,70,229,0.2)" : "primary.light")
                    : (isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"),
                },
              }}
            >
              {PERIOD_LABELS[p]}
            </Button>
          ))}
        </Box>
      </Box>

      <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, mb: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, fontSize: "1.5rem" }}>
          {totalEmployees}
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
              {trend.direction === "up" ? "↑" : "↓"} {trend.value.toFixed(1)}%
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.8125rem" }}>
              {PERIOD_LABELS[period]}
            </Typography>
          </Box>
        )}
      </Box>

      <Box sx={{ width: "100%", height: 280 }}>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="workforceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={theme.palette.primary.main} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={theme.palette.primary.main} stopOpacity={0.02} />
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
                  backgroundColor: isDark ? "#1E293B" : "#ffffff",
                  border: `1px solid ${isDark ? "#334155" : "#E2E8F0"}`,
                  borderRadius: 8,
                  fontSize: 12,
                  boxShadow: isDark
                    ? "0 4px 12px rgba(0,0,0,0.4)"
                    : "0 4px 12px rgba(0,0,0,0.1)",
                }}
                labelStyle={{ fontWeight: 600, marginBottom: 4 }}
                formatter={(value: number) => [value, "Employees"]}
                labelFormatter={(label: string) => label}
              />
              <Area
                type="monotone"
                dataKey="employeeCount"
                stroke={theme.palette.primary.main}
                strokeWidth={2.5}
                fill="url(#workforceGradient)"
                dot={false}
                activeDot={{
                  r: 5,
                  fill: theme.palette.primary.main,
                  stroke: isDark ? "#0B1120" : "#ffffff",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
            <Typography variant="body2" color="text.secondary">
              No workforce data available
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

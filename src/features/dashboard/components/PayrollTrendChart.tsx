import { useMemo } from "react";
import {
  Bar,
  CartesianGrid,
  Legend,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import { lighten } from "@mui/material/styles";

import { useTranslation } from "../../../app/i18n";
import { chartTokens } from "../../../app/theme/tokens";
import { formatCompactNumber } from "../utils/format";
import { formatRecruitmentNumber } from "../../recruitment/utils/format";
import type { PayrollTrendDto } from "../../payroll/types/payroll.types";

interface PayrollTrendChartProps {
  data: PayrollTrendDto[];
  emptyMessage?: string;
}

function formatAxisAmount(
  value: number,
  language: "en" | "ar",
): string {
  if (Math.abs(value) >= 1_000) {
    return formatCompactNumber(value, language);
  }
  return String(value);
}

export function PayrollTrendChart({ data, emptyMessage }: PayrollTrendChartProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const seriesColor = (main: string) => (isDark ? lighten(main, 0.4) : main);
  // Light: info main 2.77:1 < 3:1 on the white card -> seriesLight.info (sky-600) 4.10:1, SC 1.4.11; dark unchanged.
  const seriesInfo = isDark ? seriesColor(theme.palette.info.main) : chartTokens.seriesLight.info;
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { t, language } = useTranslation();

  const chartData = useMemo(
    () =>
      data.map((row) => ({
        period: row.period,
        gross: row.totalGrossSalary,
        net: row.totalNetSalary,
        deductions: row.totalDeductions,
      })),
    [data],
  );

  const gridColor = theme.palette.divider;
  const textColor = theme.palette.text.secondary;
  const summary = `${t("dashboard.payroll.trendTitle")}: ${t(
    "dashboard.payroll.totalGrossSalary",
  )} / ${t("dashboard.payroll.totalNetSalary")} / ${t(
    "dashboard.payroll.totalDeductions",
  )}`;

  if (data.length === 0) {
    return (
      <Box
        sx={{
          width: "100%",
          height: 300,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          px: 2,
        }}
        role="status"
      >
        <Typography variant="body2" color="text.secondary">
          {emptyMessage}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{ width: "100%", height: 300 }}
      role="img"
      aria-label={summary}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="period"
            tick={{ fontSize: 11, fill: textColor }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={16}
          />
          <YAxis
            tick={{ fontSize: 11, fill: textColor }}
            tickLine={false}
            axisLine={false}
            width={52}
            tickFormatter={(value: number) => formatAxisAmount(value, language)}
          />
          <Tooltip
            formatter={(value: number) => formatRecruitmentNumber(value, language)}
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
          />
          <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
          <Bar
            dataKey="gross"
            name={t("dashboard.payroll.totalGrossSalary")}
            fill={seriesInfo}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
            isAnimationActive={!reduceMotion}
          />
          <Bar
            dataKey="net"
            name={t("dashboard.payroll.totalNetSalary")}
            fill={seriesColor(theme.palette.success.main)}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
            isAnimationActive={!reduceMotion}
          />
          <Line
            type="monotone"
            dataKey="deductions"
            name={t("dashboard.payroll.totalDeductions")}
            stroke={seriesColor(theme.palette.error.main)}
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

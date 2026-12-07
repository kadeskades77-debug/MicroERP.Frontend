import { useMemo } from "react";
import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import { lighten } from "@mui/material/styles";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatTopLowScore } from "./topLowExport";
import { useTopLowTranslation } from "./topLowTranslations";
import type { TopLowRankingItem } from "./types";

interface TopLowChartProps {
  rows: TopLowRankingItem[];
  /** Visible chart title (also used as accessible name). */
  title: string;
  variant: "top" | "low";
  onOpenItem: (item: TopLowRankingItem) => void;
}

type ChartDatum = TopLowRankingItem & { label: string };

interface ChartTooltipProps {
  t: (key: string, params?: Record<string, string>) => string;
  active?: boolean;
  payload?: Array<{ payload?: ChartDatum }>;
}

function ChartTooltip({ t, active, payload }: ChartTooltipProps) {
  const datum = payload?.[0]?.payload;
  if (!active || !datum) {
    return null;
  }

  return (
    <Box
      sx={{
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        px: 1.5,
        py: 1,
        boxShadow: 2,
      }}
    >
      <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
        {t("chart.rankLabel", { rank: String(datum.rank) })}
      </Typography>
      <Typography variant="body2">{datum.employeeName}</Typography>
      <Typography variant="body2">
        {t("chart.tooltipScore", { score: formatTopLowScore(datum.score) })}
      </Typography>
    </Box>
  );
}

export function TopLowChart({
  rows,
  title,
  variant,
  onOpenItem,
}: TopLowChartProps) {
  const theme = useTheme();
  const { t } = useTopLowTranslation();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isDark = theme.palette.mode === "dark";

  const data = useMemo<ChartDatum[]>(
    () =>
      rows.map((row) => ({
        ...row,
        label: `#${row.rank} ${row.employeeName}`,
      })),
    [rows],
  );

  const baseColor =
    variant === "top"
      ? theme.palette.primary.main
      : theme.palette.warning.main;
  const fill = isDark ? lighten(baseColor, 0.35) : baseColor;

  const chartHeight = Math.max(240, data.length * 48 + 56);

  // Called directly by recharts (not as a React component) — keep it hook-free.
  const renderBar = (rawProps: unknown) => {
    const props = rawProps as Record<string, unknown>;
    const datum = props.payload as ChartDatum | undefined;
    const x = Number(props.x ?? 0);
    const y = Number(props.y ?? 0);
    const width = Math.max(0, Number(props.width ?? 0));
    const height = Number(props.height ?? 0);

    if (!datum) {
      return <g />;
    }

    return (
      <g
        className="toplow-bar"
        tabIndex={0}
        role="button"
        aria-label={t("chart.barAria", {
          rank: String(datum.rank),
          name: datum.employeeName,
          score: formatTopLowScore(datum.score),
        })}
        onClick={() => onOpenItem(datum)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpenItem(datum);
          }
        }}
        style={{ cursor: "pointer" }}
      >
        <rect x={x} y={y} width={width} height={height} rx={4} fill={fill} />
      </g>
    );
  };

  return (
    <Box
      sx={{
        width: "100%",
        "& .toplow-bar:focus-visible": {
          outline: "2px solid",
          outlineOffset: 2,
          outlineColor: "primary.main",
        },
      }}
    >
      <Box
        role="group"
        aria-label={t("chart.regionAria", { title })}
        sx={{ width: "100%" }}
      >
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 8, right: 24, bottom: 8, left: 8 }}
            barCategoryGap={12}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
            <XAxis
              type="number"
              domain={[0, "auto"]}
              allowDecimals={true}
              tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
              label={{
                value: t("chart.scoreAxis"),
                position: "insideBottom",
                offset: -6,
                fontSize: 12,
                fill: theme.palette.text.secondary,
              }}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={190}
              tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
            />
            <Tooltip
              cursor={{ fill: theme.palette.action.hover }}
              content={<ChartTooltip t={t} />}
            />
            <Bar
              dataKey="score"
              shape={renderBar}
              isAnimationActive={!reduceMotion}
            />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
}

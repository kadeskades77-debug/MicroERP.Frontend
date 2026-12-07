import { useMemo, useState, type ComponentProps } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Sector } from "recharts";
import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useTranslation } from "../../../app/i18n";
import { chartTokens } from "../../../app/theme/tokens";
import { formatPercent } from "../utils/format";

const DEPARTMENT_COLORS = chartTokens.palette;

/* WCAG 1.4.11 non-text contrast (3:1 vs adjacent background), per mode.
 * Dark: on the dark card (#1E293B) indigo-600 #4F46E5 is 2.33:1 and
 * yellow-700 #A16207 is 2.97:1 (the other 8 pass there); dark mode
 * substitutes locally lightened, hue-identical steps of just those two
 * entries (3.87:1 / 3.93:1 on the card) so slices and legend swatches
 * stay in sync — source remains chartTokens.palette. Light: on the white
 * card (#FFFFFF) sky-500 2.77:1, emerald-500 2.54:1 and amber-500
 * 2.15:1 fall below 3:1; chartTokens.paletteLight replaces those three
 * entries in place with same-hue steps sky-600 4.10:1, emerald-600
 * 3.77:1 and amber-600 3.19:1 — the other 7 entries are byte-identical
 * to chartTokens.palette. */
const DEPARTMENT_COLORS_DARK: readonly string[] = [
  "#7B74EC", // indigo-600 lighten(0.25): 2.33 -> 3.87:1 on #1E293B
  ...DEPARTMENT_COLORS.slice(1, 9),
  "#AF7A2C", // yellow-700 lighten(0.15): 2.97 -> 3.93:1 on #1E293B
];

export interface DepartmentDistributionItem {
  name: string;
  value: number;
}

interface DepartmentDistributionChartProps {
  items: DepartmentDistributionItem[];
  title?: string;
  centerLabel?: string;
}

type PieSector = NonNullable<ComponentProps<typeof Pie>["sectors"]>[number];

function renderActiveShape(props: PieSector) {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius = 0,
    startAngle,
    endAngle,
    fill,
  } = props;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 4}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
    </g>
  );
}

export function DepartmentDistributionChart({
  items,
  title,
  centerLabel,
}: DepartmentDistributionChartProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);

  const palette = isDark ? DEPARTMENT_COLORS_DARK : chartTokens.paletteLight;

  const chartCenterLabel = centerLabel ?? t("dashboard.kpi.totalEmployees");

  const chartData = useMemo(() => {
    if (!items || items.length === 0) return [];

    return [...items]
      .map((item) => ({
        name: item.name,
        value: item.value,
      }))
      .sort((a, b) => b.value - a.value);
  }, [items]);

  const totalEmployees = useMemo(
    () => chartData.reduce((sum, d) => sum + d.value, 0),
    [chartData],
  );

  const textColor = theme.palette.text.secondary;
  const bgColor = theme.palette.background.paper;

  return (
    <Box sx={{ width: "100%" }}>
      {title && (
        <Typography
          variant="h6"
          component="h3"
          sx={{ fontWeight: 600, fontSize: "1rem", mb: 2 }}
        >
          {title}
        </Typography>
      )}

      <Box sx={{ display: "flex", alignItems: "center", gap: 3, flexDirection: { xs: "column", sm: "row" } }}>
        <Box
          role="figure"
          aria-label={t("dashboard.workforce.departmentDistribution")}
          sx={{ width: { xs: 180, sm: 200 }, height: { xs: 180, sm: 200 }, flexShrink: 0, position: "relative" }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius="55%"
                outerRadius="80%"
                dataKey="value"
                paddingAngle={2}
                isAnimationActive={!reduceMotion}
                activeIndex={activeIndex}
                activeShape={renderActiveShape}
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(undefined)}
              >
                {chartData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={palette[index % palette.length]}
                    stroke={bgColor}
                    strokeWidth={2}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              textAlign: "center",
              pointerEvents: "none",
            }}
          >
            <Typography
              variant="h5"
              component="div"
              sx={{ fontWeight: 700, lineHeight: 1.2, fontSize: "1.375rem" }}
            >
              {totalEmployees}
            </Typography>
            <Typography variant="caption" sx={{ color: textColor, fontSize: "0.6875rem" }}>
              {chartCenterLabel}
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            // D-4: multi-column grid instead of a single flex column — with
            // many departments (up to ~25) the vertical list pushed the card
            // to ~965px (desktop) / ~1169px (mobile), far past the loading
            // skeleton. auto-fill keeps every row, wraps into columns on
            // wider widths, and flows RTL correctly; no nested scrolling.
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(auto-fill, minmax(140px, 1fr))",
              sm: "repeat(auto-fill, minmax(160px, 1fr))",
            },
            gap: 1,
            flex: 1,
            minWidth: 0,
            width: "100%",
          }}
        >
          {chartData.map((entry, index) => {
            const percent = totalEmployees > 0 ? (entry.value / totalEmployees) * 100 : 0;
            return (
              <Box
                key={entry.name}
                component="button"
                type="button"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                  width: "100%",
                  border: "none",
                  font: "inherit",
                  textAlign: "start",
                  color: "inherit",
                  cursor: "pointer",
                  bgcolor: activeIndex === index ? (isDark ? alpha(theme.palette.common.white, 0.05) : alpha(theme.palette.common.black, 0.02)) : "transparent",
                  transition: "background-color 0.15s",
                  "&:hover": {
                    bgcolor: isDark ? alpha(theme.palette.common.white, 0.05) : alpha(theme.palette.common.black, 0.02),
                  },
                  "&:focus-visible": {
                    outlineStyle: "solid",
                    outlineWidth: 2,
                    outlineOffset: 2,
                    outlineColor: "primary.main",
                  },
                }}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(undefined)}
                onFocus={() => setActiveIndex(index)}
                onBlur={() => setActiveIndex(undefined)}
              >
                <Box
                  component="span"
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    bgcolor: palette[index % palette.length],
                    flexShrink: 0,
                  }}
                />
                <Typography
                  component="span"
                  variant="body2"
                  title={entry.name}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    fontSize: "0.8125rem",
                  }}
                >
                  {entry.name}
                </Typography>
                <Typography component="span" variant="body2" sx={{ fontWeight: 600, fontSize: "0.8125rem", flexShrink: 0 }}>
                  {formatPercent(percent)}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}

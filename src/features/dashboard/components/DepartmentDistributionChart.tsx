import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Sector } from "recharts";
import { Box, Typography, useTheme } from "@mui/material";
import { useState } from "react";
import type { DepartmentAttendanceDashboardDto } from "../../attendance/types/attendance.types";

const DEPARTMENT_COLORS = [
  "#6366F1",
  "#06B6D4",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#14B8A6",
  "#F97316",
  "#EF4444",
  "#64748B",
];

interface DepartmentDistributionChartProps {
  departments: DepartmentAttendanceDashboardDto[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function renderActiveShape(props: any) {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius,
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

export function DepartmentDistributionChart({ departments }: DepartmentDistributionChartProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);

  const chartData = useMemo(() => {
    if (!departments || departments.length === 0) return [];

    return departments
      .map((dept) => ({
        name: dept.departmentName,
        value: dept.totalEmployees,
      }))
      .sort((a, b) => b.value - a.value);
  }, [departments]);

  const totalEmployees = useMemo(
    () => chartData.reduce((sum, d) => sum + d.value, 0),
    [chartData],
  );

  const textColor = isDark ? "#94A3B8" : "#64748B";
  const bgColor = isDark ? "#0B1120" : "#ffffff";

  return (
    <Box sx={{ width: "100%" }}>
      <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "1rem", mb: 2 }}>
        Department Distribution
      </Typography>

      <Box sx={{ display: "flex", alignItems: "center", gap: 3, flexDirection: { xs: "column", sm: "row" } }}>
        <Box sx={{ width: { xs: 180, sm: 200 }, height: { xs: 180, sm: 200 }, flexShrink: 0, position: "relative" }}>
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
                activeIndex={activeIndex}
                activeShape={renderActiveShape}
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(undefined)}
              >
                {chartData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={DEPARTMENT_COLORS[index % DEPARTMENT_COLORS.length]}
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
            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2, fontSize: "1.375rem" }}>
              {totalEmployees}
            </Typography>
            <Typography variant="caption" sx={{ color: textColor, fontSize: "0.6875rem" }}>
              Employees
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, flex: 1, minWidth: 0 }}>
          {chartData.map((entry, index) => {
            const percent = totalEmployees > 0 ? (entry.value / totalEmployees) * 100 : 0;
            return (
              <Box
                key={entry.name}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                  cursor: "pointer",
                  bgcolor: activeIndex === index ? (isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)") : "transparent",
                  transition: "background-color 0.15s",
                  "&:hover": {
                    bgcolor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.02)",
                  },
                }}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(undefined)}
              >
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    bgcolor: DEPARTMENT_COLORS[index % DEPARTMENT_COLORS.length],
                    flexShrink: 0,
                  }}
                />
                <Typography
                  variant="body2"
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
                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.8125rem", flexShrink: 0 }}>
                  {Math.round(percent)}%
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}

import { useMemo, useState } from "react";

import TrendingUp from "@mui/icons-material/TrendingUp";
import {
  Box,
  Button,
  Card,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
} from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { useDepartmentLookup } from "../../../employee/hooks/useDepartmentLookup";
import { usePayrollTrend } from "../../hooks/usePayrollTrend";
import { buildYearRange } from "../../../../utils/buildYearRange";
import { formatCurrency } from "../../utils/payrollUtils";

export function PayrollTrendReportPage() {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);

  const years = useMemo(() => buildYearRange(), []);
  const { data: departmentData } = useDepartmentLookup();
  const departments = departmentData?.data ?? [];

  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState<string>(String(currentYear));
  const [departmentId, setDepartmentId] = useState<string>("");

  const [appliedYear, setAppliedYear] = useState<number>(currentYear);
  const [appliedDepartmentId, setAppliedDepartmentId] = useState<number | undefined>(undefined);

  const filter = useMemo(
    () => ({
      year: appliedYear,
      departmentId: appliedDepartmentId,
    }),
    [appliedYear, appliedDepartmentId],
  );

  const { data, isLoading, isError, error: errorObj } = usePayrollTrend(filter);
  const items = data?.data ?? [];

  function handleApplyFilters() {
    setAppliedYear(year ? Number(year) : currentYear);
    setAppliedDepartmentId(departmentId ? Number(departmentId) : undefined);
  }

  function handleResetFilters() {
    setYear(String(currentYear));
    setDepartmentId("");
    setAppliedYear(currentYear);
    setAppliedDepartmentId(undefined);
  }

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("payrollReports.trendTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollReports.title") },
            { label: t("payrollReports.trendTitle") },
          ]}
        />
        <EmptyState title={t("common.accessDenied")} description={t("common.noPermission")} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("payrollReports.trendTitle")}
        subtitle={t("payrollReports.trendDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollReports.title") },
          { label: t("payrollReports.trendTitle") },
        ]}
      />

      {/* ── Filters ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3, mb: 2 }}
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
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{t("payrollReports.year")}</InputLabel>
            <Select
              value={year}
              label={t("payrollReports.year")}
              onChange={(e) => setYear(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              {years.map((y) => (
                <MenuItem key={y} value={String(y)}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("payroll.department")}</InputLabel>
            <Select
              value={departmentId}
              label={t("payroll.department")}
              onChange={(e) => setDepartmentId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {departments.map((d) => (
                <MenuItem key={d.value} value={d.value}>
                  {d.text}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box sx={{ display: "flex", gap: 1, ml: { xs: 0, sm: "auto" } }}>
            <Button
              variant="outlined"
              size="small"
              onClick={handleResetFilters}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("common.clear")}
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={handleApplyFilters}
            >
              {t("common.apply")}
            </Button>
          </Box>
        </Box>
      </Card>

      {/* ── Chart ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        {isLoading && <LoadingSkeleton rows={5} columns={4} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={errorObj?.message ?? t("payroll.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && items.length === 0 && (
          <EmptyState
            icon={<TrendingUp sx={{ fontSize: "3rem" }} />}
            title={t("payrollReports.noData")}
            description={t("payrollReports.noDataDescription")}
          />
        )}

        {!isLoading && !isError && items.length > 0 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 3 }}>
              {t("payrollReports.trendChartTitle")}
            </Typography>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={items}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.08)" />
                <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(value: number) => formatCurrency(value, 0)} />
                <Tooltip formatter={(value: number) => formatCurrency(value, 0)} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="totalGrossSalary"
                  name={t("payroll.grossSalary")}
                  stroke="#1976d2"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="totalNetSalary"
                  name={t("payroll.netSalary")}
                  stroke="#2e7d32"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="totalDeductions"
                  name={t("payroll.totalDeductions")}
                  stroke="#d32f2f"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="totalOvertime"
                  name={t("payroll.totalOvertime")}
                  stroke="#ed6c02"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        )}
      </Card>
    </Box>
  );
}

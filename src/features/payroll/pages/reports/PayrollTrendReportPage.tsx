import { useMemo, useState } from "react";

import TrendingUp from "@mui/icons-material/TrendingUp";
import FileDownload from "@mui/icons-material/FileDownload";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import Refresh from "@mui/icons-material/Refresh";
import {
  Box,
  Button,
  Card,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { lighten } from "@mui/material/styles";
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
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { chartTokens } from "../../../../app/theme/tokens";
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell } from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { useDepartmentLookup } from "../../../employee/hooks/useDepartmentLookup";
import { getApiErrorMessage, getApiErrorMessageAsync } from "../../../../services/api/apiError";
import { getLookupFilterState, LookupFilterNotices } from "../../components/LookupFilterNotices";
import { usePayrollTrend } from "../../hooks/usePayrollTrend";
import { buildYearRange } from "../../../../utils/buildYearRange";
import { formatCurrency } from "../../utils/payrollUtils";
import {
  handleExportTrendExcel,
  handleExportTrendPdf,
} from "../../utils/exportPayrollReports";

export function PayrollTrendReportPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const seriesColor = (main: string) => (isDark ? lighten(main, 0.4) : main);
  // Light: info main 2.77:1 < 3:1 on the white card -> seriesLight.info (sky-600) 4.10:1, SC 1.4.11; dark unchanged.
  const seriesInfo = isDark ? seriesColor(theme.palette.info.main) : chartTokens.seriesLight.info;
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);
  const canViewDepartments = hasPermission(currentUser?.permissions, permissions.department.view);

  const years = useMemo(() => buildYearRange(), []);
  const departmentLookup = useDepartmentLookup();
  const departments = departmentLookup.data?.data ?? [];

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

  const { data, isLoading, isError, error: errorObj, refetch } = usePayrollTrend(filter, {
    enabled: canView,
  });
  const items = data?.data ?? [];

  const [exporting, setExporting] = useState(false);

  async function handleExportXlsx() {
    if (exporting || data === undefined) return;
    if (items.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportTrendExcel(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch (error) {
      showError(await getApiErrorMessageAsync(error, t("payrollReports.exportFailed")));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (exporting || data === undefined) return;
    if (items.length === 0) {
      showError(t("payrollReports.noRecordsForExport"));
      return;
    }
    setExporting(true);
    try {
      await handleExportTrendPdf(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch (error) {
      showError(await getApiErrorMessageAsync(error, t("payrollReports.exportFailed")));
    } finally {
      setExporting(false);
    }
  }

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
      <PageShell>
        <PageHeader
          title={t("payrollReports.trendTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollReports.title") },
            { label: t("payrollReports.trendTitle") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        title={t("payrollReports.trendTitle")}
        subtitle={t("payrollReports.trendDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollReports.title") },
          { label: t("payrollReports.trendTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Refresh />}
              onClick={() => void refetch()}
              disabled={isLoading}
              aria-label={t("common.refresh")}
            >
              {t("common.refresh")}
            </Button>
            <Button
              variant="outlined"
              size="small"
              aria-busy={exporting}
              startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
              onClick={handleExportXlsx}
              disabled={exporting || data === undefined}
            >
              {t("payrollReports.exportExcel")}
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="error"
              aria-busy={exporting}
              startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdf />}
              onClick={handleExportPdf}
              disabled={exporting || data === undefined}
            >
              {t("payrollReports.exportPdf")}
            </Button>
          </Box>
        }
      />

      {/* ── Filters ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3, mb: 2 }}
      >
        <FilterBar sx={{ alignItems: "center" }} label={t("payrollReports.trendTitle")} actions={
          <>
            <Button
              variant="outlined"
              size="small"
              onClick={handleResetFilters}
              sx={{ color: "text.secondary" }}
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
          </>
        }>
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
              {departmentLookup.isSuccess && departments.length === 0 && (
                <MenuItem disabled>{t("common.noData")}</MenuItem>
              )}
              {departments.map((d) => (
                <MenuItem key={d.value} value={d.value}>
                  {d.text}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

        </FilterBar>

        <LookupFilterNotices
          items={[
            {
              label: t("payroll.department"),
              state: getLookupFilterState(departmentLookup, canViewDepartments),
              onRetry: () => void departmentLookup.refetch(),
            },
          ]}
        />
      </Card>

      {/* ── Chart ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        {isLoading && <LoadingSkeleton rows={5} columns={4} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={getApiErrorMessage(errorObj, t("payroll.loadError"))}
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => void refetch()}
                  aria-label={t("common.refresh")}
                >
                  {t("common.refresh")}
                </Button>
              }
            />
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
            <Typography component="h2" variant="h6" sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 3 }}>
              {t("payrollReports.trendChartTitle")}
            </Typography>
            <Box role="img" aria-label={t("payrollReports.trendChartTitle")}>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={items}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                <XAxis dataKey="period" tick={{ fontSize: 12, fill: theme.palette.text.secondary }} />
                <YAxis tick={{ fontSize: 12, fill: theme.palette.text.secondary }} tickFormatter={(value: number) => formatCurrency(value, 0)} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, 0)}
                  contentStyle={{
                    backgroundColor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 8,
                    fontSize: 12,
                    boxShadow: isDark
                      ? "0 4px 12px rgba(0,0,0,0.4)"
                      : "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                  labelStyle={{ fontWeight: 600, marginBottom: 4, color: theme.palette.text.primary }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="totalGrossSalary"
                  name={t("payroll.grossSalary")}
                  stroke={seriesInfo}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  isAnimationActive={!reduceMotion}
                />
                <Line
                  type="monotone"
                  dataKey="totalNetSalary"
                  name={t("payroll.netSalary")}
                  stroke={seriesColor(theme.palette.success.main)}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  isAnimationActive={!reduceMotion}
                />
                <Line
                  type="monotone"
                  dataKey="totalDeductions"
                  name={t("payroll.totalDeductions")}
                  stroke={seriesColor(theme.palette.error.main)}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  isAnimationActive={!reduceMotion}
                />
                <Line
                  type="monotone"
                  dataKey="totalOvertime"
                  name={t("payroll.totalOvertime")}
                  stroke={seriesColor(theme.palette.warning.main)}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  isAnimationActive={!reduceMotion}
                />
              </LineChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        )}
      </Card>
    </PageShell>
  );
}

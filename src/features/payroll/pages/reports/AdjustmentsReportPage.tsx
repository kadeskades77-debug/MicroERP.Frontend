import { useMemo, useState } from "react";

import Receipt from "@mui/icons-material/Receipt";
import FileDownload from "@mui/icons-material/FileDownload";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import Search from "@mui/icons-material/Search";
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
} from "../../../../components";
import { useAuthStore } from "../../../auth/store/authStore";
import { useDepartmentLookup } from "../../../employee/hooks/useDepartmentLookup";
import { useEmployeeLookup } from "../../../employee/hooks/useEmployeeLookup";
import { usePayrollPeriods } from "../../hooks/usePayrollPeriods";
import { useAdjustmentReport } from "../../hooks/useAdjustmentReport";
import { formatCurrency } from "../../utils/payrollUtils";
import {
  handleExportAdjustmentsExcel,
  handleExportAdjustmentsPdf,
} from "../../utils/exportPayrollReports";

const TYPE_OPTIONS = [
  { value: "", labelKey: "common.all" },
  { value: "Bonus", labelKey: "payroll.adjustmentTypeBonus" },
  { value: "Deduction", labelKey: "payroll.adjustmentTypeDeduction" },
];

export function AdjustmentsReportPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);

  const { data: periodsData } = usePayrollPeriods();
  const periods = periodsData?.data ?? [];
  const { data: departmentData } = useDepartmentLookup();
  const departments = departmentData?.data ?? [];
  const { data: employeeData } = useEmployeeLookup();
  const employees = employeeData?.data ?? [];

  const [periodId, setPeriodId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [employeeId, setEmployeeId] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");

  const [appliedPeriodId, setAppliedPeriodId] = useState<number>(0);
  const [appliedDepartmentId, setAppliedDepartmentId] = useState<number | undefined>(undefined);
  const [appliedEmployeeId, setAppliedEmployeeId] = useState<number | undefined>(undefined);
  const [appliedType, setAppliedType] = useState<string | undefined>(undefined);

  const [exporting, setExporting] = useState(false);

  const filter = useMemo(
    () => ({
      payrollPeriodId: appliedPeriodId,
      departmentId: appliedDepartmentId,
      employeeId: appliedEmployeeId,
      type: appliedType,
    }),
    [appliedPeriodId, appliedDepartmentId, appliedEmployeeId, appliedType],
  );

  const { data, isLoading, isError, error: errorObj } = useAdjustmentReport(filter);
  const items = data?.data ?? [];

  function handleApplyFilters() {
    setAppliedPeriodId(periodId ? Number(periodId) : 0);
    setAppliedDepartmentId(departmentId ? Number(departmentId) : undefined);
    setAppliedEmployeeId(employeeId ? Number(employeeId) : undefined);
    setAppliedType(typeFilter || undefined);
  }

  function handleResetFilters() {
    setPeriodId("");
    setDepartmentId("");
    setEmployeeId("");
    setTypeFilter("");
    setAppliedPeriodId(0);
    setAppliedDepartmentId(undefined);
    setAppliedEmployeeId(undefined);
    setAppliedType(undefined);
  }

  async function handleExportXlsx() {
    if (exporting || appliedPeriodId === 0) return;
    setExporting(true);
    try {
      await handleExportAdjustmentsExcel(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch {
      showError(t("payrollReports.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (exporting || appliedPeriodId === 0) return;
    setExporting(true);
    try {
      await handleExportAdjustmentsPdf(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch {
      showError(t("payrollReports.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("payrollReports.adjustmentsTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollReports.title") },
            { label: t("payrollReports.adjustmentsTitle") },
          ]}
        />
        <EmptyState title={t("common.accessDenied")} description={t("common.noPermission")} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("payrollReports.adjustmentsTitle")}
        subtitle={t("payrollReports.adjustmentsDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollReports.title") },
          { label: t("payrollReports.adjustmentsTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
              onClick={handleExportXlsx}
              disabled={exporting || appliedPeriodId === 0 || items.length === 0}
            >
              {t("payrollReports.exportExcel")}
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="error"
              startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdf />}
              onClick={handleExportPdf}
              disabled={exporting || appliedPeriodId === 0 || items.length === 0}
            >
              PDF
            </Button>
          </Box>
        }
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
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("payroll.period")}</InputLabel>
            <Select
              value={periodId}
              label={t("payroll.period")}
              onChange={(e) => setPeriodId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {periods.map((p) => (
                <MenuItem key={p.id} value={String(p.id)}>
                  {p.startDate} - {p.endDate}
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

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("payroll.employee")}</InputLabel>
            <Select
              value={employeeId}
              label={t("payroll.employee")}
              onChange={(e) => setEmployeeId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {employees.map((emp) => (
                <MenuItem key={emp.value} value={emp.value}>
                  {emp.text}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{t("payrollReports.type")}</InputLabel>
            <Select
              value={typeFilter}
              label={t("payrollReports.type")}
              onChange={(e) => setTypeFilter(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              {TYPE_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {t(opt.labelKey)}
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
              startIcon={<Search />}
            >
              {t("common.apply")}
            </Button>
          </Box>
        </Box>
      </Card>

      {/* ── Table ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        {appliedPeriodId === 0 && (
          <Box sx={{ p: 3 }}>
            <EmptyState
              icon={<Receipt sx={{ fontSize: "3rem" }} />}
              title={t("payrollReports.selectPeriod")}
              description={t("payrollReports.selectPeriodDescription")}
            />
          </Box>
        )}

        {appliedPeriodId > 0 && isLoading && <LoadingSkeleton rows={5} columns={7} />}

        {appliedPeriodId > 0 && isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={errorObj?.message ?? t("payroll.loadError")} />
          </Box>
        )}

        {appliedPeriodId > 0 && !isLoading && !isError && items.length === 0 && (
          <EmptyState
            icon={<Receipt sx={{ fontSize: "3rem" }} />}
            title={t("payrollReports.noData")}
            description={t("payrollReports.noDataDescription")}
          />
        )}

        {appliedPeriodId > 0 && !isLoading && !isError && items.length > 0 && (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 700, sm: 1100 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("payroll.employee")}</TableCell>
                  <TableCell>{t("payroll.department")}</TableCell>
                  <TableCell>{t("payrollReports.adjustmentTitle")}</TableCell>
                  <TableCell>{t("payrollReports.type")}</TableCell>
                  <TableCell align="right">{t("payrollReports.amount")}</TableCell>
                  <TableCell>{t("payrollReports.salaryComponent")}</TableCell>
                  <TableCell>{t("payrollReports.period")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {item.employeeName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {item.departmentName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{item.title}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={item.type}
                        size="small"
                        variant="outlined"
                        color={item.type === "Bonus" ? "success" : "error"}
                        sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{
                          fontVariantNumeric: "tabular-nums",
                          color: item.type === "Bonus" ? "success.main" : "error.main",
                        }}
                      >
                        {item.type === "Bonus" ? "+" : "-"}{formatCurrency(item.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {item.salaryComponentName ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {item.periodName}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
}

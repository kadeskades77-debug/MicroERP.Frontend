import { useMemo, useState } from "react";

import History from "@mui/icons-material/History";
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
import { useNavigate } from "react-router-dom";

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
import { useEmployeeLookup } from "../../../employee/hooks/useEmployeeLookup";
import { useEmployeePayrollHistoryReport } from "../../hooks/useEmployeePayrollHistoryReport";
import { formatCurrency, PAYROLL_STATUS_KEYS, getPayrollStatusVariant } from "../../utils/payrollUtils";
import {
  handleExportEmployeePayrollHistoryExcel,
  handleExportEmployeePayrollHistoryPdf,
} from "../../utils/exportPayrollReports";

export function EmployeePayrollHistoryReportPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);

  const { data: employeeData } = useEmployeeLookup();
  const employees = employeeData?.data ?? [];

  const [employeeId, setEmployeeId] = useState<string>("");
  const [appliedEmployeeId, setAppliedEmployeeId] = useState<number>(0);

  const [exporting, setExporting] = useState(false);

  const filter = useMemo(
    () => ({
      employeeId: appliedEmployeeId,
    }),
    [appliedEmployeeId],
  );

  const { data, isLoading, isError, error: errorObj } = useEmployeePayrollHistoryReport(filter);
  const items = data?.data ?? [];

  function handleApplyFilters() {
    setAppliedEmployeeId(employeeId ? Number(employeeId) : 0);
  }

  function handleResetFilters() {
    setEmployeeId("");
    setAppliedEmployeeId(0);
  }

  async function handleExportXlsx() {
    if (exporting || appliedEmployeeId === 0) return;
    setExporting(true);
    try {
      await handleExportEmployeePayrollHistoryExcel(filter);
      showSuccess(t("payrollReports.exportSuccess"));
    } catch {
      showError(t("payrollReports.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (exporting || appliedEmployeeId === 0) return;
    setExporting(true);
    try {
      await handleExportEmployeePayrollHistoryPdf(filter);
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
          title={t("payrollReports.employeeHistoryTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payrollReports.title") },
            { label: t("payrollReports.employeeHistoryTitle") },
          ]}
        />
        <EmptyState title={t("common.accessDenied")} description={t("common.noPermission")} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("payrollReports.employeeHistoryTitle")}
        subtitle={t("payrollReports.employeeHistoryDescription")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollReports.title") },
          { label: t("payrollReports.employeeHistoryTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
              onClick={handleExportXlsx}
              disabled={exporting || appliedEmployeeId === 0 || items.length === 0}
            >
              {t("payrollReports.exportExcel")}
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="error"
              startIcon={exporting ? <CircularProgress size={16} /> : <PictureAsPdf />}
              onClick={handleExportPdf}
              disabled={exporting || appliedEmployeeId === 0 || items.length === 0}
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
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>{t("payroll.employee")}</InputLabel>
            <Select
              value={employeeId}
              label={t("payroll.employee")}
              onChange={(e) => setEmployeeId(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              {employees.map((emp) => (
                <MenuItem key={emp.value} value={emp.value}>
                  {emp.text}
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
        {appliedEmployeeId === 0 && (
          <Box sx={{ p: 3 }}>
            <EmptyState
              icon={<History sx={{ fontSize: "3rem" }} />}
              title={t("payrollReports.selectEmployee")}
              description={t("payrollReports.selectEmployeeDescription")}
            />
          </Box>
        )}

        {appliedEmployeeId > 0 && isLoading && <LoadingSkeleton rows={5} columns={8} />}

        {appliedEmployeeId > 0 && isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={errorObj?.message ?? t("payroll.loadError")} />
          </Box>
        )}

        {appliedEmployeeId > 0 && !isLoading && !isError && items.length === 0 && (
          <EmptyState
            icon={<History sx={{ fontSize: "3rem" }} />}
            title={t("payrollReports.noData")}
            description={t("payrollReports.noDataDescription")}
          />
        )}

        {appliedEmployeeId > 0 && !isLoading && !isError && items.length > 0 && (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: { xs: 700, sm: 1100 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("payroll.period")}</TableCell>
                  <TableCell>{t("payroll.department")}</TableCell>
                  <TableCell>{t("payrollReports.position")}</TableCell>
                  <TableCell align="right">{t("payroll.grossSalary")}</TableCell>
                  <TableCell align="right">{t("payroll.totalAllowances")}</TableCell>
                  <TableCell align="right">{t("payroll.totalOvertime")}</TableCell>
                  <TableCell align="right">{t("payroll.totalDeductions")}</TableCell>
                  <TableCell align="right">{t("payroll.netSalary")}</TableCell>
                  <TableCell>{t("payroll.status")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item) => (
                  <TableRow
                    key={item.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/payroll/${item.id}`)}
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {item.periodName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {item.departmentName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {item.positionName}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                        {formatCurrency(item.grossSalary)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums", color: "success.main" }}>
                        {formatCurrency(item.totalAllowances)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums", color: "info.main" }}>
                        {formatCurrency(item.totalOvertime)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums", color: "error.main" }}>
                        {formatCurrency(item.totalDeductions)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "primary.main" }}>
                        {formatCurrency(item.netSalary)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={t(PAYROLL_STATUS_KEYS[item.status] ?? "payroll.statusDraft")}
                        size="small"
                        color={getPayrollStatusVariant(item.status)}
                        variant="outlined"
                        sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                      />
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



import { useState } from "react";

import FileDownload from "@mui/icons-material/FileDownload";
import {
  Box,
  Button,
  Card,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { PageHeader } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import {
  EmployeeEvaluationStatus,
  EvaluationReportPeriod,
} from "../types/employeeEvaluation.types";
import type {
  DepartmentEvaluationExcelFilterDto,
  EmployeeEvaluationExcelFilterDto,
  EmployeeEvaluationHistoryExcelFilterDto,
  EmployeeMonthlyEvaluationExcelFilterDto,
} from "../types/employeeEvaluation.types";
import {
  handleExportAllEmployees,
  handleExportDepartment,
  handleExportEmployeeHistory,
  handleExportEmployeeMonthly,
} from "../utils/exportEvaluationReports";

const MONTHS = [
  "evaluation.month1", "evaluation.month2", "evaluation.month3",
  "evaluation.month4", "evaluation.month5", "evaluation.month6",
  "evaluation.month7", "evaluation.month8", "evaluation.month9",
  "evaluation.month10", "evaluation.month11", "evaluation.month12",
];

const QUARTER_LABELS = [
  "evaluationReports.quarter1",
  "evaluationReports.quarter2",
  "evaluationReports.quarter3",
  "evaluationReports.quarter4",
];

const HALF_YEAR_LABELS = [
  "evaluationReports.halfYear1",
  "evaluationReports.halfYear2",
];

const REPORT_PERIOD_LABELS: Record<number, string> = {
  [EvaluationReportPeriod.Monthly]: "evaluationReports.periodMonthly",
  [EvaluationReportPeriod.Quarterly]: "evaluationReports.periodQuarterly",
  [EvaluationReportPeriod.HalfYearly]: "evaluationReports.periodHalfYearly",
  [EvaluationReportPeriod.Yearly]: "evaluationReports.periodYearly",
};

const STATUS_LABELS: Record<number, string> = {
  [EmployeeEvaluationStatus.Draft]: "evaluation.draft",
  [EmployeeEvaluationStatus.InProgress]: "evaluation.inProgress",
  [EmployeeEvaluationStatus.Submitted]: "evaluation.submitted",
  [EmployeeEvaluationStatus.Approved]: "evaluation.approved",
  [EmployeeEvaluationStatus.Rejected]: "evaluation.rejected",
};

export function EmployeeEvaluationReportsPage() {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.view);
  const canExport = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.export);

  const [activeTab, setActiveTab] = useState(0);
  const [exporting, setExporting] = useState(false);

  const [allYear, setAllYear] = useState<number>(new Date().getFullYear());
  const [allPeriod, setAllPeriod] = useState<string>(String(EvaluationReportPeriod.Monthly));
  const [allMonth, setAllMonth] = useState<string>("");
  const [allQuarter, setAllQuarter] = useState<string>("");
  const [allHalfYear, setAllHalfYear] = useState<string>("");
  const [allDepartmentId, setAllDepartmentId] = useState<string>("");
  const [allStatus, setAllStatus] = useState<string>("");

  const [historyEmployeeId, setHistoryEmployeeId] = useState<string>("");
  const [historyYear, setHistoryYear] = useState<number | "">("");
  const [historyPeriod, setHistoryPeriod] = useState<string>(String(EvaluationReportPeriod.Monthly));
  const [historyQuarter, setHistoryQuarter] = useState<string>("");
  const [historyHalfYear, setHistoryHalfYear] = useState<string>("");

  const [monthlyEmployeeId, setMonthlyEmployeeId] = useState<string>("");
  const [monthlyYear, setMonthlyYear] = useState<number>(new Date().getFullYear());
  const [monthlyMonth, setMonthlyMonth] = useState<string>(String(new Date().getMonth() + 1));

  const [deptDepartmentId, setDeptDepartmentId] = useState<string>("");
  const [deptYear, setDeptYear] = useState<number>(new Date().getFullYear());
  const [deptPeriod, setDeptPeriod] = useState<string>(String(EvaluationReportPeriod.Monthly));
  const [deptMonth, setDeptMonth] = useState<string>("");
  const [deptQuarter, setDeptQuarter] = useState<string>("");
  const [deptStatus, setDeptStatus] = useState<string>("");

  const { data: employeeLookupData } = useEmployeeLookup();
  const { data: departmentLookupData } = useDepartmentLookup();
  const employees = employeeLookupData?.data ?? [];
  const departments = departmentLookupData?.data ?? [];

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 7 }, (_, i) => currentYear - i);

  async function handleExportAll() {
    if (exporting) return;
    setExporting(true);
    try {
      const filter: EmployeeEvaluationExcelFilterDto = {
        year: allYear,
        period: Number(allPeriod) as EvaluationReportPeriod,
        ...(allMonth ? { month: Number(allMonth) } : {}),
        ...(allQuarter ? { quarter: Number(allQuarter) } : {}),
        ...(allHalfYear ? { halfYear: Number(allHalfYear) } : {}),
        ...(allDepartmentId ? { departmentId: Number(allDepartmentId) } : {}),
        ...(allStatus ? { status: Number(allStatus) as EmployeeEvaluationStatus } : {}),
      };
      await handleExportAllEmployees(filter);
      showSuccess(t("evaluationReports.exportSuccess"));
    } catch {
      showError(t("evaluationReports.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportHistory() {
    if (exporting || !historyEmployeeId) return;
    setExporting(true);
    try {
      const filter: EmployeeEvaluationHistoryExcelFilterDto = {
        employeeId: Number(historyEmployeeId),
        period: Number(historyPeriod) as EvaluationReportPeriod,
        ...(historyYear ? { year: historyYear } : {}),
        ...(historyQuarter ? { quarter: Number(historyQuarter) } : {}),
        ...(historyHalfYear ? { halfYear: Number(historyHalfYear) } : {}),
      };
      await handleExportEmployeeHistory(filter);
      showSuccess(t("evaluationReports.exportSuccess"));
    } catch {
      showError(t("evaluationReports.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportMonthly() {
    if (exporting || !monthlyEmployeeId) return;
    setExporting(true);
    try {
      const filter: EmployeeMonthlyEvaluationExcelFilterDto = {
        employeeId: Number(monthlyEmployeeId),
        year: monthlyYear,
        month: Number(monthlyMonth),
      };
      await handleExportEmployeeMonthly(filter);
      showSuccess(t("evaluationReports.exportSuccess"));
    } catch {
      showError(t("evaluationReports.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function handleExportDept() {
    if (exporting || !deptDepartmentId) return;
    setExporting(true);
    try {
      const filter: DepartmentEvaluationExcelFilterDto = {
        departmentId: Number(deptDepartmentId),
        year: deptYear,
        period: Number(deptPeriod) as EvaluationReportPeriod,
        ...(deptMonth ? { month: Number(deptMonth) } : {}),
        ...(deptQuarter ? { quarter: Number(deptQuarter) } : {}),
        status: (deptStatus ? Number(deptStatus) : EmployeeEvaluationStatus.Approved) as EmployeeEvaluationStatus,
      };
      await handleExportDepartment(Number(deptDepartmentId), filter);
      showSuccess(t("evaluationReports.exportSuccess"));
    } catch {
      showError(t("evaluationReports.exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("evaluationReports.title")}
          subtitle={t("evaluationReports.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluationReports.title") },
          ]}
        />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <Box sx={{ py: 8, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("common.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("common.noPermission")}
            </Typography>
          </Box>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("evaluationReports.title")}
        subtitle={t("evaluationReports.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("evaluationReports.title") },
        ]}
      />

      <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          sx={{ borderBottom: 1, borderColor: "divider", px: 2, minHeight: 48 }}
        >
          <Tab label={t("evaluationReports.tabAllEmployees")} sx={{ minHeight: 48, textTransform: "none", fontWeight: 500 }} />
          <Tab label={t("evaluationReports.tabEmployeeHistory")} sx={{ minHeight: 48, textTransform: "none", fontWeight: 500 }} />
          <Tab label={t("evaluationReports.tabEmployeeMonthly")} sx={{ minHeight: 48, textTransform: "none", fontWeight: 500 }} />
          <Tab label={t("evaluationReports.tabDepartment")} sx={{ minHeight: 48, textTransform: "none", fontWeight: 500 }} />
        </Tabs>

        {activeTab === 0 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              {t("evaluationReports.allEmployeesDescription")}
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
              <FormControl size="small" sx={{ minWidth: 100 }}>
                <InputLabel>{t("evaluation.year")}</InputLabel>
                <Select value={allYear} label={t("evaluation.year")} onChange={(e) => setAllYear(Number(e.target.value))} sx={{ backgroundColor: "background.default" }}>
                  {yearOptions.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel>{t("evaluationReports.period")}</InputLabel>
                <Select value={allPeriod} label={t("evaluationReports.period")} onChange={(e) => setAllPeriod(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                  {Object.entries(REPORT_PERIOD_LABELS).map(([val, labelKey]) => (
                    <MenuItem key={val} value={val}>{t(labelKey)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              {allPeriod === String(EvaluationReportPeriod.Monthly) && (
                <FormControl size="small" sx={{ minWidth: 130 }}>
                  <InputLabel>{t("evaluation.month")}</InputLabel>
                  <Select value={allMonth} label={t("evaluation.month")} onChange={(e) => setAllMonth(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                    <MenuItem value="">{t("common.all")}</MenuItem>
                    {MONTHS.map((key, i) => <MenuItem key={i + 1} value={String(i + 1)}>{t(key)}</MenuItem>)}
                  </Select>
                </FormControl>
              )}
              {allPeriod === String(EvaluationReportPeriod.Quarterly) && (
                <FormControl size="small" sx={{ minWidth: 100 }}>
                  <InputLabel>{t("evaluationReports.quarter")}</InputLabel>
                  <Select value={allQuarter} label={t("evaluationReports.quarter")} onChange={(e) => setAllQuarter(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                    <MenuItem value="">{t("common.all")}</MenuItem>
                    {QUARTER_LABELS.map((key, i) => <MenuItem key={i + 1} value={String(i + 1)}>{t(key)}</MenuItem>)}
                  </Select>
                </FormControl>
              )}
              {allPeriod === String(EvaluationReportPeriod.HalfYearly) && (
                <FormControl size="small" sx={{ minWidth: 100 }}>
                  <InputLabel>{t("evaluationReports.halfYear")}</InputLabel>
                  <Select value={allHalfYear} label={t("evaluationReports.halfYear")} onChange={(e) => setAllHalfYear(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                    <MenuItem value="">{t("common.all")}</MenuItem>
                    {HALF_YEAR_LABELS.map((key, i) => <MenuItem key={i + 1} value={String(i + 1)}>{t(key)}</MenuItem>)}
                  </Select>
                </FormControl>
              )}
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>{t("evaluation.department")}</InputLabel>
                <Select value={allDepartmentId} label={t("evaluation.department")} onChange={(e) => setAllDepartmentId(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                  <MenuItem value="">{t("common.all")}</MenuItem>
                  {departments.map((dept) => <MenuItem key={dept.value} value={dept.value}>{dept.text}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel>{t("evaluation.status")}</InputLabel>
                <Select value={allStatus} label={t("evaluation.status")} onChange={(e) => setAllStatus(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                  <MenuItem value="">{t("common.all")}</MenuItem>
                  {Object.entries(STATUS_LABELS).map(([val, labelKey]) => (
                    <MenuItem key={val} value={val}>{t(labelKey)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Box sx={{ ml: { xs: 0, sm: "auto" } }}>
                <Button variant="contained" size="small" startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : <FileDownload />} onClick={handleExportAll} disabled={exporting || !canExport}>
                  {t("evaluationReports.exportExcel")}
                </Button>
              </Box>
            </Box>
          </Box>
        )}

        {activeTab === 1 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              {t("evaluationReports.employeeHistoryDescription")}
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel>{t("evaluation.employee")}</InputLabel>
                <Select value={historyEmployeeId} label={t("evaluation.employee")} onChange={(e) => setHistoryEmployeeId(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                  <MenuItem value="">{t("evaluationReports.selectEmployee")}</MenuItem>
                  {employees.map((emp) => <MenuItem key={emp.value} value={emp.value}>{emp.text}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 100 }}>
                <InputLabel>{t("evaluation.year")}</InputLabel>
                <Select value={historyYear} label={t("evaluation.year")} onChange={(e) => setHistoryYear(e.target.value ? Number(e.target.value) : "")} sx={{ backgroundColor: "background.default" }}>
                  <MenuItem value="">{t("common.all")}</MenuItem>
                  {yearOptions.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel>{t("evaluationReports.period")}</InputLabel>
                <Select value={historyPeriod} label={t("evaluationReports.period")} onChange={(e) => setHistoryPeriod(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                  {Object.entries(REPORT_PERIOD_LABELS).map(([val, labelKey]) => (
                    <MenuItem key={val} value={val}>{t(labelKey)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              {historyPeriod === String(EvaluationReportPeriod.Quarterly) && (
                <FormControl size="small" sx={{ minWidth: 100 }}>
                  <InputLabel>{t("evaluationReports.quarter")}</InputLabel>
                  <Select value={historyQuarter} label={t("evaluationReports.quarter")} onChange={(e) => setHistoryQuarter(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                    <MenuItem value="">{t("common.all")}</MenuItem>
                    {QUARTER_LABELS.map((key, i) => <MenuItem key={i + 1} value={String(i + 1)}>{t(key)}</MenuItem>)}
                  </Select>
                </FormControl>
              )}
              {historyPeriod === String(EvaluationReportPeriod.HalfYearly) && (
                <FormControl size="small" sx={{ minWidth: 100 }}>
                  <InputLabel>{t("evaluationReports.halfYear")}</InputLabel>
                  <Select value={historyHalfYear} label={t("evaluationReports.halfYear")} onChange={(e) => setHistoryHalfYear(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                    <MenuItem value="">{t("common.all")}</MenuItem>
                    {HALF_YEAR_LABELS.map((key, i) => <MenuItem key={i + 1} value={String(i + 1)}>{t(key)}</MenuItem>)}
                  </Select>
                </FormControl>
              )}
              <Box sx={{ ml: { xs: 0, sm: "auto" } }}>
                <Button variant="contained" size="small" startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : <FileDownload />} onClick={handleExportHistory} disabled={exporting || !historyEmployeeId || !canExport}>
                  {t("evaluationReports.exportExcel")}
                </Button>
              </Box>
            </Box>
          </Box>
        )}

        {activeTab === 2 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              {t("evaluationReports.employeeMonthlyDescription")}
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel>{t("evaluation.employee")}</InputLabel>
                <Select value={monthlyEmployeeId} label={t("evaluation.employee")} onChange={(e) => setMonthlyEmployeeId(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                  <MenuItem value="">{t("evaluationReports.selectEmployee")}</MenuItem>
                  {employees.map((emp) => <MenuItem key={emp.value} value={emp.value}>{emp.text}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 100 }}>
                <InputLabel>{t("evaluation.year")}</InputLabel>
                <Select value={monthlyYear} label={t("evaluation.year")} onChange={(e) => setMonthlyYear(Number(e.target.value))} sx={{ backgroundColor: "background.default" }}>
                  {yearOptions.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel>{t("evaluation.month")}</InputLabel>
                <Select value={monthlyMonth} label={t("evaluation.month")} onChange={(e) => setMonthlyMonth(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                  {MONTHS.map((key, i) => <MenuItem key={i + 1} value={String(i + 1)}>{t(key)}</MenuItem>)}
                </Select>
              </FormControl>
              <Box sx={{ ml: { xs: 0, sm: "auto" } }}>
                <Button variant="contained" size="small" startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : <FileDownload />} onClick={handleExportMonthly} disabled={exporting || !monthlyEmployeeId || !canExport}>
                  {t("evaluationReports.exportExcel")}
                </Button>
              </Box>
            </Box>
          </Box>
        )}

        {activeTab === 3 && (
          <Box sx={{ p: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              {t("evaluationReports.departmentDescription")}
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel>{t("evaluation.department")}</InputLabel>
                <Select value={deptDepartmentId} label={t("evaluation.department")} onChange={(e) => setDeptDepartmentId(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                  <MenuItem value="">{t("evaluationReports.selectDepartment")}</MenuItem>
                  {departments.map((dept) => <MenuItem key={dept.value} value={dept.value}>{dept.text}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 100 }}>
                <InputLabel>{t("evaluation.year")}</InputLabel>
                <Select value={deptYear} label={t("evaluation.year")} onChange={(e) => setDeptYear(Number(e.target.value))} sx={{ backgroundColor: "background.default" }}>
                  {yearOptions.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel>{t("evaluationReports.period")}</InputLabel>
                <Select value={deptPeriod} label={t("evaluationReports.period")} onChange={(e) => setDeptPeriod(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                  {Object.entries(REPORT_PERIOD_LABELS).map(([val, labelKey]) => (
                    <MenuItem key={val} value={val}>{t(labelKey)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              {deptPeriod === String(EvaluationReportPeriod.Monthly) && (
                <FormControl size="small" sx={{ minWidth: 130 }}>
                  <InputLabel>{t("evaluation.month")}</InputLabel>
                  <Select value={deptMonth} label={t("evaluation.month")} onChange={(e) => setDeptMonth(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                    <MenuItem value="">{t("common.all")}</MenuItem>
                    {MONTHS.map((key, i) => <MenuItem key={i + 1} value={String(i + 1)}>{t(key)}</MenuItem>)}
                  </Select>
                </FormControl>
              )}
              {deptPeriod === String(EvaluationReportPeriod.Quarterly) && (
                <FormControl size="small" sx={{ minWidth: 100 }}>
                  <InputLabel>{t("evaluationReports.quarter")}</InputLabel>
                  <Select value={deptQuarter} label={t("evaluationReports.quarter")} onChange={(e) => setDeptQuarter(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                    <MenuItem value="">{t("common.all")}</MenuItem>
                    {QUARTER_LABELS.map((key, i) => <MenuItem key={i + 1} value={String(i + 1)}>{t(key)}</MenuItem>)}
                  </Select>
                </FormControl>
              )}
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel>{t("evaluation.status")}</InputLabel>
                <Select value={deptStatus} label={t("evaluation.status")} onChange={(e) => setDeptStatus(e.target.value)} sx={{ backgroundColor: "background.default" }}>
                  <MenuItem value="">{t("common.all")}</MenuItem>
                  {Object.entries(STATUS_LABELS).map(([val, labelKey]) => (
                    <MenuItem key={val} value={val}>{t(labelKey)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Box sx={{ ml: { xs: 0, sm: "auto" } }}>
                <Button variant="contained" size="small" startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : <FileDownload />} onClick={handleExportDept} disabled={exporting || !deptDepartmentId || !canExport}>
                  {t("evaluationReports.exportExcel")}
                </Button>
              </Box>
            </Box>
          </Box>
        )}
      </Card>
    </Box>
  );
}

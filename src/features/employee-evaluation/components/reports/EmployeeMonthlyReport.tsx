import { useMemo, useState } from "react";

import FileDownload from "@mui/icons-material/FileDownload";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { DetailRow, SectionCard, TableRegion } from "../../../../components";
import {
  getApiErrorMessageAsync,
  getQueryErrorMessage,
} from "../../../../services/api/apiError";
import { useAuthStore } from "../../../auth/store/authStore";
import { formatScore } from "../../../dashboard/utils/format";
import { useEmployeeLookup } from "../../../employee/hooks/useEmployeeLookup";
import { useReportPeriodFilters } from "../../hooks/useClosedPeriodScope";
import { useEmployeeMonthlyReport } from "../../hooks/useEmployeeMonthlyReport";
import {
  EmployeeEvaluationStatus,
  EvaluationReportPeriod,
} from "../../types/employeeEvaluation.types";
import type { EmployeeMonthlyEvaluationExcelFilterDto } from "../../types/employeeEvaluation.types";
import type {
  EmployeeEvaluationMonthlyReportFilterDto,
  ReportPeriodFilterValues,
} from "../../types/employeeEvaluationReports.types";
import { getFinalRateLabel } from "../../utils/employeeEvaluationUtils";
import { handleExportEmployeeMonthly } from "../../utils/exportEvaluationReports";
import { ClosedPeriodFilters, STATUS_LABEL_KEYS } from "./ClosedPeriodFilters";

// =========================================================
// Employee Monthly Report (Evaluation Reports - tab)
// =========================================================

type MonthlyDraft = ReportPeriodFilterValues & { employeeId?: number };

export function EmployeeMonthlyReport() {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canExport = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.export,
  );

  const [exporting, setExporting] = useState(false);

  const { draft, applied, isDirty, updateDraft, apply, scope } =
    useReportPeriodFilters<MonthlyDraft>({
      period: EvaluationReportPeriod.Monthly,
    });

  const { data: employeeLookupData } = useEmployeeLookup();
  const employees = employeeLookupData?.data ?? [];

  const appliedEmployeeId = applied.employeeId ?? 0;
  const selectionValid = scope.isValidSelection(applied);
  const queryEnabled = selectionValid && appliedEmployeeId > 0;

  const filter = useMemo<EmployeeEvaluationMonthlyReportFilterDto>(
    () => ({
      employeeId: appliedEmployeeId,
      year: applied.year,
      month: applied.month ?? 0,
      pageNumber: 1,
      pageSize: 20,
    }),
    [appliedEmployeeId, applied.year, applied.month],
  );

  const reportQuery = useEmployeeMonthlyReport(filter, {
    enabled: queryEnabled,
  });
  const report = reportQuery.data?.data ?? null;

  const employeeMissing = appliedEmployeeId <= 0;
  const showLoading =
    !employeeMissing && (!selectionValid || reportQuery.isLoading);
  const showErrorState =
    !employeeMissing && selectionValid && reportQuery.isError;
  const showEmpty =
    !employeeMissing &&
    selectionValid &&
    !reportQuery.isLoading &&
    !reportQuery.isError &&
    report === null;

  const exportDisabled =
    exporting || !canExport || employeeMissing || !selectionValid;

  async function handleExport() {
    if (exportDisabled) return;
    setExporting(true);
    const excelFilter: EmployeeMonthlyEvaluationExcelFilterDto = {
      employeeId: appliedEmployeeId,
      year: applied.year,
      month: applied.month ?? 0,
    };
    try {
      await handleExportEmployeeMonthly(excelFilter);
      showSuccess(t("evaluationReports.exportSuccess"));
    } catch (error) {
      showError(
        await getApiErrorMessageAsync(
          error,
          t("evaluationReports.exportFailed"),
        ),
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <Box>
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3, mb: 2 }}
      >
        <ClosedPeriodFilters
          values={draft}
          scope={scope}
          onChange={updateDraft}
          hidePeriod
          apply={{ onApply: apply, dirty: isDirty }}
          exportButton={
            <Button
              variant="contained"
              size="small"
              aria-busy={exporting}
              startIcon={
                exporting ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <FileDownload />
                )
              }
              onClick={handleExport}
              disabled={exportDisabled}
            >
              {t("evaluationReports.exportExcel")}
            </Button>
          }
          extra={
            <FormControl
              size="small"
              sx={{ minWidth: 180 }}
              disabled={scope.loading}
            >
              <InputLabel>{t("evaluation.employee")}</InputLabel>
              <Select
                value={
                  draft.employeeId ? String(draft.employeeId) : ""
                }
                label={t("evaluation.employee")}
                onChange={(e) =>
                  updateDraft({
                    employeeId: e.target.value
                      ? Number(e.target.value)
                      : undefined,
                  })
                }
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">
                  {t("evaluationReports.selectEmployee")}
                </MenuItem>
                {employees.map((employee) => (
                  <MenuItem
                    key={employee.value}
                    value={employee.value}
                  >
                    {employee.text}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          }
        />
      </Card>

      <SectionCard noPadding>
        {employeeMissing && (
          <Box sx={{ p: 3 }}>
            <Alert severity="info">
              {t("evaluationReports.employeeRequired")}
            </Alert>
          </Box>
        )}

        {showLoading && (
          <Box sx={{ p: 3 }} role="status" aria-label={t("common.loading")}>
            {[1, 2, 3].map((row) => (
              <Skeleton
                key={row}
                variant="text"
                height={28}
                sx={{ mb: 1 }}
              />
            ))}
          </Box>
        )}

        {showErrorState && (
          <Box sx={{ p: 3 }}>
            <Alert severity="error">
              {getQueryErrorMessage(
                reportQuery.error,
                t("evaluationReports.loadError"),
              )}
            </Alert>
          </Box>
        )}

        {showEmpty && (
          <Box sx={{ p: 3 }}>
            <Alert severity="info">{t("common.noData")}</Alert>
          </Box>
        )}

        {report && (
          <Box sx={{ p: 3 }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
                mb: 3,
              }}
            >
              <DetailRow
                label={t("evaluation.employee")}
                value={report.employeeName}
              />
              <DetailRow
                label={t("evaluation.department")}
                value={report.departmentName}
              />
              <DetailRow
                label={t("evaluationReports.period")}
                value={report.periodName}
              />
              <DetailRow
                label={t("evaluationReports.totalScore")}
                value={formatScore(report.totalScore)}
              />
              <DetailRow
                label={t("evaluationReports.finalRate")}
                value={t(getFinalRateLabel(report.finalRate))}
              />
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography
                  variant="body2"
                  sx={{ color: "text.secondary" }}
                >
                  {t("evaluation.status")}
                </Typography>
                <Chip
                  size="small"
                  variant="outlined"
                  color={
                    report.status === EmployeeEvaluationStatus.Approved
                      ? "success"
                      : report.status === EmployeeEvaluationStatus.Rejected
                        ? "error"
                        : "default"
                  }
                  label={t(
                    STATUS_LABEL_KEYS[report.status] ?? "evaluation.status",
                  )}
                />
              </Box>
            </Box>

            <TableRegion label={t("evaluationReports.criterion")}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell scope="col">{t("evaluationReports.criterion")}</TableCell>
                    <TableCell scope="col" align="right">
                      {t("evaluationReports.score")}
                    </TableCell>
                    <TableCell scope="col">{t("evaluationReports.notes")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {report.items.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3}>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {t("common.noData")}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                  {report.items.map((item, index) => (
                    <TableRow
                      key={`${item.criterionName}-${index}`}
                    >
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500 }}
                        >
                          {item.criterionName}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatScore(item.score)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {item.notes || "—"}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
          </Box>
        )}
      </SectionCard>
    </Box>
  );
}

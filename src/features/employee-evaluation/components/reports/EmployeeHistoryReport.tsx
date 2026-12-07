import { useMemo, useState } from "react";

import FileDownload from "@mui/icons-material/FileDownload";
import History from "@mui/icons-material/History";
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  TableRegion,
} from "../../../../components";
import {
  getApiErrorMessageAsync,
  getQueryErrorMessage,
} from "../../../../services/api/apiError";
import { useAuthStore } from "../../../auth/store/authStore";
import { formatScore } from "../../../dashboard/utils/format";
import { useEmployeeLookup } from "../../../employee/hooks/useEmployeeLookup";
import { useReportPeriodFilters } from "../../hooks/useClosedPeriodScope";
import { shallowEqual } from "../../hooks/useDraftAppliedFilters";
import { useEmployeeHistoryReport } from "../../hooks/useEmployeeHistoryReport";
import type {
  EmployeeEvaluationHistoryExcelFilterDto,
} from "../../types/employeeEvaluation.types";
import type {
  EmployeeEvaluationHistoryReportFilterDto,
  ReportPeriodFilterValues,
} from "../../types/employeeEvaluationReports.types";
import {
  getFinalRateLabel,
  periodSubdivisionParams,
} from "../../utils/employeeEvaluationUtils";
import {
  handleExportEmployeeHistory,
} from "../../utils/exportEvaluationReports";
import { ClosedPeriodFilters } from "./ClosedPeriodFilters";

type HistoryDraft = ReportPeriodFilterValues & { employeeId?: number };

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

export function EmployeeHistoryReport() {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canExport = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.export,
  );

  const { data: employeeLookupData } = useEmployeeLookup();
  const employees = useMemo(
    () => employeeLookupData?.data ?? [],
    [employeeLookupData],
  );

  const {
    draft,
    applied,
    isDirty,
    updateDraft,
    apply,
    scope,
  } = useReportPeriodFilters<HistoryDraft>();

  const [page, setPage] = useState(0);
  const [pageAnchor, setPageAnchor] = useState(applied);
  const [pageSize, setPageSize] = useState(20);
  const [exporting, setExporting] = useState(false);

  const effectivePage = shallowEqual(pageAnchor, applied) ? page : 0;

  const hasEmployee = (applied.employeeId ?? 0) > 0;
  const selectionValid = scope.isValidSelection(applied);

  const queryFilter = useMemo<EmployeeEvaluationHistoryReportFilterDto>(
    () => ({
      employeeId: applied.employeeId ?? 0,
      year: applied.year,
      period: applied.period,
      ...periodSubdivisionParams(applied),
      pageNumber: effectivePage + 1,
      pageSize,
    }),
    [applied, effectivePage, pageSize],
  );

  const { data, isLoading, isError, error } = useEmployeeHistoryReport(
    queryFilter,
    { enabled: selectionValid && hasEmployee },
  );

  const rows = useMemo(() => data?.data?.items ?? [], [data]);
  const totalCount = data?.data?.totalCount ?? 0;

  async function handleExport() {
    if (exporting || !canExport || !selectionValid) return;

    const employeeId = applied.employeeId ?? 0;
    if (employeeId <= 0) return;

    setExporting(true);
    try {
      const filter: EmployeeEvaluationHistoryExcelFilterDto = {
        employeeId,
        year: applied.year,
        period: applied.period,
        ...periodSubdivisionParams(applied),
      };
      await handleExportEmployeeHistory(filter);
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
          onChange={(patch) => updateDraft(patch)}
          apply={{ onApply: apply, dirty: isDirty }}
          extra={
            <FormControl
              size="small"
              sx={{ minWidth: 180 }}
              disabled={scope.loading}
            >
              <InputLabel>{t("evaluation.employee")}</InputLabel>
              <Select
                value={draft.employeeId ? String(draft.employeeId) : ""}
                label={t("evaluation.employee")}
                onChange={(event) =>
                  updateDraft({
                    employeeId: event.target.value
                      ? Number(event.target.value)
                      : undefined,
                  })
                }
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">
                  {t("evaluationReports.selectEmployee")}
                </MenuItem>
                {employees.map((employee) => (
                  <MenuItem key={employee.value} value={employee.value}>
                    {employee.text}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          }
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
              disabled={
                exporting ||
                !canExport ||
                !hasEmployee ||
                !selectionValid ||
                isLoading
              }
            >
              {t("evaluationReports.exportExcel")}
            </Button>
          }
        />
      </Card>

      {!hasEmployee ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          {t("evaluationReports.employeeRequired")}
        </Alert>
      ) : (
        <Card
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
          {isLoading && <LoadingSkeleton rows={5} columns={3} />}

          {isError && (
            <Box sx={{ p: 3 }}>
              <PageError
                message={getQueryErrorMessage(
                  error,
                  t("evaluationReports.loadError"),
                )}
              />
            </Box>
          )}

          {!isLoading && !isError && rows.length === 0 && (
            <EmptyState
              icon={<History sx={{ fontSize: "3rem" }} />}
              title={t("common.noData")}
            />
          )}

          {!isLoading && !isError && rows.length > 0 && (
            <>
              <TableRegion label={t("evaluationReports.tabEmployeeHistory")}>
                <Table size="medium" sx={{ minWidth: 420 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell scope="col">{t("evaluationReports.period")}</TableCell>
                      <TableCell scope="col" align="right">
                        {t("evaluationReports.totalScore")}
                      </TableCell>
                      <TableCell scope="col" align="right">
                        {t("evaluationReports.finalRate")}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow
                        key={`${row.year}-${row.month}`}
                        hover
                      >
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 500 }}
                          >
                            {row.periodLabel}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography
                            variant="body2"
                            sx={{
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {formatScore(row.totalScore)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">
                            {t(getFinalRateLabel(row.finalRate))}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableRegion>
              <TablePagination
                component="div"
                count={totalCount}
                page={effectivePage}
                onPageChange={(_, nextPage) => {
                  setPageAnchor(applied);
                  setPage(nextPage);
                }}
                rowsPerPage={pageSize}
                onRowsPerPageChange={(event) => {
                  setPageAnchor(applied);
                  setPageSize(Number(event.target.value));
                  setPage(0);
                }}
                rowsPerPageOptions={PAGE_SIZE_OPTIONS}
                labelRowsPerPage={t("common.rowsPerPage")}
                labelDisplayedRows={({ from, to, count }) =>
                  t("common.displayedRows", {
                    from: String(from),
                    to: String(to),
                    count: String(count),
                  })
                }
              />
            </>
          )}
        </Card>
      )}
    </Box>
  );
}

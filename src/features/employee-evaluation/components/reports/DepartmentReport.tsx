import { useMemo, useState } from "react";

import Business from "@mui/icons-material/Business";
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
import { useDepartmentLookup } from "../../../employee/hooks/useDepartmentLookup";
import { useReportPeriodFilters } from "../../hooks/useClosedPeriodScope";
import { shallowEqual } from "../../hooks/useDraftAppliedFilters";
import { useDepartmentReport } from "../../hooks/useDepartmentReport";
import { EmployeeEvaluationStatus } from "../../types/employeeEvaluation.types";
import type {
  DepartmentEvaluationExcelFilterDto,
} from "../../types/employeeEvaluation.types";
import type {
  EmployeeEvaluationDepartmentReportFilterDto,
  ReportPeriodFilterValues,
} from "../../types/employeeEvaluationReports.types";
import {
  getFinalRateLabel,
  periodSubdivisionParams,
} from "../../utils/employeeEvaluationUtils";
import { handleExportDepartment } from "../../utils/exportEvaluationReports";
import { ClosedPeriodFilters, STATUS_LABEL_KEYS } from "./ClosedPeriodFilters";

type DepartmentDraft = ReportPeriodFilterValues & {
  departmentId?: number;
  status?: EmployeeEvaluationStatus;
};

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

export function DepartmentReport() {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canExport = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.export,
  );

  const { data: departmentLookupData } = useDepartmentLookup();
  const departments = useMemo(
    () => departmentLookupData?.data ?? [],
    [departmentLookupData],
  );

  const {
    draft,
    applied,
    isDirty,
    updateDraft,
    apply,
    scope,
  } = useReportPeriodFilters<DepartmentDraft>();

  const [page, setPage] = useState(0);
  const [pageAnchor, setPageAnchor] = useState(applied);
  const [pageSize, setPageSize] = useState(20);
  const [exporting, setExporting] = useState(false);

  const effectivePage = shallowEqual(pageAnchor, applied) ? page : 0;

  const hasDepartment = (applied.departmentId ?? 0) > 0;
  const selectionValid = scope.isValidSelection(applied);

  const queryFilter = useMemo<EmployeeEvaluationDepartmentReportFilterDto>(
    () => ({
      departmentId: applied.departmentId ?? 0,
      year: applied.year,
      period: applied.period,
      ...periodSubdivisionParams(applied),
      status: applied.status,
      pageNumber: effectivePage + 1,
      pageSize,
    }),
    [applied, effectivePage, pageSize],
  );

  const { data, isLoading, isError, error } = useDepartmentReport(
    queryFilter,
    { enabled: selectionValid && hasDepartment },
  );

  const rows = useMemo(() => data?.data?.items ?? [], [data]);
  const totalCount = data?.data?.totalCount ?? 0;

  async function handleExport() {
    if (exporting || !canExport || !selectionValid) return;

    const departmentId = applied.departmentId ?? 0;
    if (departmentId <= 0) return;

    setExporting(true);
    try {
      const filter: DepartmentEvaluationExcelFilterDto = {
        departmentId,
        year: applied.year,
        period: applied.period,
        ...periodSubdivisionParams(applied),
        ...(applied.status !== undefined ? { status: applied.status } : {}),
      };
      await handleExportDepartment(departmentId, filter);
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
            <>
              <FormControl
                size="small"
                sx={{ minWidth: 180 }}
                disabled={scope.loading}
              >
                <InputLabel>{t("evaluation.department")}</InputLabel>
                <Select
                  value={
                    draft.departmentId ? String(draft.departmentId) : ""
                  }
                  label={t("evaluation.department")}
                  onChange={(event) =>
                    updateDraft({
                      departmentId: event.target.value
                        ? Number(event.target.value)
                        : undefined,
                    })
                  }
                  sx={{ backgroundColor: "background.default" }}
                >
                  <MenuItem value="">
                    {t("evaluationReports.selectDepartment")}
                  </MenuItem>
                  {departments.map((dept) => (
                    <MenuItem key={dept.value} value={dept.value}>
                      {dept.text}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl
                size="small"
                sx={{ minWidth: 130 }}
                disabled={scope.loading}
              >
                <InputLabel>{t("evaluation.status")}</InputLabel>
                <Select
                  value={draft.status !== undefined ? String(draft.status) : ""}
                  label={t("evaluation.status")}
                  onChange={(event) =>
                    updateDraft({
                      status: event.target.value
                        ? (Number(event.target.value) as EmployeeEvaluationStatus)
                        : undefined,
                    })
                  }
                  sx={{ backgroundColor: "background.default" }}
                >
                  <MenuItem value="">{t("common.all")}</MenuItem>
                  {Object.entries(STATUS_LABEL_KEYS).map(([val, labelKey]) => (
                    <MenuItem key={val} value={val}>
                      {t(labelKey)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </>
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
                !hasDepartment ||
                !selectionValid ||
                isLoading
              }
            >
              {t("evaluationReports.exportExcel")}
            </Button>
          }
        />
      </Card>

      {!hasDepartment ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          {t("evaluationReports.departmentRequired")}
        </Alert>
      ) : (
        <Card
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
          {isLoading && <LoadingSkeleton rows={5} columns={4} />}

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
              icon={<Business sx={{ fontSize: "3rem" }} />}
              title={t("common.noData")}
            />
          )}

          {!isLoading && !isError && rows.length > 0 && (
            <>
              <TableRegion label={t("evaluationReports.tabDepartment")}>
                <Table size="medium" sx={{ minWidth: 420 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell scope="col">{t("evaluation.employee")}</TableCell>
                      <TableCell scope="col" align="right">
                        {t("evaluationReports.totalScore")}
                      </TableCell>
                      <TableCell scope="col" align="right">
                        {t("evaluationReports.finalRate")}
                      </TableCell>
                      <TableCell scope="col">{t("evaluation.status")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={row.employeeId} hover>
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 500 }}
                          >
                            {row.employeeName}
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
                        <TableCell>
                          <Chip
                            size="small"
                            variant="outlined"
                            color={
                              row.status === EmployeeEvaluationStatus.Approved
                                ? "success"
                                : row.status === EmployeeEvaluationStatus.Rejected
                                  ? "error"
                                  : "default"
                            }
                            label={t(
                              STATUS_LABEL_KEYS[row.status] ??
                                "evaluation.status",
                            )}
                          />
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

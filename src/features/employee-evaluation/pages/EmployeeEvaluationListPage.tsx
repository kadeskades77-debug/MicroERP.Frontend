import { useState } from "react";

import Delete from "@mui/icons-material/Delete";
import Edit from "@mui/icons-material/Edit";
import Send from "@mui/icons-material/Send";
import Visibility from "@mui/icons-material/Visibility";
import {
  Box,
  Button,
  Card,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDeniedCard, ConfirmDialog, EmptyState, LoadingSkeleton, PageError, PageHeader, PageShell, StatusBadge, TableRegion } from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useAuthStore } from "../../auth/store/authStore";
import { useDeleteEmployeeEvaluation } from "../hooks/useDeleteEmployeeEvaluation";
import { useEmployeeEvaluations } from "../hooks/useEmployeeEvaluations";
import { useSubmitEmployeeEvaluation } from "../hooks/useSubmitEmployeeEvaluation";
import {
  EmployeeEvaluationStatus,
  FinalRate,
  type EmployeeEvaluationFilterDto,
  type EmployeeEvaluationListDto,
} from "../types/employeeEvaluation.types";
import {
  STATUS_KEYS,
  getStatusVariant,
  getFinalRateLabel,
  getFinalRateVariant,
} from "../utils/employeeEvaluationUtils";

const MONTHS = [
  "evaluation.month1", "evaluation.month2", "evaluation.month3",
  "evaluation.month4", "evaluation.month5", "evaluation.month6",
  "evaluation.month7", "evaluation.month8", "evaluation.month9",
  "evaluation.month10", "evaluation.month11", "evaluation.month12",
];

export function EmployeeEvaluationListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.view,
  );
  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.create,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.delete,
  );
  const canSubmit = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.submit,
  );

  const [filter, setFilter] = useState<EmployeeEvaluationFilterDto>({
    pageNumber: 1,
    pageSize: 20,
  });
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { data, isLoading, isError, error } = useEmployeeEvaluations(filter);
  const deleteMutation = useDeleteEmployeeEvaluation();
  const submitMutation = useSubmitEmployeeEvaluation();

  const evaluations = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;
  const totalPages = Math.ceil(totalCount / filter.pageSize);

  function handleFilterChange(key: keyof EmployeeEvaluationFilterDto, value: string | number | undefined) {
    setFilter((prev) => ({ ...prev, [key]: value, pageNumber: 1 }));
  }

  function handlePageChange(page: number) {
    setFilter((prev) => ({ ...prev, pageNumber: page }));
  }

  function handleDelete() {
    if (selectedId === null) return;
    deleteMutation.mutate(selectedId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("evaluation.deleteSuccess"));
          setDeleteDialogOpen(false);
          setSelectedId(null);
        } else {
          showError(result.message || t("evaluation.deleteError"));
        }
      },
      onError: () => showError(t("evaluation.deleteError")),
    });
  }

  function handleSubmit() {
    if (selectedId === null) return;
    submitMutation.mutate(selectedId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("evaluation.submitSuccess"));
          setSubmitDialogOpen(false);
          setSelectedId(null);
        } else {
          showError(result.message || t("evaluation.submitError"));
        }
      },
      onError: () => showError(t("evaluation.submitError")),
    });
  }

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("evaluation.title")}
          subtitle={t("evaluation.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluation.title") },
          ]}
        />
        <AccessDeniedCard />
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("evaluation.title")}
        subtitle={t("evaluation.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("evaluation.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/employee-evaluations/new")}
            >
              {t("evaluation.createTitle")}
            </Button>
          ) : undefined
        }
      />

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            p: 2.5,
            borderBottom: 1,
            borderColor: "divider",
            flexWrap: "wrap",
          }}
        >
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("evaluation.status")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("evaluation.status")}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                handleFilterChange(
                  "status",
                  e.target.value ? Number(e.target.value) : undefined,
                );
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value={String(EmployeeEvaluationStatus.Draft)}>
                {t("evaluation.draft")}
              </MenuItem>
              <MenuItem value={String(EmployeeEvaluationStatus.InProgress)}>
                {t("evaluation.inProgress")}
              </MenuItem>
              <MenuItem value={String(EmployeeEvaluationStatus.Submitted)}>
                {t("evaluation.submitted")}
              </MenuItem>
              <MenuItem value={String(EmployeeEvaluationStatus.Approved)}>
                {t("evaluation.approved")}
              </MenuItem>
              <MenuItem value={String(EmployeeEvaluationStatus.Rejected)}>
                {t("evaluation.rejected")}
              </MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>{t("evaluation.year")}</InputLabel>
            <Select
              value={filter.year?.toString() ?? ""}
              label={t("evaluation.year")}
              onChange={(e) =>
                handleFilterChange(
                  "year",
                  e.target.value ? Number(e.target.value) : undefined,
                )
              }
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(
                (year) => (
                  <MenuItem key={year} value={String(year)}>
                    {String(year)}
                  </MenuItem>
                ),
              )}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>{t("evaluation.month")}</InputLabel>
            <Select
              value={filter.month?.toString() ?? ""}
              label={t("evaluation.month")}
              onChange={(e) =>
                handleFilterChange(
                  "month",
                  e.target.value ? Number(e.target.value) : undefined,
                )
              }
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {MONTHS.map((key, i) => (
                <MenuItem key={i + 1} value={String(i + 1)}>
                  {t(key)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>{t("evaluation.finalRate")}</InputLabel>
            <Select
              value={filter.finalRate?.toString() ?? ""}
              label={t("evaluation.finalRate")}
              onChange={(e) =>
                handleFilterChange(
                  "finalRate",
                  e.target.value ? Number(e.target.value) : undefined,
                )
              }
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value={String(FinalRate.Poor)}>{t("evaluation.poor")}</MenuItem>
              <MenuItem value={String(FinalRate.Acceptable)}>{t("evaluation.acceptable")}</MenuItem>
              <MenuItem value={String(FinalRate.Good)}>{t("evaluation.good")}</MenuItem>
              <MenuItem value={String(FinalRate.VeryGood)}>{t("evaluation.veryGood")}</MenuItem>
              <MenuItem value={String(FinalRate.Excellent)}>{t("evaluation.excellent")}</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {isLoading && <LoadingSkeleton rows={5} columns={7} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("evaluation.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && evaluations.length === 0 && (
          <EmptyState
            title={t("evaluation.noEvaluations")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/employee-evaluations/new")}
                >
                  {t("evaluation.createTitle")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && evaluations.length > 0 && (
          <>
            <TableRegion label={t("evaluation.title")}>
              <Table sx={{ minWidth: { xs: 700, sm: 900 } }} aria-label={t("evaluation.title")}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("evaluation.employee")}</TableCell>
                    <TableCell>{t("evaluation.period")}</TableCell>
                    <TableCell>{t("evaluation.template")}</TableCell>
                    <TableCell align="right">{t("evaluation.totalScore")}</TableCell>
                    <TableCell align="right">{t("evaluation.finalRate")}</TableCell>
                    <TableCell align="right">{t("evaluation.status")}</TableCell>
                    <TableCell sx={{ width: 140 }} align="right">
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {evaluations.map((ev: EmployeeEvaluationListDto) => (
                    <TableRow
                      key={ev.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                      {...rowKeyboardProps(() => navigate(`/employee-evaluations/${ev.id}`))}
                      onClick={() => navigate(`/employee-evaluations/${ev.id}`)}
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {ev.employeeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {ev.periodName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {ev.templateName}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}
                        >
                          {ev.totalScore.toFixed(1)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <StatusBadge
                          label={t(getFinalRateLabel(ev.finalRate))}
                          variant={getFinalRateVariant(ev.finalRate)}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <StatusBadge
                          label={t(STATUS_KEYS[ev.status] ?? "evaluation.draft")}
                          variant={getStatusVariant(ev.status)}
                        />
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          <Tooltip title={t("evaluation.viewDetails")}>
                            <IconButton
                              size="small"
                              aria-label={t("evaluation.viewDetails")}
                              onClick={() =>
                                navigate(`/employee-evaluations/${ev.id}`)
                              }
                              sx={{ color: "text.secondary" }}
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {canUpdate &&
                            (ev.status === EmployeeEvaluationStatus.Draft ||
                              ev.status === EmployeeEvaluationStatus.InProgress ||
                              ev.status === EmployeeEvaluationStatus.Rejected) && (
                              <Tooltip title={t("common.edit")}>
                                <IconButton
                                  size="small"
                                  aria-label={t("common.edit")}
                                  onClick={() =>
                                    navigate(
                                      `/employee-evaluations/${ev.id}/edit`,
                                    )
                                  }
                                  sx={{ color: "text.secondary" }}
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          {canSubmit &&
                            (ev.status === EmployeeEvaluationStatus.Draft ||
                              ev.status === EmployeeEvaluationStatus.InProgress) && (
                              <Tooltip title={t("evaluation.submitConfirmTitle")}>
                                <IconButton
                                  size="small"
                                  aria-label={t("evaluation.submitConfirmTitle")}
                                  onClick={() => {
                                    setSelectedId(ev.id);
                                    setSubmitDialogOpen(true);
                                  }}
                                  sx={{ color: "primary.main" }}
                                >
                                  <Send fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          {canDelete &&
                            ev.status === EmployeeEvaluationStatus.Draft && (
                              <Tooltip title={t("common.delete")}>
                                <IconButton
                                  size="small"
                                  aria-label={t("common.delete")}
                                  onClick={() => {
                                    setSelectedId(ev.id);
                                    setDeleteDialogOpen(true);
                                  }}
                                  sx={{ color: "error.main" }}
                                >
                                  <Delete fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>

            {totalPages > 1 && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  px: 3,
                  py: 2,
                  borderTop: 1,
                  borderColor: "divider",
                }}
              >
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("evaluation.totalRecords")}: {totalCount}
                </Typography>
                <Box sx={{ display: "flex", gap: 0.5 }}>
                  <Button
                    size="small"
                    disabled={filter.pageNumber <= 1}
                    onClick={() => handlePageChange(filter.pageNumber - 1)}
                  >
                    {t("common.back")}
                  </Button>
                  <Typography
                    variant="body2"
                    sx={{
                      alignSelf: "center",
                      px: 1,
                      color: "text.secondary",
                    }}
                  >
                    {filter.pageNumber} / {totalPages}
                  </Typography>
                  <Button
                    size="small"
                    disabled={filter.pageNumber >= totalPages}
                    onClick={() => handlePageChange(filter.pageNumber + 1)}
                  >
                    {t("common.next")}
                  </Button>
                </Box>
              </Box>
            )}
          </>
        )}
      </Card>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("evaluation.deleteConfirmTitle")}
        message={t("evaluation.deleteConfirmMessage")}
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setSelectedId(null);
        }}
      />

      <ConfirmDialog
        open={submitDialogOpen}
        title={t("evaluation.submitConfirmTitle")}
        message={t("evaluation.submitConfirmMessage")}
        confirmLabel={t("evaluation.submitConfirmTitle")}
        confirmColor="primary"
        loading={submitMutation.isPending}
        onConfirm={handleSubmit}
        onCancel={() => {
          setSubmitDialogOpen(false);
          setSelectedId(null);
        }}
      />
    </PageShell>
  );
}

import { useEffect, useMemo, useState } from "react";

import CheckCircle from "@mui/icons-material/CheckCircle";
import Cancel from "@mui/icons-material/Cancel";
import Search from "@mui/icons-material/Search";
import Deselect from "@mui/icons-material/Deselect";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  FormControl,
  FormHelperText,
  InputLabel,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { semantic } from "../../../app/theme/tokens";
import { AccessDenied, PageHeader, PageShell, SectionCard, EmptyState } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployees } from "../../employee/hooks/useEmployees";
import { useEvaluationPeriods } from "../../evaluation-period/hooks/useEvaluationPeriods";
import { useEvaluationTemplates } from "../../evaluation-template/hooks/useEvaluationTemplates";
import { EvaluationPeriodStatus } from "../../evaluation-period/types/evaluationPeriod.types";
import { useEvaluationTemplate } from "../../evaluation-template/hooks/useEvaluationTemplate";
import { EvaluationCriterionSource } from "../../evaluation-template/types/evaluationTemplate.types";
import { useBulkCreateEmployeeEvaluation } from "../hooks/useBulkCreateEmployeeEvaluation";
import {
  bulkCreateEmployeeEvaluationSchema,
  type BulkCreateEmployeeEvaluationFormData,
  type BulkCreateManualCriterionInput,
} from "../schemas/employeeEvaluationSchemas";
import type { BulkCreateEmployeeEvaluationResultDto } from "../types/employeeEvaluation.types";

export function BulkCreateEmployeeEvaluationPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const theme = useTheme();
  const statusSoft = semantic.statusSoft[theme.palette.mode];
  const statusOnSoft = semantic.statusOnSoft[theme.palette.mode];

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.create,
  );

  const bulkCreateMutation = useBulkCreateEmployeeEvaluation();
  const { data: periodsData, isLoading: periodsLoading } = useEvaluationPeriods();
  const { data: templatesData, isLoading: templatesLoading } = useEvaluationTemplates();
  const { data: employeesData, isLoading: employeesLoading } = useEmployees();

  const employees = useMemo(() => employeesData?.data ?? [], [employeesData]);
  const employeeById = useMemo(
    () => new Map(employees.map((employee) => [employee.id, employee])),
    [employees],
  );

  const openPeriods = useMemo(
    () =>
      (periodsData?.data ?? []).filter(
        (p) => p.status === EvaluationPeriodStatus.Open,
      ),
    [periodsData],
  );
  const activeTemplates = useMemo(
    () => (templatesData?.data ?? []).filter((tpl) => tpl.isActive),
    [templatesData],
  );

  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<number[]>([]);
  const [expandedEmployeeIds, setExpandedEmployeeIds] = useState<number[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [result, setResult] = useState<BulkCreateEmployeeEvaluationResultDto | null>(null);

  const { data: templateData, isLoading: templateLoading } =
    useEvaluationTemplate(selectedTemplateId);

  const manualCriteria = useMemo<BulkCreateManualCriterionInput[]>(
    () =>
      (templateData?.data?.criteria ?? [])
        .filter((criterion) => criterion.source === EvaluationCriterionSource.Manual)
        .map((criterion) => ({
          id: criterion.id,
          name: criterion.name,
          maxScore: criterion.maxScore,
        })),
    [templateData],
  );

  const schema = useMemo(
    () => bulkCreateEmployeeEvaluationSchema(t, manualCriteria, selectedEmployeeIds),
    [t, manualCriteria, selectedEmployeeIds],
  );

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
  } = useForm<BulkCreateEmployeeEvaluationFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      periodId: 0,
      templateId: 0,
      scores: {},
    },
  });

  useEffect(() => {
    if (manualCriteria.length === 0) return;

    const current = getValues("scores") ?? {};
    const next: BulkCreateEmployeeEvaluationFormData["scores"] = {};

    for (const employeeId of selectedEmployeeIds) {
      const employeeKey = String(employeeId);
      const previous = current[employeeKey] ?? {};
      const employeeScores: Record<string, string> = {};

      for (const criterion of manualCriteria) {
        const criterionKey = String(criterion.id);
        employeeScores[criterionKey] = previous[criterionKey] ?? "";
      }

      next[employeeKey] = employeeScores;
    }

    setValue("scores", next);
  }, [manualCriteria, selectedEmployeeIds, getValues, setValue]);

  const filteredEmployees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return employees;
    return employees.filter(
      (employee) =>
        employee.fullName.toLowerCase().includes(query) ||
        employee.departmentName.toLowerCase().includes(query),
    );
  }, [employees, searchQuery]);

  const allFilteredSelected =
    filteredEmployees.length > 0 &&
    filteredEmployees.every((employee) => selectedEmployeeIds.includes(employee.id));

  function toggleEmployee(id: number) {
    const isSelected = selectedEmployeeIds.includes(id);
    setSelectedEmployeeIds((prev) =>
      isSelected ? prev.filter((x) => x !== id) : [...prev, id],
    );
    setExpandedEmployeeIds((prev) => {
      if (isSelected) return prev.filter((x) => x !== id);
      return prev.includes(id) ? prev : [...prev, id];
    });
  }

  function toggleAllFiltered() {
    const ids = filteredEmployees.map((employee) => employee.id);
    if (allFilteredSelected) {
      setSelectedEmployeeIds((prev) => prev.filter((x) => !ids.includes(x)));
      setExpandedEmployeeIds((prev) => prev.filter((x) => !ids.includes(x)));
    } else {
      setSelectedEmployeeIds((prev) => [...new Set([...prev, ...ids])]);
    }
  }

  function clearSelection() {
    setSelectedEmployeeIds([]);
    setExpandedEmployeeIds([]);
  }

  function toggleExpanded(id: number) {
    setExpandedEmployeeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function onSubmit(data: BulkCreateEmployeeEvaluationFormData) {
    const payloadEmployees = selectedEmployeeIds.map((employeeId) => {
      const employeeScores = data.scores[String(employeeId)] ?? {};
      return {
        employeeId,
        items: manualCriteria.map((criterion) => ({
          criterionId: criterion.id,
          score: Number(employeeScores[String(criterion.id)]),
        })),
      };
    });

    bulkCreateMutation.mutate(
      {
        periodId: data.periodId,
        templateId: data.templateId,
        employees: payloadEmployees,
      },
      {
        onSuccess: (res) => {
          if (res.success && res.data) {
            setResult(res.data);
            if (res.data.createdCount > 0 && res.data.skippedCount === 0) {
              showSuccess(t("evaluation.bulkCreateSuccess"));
            } else if (res.data.createdCount > 0) {
              showSuccess(
                t("evaluation.bulkCreatedCount", { count: String(res.data.createdCount) }),
              );
            } else {
              showError(t("evaluation.bulkCreateError"));
            }
          } else {
            showError(res.message || t("evaluation.bulkCreateError"));
          }
        },
        onError: () => {
          showError(t("evaluation.bulkCreateError"));
        },
      },
    );
  }

  if (!canCreate) {
    return (
      <PageShell width="detail">
        <PageHeader
          title={t("evaluation.bulkCreateTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluation.bulkCreateTitle") },
          ]}
        />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  return (
    <PageShell width="detail">
      <PageHeader
        title={t("evaluation.bulkCreateTitle")}
        subtitle={t("evaluation.bulkCreateTitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("evaluation.bulkCreateTitle") },
        ]}
      />

      <form
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onSubmit, () => {
            setExpandedEmployeeIds(selectedEmployeeIds);
          })(event);
        }}
      >
        <SectionCard sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("evaluation.period")} & {t("evaluation.template")}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="periodId"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={!!fieldState.error}>
                  <InputLabel>{t("evaluation.period")}</InputLabel>
                  <Select
                    {...field}
                    label={t("evaluation.period")}
                    value={field.value || ""}
                    disabled={periodsLoading}
                  >
                    <MenuItem value={0} disabled>
                      {periodsLoading ? t("common.loading") : t("evaluationPeriod.noPeriods")}
                    </MenuItem>
                    {openPeriods.map((period) => (
                      <MenuItem key={period.id} value={period.id}>
                        {period.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {fieldState.error && (
                    <FormHelperText>{fieldState.error.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />

            <Controller
              name="templateId"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={!!fieldState.error}>
                  <InputLabel>{t("evaluation.template")}</InputLabel>
                  <Select
                    {...field}
                    label={t("evaluation.template")}
                    value={field.value || ""}
                    disabled={templatesLoading}
                    onChange={(event) => {
                      field.onChange(event);
                      setSelectedTemplateId(Number(event.target.value));
                    }}
                  >
                    <MenuItem value={0} disabled>
                      {templatesLoading ? t("common.loading") : t("evaluationTemplate.noTemplates")}
                    </MenuItem>
                    {activeTemplates.map((tpl) => (
                      <MenuItem key={tpl.id} value={tpl.id}>
                        {tpl.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {fieldState.error && (
                    <FormHelperText>{fieldState.error.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />
          </Box>
        </SectionCard>

        <SectionCard sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {t("evaluation.employee")}
            </Typography>
            <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              <Chip
                label={`${selectedEmployeeIds.length} / ${employees.length}`}
                size="small"
                color={selectedEmployeeIds.length > 0 ? "primary" : "default"}
              />
              {selectedEmployeeIds.length > 0 && (
                <Button size="small" onClick={clearSelection} startIcon={<Deselect fontSize="small" />}>
                  {t("common.clear")}
                </Button>
              )}
            </Box>
          </Box>

          <TextField
            fullWidth
            size="small"
            placeholder={t("common.search")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <Search fontSize="small" sx={{ me: 1, color: "text.secondary" }} />
                ),
              },
            }}
            sx={{ mb: 2 }}
          />

          {employeesLoading ? (
            <Box sx={{ py: 4, textAlign: "center" }}>
              <CircularProgress size={24} />
              <Typography variant="body2" sx={{ mt: 1, color: "text.secondary" }}>
                {t("common.loading")}
              </Typography>
            </Box>
          ) : filteredEmployees.length === 0 ? (
            <EmptyState
              title={t("employee.noEmployeesFiltered")}
              description={t("common.noData")}
            />
          ) : (
            <>
              <Box sx={{ mb: 1 }}>
                <ListItemButton dense onClick={toggleAllFiltered}>
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <Checkbox
                      edge="start"
                      checked={allFilteredSelected}
                      indeterminate={
                        filteredEmployees.some((employee) => selectedEmployeeIds.includes(employee.id)) &&
                        !allFilteredSelected
                      }
                      tabIndex={-1}
                      disableRipple
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={t("common.all")}
                    slotProps={{
                      primary: { variant: "body2", sx: { fontWeight: 600 } },
                    }}
                  />
                </ListItemButton>
              </Box>
              <Divider sx={{ mb: 1 }} />
              <List
                dense
                sx={{
                  maxHeight: 400,
                  overflow: "auto",
                  border: 1,
                  borderColor: "divider",
                  borderRadius: 1,
                }}
              >
                {filteredEmployees.map((employee) => {
                  const isSelected = selectedEmployeeIds.includes(employee.id);
                  return (
                    <ListItemButton
                      key={employee.id}
                      dense
                      onClick={() => toggleEmployee(employee.id)}
                      selected={isSelected}
                    >
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <Checkbox
                          edge="start"
                          checked={isSelected}
                          tabIndex={-1}
                          disableRipple
                        />
                      </ListItemIcon>
                      <ListItemText
                        primary={employee.fullName}
                        secondary={employee.departmentName}
                        slotProps={{ primary: { variant: "body2" } }}
                      />
                    </ListItemButton>
                  );
                })}
              </List>
            </>
          )}
        </SectionCard>

        <SectionCard sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {t("evaluation.bulkScoresTitle")}
            </Typography>
            <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              {templateLoading && selectedTemplateId > 0 && (
                <CircularProgress size={16} />
              )}
              <Chip
                label={`${selectedEmployeeIds.length} / ${employees.length}`}
                size="small"
                color={selectedEmployeeIds.length > 0 ? "primary" : "default"}
              />
            </Box>
          </Box>

          {selectedEmployeeIds.length === 0 ? (
            <EmptyState
              title={t("evaluation.bulkNoEmployeesSelected")}
              description={t("evaluation.bulkSelectEmployeeHint")}
            />
          ) : selectedTemplateId === 0 ? (
            <EmptyState
              title={t("evaluation.bulkSelectTemplateFirst")}
              description={t("evaluation.bulkSelectTemplateHint")}
            />
          ) : templateLoading ? (
            <Box sx={{ py: 4, textAlign: "center" }}>
              <CircularProgress size={24} />
            </Box>
          ) : manualCriteria.length === 0 ? (
            <EmptyState
              title={t("evaluation.bulkNoManualCriteria")}
              description={t("evaluation.bulkNoManualCriteriaHint")}
            />
          ) : (
            selectedEmployeeIds.map((employeeId) => {
              const employee = employeeById.get(employeeId);
              const isExpanded = expandedEmployeeIds.includes(employeeId);
              return (
                <Box
                  key={employeeId}
                  sx={{ border: 1, borderColor: "divider", borderRadius: 1, mb: 1, overflow: "hidden" }}
                >
                  <ListItemButton
                    onClick={() => toggleExpanded(employeeId)}
                    sx={{ px: 2, py: 1 }}
                    selected={isExpanded}
                    aria-expanded={isExpanded}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {employee?.fullName}
                      </Typography>
                      {employee?.departmentName && (
                        <Typography variant="caption" color="text.secondary">
                          {employee.departmentName}
                        </Typography>
                      )}
                    </Box>
                    {isExpanded ? (
                      <ExpandLess fontSize="small" />
                    ) : (
                      <ExpandMore fontSize="small" />
                    )}
                  </ListItemButton>
                  <Collapse in={isExpanded} timeout="auto">
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                        px: 2,
                        py: 2,
                        borderTop: 1,
                        borderColor: "divider",
                      }}
                    >
                      {manualCriteria.map((criterion) => (
                        <Controller
                          key={criterion.id}
                          name={`scores.${employeeId}.${criterion.id}`}
                          control={control}
                          render={({ field, fieldState }) => (
                            <TextField
                              {...field}
                              size="small"
                              type="number"
                              label={criterion.name}
                              value={field.value ?? ""}
                              error={!!fieldState.error}
                              helperText={
                                fieldState.error?.message ??
                                t("evaluation.bulkMaxScore", {
                                  max: String(criterion.maxScore),
                                })
                              }
                              slotProps={{
                                htmlInput: {
                                  min: 0,
                                  max: criterion.maxScore,
                                  step: "any",
                                },
                              }}
                            />
                          )}
                        />
                      ))}
                    </Box>
                  </Collapse>
                </Box>
              );
            })
          )}
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate("/employee-evaluations")}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={bulkCreateMutation.isPending || selectedEmployeeIds.length === 0}
            startIcon={
              bulkCreateMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined
            }
          >
            {bulkCreateMutation.isPending
              ? t("common.loading")
              : t("evaluation.bulkCreateTitle")}
          </Button>
        </Box>
      </form>

      {result && (
        <SectionCard sx={{ mt: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            {t("evaluation.bulkCreateTitle")}
          </Typography>

          <Box sx={{ display: "flex", gap: 3, mb: 3, flexWrap: "wrap" }}>
            <Box sx={{ flex: "1 1 120px", textAlign: "center", p: 2, borderRadius: 1, border: 1, borderColor: "divider" }}>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{result.totalRequested}</Typography>
              <Typography variant="caption" color="text.secondary">{t("evaluation.bulkTotalRequested")}</Typography>
            </Box>
            <Box sx={{ flex: "1 1 120px", textAlign: "center", p: 2, borderRadius: 1, border: 1, borderColor: "success.main", bgcolor: statusSoft.success, color: statusOnSoft.success }}>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{result.createdCount}</Typography>
              <Typography variant="caption">{t("evaluation.bulkCreated")}</Typography>
            </Box>
            <Box sx={{ flex: "1 1 120px", textAlign: "center", p: 2, borderRadius: 1, border: 1, borderColor: result.skippedCount > 0 ? "warning.main" : "divider", bgcolor: result.skippedCount > 0 ? statusSoft.warning : "background.paper", color: result.skippedCount > 0 ? statusOnSoft.warning : "text.primary" }}>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{result.skippedCount}</Typography>
              <Typography variant="caption">{t("evaluation.bulkSkipped")}</Typography>
            </Box>
          </Box>

          {result.created.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: statusOnSoft.success }}>
                {t("evaluation.bulkCreated")} ({result.createdCount})
              </Typography>
              {result.created.map((item) => (
                <Box key={item.employeeId} sx={{ display: "flex", alignItems: "center", gap: 1, py: 0.5 }}>
                  <CheckCircle fontSize="small" color="success" />
                  <Typography variant="body2">{item.employeeName}</Typography>
                </Box>
              ))}
            </Box>
          )}

          {result.skipped.length > 0 && (
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: statusOnSoft.warning }}>
                {t("evaluation.bulkSkipped")} ({result.skippedCount})
              </Typography>
              {result.skipped.map((item) => (
                <Box key={item.employeeId} sx={{ display: "flex", alignItems: "center", gap: 1, py: 0.5 }}>
                  <Cancel fontSize="small" color="warning" />
                  <Typography variant="body2">{item.employeeName}</Typography>
                  {item.reason && (
                    <Typography variant="caption" color="text.secondary">
                      — {item.reason}
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
          )}
        </SectionCard>
      )}
    </PageShell>
  );
}

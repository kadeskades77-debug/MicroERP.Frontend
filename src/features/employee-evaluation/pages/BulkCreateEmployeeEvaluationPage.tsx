import { useMemo, useState } from "react";

import CheckCircle from "@mui/icons-material/CheckCircle";
import Cancel from "@mui/icons-material/Cancel";
import Search from "@mui/icons-material/Search";
import Deselect from "@mui/icons-material/Deselect";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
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
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAppSettings } from "../../../app/providers/AppSettingsContext";
import { PageHeader, SectionCard, EmptyState } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import type { LookupDto } from "../../employee/types/employee.types";
import { useEvaluationPeriods } from "../../evaluation-period/hooks/useEvaluationPeriods";
import { useEvaluationTemplates } from "../../evaluation-template/hooks/useEvaluationTemplates";
import { EvaluationPeriodStatus } from "../../evaluation-period/types/evaluationPeriod.types";
import { useBulkCreateEmployeeEvaluation } from "../hooks/useBulkCreateEmployeeEvaluation";
import {
  bulkCreateEmployeeEvaluationSchema,
  type BulkCreateEmployeeEvaluationFormData,
} from "../schemas/employeeEvaluationSchemas";
import type { BulkCreateEmployeeEvaluationResultDto } from "../types/employeeEvaluation.types";

export function BulkCreateEmployeeEvaluationPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const { language } = useAppSettings();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.create,
  );

  const bulkCreateMutation = useBulkCreateEmployeeEvaluation();
  const { data: periodsData, isLoading: periodsLoading } = useEvaluationPeriods();
  const { data: templatesData, isLoading: templatesLoading } = useEvaluationTemplates();
  const { data: employeesData, isLoading: employeesLoading } = useEmployeeLookup();

  const periods = periodsData?.data ?? [];
  const templates = templatesData?.data ?? [];
  const employees = employeesData?.data ?? [];

  const openPeriods = useMemo(
    () => periods.filter((p) => p.status === EvaluationPeriodStatus.Open),
    [periods],
  );
  const activeTemplates = useMemo(
    () => templates.filter((t) => t.isActive),
    [templates],
  );

  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [result, setResult] = useState<BulkCreateEmployeeEvaluationResultDto | null>(null);

  const schema = useMemo(() => bulkCreateEmployeeEvaluationSchema(t), [t]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BulkCreateEmployeeEvaluationFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      periodId: 0,
      templateId: 0,
      employeeIds: [],
    },
  });

  const filteredEmployees = useMemo(() => {
    if (!searchQuery.trim()) return employees;
    const q = searchQuery.toLowerCase();
    return employees.filter(
      (e) =>
        e.text.toLowerCase().includes(q) ||
        (e.nameAr && e.nameAr.includes(q)) ||
        (e.nameEn && e.nameEn.toLowerCase().includes(q)),
    );
  }, [employees, searchQuery]);

  const allFilteredSelected =
    filteredEmployees.length > 0 &&
    filteredEmployees.every((e) => selectedEmployeeIds.includes(Number(e.value)));

  const getLocalizedName = (item: LookupDto): string => {
    if (language === "ar") return item.nameAr || item.nameEn || item.text;
    return item.nameEn || item.nameAr || item.text;
  };

  function toggleEmployee(id: number) {
    setSelectedEmployeeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function toggleAllFiltered() {
    const ids = filteredEmployees.map((e) => Number(e.value));
    if (allFilteredSelected) {
      setSelectedEmployeeIds((prev) => prev.filter((x) => !ids.includes(x)));
    } else {
      setSelectedEmployeeIds((prev) => [...new Set([...prev, ...ids])]);
    }
  }

  function clearSelection() {
    setSelectedEmployeeIds([]);
  }

  function onSubmit(data: BulkCreateEmployeeEvaluationFormData) {
    if (selectedEmployeeIds.length === 0) {
      showError(t("evaluation.atLeastOneEmployee"));
      return;
    }

    bulkCreateMutation.mutate(
      {
        periodId: data.periodId,
        templateId: data.templateId,
        employeeIds: selectedEmployeeIds,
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
      <Box sx={{ maxWidth: 1000 }}>
        <PageHeader
          title={t("evaluation.bulkCreateTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("evaluation.bulkCreateTitle") },
          ]}
        />
        <SectionCard sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            {t("common.accessDenied")}
          </Typography>
        </SectionCard>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={t("evaluation.bulkCreateTitle")}
        subtitle={t("evaluation.bulkCreateTitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("evaluation.bulkCreateTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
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
            InputProps={{
              startAdornment: <Search fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />,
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
              title={t("evaluation.noEvaluations")}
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
                        filteredEmployees.some((e) => selectedEmployeeIds.includes(Number(e.value))) &&
                        !allFilteredSelected
                      }
                      tabIndex={-1}
                      disableRipple
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={t("common.all")}
                    primaryTypographyProps={{ variant: "body2", fontWeight: 600 }}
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
                  const id = Number(employee.value);
                  const isSelected = selectedEmployeeIds.includes(id);
                  return (
                    <ListItemButton
                      key={employee.value}
                      dense
                      onClick={() => toggleEmployee(id)}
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
                        primary={getLocalizedName(employee)}
                        primaryTypographyProps={{ variant: "body2" }}
                      />
                    </ListItemButton>
                  );
                })}
              </List>
            </>
          )}
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate("/employee-evaluations")}
            sx={{ borderColor: "divider", color: "text.secondary" }}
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
            <Box sx={{ flex: "1 1 120px", textAlign: "center", p: 2, borderRadius: 1, border: 1, borderColor: "success.main", bgcolor: "success.light", color: "success.contrastText" }}>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{result.createdCount}</Typography>
              <Typography variant="caption">{t("evaluation.bulkCreated")}</Typography>
            </Box>
            <Box sx={{ flex: "1 1 120px", textAlign: "center", p: 2, borderRadius: 1, border: 1, borderColor: result.skippedCount > 0 ? "warning.main" : "divider", bgcolor: result.skippedCount > 0 ? "warning.light" : "background.paper" }}>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{result.skippedCount}</Typography>
              <Typography variant="caption">{t("evaluation.bulkSkipped")}</Typography>
            </Box>
          </Box>

          {result.created.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: "success.main" }}>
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
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: "warning.main" }}>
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
    </Box>
  );
}

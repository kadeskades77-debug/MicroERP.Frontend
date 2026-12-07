import { useState } from "react";
import Delete from "@mui/icons-material/Delete";
import Edit from "@mui/icons-material/Edit";
import Visibility from "@mui/icons-material/Visibility";
import { Box, Button, Card, Chip, IconButton, Table, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, ConfirmDialog, EmptyState, LoadingSkeleton, PageError, PageHeader, PageShell, StatusBadge, TableRegion } from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useAuthStore } from "../../auth/store/authStore";
import { useDeleteEvaluationTemplate } from "../hooks/useDeleteEvaluationTemplate";
import { useEvaluationTemplates } from "../hooks/useEvaluationTemplates";
import { useActivateEvaluationTemplate } from "../hooks/useActivateEvaluationTemplate";
import { useDeactivateEvaluationTemplate } from "../hooks/useDeactivateEvaluationTemplate";

export function EvaluationTemplateListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const canView = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.view);
  const canCreate = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.create);
  const canUpdate = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.update);
  const canDelete = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.delete);
  const { data: templatesData, isLoading, isError, error } = useEvaluationTemplates();
  const deleteMutation = useDeleteEvaluationTemplate();
  const activateMutation = useActivateEvaluationTemplate();
  const deactivateMutation = useDeactivateEvaluationTemplate();
  const templates = templatesData?.data ?? [];
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader title={t("evaluationTemplate.title")} subtitle={t("evaluationTemplate.subtitle")}
          breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationTemplate.title") }]} />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  function handleDelete() {
    if (selectedTemplateId === null) return;
    deleteMutation.mutate(selectedTemplateId, {
      onSuccess: (result) => {
        if (result.success) { showSuccess(t("evaluationTemplate.deleteSuccess")); setDeleteDialogOpen(false); setSelectedTemplateId(null); }
        else { showError(result.message || t("evaluationTemplate.deleteError")); }
      },
      onError: () => showError(t("evaluationTemplate.deleteError")),
    });
  }

  function handleToggleActive(templateId: number, isActive: boolean) {
    if (isActive) {
      deactivateMutation.mutate(templateId, {
        onSuccess: (result) => { if (result.success) showSuccess(t("evaluationTemplate.deactivateSuccess")); else showError(result.message || t("evaluationTemplate.deactivateError")); },
        onError: () => showError(t("evaluationTemplate.deactivateError")),
      });
    } else {
      activateMutation.mutate(templateId, {
        onSuccess: (result) => { if (result.success) showSuccess(t("evaluationTemplate.activateSuccess")); else showError(result.message || t("evaluationTemplate.activateError")); },
        onError: () => showError(t("evaluationTemplate.activateError")),
      });
    }
  }

  return (
    <PageShell width="list">
      <PageHeader title={t("evaluationTemplate.title")} subtitle={t("evaluationTemplate.subtitle")}
        breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationTemplate.title") }]}
        actions={canCreate ? <Button variant="contained" onClick={() => navigate("/evaluation-templates/new")}>{t("evaluationTemplate.create")}</Button> : undefined} />
      <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
        {isLoading && <LoadingSkeleton rows={5} columns={5} />}
        {isError && <Box sx={{ p: 3 }}><PageError message={error?.message ?? t("evaluationTemplate.loadError")} /></Box>}
        {!isLoading && !isError && templates.length === 0 && (
          <EmptyState title={t("evaluationTemplate.noTemplates")} description={t("evaluationTemplate.noTemplatesDescription")}
            action={canCreate ? <Button variant="contained" onClick={() => navigate("/evaluation-templates/new")}>{t("evaluationTemplate.create")}</Button> : undefined} />
        )}
        {!isLoading && !isError && templates.length > 0 && (
          <TableRegion label={t("evaluationTemplate.title")}>
            <Table sx={{ minWidth: { xs: 600, sm: 800 } }} aria-label={t("evaluationTemplate.title")}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("evaluationTemplate.name")}</TableCell>
                  <TableCell>{t("evaluationTemplate.description")}</TableCell>
                  <TableCell align="right">{t("evaluationTemplate.criteriaCount")}</TableCell>
                  <TableCell align="right">{t("evaluationTemplate.status")}</TableCell>
                  <TableCell sx={{ width: 200 }} align="right">{t("common.actions")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {templates.map((template) => (
                  <TableRow key={template.id} hover sx={{ cursor: "pointer", "&:hover": { backgroundColor: "action.hover" } }}
                    {...rowKeyboardProps(() => navigate(`/evaluation-templates/${template.id}`))}
                    onClick={() => navigate(`/evaluation-templates/${template.id}`)}>
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 500 }}>{template.name}</Typography></TableCell>
                    <TableCell><Typography variant="body2" sx={{ color: "text.secondary", maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{template.description || "\u2014"}</Typography></TableCell>
                    <TableCell align="right"><Chip label={template.criteria.length} size="small" variant="outlined" /></TableCell>
                    <TableCell align="right"><StatusBadge label={template.isActive ? t("evaluationTemplate.active") : t("evaluationTemplate.inactive")} variant={template.isActive ? "success" : "default"} /></TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                        <Tooltip title={t("common.view")}><IconButton size="small" aria-label={t("common.view")} onClick={() => navigate(`/evaluation-templates/${template.id}`)} sx={{ color: "text.secondary" }}><Visibility fontSize="small" /></IconButton></Tooltip>
                        {canUpdate && <Tooltip title={t("common.edit")}><IconButton size="small" aria-label={t("common.edit")} onClick={() => navigate(`/evaluation-templates/${template.id}/edit`)} sx={{ color: "text.secondary" }}><Edit fontSize="small" /></IconButton></Tooltip>}
                        {canUpdate && (
                          <Tooltip title={template.isActive ? t("evaluationTemplate.deactivate") : t("evaluationTemplate.activate")}>
                            <IconButton size="small" aria-label={template.isActive ? t("evaluationTemplate.deactivate") : t("evaluationTemplate.activate")} onClick={() => handleToggleActive(template.id, template.isActive)}
                              sx={{ color: template.isActive ? "warning.main" : "success.main" }}>
                              <Chip label={template.isActive ? t("evaluationTemplate.deactivate") : t("evaluationTemplate.activate")} size="small"
                                color={template.isActive ? "warning" : "success"} variant="outlined" sx={{ cursor: "pointer" }} />
                            </IconButton>
                          </Tooltip>
                        )}
                        {canDelete && <Tooltip title={t("common.delete")}><IconButton size="small" aria-label={t("common.delete")} onClick={() => { setSelectedTemplateId(template.id); setDeleteDialogOpen(true); }} sx={{ color: "error.main" }}><Delete fontSize="small" /></IconButton></Tooltip>}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </Card>
      <ConfirmDialog open={deleteDialogOpen} title={t("evaluationTemplate.deleteTitle")} message={t("evaluationTemplate.deleteConfirm")}
        confirmLabel={t("common.delete")} confirmColor="error" loading={deleteMutation.isPending}
        onConfirm={handleDelete} onCancel={() => { setDeleteDialogOpen(false); setSelectedTemplateId(null); }} />
    </PageShell>
  );
}

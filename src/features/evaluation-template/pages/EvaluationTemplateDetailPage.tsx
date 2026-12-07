import Edit from "@mui/icons-material/Edit";
import { Box, Button, Divider, Grid, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { AccessDenied, DetailRow, PageError, PageHeader, PageLoading, PageShell, SectionCard, StatusBadge, TableRegion } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useEvaluationTemplate } from "../hooks/useEvaluationTemplate";

export function EvaluationTemplateDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuthStore();
  const templateId = Number(id);
  const canView = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.view);
  const canUpdate = hasPermission(currentUser?.permissions, permissions.employeeEvaluation.update);
  const { data: templateData, isLoading, isError, error } = useEvaluationTemplate(templateId);
  const template = templateData?.data;

  if (!canView) {
    return (
      <PageShell width="form">
        <PageHeader title={t("evaluationTemplate.detailTitle")}
          breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationTemplate.title"), to: "/evaluation-templates" }, { label: t("common.accessDenied") }]} />
        <SectionCard><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  if (isLoading) return <PageLoading />;
  if (isError || !template) return <PageError message={error?.message ?? t("evaluationTemplate.loadError")} />;

  const totalWeight = template.criteria.reduce((sum, c) => sum + c.weight, 0);

  return (
    <PageShell width="form">
      <PageHeader title={template.name} subtitle={template.description ?? ""}
        breadcrumbs={[{ label: t("common.home"), to: "/dashboard" }, { label: t("evaluationTemplate.title"), to: "/evaluation-templates" }, { label: template.name }]}
        actions={canUpdate ? <Button variant="contained" onClick={() => navigate(`/evaluation-templates/${templateId}/edit`)} startIcon={<Edit />}>{t("common.edit")}</Button> : undefined} />
      <SectionCard sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>{template.name}</Typography>
            <StatusBadge label={template.isActive ? t("evaluationTemplate.active") : t("evaluationTemplate.inactive")} variant={template.isActive ? "success" : "default"} />
          </Box>
        </Box>
        <Divider sx={{ mb: 3 }} />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}><DetailRow label={t("evaluationTemplate.criteriaCount")} value={String(template.criteria.length)} /></Grid>
          <Grid size={{ xs: 12, sm: 6 }}><DetailRow label={t("evaluationTemplate.totalWeight")} value={`${totalWeight.toFixed(1)}%`} /></Grid>
          {template.description && <Grid size={{ xs: 12 }}><DetailRow label={t("evaluationTemplate.description")} value={template.description} /></Grid>}
        </Grid>
      </SectionCard>
      <SectionCard>
        <Typography id="evaluation-template-criteria-heading" variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>{t("evaluationTemplate.criteria")}</Typography>
        {template.criteria.length === 0 ? (
          <Typography variant="body2" color="text.secondary">{t("evaluationTemplate.noCriteria")}</Typography>
        ) : (
          <TableRegion labelId="evaluation-template-criteria-heading">
              <Table size="small" aria-label={t("evaluationTemplate.criteria")}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: 50 }}>#</TableCell>
                  <TableCell>{t("evaluationTemplate.criterionName")}</TableCell>
                  <TableCell>{t("evaluationTemplate.criterionDescription")}</TableCell>
                  <TableCell align="right">{t("evaluationTemplate.maxScore")}</TableCell>
                  <TableCell align="right">{t("evaluationTemplate.weight")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {template.criteria.sort((a, b) => a.sortOrder - b.sortOrder).map((criterion, index) => (
                  <TableRow key={criterion.id}>
                    <TableCell><Typography variant="body2" sx={{ color: "text.secondary" }}>{index + 1}</Typography></TableCell>
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 500 }}>{criterion.name}</Typography></TableCell>
                    <TableCell><Typography variant="body2" sx={{ color: "text.secondary" }}>{criterion.description || "\u2014"}</Typography></TableCell>
                    <TableCell align="right"><Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>{criterion.maxScore}</Typography></TableCell>
                    <TableCell align="right"><Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>{criterion.weight}%</Typography></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </SectionCard>
    </PageShell>
  );
}

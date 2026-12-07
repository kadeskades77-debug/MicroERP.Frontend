import Receipt from "@mui/icons-material/Receipt";
import {
  Box,
  Button,
  Card,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatNumber, useTranslation } from "../../../app/i18n";
import { AccessDenied, DetailRow, LoadingSkeleton, PageError, PageHeader, PageShell, SectionCard, StatusBadge, TableRegion } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { usePayrollDetails } from "../hooks/usePayrollDetails";
import { getPayrollStatusKey, getPayrollStatusVariant } from "../utils/payrollUtils";

export function PayrollDetailsPage() {
  const { id, payrollId: payrollIdParam } = useParams<{
    id: string;
    payrollId: string;
  }>();
  const payrollId = Number(id ?? payrollIdParam);

  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);

  const { data, isLoading, isError, error } = usePayrollDetails(payrollId, canView);

  const payroll = data?.data;

  if (!canView) {
    return (
      <PageShell maxWidth={1200}>
        <PageHeader
          title={t("payroll.detailsTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payroll.periodsTitle"), to: "/payroll/periods" },
            { label: t("payroll.detailsTitle") },
          ]}
        />
        <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell maxWidth={1200}>
      <PageHeader
        title={t("payroll.detailsTitle")}
        subtitle={payroll?.employeeName}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payroll.periodsTitle"), to: "/payroll/periods" },
          { label: t("payroll.detailsTitle") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1 }}>
            {payroll && (
              <Button
                variant="outlined"
                startIcon={<Receipt />}
                onClick={() => navigate(`/payroll/${payrollId}/payslip`)}
              >
                {t("payroll.viewPayslip")}
              </Button>
            )}
          </Box>
        }
      />

      {isLoading && <LoadingSkeleton rows={3} columns={4} />}

      {isError && (
        <Box sx={{ p: 3 }}>
          <PageError message={error?.message ?? t("payroll.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && payroll && (
        <>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, mb: 3 }}>
            <SectionCard title={t("payroll.employeeInfo")}>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2.5 }}>
                <DetailRow label={t("payroll.employee")} value={payroll.employeeName} />
                <DetailRow label={t("payroll.period")} value={payroll.period} />
              </Box>
            </SectionCard>

            <SectionCard title={t("payroll.summary")}>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2.5 }}>
                <DetailRow label={t("payroll.status")} value={
                  <StatusBadge
                    label={t(getPayrollStatusKey(payroll.status) ?? "payroll.statusDraft")}
                    variant={getPayrollStatusVariant(payroll.status)}
                  />
                } />
                <DetailRow label={t("payroll.grossSalary")} value={formatNumber(payroll.grossSalary)} />
                <DetailRow label={t("payroll.netSalary")} value={
                  <Typography variant="body2" sx={{ fontWeight: 700, color: "primary.main" }}>
                    {formatNumber(payroll.netSalary)}
                  </Typography>
                } />
              </Box>
            </SectionCard>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, mb: 3 }}>
            <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3, p: 2.5, textAlign: "center" }}>
              <Typography variant="caption" sx={{ color: "text.secondary", textTransform: "uppercase", letterSpacing: "0.05em", fontSize: "0.6875rem" }}>
                {t("payroll.totalAllowances")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "success.main", mt: 0.5 }}>
                {formatNumber(payroll.totalAllowances)}
              </Typography>
            </Card>
            <Card elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3, p: 2.5, textAlign: "center" }}>
              <Typography variant="caption" sx={{ color: "text.secondary", textTransform: "uppercase", letterSpacing: "0.05em", fontSize: "0.6875rem" }}>
                {t("payroll.totalDeductions")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "error.main", mt: 0.5 }}>
                {formatNumber(payroll.totalDeductions)}
              </Typography>
            </Card>
          </Box>

          {payroll.items && payroll.items.length > 0 && (
            <SectionCard title={t("payroll.items")} sx={{ mb: 3 }}>
              <TableRegion label={t("payroll.items")}>
                <Table sx={{ minWidth: { xs: 400, sm: 500 } }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t("payroll.itemName")}</TableCell>
                      <TableCell>{t("payrollReports.componentType")}</TableCell>
                      <TableCell align="right">{t("payroll.itemAmount")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {payroll.items.map((item, index) => (
                      <TableRow key={`${item.salaryComponentId}-${index}`}>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {item.componentName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={item.type}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: "0.75rem" }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 500,
                              fontVariantNumeric: "tabular-nums",
                              color: item.amount >= 0 ? "success.main" : "error.main",
                            }}
                          >
                            {item.amount >= 0 ? "+" : ""}{formatNumber(item.amount)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableRegion>
            </SectionCard>
          )}
        </>
      )}
    </PageShell>
  );
}

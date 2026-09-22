import {
  Box,
  Button,
  Card,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import {
  DetailRow,
  LoadingSkeleton,
  PageError,
  PageHeader,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { usePayslip } from "../hooks/usePayslip";

export function PayslipPage() {
  const { id } = useParams<{ id: string }>();
  const payrollId = Number(id);

  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.payroll.view);

  const { data, isLoading, isError, error } = usePayslip(payrollId);
  const payslip = data?.data;

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 800, mx: "auto" }}>
        <PageHeader
          title={t("payroll.payslip")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("payroll.payslip") },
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
    <Box sx={{ maxWidth: 800, mx: "auto" }}>
      <PageHeader
        title={t("payroll.payslip")}
        subtitle={payslip?.employeeName}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payroll.periodsTitle"), to: "/payroll/periods" },
          { label: t("payroll.payslip") },
        ]}
        actions={
          <Button variant="outlined" onClick={() => navigate(-1)}>
            {t("common.back")}
          </Button>
        }
      />

      {isLoading && <LoadingSkeleton rows={3} columns={4} />}

      {isError && (
        <Box sx={{ p: 3 }}>
          <PageError message={error?.message ?? t("payroll.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && payslip && (
        <Card
          elevation={0}
          sx={{
            border: 1,
            borderColor: "divider",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              p: 4,
              textAlign: "center",
              borderBottom: 1,
              borderColor: "divider",
              backgroundColor: "action.hover",
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
              {t("payroll.payslip")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {payslip.periodName}
            </Typography>
          </Box>

          <Box sx={{ p: 4 }}>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2.5, mb: 3 }}>
              <DetailRow label={t("payroll.employee")} value={payslip.employeeName} />
              <DetailRow label={t("payroll.department")} value={payslip.departmentName} />
              <DetailRow label={t("payroll.position")} value={payslip.positionName} />
              <DetailRow label={t("payroll.period")} value={payslip.periodName} />
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 2 }}>
              {t("payroll.earnings")}
            </Typography>
            <TableContainer sx={{ mb: 3 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("payroll.itemName")}</TableCell>
                    <TableCell align="right">{t("payroll.itemAmount")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {t("payroll.basicSalary")}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                        {payslip.basicSalary.toLocaleString()}
                      </Typography>
                    </TableCell>
                  </TableRow>
                  {payslip.items
                    .filter((item) => item.amount > 0)
                    .map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Typography variant="body2">{item.name}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                            +{item.amount.toLocaleString()}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  <TableRow>
                    <TableCell sx={{ borderBottom: "none" }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {t("payroll.grossSalary")}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ borderBottom: "none" }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                        {payslip.grossSalary.toLocaleString()}
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 2 }}>
              {t("payroll.deductions")}
            </Typography>
            <TableContainer sx={{ mb: 3 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t("payroll.itemName")}</TableCell>
                    <TableCell align="right">{t("payroll.itemAmount")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {payslip.items
                    .filter((item) => item.amount < 0)
                    .map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Typography variant="body2">{item.name}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ color: "error.main", fontVariantNumeric: "tabular-nums" }}>
                            {item.amount.toLocaleString()}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  {payslip.items.filter((item) => item.amount < 0).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={2}>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {t("payroll.noDeductions")}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Divider sx={{ my: 2 }} />

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                p: 2.5,
                borderRadius: 2,
                backgroundColor: "action.hover",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {t("payroll.netSalary")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "primary.main" }}>
                {payslip.netSalary.toLocaleString()}
              </Typography>
            </Box>

            {(payslip.bankName || payslip.bankAccountNumber) && (
              <>
                <Divider sx={{ my: 3 }} />
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.9375rem", mb: 2 }}>
                  {t("payroll.paymentInfo")}
                </Typography>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2.5 }}>
                  <DetailRow label={t("payroll.bankName")} value={payslip.bankName ?? "-"} />
                  <DetailRow label={t("payroll.bankAccount")} value={payslip.bankAccountNumber ?? "-"} />
                </Box>
              </>
            )}
          </Box>
        </Card>
      )}
    </Box>
  );
}

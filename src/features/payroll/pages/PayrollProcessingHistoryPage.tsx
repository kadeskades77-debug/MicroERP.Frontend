import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
  MenuItem,
  Pagination,
} from "@mui/material";
import { useState } from "react";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
} from "../../../components";
import { usePayrollAuditLogs } from "../hooks/usePayrollAuditLogs";
import { AuditLogDetailDrawer } from "../../audit/components/AuditLogDetailDrawer";

const PAYROLL_ACTIONS = [
  "Generate Payroll",
  "Approve Payroll",
  "Approve Payroll Period",
  "Pay Payroll",
  "Pay Payroll Period",
  "Close",
  "Update",
  "Delete",
  "Create",
];

const PAYROLL_ENTITIES = [
  "Payroll",
  "PayrollPeriod",
  "PayrollAdjustment",
  "SalaryComponent",
  "EmployeeSalaryComponent",
];

function getActionColor(action: string): "success" | "error" | "primary" | "warning" | "info" | "default" {
  if (action.includes("Generate")) return "info";
  if (action.includes("Approve")) return "success";
  if (action.includes("Pay") && !action.includes("Payroll Period")) return "warning";
  if (action === "Close") return "error";
  if (action === "Create") return "success";
  if (action === "Update") return "primary";
  if (action === "Delete") return "error";
  return "default";
}

export function PayrollProcessingHistoryPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { currentUser } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [actionFilter, setActionFilter] = useState("");
  const [entityFilter, setEntityFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const filter = {
    action: actionFilter || undefined,
    entityName: entityFilter || undefined,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    pageNumber,
    pageSize: 20,
  };

  const { data, isLoading, isError, error } = usePayrollAuditLogs(filter);

  const canViewAudit = hasPermission(
    currentUser?.permissions,
    permissions.audit.view,
  );

  const canViewPayroll = hasPermission(
    currentUser?.permissions,
    permissions.payroll.view,
  );

  const canView = canViewAudit && canViewPayroll;

  const pagedData = data?.data;
  const items = pagedData?.items ?? [];
  const totalPages = pagedData?.totalPages ?? 1;

  function handleFilterChange() {
    setPageNumber(1);
  }

  function handleClearFilters() {
    setActionFilter("");
    setEntityFilter("");
    setFromDate("");
    setToDate("");
    setPageNumber(1);
  }

  const hasActiveFilters = actionFilter || entityFilter || fromDate || toDate;

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("payrollHistory.title")}
          subtitle={t("payrollHistory.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("navigation.payroll"), to: "/payroll/periods" },
            { label: t("payrollHistory.title") },
          ]}
        />
        <Card
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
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
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("payrollHistory.title")}
        subtitle={t("payrollHistory.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("navigation.payroll"), to: "/payroll/periods" },
          { label: t("payrollHistory.title") },
        ]}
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
            alignItems: "flex-end",
          }}
        >
          <TextField
            select
            size="small"
            label={t("payrollHistory.filterAction")}
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              handleFilterChange();
            }}
            sx={{ minWidth: { xs: "100%", sm: 200 } }}
          >
            <MenuItem value="">{t("common.all")}</MenuItem>
            {PAYROLL_ACTIONS.map((a) => (
              <MenuItem key={a} value={a}>
                {a}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            size="small"
            label={t("payrollHistory.filterEntity")}
            value={entityFilter}
            onChange={(e) => {
              setEntityFilter(e.target.value);
              handleFilterChange();
            }}
            sx={{ minWidth: { xs: "100%", sm: 200 } }}
          >
            <MenuItem value="">{t("common.all")}</MenuItem>
            {PAYROLL_ENTITIES.map((e) => (
              <MenuItem key={e} value={e}>
                {e}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            size="small"
            type="date"
            label={t("payrollHistory.fromDate")}
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              handleFilterChange();
            }}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ minWidth: { xs: "100%", sm: 160 } }}
          />

          <TextField
            size="small"
            type="date"
            label={t("payrollHistory.toDate")}
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              handleFilterChange();
            }}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ minWidth: { xs: "100%", sm: 160 } }}
          />

          {hasActiveFilters && (
            <Button
              variant="outlined"
              size="small"
              onClick={handleClearFilters}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("payrollHistory.clearFilters")}
            </Button>
          )}
        </Box>

        {isLoading && <LoadingSkeleton rows={10} columns={6} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("payrollHistory.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && items.length === 0 && (
          <EmptyState
            title={t("payrollHistory.noRecords")}
            description={t("payrollHistory.noRecordsDescription")}
          />
        )}

        {!isLoading && !isError && items.length > 0 && (
          <>
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 600, sm: 800 } }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: { xs: "auto", md: "18%" } }}>
                      {t("payrollHistory.dateTime")}
                    </TableCell>
                    <TableCell sx={{ width: "15%" }}>
                      {t("payrollHistory.user")}
                    </TableCell>
                    <TableCell sx={{ width: "15%" }}>
                      {t("payrollHistory.action")}
                    </TableCell>
                    <TableCell sx={{ width: "15%" }}>
                      {t("payrollHistory.entity")}
                    </TableCell>
                    {!isMobile && (
                      <TableCell sx={{ width: "10%" }}>
                        {t("payrollHistory.entityId")}
                      </TableCell>
                    )}
                    <TableCell
                      sx={{ width: { xs: 70, md: 80 }, textAlign: "end" }}
                    >
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {items.map((log) => (
                    <TableRow
                      key={log.id}
                      hover
                      sx={{ cursor: "pointer" }}
                      onClick={() => setSelectedId(log.id)}
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ whiteSpace: "nowrap" }}>
                          {new Date(log.createdOn).toLocaleString()}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {log.userName ?? "—"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={log.action}
                          size="small"
                          color={getActionColor(log.action)}
                          variant="outlined"
                          sx={{ fontWeight: 500 }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {log.entityName}
                        </Typography>
                      </TableCell>

                      {!isMobile && (
                        <TableCell>
                          <Typography variant="body2" sx={{ color: "text.secondary" }}>
                            {log.entityId ?? "—"}
                          </Typography>
                        </TableCell>
                      )}

                      <TableCell
                        sx={{ textAlign: "end" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Tooltip title={t("common.actions")}>
                          <IconButton
                            size="small"
                            onClick={() => setSelectedId(log.id)}
                            aria-label={t("common.actions")}
                            sx={{ color: "text.secondary" }}
                          >
                            →
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {totalPages > 1 && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  p: 2,
                  borderTop: 1,
                  borderColor: "divider",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("payrollHistory.totalRecords", {
                    count: String(pagedData?.totalCount ?? 0),
                  })}
                </Typography>
                <Pagination
                  count={totalPages}
                  page={pageNumber}
                  onChange={(_e, newPage) => setPageNumber(newPage)}
                  color="primary"
                  size={isMobile ? "small" : "medium"}
                />
              </Box>
            )}
          </>
        )}
      </Card>

      <AuditLogDetailDrawer
        open={selectedId !== null}
        auditLogId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </Box>
  );
}

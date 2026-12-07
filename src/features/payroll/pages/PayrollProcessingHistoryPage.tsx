import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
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
import { useId, useState } from "react";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDateTime, useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import {
  AccessDenied,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import {
  PAYROLL_ENTITY_NAMES,
  usePayrollAuditLogs,
} from "../hooks/usePayrollAuditLogs";
import {
  PAYROLL_ACTIONS,
  getActionColor,
} from "../utils/payrollHistoryActions";
import { AuditLogDetailDrawer } from "../../audit/components/AuditLogDetailDrawer";

const DEFAULT_ENTITY = "PayrollPeriod";

export function PayrollProcessingHistoryPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const tableTitleId = useId();
  const { currentUser } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [actionFilter, setActionFilter] = useState("");
  const [entityFilter, setEntityFilter] = useState(DEFAULT_ENTITY);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const filter = {
    action: actionFilter || undefined,
    entityName: entityFilter,
    fromDate: fromDate || undefined,
    toDate: toDate ? `${toDate}T23:59:59.999` : undefined,
    pageNumber,
    pageSize: 20,
  };

  const canViewAudit = hasPermission(
    currentUser?.permissions,
    permissions.audit.view,
  );

  const canViewPayroll = hasPermission(
    currentUser?.permissions,
    permissions.payroll.view,
  );

  const canView = canViewAudit && canViewPayroll;

  const { data, isLoading, isError, error } = usePayrollAuditLogs(filter, canView);

  const pagedData = data?.data;
  const items = pagedData?.items ?? [];
  const totalPages = pagedData?.totalPages ?? 1;

  function handleFilterChange() {
    setPageNumber(1);
  }

  function handleClearFilters() {
    setActionFilter("");
    setEntityFilter(DEFAULT_ENTITY);
    setFromDate("");
    setToDate("");
    setPageNumber(1);
  }

  const hasActiveFilters =
    actionFilter ||
    entityFilter !== DEFAULT_ENTITY ||
    fromDate ||
    toDate;

  if (!canView) {
    return (
      <PageShell>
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
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        titleId={tableTitleId}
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
        <FilterBar sx={{ alignItems: "flex-end" }} label={t("payrollHistory.title")}>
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
            {PAYROLL_ENTITY_NAMES.map((e) => (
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
              sx={{ color: "text.secondary" }}
            >
              {t("payrollHistory.clearFilters")}
            </Button>
          )}
        </FilterBar>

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
            <TableRegion labelId={tableTitleId}>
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
                      {...rowKeyboardProps(() => setSelectedId(log.id))}
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ whiteSpace: "nowrap" }}>
                          {formatDateTime(log.createdOn)}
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
            </TableRegion>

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
    </PageShell>
  );
}

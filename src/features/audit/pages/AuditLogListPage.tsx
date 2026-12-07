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
import { useState } from "react";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDateTime, useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import { AccessDenied, EmptyState, FilterBar, LoadingSkeleton, PageError, PageHeader, PageShell, TableRegion } from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useAuditLogs } from "../hooks/useAuditLogs";
import { AuditLogDetailDrawer } from "../components/AuditLogDetailDrawer";
import type { AuditLogFilterDto } from "../types/audit.types";

const ACTIONS = [
  "Create",
  "Update",
  "Delete",
  "Restore",
  "Activate",
  "Deactivate",
  "Login",
  "Logout",
  "Register",
  "ChangePassword",
  "ResetPassword",
  "ChangeEmail",
  "Lock",
  "Unlock",
  "AssignRole",
  "ReplaceRole",
  "DeleteUserRole",
  "AssignPermissionGroup",
  "ReplacePermissionGroup",
  "RemovePermissionGroup",
  "AssignManager",
  "Approve",
  "Reject",
  "Cancel",
];

const ENTITIES = [
  "Employee",
  "ApplicationUser",
  "Role",
  "PermissionGroup",
  "Permission",
  "Department",
  "EmployeeDocument",
  "EmployeeSalaryComponent",
  "EmployeeLeave",
  "LeaveAttachment",
  "EmployeeEvaluation",
  "EmployeeLoan",
  "EmployeeOvertime",
  "Payroll",
  "PayrollPeriod",
  "PayrollAdjustment",
  "SalaryComponent",
];

export function AuditLogListPage() {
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

  const filter: AuditLogFilterDto = {
    action: actionFilter || undefined,
    entityName: entityFilter || undefined,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    pageNumber,
    pageSize: 20,
  };

  const { data, isLoading, isError, error } = useAuditLogs(filter);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.audit.view,
  );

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
      <PageShell width="list">
        <PageHeader
          title={t("auditLogs.title")}
          subtitle={t("auditLogs.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("auditLogs.title") },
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
    <PageShell width="list">
      <PageHeader
        title={t("auditLogs.title")}
        subtitle={t("auditLogs.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("auditLogs.title") },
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
        <FilterBar sx={{ alignItems: "flex-end" }}>
          <TextField
            select
            size="small"
            label={t("auditLogs.action")}
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              handleFilterChange();
            }}
            sx={{ minWidth: { xs: "100%", sm: 180 } }}
          >
            <MenuItem value="">{t("common.all")}</MenuItem>
            {ACTIONS.map((a) => (
              <MenuItem key={a} value={a}>
                {a}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            size="small"
            label={t("auditLogs.entity")}
            value={entityFilter}
            onChange={(e) => {
              setEntityFilter(e.target.value);
              handleFilterChange();
            }}
            sx={{ minWidth: { xs: "100%", sm: 180 } }}
          >
            <MenuItem value="">{t("common.all")}</MenuItem>
            {ENTITIES.map((e) => (
              <MenuItem key={e} value={e}>
                {e}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            size="small"
            type="date"
            label={t("auditLogs.fromDate")}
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
            label={t("auditLogs.toDate")}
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
              {t("auditLogs.clearFilters")}
            </Button>
          )}
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={10} columns={6} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("auditLogs.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && items.length === 0 && (
          <EmptyState
            title={t("auditLogs.noLogs")}
            description={t("auditLogs.noLogsDescription")}
          />
        )}

        {!isLoading && !isError && items.length > 0 && (
          <>
            <TableRegion label={t("auditLogs.title")}>
              <Table
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 600, sm: 800 } }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: { xs: "auto", md: "18%" } }}>
                      {t("auditLogs.dateTime")}
                    </TableCell>
                    <TableCell sx={{ width: "15%" }}>
                      {t("auditLogs.user")}
                    </TableCell>
                    <TableCell sx={{ width: "12%" }}>
                      {t("auditLogs.action")}
                    </TableCell>
                    <TableCell sx={{ width: "15%" }}>
                      {t("auditLogs.entity")}
                    </TableCell>
                    {!isMobile && (
                      <TableCell sx={{ width: "10%" }}>
                        {t("auditLogs.entityId")}
                      </TableCell>
                    )}
                    <TableCell
                      sx={{ width: { xs: 70, md: 80 }, textAlign: "end" }}
                    >
                      {t("employee.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {items.map((log) => (
                    <TableRow
                      key={log.id}
                      hover
                      sx={{ cursor: "pointer" }}
                      {...rowKeyboardProps(() => setSelectedId(log.id))}
                      onClick={() => setSelectedId(log.id)}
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
                          color={
                            log.action === "Delete"
                              ? "error"
                              : log.action === "Create"
                                ? "success"
                                : log.action === "Update"
                                  ? "primary"
                                  : "default"
                          }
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
                        <Tooltip title={t("employee.view")}>
                          <IconButton
                            size="small"
                            onClick={() => setSelectedId(log.id)}
                            aria-label={t("employee.view")}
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
                  {t("auditLogs.totalRecords", {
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

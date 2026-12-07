import Refresh from "@mui/icons-material/Refresh";
import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Pagination,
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
} from "@mui/material";
import type { SxProps } from "@mui/material/styles";
import { useState } from "react";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDateTime, useTranslation } from "../../../app/i18n";
import {
  AccessDenied,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { AuditLogDetailDrawer } from "../../audit/components/AuditLogDetailDrawer";
import { useAuthStore } from "../../auth/store/authStore";
import { SEEDER_AUDIT_FILTER } from "../api/historyApi";
import { useAuditHistory } from "../hooks/useAuditHistory";
import type { AuditHistoryFilterDto } from "../types/auditHistory.types";

interface AuditHistorySectionProps {
  sx?: SxProps;
}

export function AuditHistorySection({ sx }: AuditHistorySectionProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { currentUser } = useAuthStore();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.audit.view,
  );

  const filter: AuditHistoryFilterDto = {
    action: SEEDER_AUDIT_FILTER.action,
    entityName: SEEDER_AUDIT_FILTER.entityName,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    pageNumber,
    pageSize: 20,
  };

  const historyQuery = useAuditHistory(filter, { enabled: canView });

  const pagedData = historyQuery.data?.data;
  const items = pagedData?.items ?? [];
  const totalPages = pagedData?.totalPages ?? 1;
  const hasActiveFilters = Boolean(fromDate || toDate);

  function handleClearFilters() {
    setFromDate("");
    setToDate("");
    setPageNumber(1);
  }

  if (!canView) {
    return (
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        <AccessDenied />
      </Card>
    );
  }

  return (
    <>
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          ...sx,
        }}
      >
        <FilterBar
          label={t("superadmin.auditHistory.title")}
          actions={
            <>
              <IconButton
                aria-label={t("common.refresh")}
                onClick={() => void historyQuery.refetch()}
                disabled={historyQuery.isFetching}
                size="small"
              >
                <Refresh fontSize="small" />
              </IconButton>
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
            </>
          }
        >
          <TextField
            size="small"
            type="date"
            label={t("auditLogs.fromDate")}
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPageNumber(1);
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
              setPageNumber(1);
            }}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ minWidth: { xs: "100%", sm: 160 } }}
          />
        </FilterBar>

        {historyQuery.isLoading && <LoadingSkeleton rows={10} columns={5} />}

        {historyQuery.isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={getApiErrorMessage(
                historyQuery.error,
                t("superadmin.auditHistory.loadError"),
              )}
              action={
                <Button
                  size="small"
                  onClick={() => void historyQuery.refetch()}
                  disabled={historyQuery.isFetching}
                >
                  {t("common.retry")}
                </Button>
              }
            />
          </Box>
        )}

        {!historyQuery.isLoading &&
          !historyQuery.isError &&
          items.length === 0 && (
            <EmptyState
              title={t("superadmin.auditHistory.noRecords")}
              description={t("superadmin.auditHistory.noRecordsDescription")}
            />
          )}

        {!historyQuery.isLoading &&
          !historyQuery.isError &&
          items.length > 0 && (
            <>
              <TableRegion label={t("superadmin.auditHistory.title")}>
                <Table
                  size={isMobile ? "small" : "medium"}
                  sx={{ minWidth: { xs: 480, sm: 640 } }}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ width: { xs: "auto", md: "30%" } }}>
                        {t("auditLogs.dateTime")}
                      </TableCell>
                      <TableCell sx={{ width: "25%" }}>
                        {t("auditLogs.user")}
                      </TableCell>
                      <TableCell sx={{ width: "15%" }}>
                        {t("auditLogs.action")}
                      </TableCell>
                      <TableCell sx={{ width: "20%" }}>
                        {t("auditLogs.entity")}
                      </TableCell>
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
                        {...rowKeyboardProps(() => setSelectedId(log.id))}
                        onClick={() => setSelectedId(log.id)}
                      >
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ whiteSpace: "nowrap" }}
                          >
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
                            variant="outlined"
                            sx={{ fontWeight: 500 }}
                          />
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2">
                            {log.entityName}
                          </Typography>
                        </TableCell>

                        <TableCell
                          sx={{ textAlign: "end" }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Tooltip title={t("common.view")}>
                            <IconButton
                              size="small"
                              onClick={() => setSelectedId(log.id)}
                              aria-label={t("common.view")}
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
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary" }}
                  >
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
    </>
  );
}

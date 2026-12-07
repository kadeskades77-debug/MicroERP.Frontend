import Add from "@mui/icons-material/Add";
import {
  Box,
  Button,
  Card,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { formatNumber, useTranslation } from "../../../../app/i18n";
import { getApiErrorMessage } from "../../../../services/api/apiError";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  AccessDenied,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  SearchField,
  TableRegion,
} from "../../../../components";
import { rowKeyboardProps } from "../../../../components/tableRowKeyboard";
import { useEmployeeLoans } from "../hooks/useEmployeeLoans";
import { LoanStatus } from "../types/employeeLoan.types";

const STATUS_LABELS: Record<number, string> = {
  [LoanStatus.Active]: "loan.statusActive",
  [LoanStatus.Completed]: "loan.statusCompleted",
  [LoanStatus.Suspended]: "loan.statusSuspended",
  [LoanStatus.Cancelled]: "loan.statusCancelled",
};

const STATUS_COLORS: Record<number, "success" | "info" | "warning" | "error"> = {
  [LoanStatus.Active]: "success",
  [LoanStatus.Completed]: "info",
  [LoanStatus.Suspended]: "warning",
  [LoanStatus.Cancelled]: "error",
};

export function EmployeeLoanListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const tableTitleId = useId();
  const { currentUser } = useAuthStore();

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.payrollLoan.view,
  );
  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payrollLoan.create,
  );

  const { data, isLoading, isError, error } = useEmployeeLoans(
    {
      search: searchText || undefined,
      status: statusFilter ? (Number(statusFilter) as LoanStatus) : undefined,
      pageNumber: page,
      pageSize,
    },
    canView,
  );

  const loans = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;
  const totalPages = data?.data?.totalPages ?? 1;

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          titleId={tableTitleId}
          title={t("loan.title")}
          subtitle={t("loan.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("loan.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        titleId={tableTitleId}
        title={t("loan.title")}
        subtitle={t("loan.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("loan.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/payroll/loans/new")}
              startIcon={<Add />}
            >
              {t("loan.create")}
            </Button>
          ) : undefined
        }
      />

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <FilterBar label={t("loan.title")}>
          <SearchField
            value={searchText}
            onChange={(value) => {
              setSearchText(value);
              setPage(1);
            }}
            placeholder={t("loan.searchPlaceholder")}
          />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("loan.filterStatus")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("loan.filterStatus")}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value="1">{t("loan.statusActive")}</MenuItem>
              <MenuItem value="2">{t("loan.statusCompleted")}</MenuItem>
              <MenuItem value="3">{t("loan.statusSuspended")}</MenuItem>
              <MenuItem value="4">{t("loan.statusCancelled")}</MenuItem>
            </Select>
          </FormControl>
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={6} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={getApiErrorMessage(error, t("loan.loadError"))} />
          </Box>
        )}

        {!isLoading && !isError && loans.length === 0 && (
          <EmptyState
            title={t("loan.noLoans")}
            description={t("loan.noLoansDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/payroll/loans/new")}
                >
                  {t("loan.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && loans.length > 0 && (
          <>
            <TableRegion labelId={tableTitleId}>
              <Table
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 600, sm: 900 } }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell>{t("loan.employee")}</TableCell>
                    <TableCell>{t("loan.title")}</TableCell>
                    {!isMobile && (
                      <TableCell>{t("loan.totalAmount")}</TableCell>
                    )}
                    <TableCell>{t("loan.remainingAmount")}</TableCell>
                    {!isMobile && (
                      <TableCell>{t("loan.installments")}</TableCell>
                    )}
                    <TableCell>{t("loan.status")}</TableCell>
                    <TableCell sx={{ textAlign: "end" }}>
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loans.map((loan) => (
                    <TableRow
                      key={loan.id}
                      hover
                      sx={{ cursor: "pointer" }}
                      {...rowKeyboardProps(() => navigate(`/payroll/loans/${loan.id}`))}
                      onClick={() => navigate(`/payroll/loans/${loan.id}`)}
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {loan.employeeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{loan.title}</Typography>
                      </TableCell>
                      {!isMobile && (
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ fontVariantNumeric: "tabular-nums" }}
                          >
                            {formatNumber(loan.totalAmount)}
                          </Typography>
                        </TableCell>
                      )}
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatNumber(loan.remainingAmount)}
                        </Typography>
                      </TableCell>
                      {!isMobile && (
                        <TableCell>
                          <Typography variant="body2">
                            {loan.numberOfInstallments}
                          </Typography>
                        </TableCell>
                      )}
                      <TableCell>
                        <Chip
                          label={t(
                            (loan.status != null
                              ? STATUS_LABELS[loan.status]
                              : undefined) ?? "loan.statusUnknown",
                          )}
                          color={
                            loan.status != null
                              ? STATUS_COLORS[loan.status] ?? "default"
                              : "default"
                          }
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell sx={{ textAlign: "end" }}>
                        <Button
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/payroll/loans/${loan.id}`);
                          }}
                          sx={{ color: "text.secondary" }}
                        >
                          {t("loan.viewDetails")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>

            {totalPages > 1 && (
              <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, newPage) => setPage(newPage)}
                  color="primary"
                />
              </Box>
            )}

            <Box
              sx={{
                px: 2,
                py: 1,
                borderTop: 1,
                borderColor: "divider",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {t("loan.showing")} {loans.length} {t("loan.of")} {totalCount}{" "}
                {t("loan.records")}
          </Typography>
        </Box>
      </>
        )}
      </Card>
    </PageShell>
  );
}

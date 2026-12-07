import {
  Autocomplete,
  Box,
  Button,
  Card,
  Chip,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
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
import { useId, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { formatNumber, useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  AccessDenied,
  ConfirmDialog,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  SearchField,
  TableRegion,
} from "../../../../components";
import { useDepartmentLookup } from "../../../employee/hooks/useDepartmentLookup";
import { useEmployeeLookup } from "../../../employee/hooks/useEmployeeLookup";
import { usePayrollPeriods } from "../../hooks/usePayrollPeriods";
import {
  pickDefaultPeriodSelection,
  resolvePeriodFilter,
} from "../../utils/periodSelection";
import type { PeriodSelection } from "../../utils/periodSelection";
import { PayrollPeriodMenu } from "../components/PayrollPeriodMenu";
import { useDeletePayrollAdjustment } from "../hooks/useDeletePayrollAdjustment";
import { usePayrollAdjustments } from "../hooks/usePayrollAdjustments";
import { AdjustmentType } from "../types/payrollAdjustment.types";

export function PayrollAdjustmentListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const tableTitleId = useId();
  const { currentUser } = useAuthStore();
  const deleteAdjustment = useDeletePayrollAdjustment();

  const [searchText, setSearchText] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  // null = no explicit choice yet; the default (latest closed, else latest
  // available period) derived from the periods response applies instead.
  const [periodSelection, setPeriodSelection] =
    useState<PeriodSelection | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState<string>("");
  const [employeeFilter, setEmployeeFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.payroll.view,
  );
  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payroll.create,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.payroll.delete,
  );
  // The department / employee lookup endpoints are permission-gated server
  // side (`HR.Department.View` / `HR.Employee.View`); payroll-only roles hold
  // neither, so their filters are not rendered at all instead of showing an
  // empty control backed by a forbidden request.
  const canFilterByDepartment = hasPermission(
    currentUser?.permissions,
    permissions.department.view,
  );
  const canFilterByEmployee = hasPermission(
    currentUser?.permissions,
    permissions.employee.view,
  );

  const {
    data: periodsData,
    isPending: periodsPending,
    isError: periodsError,
    refetch: refetchPeriods,
  } = usePayrollPeriods({
    enabled: canView,
  });
  const { data: departmentsData } = useDepartmentLookup();
  const { data: employeesData, isLoading: employeesLoading } =
    useEmployeeLookup();
  const periods = useMemo(() => periodsData?.data ?? [], [periodsData]);
  const departments = departmentsData?.data ?? [];
  const employees = employeesData?.data ?? [];

  // Default selection derived from the periods response — latest closed
  // period, falling back to the latest available period, null when no
  // periods exist (the list query then stays disabled instead of firing
  // an unfiltered request).
  const defaultPeriodSelection = useMemo(
    () => pickDefaultPeriodSelection(periods),
    [periods],
  );
  const activePeriodSelection = periodSelection ?? defaultPeriodSelection;
  const resolvedPeriodFilter = useMemo(
    () => resolvePeriodFilter(activePeriodSelection),
    [activePeriodSelection],
  );

  const { data, isLoading, isError, error } = usePayrollAdjustments(
    {
      search: searchText || undefined,
      type: typeFilter ? (Number(typeFilter) as AdjustmentType) : undefined,
      payrollPeriodId: resolvedPeriodFilter?.payrollPeriodId,
      year: resolvedPeriodFilter?.year,
      periodStatus: resolvedPeriodFilter?.periodStatus,
      departmentId: departmentFilter ? Number(departmentFilter) : undefined,
      employeeId: employeeFilter ? Number(employeeFilter) : undefined,
      pageNumber: page,
      pageSize,
    },
    canView && resolvedPeriodFilter !== null,
  );

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [adjustmentToDelete, setAdjustmentToDelete] = useState<{
    id: number;
    title: string;
  } | null>(null);

  const adjustments = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;
  const totalPages = data?.data?.totalPages ?? 1;

  function handleDeleteClick(id: number, title: string) {
    setAdjustmentToDelete({ id, title });
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!adjustmentToDelete) return;

    deleteAdjustment.mutate(adjustmentToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("adjustment.deleteSuccess"));
        } else {
          showError(result.message || t("adjustment.deleteError"));
        }
        setDeleteDialogOpen(false);
        setAdjustmentToDelete(null);
      },
      onError: () => {
        showError(t("adjustment.deleteError"));
        setDeleteDialogOpen(false);
        setAdjustmentToDelete(null);
      },
    });
  }

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          titleId={tableTitleId}
          title={t("adjustment.title")}
          subtitle={t("adjustment.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("adjustment.title") },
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
        title={t("adjustment.title")}
        subtitle={t("adjustment.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("adjustment.title") },
        ]}
        actions={
          canCreate ? (
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="outlined"
                onClick={() => navigate("/payroll/adjustments/batch")}
                sx={{ color: "text.secondary" }}
              >
                {t("adjustment.batchCreate")}
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate("/payroll/adjustments/new")}
                startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
              >
                {t("adjustment.create")}
              </Button>
            </Box>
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
        <FilterBar label={t("adjustment.title")}>
          <SearchField
            value={searchText}
            onChange={(value) => {
              setSearchText(value);
              setPage(1);
            }}
            placeholder={t("adjustment.searchPlaceholder")}
            label={t("adjustment.filterName")}
          />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("adjustment.filterType")}</InputLabel>
            <Select
              value={typeFilter}
              label={t("adjustment.filterType")}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value="1">{t("adjustment.typeBonus")}</MenuItem>
              <MenuItem value="2">{t("adjustment.typeDeduction")}</MenuItem>
            </Select>
          </FormControl>
          <PayrollPeriodMenu
            periods={periods}
            value={activePeriodSelection}
            onChange={(selection) => {
              setPeriodSelection(selection);
              setPage(1);
            }}
            disabled={periodsPending || periodsError || periods.length === 0}
          />
          {canFilterByDepartment && (
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>{t("adjustment.filterDepartment")}</InputLabel>
              <Select
                value={departmentFilter}
                label={t("adjustment.filterDepartment")}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  setPage(1);
                }}
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {departments.map((department) => (
                  <MenuItem
                    key={department.value}
                    value={String(department.value)}
                  >
                    {department.text}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          {canFilterByEmployee && (
            <Autocomplete
              size="small"
              options={employees}
              getOptionLabel={(option) => option.text}
              isOptionEqualToValue={(option, value) =>
                Number(option.value) === Number(value.value)
              }
              value={
                employees.find(
                  (employee) => Number(employee.value) === Number(employeeFilter),
                ) ?? null
              }
              onChange={(_event, newValue) => {
                setEmployeeFilter(newValue ? String(newValue.value) : "");
                setPage(1);
              }}
              loading={employeesLoading}
              noOptionsText={t("adjustment.noEmployees")}
              loadingText={t("common.loading")}
              sx={{ minWidth: { xs: "100%", sm: 240 } }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t("adjustment.filterEmployee")}
                  placeholder={t("common.search")}
                  slotProps={{
                    htmlInput: { "aria-label": t("adjustment.filterEmployee") },
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: "background.default",
                    },
                  }}
                />
              )}
            />
          )}
        </FilterBar>

        {periodsPending && <LoadingSkeleton rows={5} columns={6} />}

        {periodsError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={t("adjustment.periodLoadError")}
              action={
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => refetchPeriods()}
                >
                  {t("common.retry")}
                </Button>
              }
            />
          </Box>
        )}

        {!periodsPending && !periodsError && !resolvedPeriodFilter && (
          <EmptyState
            title={t("payroll.noPeriods")}
            description={t("payroll.noPeriodsDescription")}
          />
        )}

        {resolvedPeriodFilter && isLoading && (
          <LoadingSkeleton rows={5} columns={6} />
        )}

        {resolvedPeriodFilter && isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("adjustment.loadError")} />
          </Box>
        )}

        {resolvedPeriodFilter &&
          !isLoading &&
          !isError &&
          adjustments.length === 0 && (
            <EmptyState
              title={t("adjustment.noAdjustments")}
              description={t("adjustment.noAdjustmentsDescription")}
              action={
                canCreate ? (
                  <Button
                    variant="contained"
                    onClick={() => navigate("/payroll/adjustments/new")}
                  >
                    {t("adjustment.create")}
                  </Button>
                ) : undefined
              }
            />
          )}

        {resolvedPeriodFilter &&
          !isLoading &&
          !isError &&
          adjustments.length > 0 && (
          <>
            <TableRegion labelId={tableTitleId}>
              <Table
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 600, sm: 800 } }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell>{t("adjustment.employee")}</TableCell>
                    <TableCell>{t("adjustment.title")}</TableCell>
                    {!isMobile && (
                      <TableCell>{t("adjustment.type")}</TableCell>
                    )}
                    <TableCell>{t("adjustment.amount")}</TableCell>
                    {!isMobile && (
                      <TableCell>{t("adjustment.period")}</TableCell>
                    )}
                    <TableCell>{t("adjustment.status")}</TableCell>
                    <TableCell sx={{ textAlign: "end" }}>
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {adjustments.map((adj) => (
                    <TableRow key={adj.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {adj.employeeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{adj.title}</Typography>
                      </TableCell>
                      {!isMobile && (
                        <TableCell>
                          <Chip
                            label={
                              adj.type === AdjustmentType.Bonus
                                ? t("adjustment.typeBonus")
                                : t("adjustment.typeDeduction")
                            }
                            color={
                              adj.type === AdjustmentType.Bonus
                                ? "success"
                                : "warning"
                            }
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                      )}
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatNumber(adj.amount)}
                        </Typography>
                      </TableCell>
                      {!isMobile && (
                        <TableCell>
                          <Typography variant="body2">
                            #{adj.payrollPeriodId}
                          </Typography>
                        </TableCell>
                      )}
                      <TableCell>
                        <Chip
                          label={
                            adj.isApplied
                              ? t("adjustment.applied")
                              : t("adjustment.pending")
                          }
                          color={adj.isApplied ? "success" : "default"}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell sx={{ textAlign: "end" }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          {!adj.isApplied && canDelete && (
                            <Tooltip title={t("common.delete")}>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  handleDeleteClick(adj.id, adj.title)
                                }
                                aria-label={t("common.delete")}
                                sx={{ color: "error.main" }}
                              >
                                🗑
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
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
                  justifyContent: "center",
                  p: 2,
                }}
              >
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
                {t("adjustment.showing")} {adjustments.length}{" "}
                {t("adjustment.of")} {totalCount} {t("adjustment.records")}
              </Typography>
            </Box>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("adjustment.deleteTitle")}
        message={t("adjustment.deleteMessage")}
        itemName={adjustmentToDelete?.title}
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteAdjustment.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setAdjustmentToDelete(null);
        }}
      />
    </PageShell>
  );
}

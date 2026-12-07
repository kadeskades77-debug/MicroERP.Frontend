import {
  Box,
  Button,
  Card,
  CircularProgress,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { isCancel } from "axios";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDate, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import {
  ConfirmDialog,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  SearchField,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useDeleteTicket } from "../hooks/useDeleteTicket";
import { useTicketCategories } from "../hooks/useTicketCategories";
import { useTickets } from "../hooks/useTickets";
import {
  exportTicketsReport,
  fetchAllFilteredTickets,
} from "../utils/exportTickets";
import {
  getPriorityLabel,
  getPriorityVariant,
  getStatusLabel,
  getStatusVariant,
  TicketPriority,
  TicketStatus,
  type TicketDto,
  type TicketFilterDto,
} from "../types/ticket.types";

export function TicketListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess, showSnackbar } = useSnackbar();

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [priorityFilter, setPriorityFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [employeeFilter, setEmployeeFilter] = useState<string>("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("");
  const [awaitingTriageFilter, setAwaitingTriageFilter] =
    useState<string>("");
  const [myDepartmentFilter, setMyDepartmentFilter] = useState<string>("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [exporting, setExporting] = useState(false);

  const [debouncedSearchText, setDebouncedSearchText] = useState("");
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    searchDebounceRef.current = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 300);

    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, [searchText]);

  const exportControllerRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      exportControllerRef.current?.abort();
    };
  }, []);

  const { data: employeeLookupData } = useEmployeeLookup();
  const { data: departmentLookupData } = useDepartmentLookup();
  const categoriesQuery = useTicketCategories();

  const employeeOptions = employeeLookupData?.data ?? [];
  const departmentOptions = departmentLookupData?.data ?? [];
  const categories = categoriesQuery.data?.data ?? [];

  const filters: TicketFilterDto = {
    search: debouncedSearchText || undefined,
    status:
      statusFilter !== ""
        ? (statusFilter as TicketStatus)
        : undefined,
    priority:
      priorityFilter !== ""
        ? (priorityFilter as TicketPriority)
        : undefined,
    categoryId: categoryFilter !== "" ? Number(categoryFilter) : undefined,
    assignedToEmployeeId:
      employeeFilter !== "" ? Number(employeeFilter) : undefined,
    assignedDepartmentId:
      departmentFilter !== "" ? Number(departmentFilter) : undefined,
    awaitingTriage:
      awaitingTriageFilter === "true" ? true : undefined,
    myDepartment: myDepartmentFilter === "true" ? true : undefined,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, error } = useTickets(filters);
  const { currentUser } = useAuthStore();
  const deleteTicket = useDeleteTicket();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState<TicketDto | null>(
    null,
  );

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.ticket.create,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.ticket.delete,
  );
  const canView = hasPermission(
    currentUser?.permissions,
    permissions.ticket.view,
  );
  const canTriage = hasPermission(
    currentUser?.permissions,
    permissions.ticket.assign,
  );

  const tickets = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;

  function handleSearchChange(value: string) {
    setSearchText(value);
    setPage(0);
  }

  function handleStatusFilterChange(value: string) {
    setStatusFilter(value);
    setPage(0);
  }

  function handlePriorityFilterChange(value: string) {
    setPriorityFilter(value);
    setPage(0);
  }

  function handleCategoryFilterChange(value: string) {
    setCategoryFilter(value);
    setPage(0);
  }

  function handleEmployeeFilterChange(value: string) {
    setEmployeeFilter(value);
    setPage(0);
  }

  function handleDepartmentFilterChange(value: string) {
    setDepartmentFilter(value);
    setPage(0);
  }

  function handleAwaitingTriageFilterChange(value: string) {
    setAwaitingTriageFilter(value);
    setPage(0);
  }

  function handleMyDepartmentFilterChange(value: string) {
    setMyDepartmentFilter(value);
    setPage(0);
  }

  function handleFromDateChange(value: string) {
    setFromDate(value);
    setPage(0);
  }

  function handleToDateChange(value: string) {
    setToDate(value);
    setPage(0);
  }

  function handleClearFilters() {
    setSearchText("");
    setStatusFilter("");
    setPriorityFilter("");
    setCategoryFilter("");
    setEmployeeFilter("");
    setDepartmentFilter("");
    setAwaitingTriageFilter("");
    setMyDepartmentFilter("");
    setFromDate("");
    setToDate("");
    setPage(0);
  }

  function handleChangePage(_event: unknown, newPage: number) {
    setPage(newPage);
  }

  function handleChangeRowsPerPage(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }

  function handleDeleteClick(ticket: TicketDto) {
    setTicketToDelete(ticket);
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!ticketToDelete) return;

    deleteTicket.mutate(ticketToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("ticket.deleteSuccess"));
        } else {
          showError(result.message || t("ticket.deleteError"));
        }
        setDeleteDialogOpen(false);
        setTicketToDelete(null);
      },
      onError: () => {
        showError(t("ticket.deleteError"));
        setDeleteDialogOpen(false);
        setTicketToDelete(null);
      },
    });
  }

  function handleDeleteCancel() {
    setDeleteDialogOpen(false);
    setTicketToDelete(null);
  }

  function handleCancelExport() {
    exportControllerRef.current?.abort();
  }

  async function handleExport() {
    if (exporting || exportControllerRef.current) return;

    const controller = new AbortController();
    exportControllerRef.current = controller;
    setExporting(true);

    try {
      const { tickets, truncated, totalRowCount } =
        await fetchAllFilteredTickets(filters, {
          signal: controller.signal,
        });
      exportTicketsReport({ tickets, t });

      if (isMountedRef.current) {
        if (truncated) {
          showSnackbar(
            t("ticket.exportTruncated", {
              count: String(tickets.length),
              total: String(totalRowCount),
            }),
            "warning",
          );
        } else {
          showSuccess(t("ticket.exportSuccess"));
        }
      }
    } catch (error) {
      if (isCancel(error)) {
        if (isMountedRef.current) {
          showSnackbar(t("ticket.exportCancelled"), "info");
        }
      } else if (isMountedRef.current) {
        showError(t("ticket.exportError"));
      }
    } finally {
      if (exportControllerRef.current === controller) {
        exportControllerRef.current = null;
      }

      if (isMountedRef.current) {
        setExporting(false);
      }
    }
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("ticket.title")}
        subtitle={t("ticket.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("ticket.title") },
        ]}
        actions={
          <>
            {canView && (
              <Button
                variant="outlined"
                aria-busy={exporting}
                startIcon={
                  exporting ? <CircularProgress size={16} /> : <DownloadIcon />
                }
                onClick={handleExport}
                disabled={exporting || isLoading || isError || totalCount === 0}
              >
                {exporting ? t("ticket.exporting") : t("ticket.exportExcel")}
              </Button>
            )}
            {canView && exporting && (
              <Button
                variant="outlined"
                onClick={handleCancelExport}
                sx={{ color: "text.secondary" }}
              >
                {t("ticket.cancelExport")}
              </Button>
            )}
            {canCreate && (
              <Button
                variant="contained"
                onClick={() => navigate("/tickets/new")}
                startIcon={
                  <Box component="span" sx={{ fontSize: "1.1em" }}>
                    +
                  </Box>
                }
              >
                {t("ticket.create")}
              </Button>
            )}
          </>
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
        <FilterBar>
          <SearchField
            placeholder={t("ticket.searchPlaceholder")}
            value={searchText}
            onChange={handleSearchChange}
          />

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("ticket.filterStatus")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("ticket.filterStatus")}
              onChange={(e) =>
                handleStatusFilterChange(e.target.value as string)
              }
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("ticket.allStatuses")}</MenuItem>
              <MenuItem value={String(TicketStatus.Open)}>
                {t("ticket.statusOpen")}
              </MenuItem>
              <MenuItem value={String(TicketStatus.Assigned)}>
                {t("ticket.statusAssigned")}
              </MenuItem>
              <MenuItem value={String(TicketStatus.InProgress)}>
                {t("ticket.statusInProgress")}
              </MenuItem>
              <MenuItem value={String(TicketStatus.Pending)}>
                {t("ticket.statusPending")}
              </MenuItem>
              <MenuItem value={String(TicketStatus.Resolved)}>
                {t("ticket.statusResolved")}
              </MenuItem>
              <MenuItem value={String(TicketStatus.Closed)}>
                {t("ticket.statusClosed")}
              </MenuItem>
              <MenuItem value={String(TicketStatus.Cancelled)}>
                {t("ticket.statusCancelled")}
              </MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("ticket.filterPriority")}</InputLabel>
            <Select
              value={priorityFilter}
              label={t("ticket.filterPriority")}
              onChange={(e) =>
                handlePriorityFilterChange(e.target.value as string)
              }
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("ticket.allPriorities")}</MenuItem>
              <MenuItem value={String(TicketPriority.Low)}>
                {t("ticket.priorityLow")}
              </MenuItem>
              <MenuItem value={String(TicketPriority.Medium)}>
                {t("ticket.priorityMedium")}
              </MenuItem>
              <MenuItem value={String(TicketPriority.High)}>
                {t("ticket.priorityHigh")}
              </MenuItem>
              <MenuItem value={String(TicketPriority.Critical)}>
                {t("ticket.priorityCritical")}
              </MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("ticket.filterCategory")}</InputLabel>
            <Select
              value={categoryFilter}
              label={t("ticket.filterCategory")}
              onChange={(e) =>
                handleCategoryFilterChange(e.target.value as string)
              }
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("ticket.allCategories")}</MenuItem>
              {categories.map((category) => (
                <MenuItem key={category.id} value={String(category.id)}>
                  {category.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("ticket.filterEmployee")}</InputLabel>
            <Select
              value={employeeFilter}
              label={t("ticket.filterEmployee")}
              onChange={(e) =>
                handleEmployeeFilterChange(e.target.value as string)
              }
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("ticket.allEmployees")}</MenuItem>
              {employeeOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.text}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("ticket.filterDepartment")}</InputLabel>
            <Select
              value={departmentFilter}
              label={t("ticket.filterDepartment")}
              onChange={(e) =>
                handleDepartmentFilterChange(e.target.value as string)
              }
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("ticket.allDepartments")}</MenuItem>
              {departmentOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.text}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {canTriage && (
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>{t("ticket.filterAwaitingTriage")}</InputLabel>
              <Select
                value={awaitingTriageFilter}
                label={t("ticket.filterAwaitingTriage")}
                onChange={(e) =>
                  handleAwaitingTriageFilterChange(e.target.value as string)
                }
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">{t("ticket.filterAny")}</MenuItem>
                <MenuItem value="true">
                  {t("ticket.filterOnly")}
                </MenuItem>
              </Select>
            </FormControl>
          )}

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t("ticket.filterMyDepartment")}</InputLabel>
            <Select
              value={myDepartmentFilter}
              label={t("ticket.filterMyDepartment")}
              onChange={(e) =>
                handleMyDepartmentFilterChange(e.target.value as string)
              }
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("ticket.filterAny")}</MenuItem>
              <MenuItem value="true">{t("ticket.filterOnly")}</MenuItem>
            </Select>
          </FormControl>

          <TextField
            size="small"
            type="date"
            label={t("ticket.filterFromDate")}
            value={fromDate}
            onChange={(e) => handleFromDateChange(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{
              minWidth: 150,
              "& .MuiOutlinedInput-root": {
                backgroundColor: "background.default",
              },
            }}
          />

          <TextField
            size="small"
            type="date"
            label={t("ticket.filterToDate")}
            value={toDate}
            onChange={(e) => handleToDateChange(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{
              minWidth: 150,
              "& .MuiOutlinedInput-root": {
                backgroundColor: "background.default",
              },
            }}
          />

          {(searchText ||
            statusFilter ||
            priorityFilter ||
            categoryFilter ||
            employeeFilter ||
            departmentFilter ||
            awaitingTriageFilter ||
            myDepartmentFilter ||
            fromDate ||
            toDate) && (
            <Button
              variant="outlined"
              size="small"
              onClick={handleClearFilters}
              sx={{ color: "text.secondary" }}
            >
              {t("ticket.clearFilters")}
            </Button>
          )}
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={8} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("ticket.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && tickets.length === 0 && (
          <EmptyState
            title={t("ticket.noTickets")}
            description={t("ticket.noTicketsDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/tickets/new")}
                >
                  {t("ticket.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && tickets.length > 0 && (
          <>
            <TableRegion label={t("ticket.title")}>
              <Table sx={{ minWidth: { xs: 600, sm: 900 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: "12%" }}>
                      {t("ticket.ticketNumber")}
                    </TableCell>
                    <TableCell sx={{ width: "25%" }}>
                      {t("ticket.title_label")}
                    </TableCell>
                    <TableCell sx={{ width: "12%" }}>
                      {t("ticket.category")}
                    </TableCell>
                    <TableCell sx={{ width: "10%" }}>
                      {t("ticket.priority")}
                    </TableCell>
                    <TableCell sx={{ width: "10%" }}>
                      {t("ticket.status")}
                    </TableCell>
                    <TableCell sx={{ width: "15%" }}>
                      {t("ticket.assignedEmployee")}
                    </TableCell>
                    <TableCell sx={{ width: "10%" }}>
                      {t("ticket.dueDate")}
                    </TableCell>
                    <TableCell
                      sx={{ width: "6%", textAlign: "end" }}
                    >
                      {t("ticket.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {tickets.map((ticket) => (
                    <TableRow
                      key={ticket.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": {
                          backgroundColor: "action.hover",
                        },
                      }}
                      {...rowKeyboardProps(() => navigate(`/tickets/${ticket.id}`))}
                      onClick={() => navigate(`/tickets/${ticket.id}`)}
                    >
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {ticket.ticketNumber}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500 }}
                        >
                          {ticket.title}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {ticket.categoryName}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <StatusBadge
                          label={getPriorityLabel(ticket.priority, t)}
                          variant={getPriorityVariant(ticket.priority)}
                        />
                      </TableCell>

                      <TableCell>
                        <StatusBadge
                          label={getStatusLabel(ticket.status, t)}
                          variant={getStatusVariant(ticket.status)}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {ticket.assignedToEmployeeName ?? "—"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {ticket.dueOn
                            ? formatDate(ticket.dueOn)
                            : "—"}
                        </Typography>
                      </TableCell>

                      <TableCell
                        sx={{ textAlign: "end" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          {canView && (
                            <Tooltip title={t("ticket.view")}>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  navigate(`/tickets/${ticket.id}`)
                                }
                                aria-label={t("ticket.view")}
                                sx={{ color: "text.secondary" }}
                              >
                                →
                              </IconButton>
                            </Tooltip>
                          )}

                          {canDelete && (
                            <Tooltip title={t("ticket.delete")}>
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteClick(ticket)}
                                aria-label={t("ticket.delete")}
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

            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 20, 50, 100]}
              sx={{
                borderTop: 1,
                borderColor: "divider",
              }}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("ticket.deleteTitle")}
        message={t("ticket.confirmDelete")}
        itemName={ticketToDelete?.ticketNumber}
        confirmLabel={t("ticket.delete")}
        confirmColor="error"
        loading={deleteTicket.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </PageShell>
  );
}

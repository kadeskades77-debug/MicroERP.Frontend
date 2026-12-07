import AccessTime from "@mui/icons-material/AccessTime";
import Add from "@mui/icons-material/Add";
import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import Search from "@mui/icons-material/Search";
import {
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  Link as MuiLink,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { Link as RouterLink, useLocation, useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  HEADER_HEIGHT,
  MOBILE_HEADER_HEIGHT,
} from "../../../app/layouts/shellLayout";
import { typeScale } from "../../../app/theme/tokens";
import {
  AccessDenied,
  ConfirmDialog,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import { RejectOvertimeDialog } from "../components/RejectOvertimeDialog";
import {
  useApproveOvertime,
  useBulkApproveOvertime,
  useCreateOvertimeApprovalSelection,
  useDeleteOvertime,
  useDeleteOvertimeApprovalSelection,
  useOvertimeRows,
  useRejectOvertime,
  type OvertimeListMode,
} from "../hooks/useOvertimes";
import type {
  BulkApproveOvertimeDto,
  OvertimeReportFilterDto,
} from "../types/attendance.types";
import { OvertimeType, OvertimeSource, OvertimeStatus } from "../types/attendance.types";
import {
  formatOvertimeAmount,
  formatOvertimeDateTime,
  formatOvertimeHours,
  getOvertimeDepartmentName,
  getOvertimeSourceLabel,
  getOvertimeStatusLabel,
  getOvertimeStatusVariant,
  getOvertimeTypeLabel,
  isOvertimePending,
} from "../utils/overtime";

interface OvertimeListPageProps {
  mode: OvertimeListMode;
}

interface OvertimeSelectionSnapshot {
  token: string;
  eligibleCount: number;
  ids: Set<number>;
  excludedIds: Set<number>;
  expiresAtUtc: string;
  capturedAtUtc: string;
}

function isExpiredSelectionMessage(message: string): boolean {
  const normalized = message.toLowerCase();

  // Match only the backend's dedicated selection-token failures. Broad
  // substrings such as "selection token" also appear in unrelated
  // validation messages and must not discard a valid selection.
  return (
    normalized.includes("selection expired or was already used") ||
    normalized.includes("invalid or expired overtime selection token")
  );
}

function formatSelectionTime(iso: string, language: "en" | "ar"): string {
  return new Date(iso).toLocaleTimeString(
    language === "ar" ? "ar-EG" : "en-US",
    { hour: "2-digit", minute: "2-digit" },
  );
}

// Date-only strings built from the local calendar (never UTC), matching the
// `yyyy-MM-dd` format the `type="date"` inputs produce and the backend
// `fromDate` / `toDate` params expect.
function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function currentMonthRange(): { from: string; to: string } {
  const now = new Date();
  return {
    from: toIsoDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    to: toIsoDate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  };
}

// The three aggregate views open on the current calendar month so the
// default screen is not the whole history; the employee-scoped history
// page keeps its existing unbounded default.
function monthScopedByDefault(mode: OvertimeListMode): boolean {
  return mode === "all" || mode === "pending" || mode === "unpaid";
}

export function OvertimeListPage({ mode }: OvertimeListPageProps) {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { showError, showSuccess, showSnackbar } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(currentUser?.permissions, permissions.overtime.view);
  const canCreate = hasPermission(currentUser?.permissions, permissions.overtime.create);
  const canUpdate = hasPermission(currentUser?.permissions, permissions.overtime.update);
  const canDelete = hasPermission(currentUser?.permissions, permissions.overtime.delete);
  const canApprove = hasPermission(
    currentUser?.permissions,
    permissions.overtime.approvalApprove,
  );
  const canReject = hasPermission(
    currentUser?.permissions,
    permissions.overtime.approvalReject,
  );
  // The employee / department lookup endpoints are permission-gated server
  // side (`HR.Employee.View` / `HR.Department.View`); Overtime-only roles hold
  // neither, so their filters are not rendered at all instead of showing an
  // empty control backed by a forbidden request.
  const canFilterByEmployee = hasPermission(
    currentUser?.permissions,
    permissions.employee.view,
  );
  const canFilterByDepartment = hasPermission(
    currentUser?.permissions,
    permissions.department.view,
  );

  const employeeId = Number(params.employeeId ?? 0);

  // Current-month default seeded once at mount (lazy `useState` initializers),
  // so later rerenders and refetches never overwrite a range the user has
  // since edited or cleared via Apply / Clear.
  const initialRange = monthScopedByDefault(mode) ? currentMonthRange() : null;

  const [employeeIdFilter, setEmployeeIdFilter] = useState("");
  const [departmentIdFilter, setDepartmentIdFilter] = useState("");
  const [dateFromFilter, setDateFromFilter] = useState(initialRange?.from ?? "");
  const [dateToFilter, setDateToFilter] = useState(initialRange?.to ?? "");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [isPaidFilter, setIsPaidFilter] = useState("");

  const [applied, setApplied] = useState<OvertimeReportFilterDto>(() =>
    initialRange
      ? { fromDate: initialRange.from, toDate: initialRange.to }
      : {},
  );

  const { data: employeeLookupData } = useEmployeeLookup();
  const { data: departmentLookupData } = useDepartmentLookup();
  const employees = employeeLookupData?.data ?? [];
  const departments = departmentLookupData?.data ?? [];

  // `buildFilter` reapplies each mode's invariant after this object, so the
  // same eight filters are usable on every list without being able to weaken
  // what "Pending" / "Unpaid" mean on their own routes.
  const filter = useMemo(() => applied, [applied]);

  // Detail / edit / create resolve their "back to list" target from this
  // router state, so a record opened from Pending returns to Pending instead
  // of the generic list. It is state, not a query param, so bookmarked URLs
  // stay clean and browser history / scroll restoration are unaffected.
  const listOrigin = { from: location.pathname };

  const { rows, effectiveFilter, isLoading, isError, error, refetch } = useOvertimeRows(
    mode,
    {
      filter,
      employeeId,
      enabled: canView,
    },
  );

  const approveMutation = useApproveOvertime();
  const bulkApproveMutation = useBulkApproveOvertime();
  const createSelectionMutation = useCreateOvertimeApprovalSelection();
  const deleteSelectionMutation = useDeleteOvertimeApprovalSelection();
  const rejectMutation = useRejectOvertime();
  const deleteMutation = useDeleteOvertime();

  const [rejectTargetId, setRejectTargetId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(
    null,
  );
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [snapshot, setSnapshot] = useState<OvertimeSelectionSnapshot | null>(null);
  const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);
  const [bulkApproveFlowActive, setBulkApproveFlowActive] = useState(false);
  const bulkApproving = bulkApproveFlowActive || bulkApproveMutation.isPending;
  const creatingSelection = createSelectionMutation.isPending;

  // Explicit-ID mode remains WYSIWYG: only rows on screen and still Pending
  // can be selected individually. Snapshot mode is deliberately independent
  // of the current page; membership comes from the server-captured ID set.
  const bulkEnabled = canApprove;
  const selectableIdSet = new Set(
    bulkEnabled
      ? rows.filter((row) => isOvertimePending(row.status)).map((row) => row.id)
      : [],
  );
  const activeSelectedIds = selectedIds.filter((id) => selectableIdSet.has(id));
  const allSelected =
    selectableIdSet.size > 0 && activeSelectedIds.length === selectableIdSet.size;
  const someSelected = activeSelectedIds.length > 0 && !allSelected;

  const snapshotExcludedIds = snapshot
    ? [...snapshot.excludedIds].filter((id) => snapshot.ids.has(id))
    : [];
  const snapshotExcludedCount = snapshotExcludedIds.length;
  const snapshotEffectiveCount = snapshot
    ? Math.max(0, snapshot.eligibleCount - snapshotExcludedCount)
    : 0;
  const hasSnapshotSelection = snapshot != null;
  const snapshotExpired = snapshot
    ? new Date(snapshot.expiresAtUtc).getTime() <= Date.now()
    : false;
  const selectionCount = snapshot ? snapshotEffectiveCount : activeSelectedIds.length;
  const hasSelection = bulkEnabled && (hasSnapshotSelection || activeSelectedIds.length > 0);
  const snapshotAllowed =
    bulkEnabled &&
    mode !== "unpaid" &&
    (!effectiveFilter.status || effectiveFilter.status === OvertimeStatus.Pending);

  const headerChecked = snapshot ? snapshotExcludedCount === 0 : allSelected;
  const headerIndeterminate = snapshot
    ? snapshotExcludedCount > 0
    : someSelected;
  const headerSelectAllDisabled =
    bulkApproving ||
    (snapshot != null ? false : creatingSelection || !snapshotAllowed);

  function resetSelectionState() {
    setSnapshot(null);
    setSelectedIds([]);
  }

  function clearSelection() {
    const active = snapshot;
    resetSelectionState();

    // Release the server snapshot so it cannot be replayed. Best-effort:
    // a consumed or already-expired token simply returns an error we ignore.
    if (active) {
      deleteSelectionMutation.mutate(active.token);
    }
  }

  function handleApplyFilters() {
    clearSelection();
    setApplied({
      employeeId: employeeIdFilter ? Number(employeeIdFilter) : undefined,
      departmentId: departmentIdFilter ? Number(departmentIdFilter) : undefined,
      fromDate: dateFromFilter || undefined,
      toDate: dateToFilter || undefined,
      type: typeFilter ? (typeFilter as OvertimeType) : undefined,
      status: statusFilter ? (statusFilter as OvertimeStatus) : undefined,
      source: sourceFilter ? (sourceFilter as OvertimeSource) : undefined,
      isPaid: isPaidFilter === "" ? undefined : isPaidFilter === "true",
    });
  }

  function handleResetFilters() {
    clearSelection();
    setEmployeeIdFilter("");
    setDepartmentIdFilter("");
    setDateFromFilter("");
    setDateToFilter("");
    setTypeFilter("");
    setStatusFilter("");
    setSourceFilter("");
    setIsPaidFilter("");
    setApplied({});
  }

  const hasActiveFilters = Boolean(
    employeeIdFilter ||
      departmentIdFilter ||
      dateFromFilter ||
      dateToFilter ||
      typeFilter ||
      statusFilter ||
      sourceFilter ||
      isPaidFilter,
  );

  function handleApprove(id: number) {
    approveMutation.mutate(id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(result.message || t("attendance.overtime.approveSuccess"));
        } else {
          showError(result.message || t("common.operationError"));
        }
      },
      onError: () => showError(t("common.operationError")),
    });
  }

  function handleToggleRow(id: number) {
    // Snapshot mode: membership is fixed server-side, so a row toggle only
    // adds or removes an exclusion. Rows captured after the snapshot cannot
    // be added from the client.
    if (snapshot) {
      if (!snapshot.ids.has(id)) return;

      setSnapshot((prev) => {
        if (!prev) return prev;

        const next = new Set(prev.excludedIds);

        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
        }

        return { ...prev, excludedIds: next };
      });

      return;
    }

    setSelectedIds((prev) => {
      const active = prev.filter((value) => selectableIdSet.has(value));
      return active.includes(id)
        ? active.filter((value) => value !== id)
        : [...active, id];
    });
  }

  function handleToggleAll() {
    if (bulkApproving || creatingSelection) return;

    // Header click in snapshot mode: unchecking clears the selection,
    // re-checking from an indeterminate state re-includes every captured
    // row (exclusions are only ever client-side removals).
    if (snapshot) {
      if (snapshotExcludedCount === 0) {
        clearSelection();
      } else {
        setSnapshot({ ...snapshot, excludedIds: new Set() });
      }

      return;
    }

    if (!snapshotAllowed) return;

    // Select All now captures every Pending row matching the current
    // filters on the server. The page-only explicit selection is replaced.
    setSelectedIds([]);

    createSelectionMutation.mutate(
      { filter: effectiveFilter },
      {
        onSuccess: (result) => {
          if (result.success && result.data) {
            setSnapshot({
              token: result.data.token,
              eligibleCount: result.data.eligibleCount,
              ids: new Set(result.data.ids),
              excludedIds: new Set(),
              expiresAtUtc: result.data.expiresAtUtc,
              capturedAtUtc: new Date().toISOString(),
            });

            return;
          }

          showError(
            result.message ||
              t("attendance.overtime.bulkApproveSelectionFailed"),
          );
        },
        onError: (error) => {
          // Keep server validation guidance (for example the 5,000-row
          // limit's "narrow the filters" instruction) instead of replacing
          // it with the generic selection error.
          showError(
            getApiErrorMessage(
              error,
              t("attendance.overtime.bulkApproveSelectionFailed"),
            ),
          );
        },
      },
    );
  }

  function handleBulkApproveOpen() {
    if (bulkApproving) return;

    if (snapshot && snapshotExpired) {
      showError(t("attendance.overtime.bulkApproveSelectionExpired"));
      resetSelectionState();
      return;
    }

    setBulkApproveFlowActive(true);
    setBulkConfirmOpen(true);
  }

  function handleBulkApproveCancel() {
    setBulkConfirmOpen(false);
    setBulkApproveFlowActive(false);
  }

  function handleBulkApproveConfirm() {
    if (bulkApproveMutation.isPending) return;

    if (snapshot && snapshotExpired) {
      setBulkApproveFlowActive(false);
      setBulkConfirmOpen(false);
      showError(t("attendance.overtime.bulkApproveSelectionExpired"));
      resetSelectionState();
      return;
    }

    const payload: BulkApproveOvertimeDto = snapshot
      ? {
          selectionToken: snapshot.token,
          excludedIds: snapshotExcludedIds,
        }
      : { ids: activeSelectedIds };

    bulkApproveMutation.mutate(payload, {
      onSuccess: (result) => {
        setBulkApproveFlowActive(false);
        setBulkConfirmOpen(false);

        const approved = result.data?.approvedCount ?? 0;
        const skipped = result.data?.skippedCount ?? 0;
        const message =
          result.message ||
          t("attendance.overtime.bulkApproveSuccess", {
            approved: String(approved),
            skipped: String(skipped),
          });

        if (!result.success) {
          // A consumed/expired snapshot can never succeed on retry: drop it
          // and tell the user to run Select All again.
          if (snapshot && isExpiredSelectionMessage(result.message ?? "")) {
            resetSelectionState();
            showError(t("attendance.overtime.bulkApproveSelectionExpired"));
            return;
          }

          showError(message);
          return;
        }

        if (approved === 0) {
          showError(message);
        } else if (skipped > 0) {
          // Partial success: some rows were no longer Pending when the
          // server processed them, so say so instead of reporting all-clear.
          showSnackbar(message, "warning");
        } else {
          showSuccess(message);
        }

        // The server consumed the token; clear local state without a delete.
        resetSelectionState();
      },
      onError: (error) => {
        setBulkApproveFlowActive(false);
        setBulkConfirmOpen(false);

        // Only the backend's expired/already-consumed selection response
        // invalidates the snapshot. Any other 4xx must leave the selection
        // intact so the user can correct the problem and retry.
        if (snapshot) {
          const errorMessage = getApiErrorMessage(error, "");

          if (isExpiredSelectionMessage(errorMessage)) {
            clearSelection();
            showError(t("attendance.overtime.bulkApproveSelectionExpired"));
            return;
          }
        }

        showError(getApiErrorMessage(error, t("common.operationError")));
      },
    });
  }

  function handleRejectSubmit(reason: string) {
    if (rejectTargetId == null) return;
    rejectMutation.mutate(
      { id: rejectTargetId, reason },
      {
        onSuccess: (result) => {
          if (result.success) {
            setRejectTargetId(null);
            showSuccess(result.message || t("attendance.overtime.rejectSuccess"));
          } else {
            showError(result.message || t("common.operationError"));
          }
        },
        onError: () => showError(t("common.operationError")),
      },
    );
  }

  function handleDeleteConfirm() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: (result) => {
        if (result.success) {
          setDeleteTarget(null);
          showSuccess(result.message || t("attendance.overtime.deleteSuccess"));
        } else {
          showError(result.message || t("common.operationError"));
        }
      },
      onError: () => showError(t("common.operationError")),
    });
  }

  const titles: Record<OvertimeListMode, { title: string; subtitle: string }> = {
    all: {
      title: t("attendance.overtime.listTitle"),
      subtitle: t("attendance.overtime.listSubtitle"),
    },
    pending: {
      title: t("attendance.overtime.pendingTitle"),
      subtitle: t("attendance.overtime.pendingSubtitle"),
    },
    unpaid: {
      title: t("attendance.overtime.unpaidTitle"),
      subtitle: t("attendance.overtime.unpaidSubtitle"),
    },
    employee: {
      title: t("attendance.overtime.employeeTitle"),
      subtitle: t("attendance.overtime.employeeSubtitle"),
    },
  };

  const header = titles[mode];

  if (!canView) {
    return (
      <PageShell>
        <PageHeader title={header.title} subtitle={header.subtitle} />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        title={header.title}
        subtitle={header.subtitle}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.overtime.title"), to: "/attendance/overtime" },
          { label: header.title },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => void refetch()}
              disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={16} /> : undefined}
            >
              {t("common.refresh")}
            </Button>
            {canCreate && (
              <Button
                variant="contained"
                size="small"
                startIcon={<Add />}
                onClick={() =>
                  navigate("/attendance/overtime/new", { state: listOrigin })
                }
              >
                {t("attendance.overtime.create")}
              </Button>
            )}
          </Box>
        }
      />

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          mb: 2,
          // The window is the scrollport and the TopBar is `position:
          // sticky` at `zIndex.appBar`, so the toolbar pins directly beneath
          // it on an opaque surface and stays on a lower stacking layer.
          position: "sticky",
          top: { xs: MOBILE_HEADER_HEIGHT, sm: HEADER_HEIGHT },
          zIndex: (theme) => theme.zIndex.appBar - 1,
          backgroundColor: "background.paper",
        }}
      >
        <FilterBar
          label={t("attendance.overtime.listTitle")}
          actions={
            <>
              <Button
                variant="outlined"
                size="small"
                onClick={handleResetFilters}
                disabled={!hasActiveFilters}
                sx={{ color: "text.secondary" }}
              >
                {t("common.clear")}
              </Button>
              <Button
                variant="contained"
                size="small"
                onClick={handleApplyFilters}
                startIcon={<Search />}
              >
                {t("common.apply")}
              </Button>
            </>
          }
        >
          {canFilterByEmployee && mode !== "employee" && (
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>{t("attendance.employee")}</InputLabel>
                <Select
                  value={employeeIdFilter}
                  label={t("attendance.employee")}
                  onChange={(event) => setEmployeeIdFilter(event.target.value)}
                  sx={{ backgroundColor: "background.default" }}
                >
                  <MenuItem value="">{t("common.all")}</MenuItem>
                  {employees.map((employee) => (
                    <MenuItem key={employee.value} value={employee.value}>
                      {employee.text}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {canFilterByDepartment && (
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>{t("attendance.department")}</InputLabel>
                <Select
                  value={departmentIdFilter}
                  label={t("attendance.department")}
                  onChange={(event) => setDepartmentIdFilter(event.target.value)}
                  sx={{ backgroundColor: "background.default" }}
                >
                  <MenuItem value="">{t("common.all")}</MenuItem>
                  {departments.map((department) => (
                    <MenuItem key={department.value} value={department.value}>
                      {department.text}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <TextField
              size="small"
              type="date"
              label={t("attendance.dateFrom")}
              value={dateFromFilter}
              onChange={(event) => setDateFromFilter(event.target.value)}
              sx={{ minWidth: 150 }}
              slotProps={{ inputLabel: { shrink: true } }}
            />

            <TextField
              size="small"
              type="date"
              label={t("attendance.dateTo")}
              value={dateToFilter}
              onChange={(event) => setDateToFilter(event.target.value)}
              sx={{ minWidth: 150 }}
              slotProps={{ inputLabel: { shrink: true } }}
            />

            <FormControl size="small" sx={{ minWidth: 130 }}>
              <InputLabel>{t("attendance.reports.overtimeType")}</InputLabel>
              <Select
                value={typeFilter}
                label={t("attendance.reports.overtimeType")}
                onChange={(event) => setTypeFilter(event.target.value)}
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {Object.values(OvertimeType).map((value) => (
                  <MenuItem key={value} value={value}>
                    {getOvertimeTypeLabel(value, t)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {mode !== "pending" && mode !== "unpaid" && (
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel>{t("attendance.status")}</InputLabel>
                <Select
                  value={statusFilter}
                  label={t("attendance.status")}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  sx={{ backgroundColor: "background.default" }}
                >
                  <MenuItem value="">{t("common.all")}</MenuItem>
                  {Object.values(OvertimeStatus).map((value) => (
                    <MenuItem key={value} value={value}>
                      {getOvertimeStatusLabel(value, t)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <FormControl size="small" sx={{ minWidth: 130 }}>
              <InputLabel>{t("attendance.reports.overtimeSource")}</InputLabel>
              <Select
                value={sourceFilter}
                label={t("attendance.reports.overtimeSource")}
                onChange={(event) => setSourceFilter(event.target.value)}
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {Object.values(OvertimeSource).map((value) => (
                  <MenuItem key={value} value={value}>
                    {getOvertimeSourceLabel(value, t)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {mode !== "unpaid" && (
              <FormControl size="small" sx={{ minWidth: 100 }}>
                <InputLabel>{t("attendance.reports.isPaid")}</InputLabel>
                <Select
                  value={isPaidFilter}
                  label={t("attendance.reports.isPaid")}
                  onChange={(event) => setIsPaidFilter(event.target.value)}
                  sx={{ backgroundColor: "background.default" }}
                >
                  <MenuItem value="">{t("common.all")}</MenuItem>
                  <MenuItem value="true">{t("common.yes")}</MenuItem>
                  <MenuItem value="false">{t("common.no")}</MenuItem>
                </Select>
              </FormControl>
            )}
          </FilterBar>

          {bulkEnabled && hasSelection && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                px: 2.5,
                py: 1.5,
                flexWrap: "wrap",
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: typeScale.label.fontWeight }}
              >
                {snapshot
                  ? t("attendance.overtime.bulkApproveSnapshotCount", {
                      count: String(selectionCount),
                      eligible: String(snapshot.eligibleCount),
                    })
                  : t("attendance.overtime.bulkApproveCount", {
                      count: String(selectionCount),
                    })}
              </Typography>

              {snapshot && snapshotExcludedCount > 0 && (
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  {t("attendance.overtime.bulkApproveSnapshotExcluded", {
                    count: String(snapshotExcludedCount),
                  })}
                </Typography>
              )}

              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  marginInlineStart: { xs: 0, sm: "auto" },
                }}
              >
                <Button
                  size="small"
                  onClick={clearSelection}
                  disabled={bulkApproveMutation.isPending}
                  sx={{ color: "text.secondary" }}
                >
                  {t("common.clear")}
                </Button>

                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  startIcon={
                    bulkApproving ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <CheckCircleOutlined />
                    )
                  }
                  onClick={handleBulkApproveOpen}
                  disabled={bulkApproving || selectionCount === 0}
                  aria-busy={bulkApproving}
                >
                  {bulkApproving
                    ? t("attendance.overtime.bulkApproving")
                    : t("attendance.overtime.bulkApprove")}
                </Button>
              </Box>
            </Box>
          )}
        </Card>

      <Card elevation={0} sx={{ border: 1, borderColor: "divider", }}>
        {isLoading && <LoadingSkeleton rows={6} columns={12} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={error?.message ?? t("attendance.loadError")}
              action={
                <Button size="small" onClick={() => void refetch()}>
                  {t("common.retry")}
                </Button>
              }
            />
          </Box>
        )}

        {!isLoading && !isError && rows.length === 0 && (
          <EmptyState
            icon={<AccessTime sx={{ fontSize: "3rem" }} />}
            title={t("attendance.overtime.noData")}
            description={t("attendance.overtime.noDataDescription")}
            action={
              canCreate && (
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() =>
                    navigate("/attendance/overtime/new", { state: listOrigin })
                  }
                >
                  {t("attendance.overtime.create")}
                </Button>
              )
            }
          />
        )}

        {!isLoading && !isError && rows.length > 0 && (
          <TableRegion label={header.title}>
            <Table size="medium" sx={{ minWidth: { xs: 900, sm: 1200 } }}>
              <TableHead>
                <TableRow>
                  {bulkEnabled && (
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={headerChecked}
                        indeterminate={headerIndeterminate}
                        disabled={headerSelectAllDisabled}
                        onChange={handleToggleAll}
                        slotProps={{
                          input: {
                            "aria-label": t(
                              "attendance.overtime.bulkApproveSelectAll",
                            ),
                          },
                        }}
                      />
                    </TableCell>
                  )}
                  <TableCell>{t("attendance.employee")}</TableCell>
                  <TableCell>{t("attendance.department")}</TableCell>
                  <TableCell>{t("attendance.overtime.startDateTime")}</TableCell>
                  <TableCell>{t("attendance.overtime.endDateTime")}</TableCell>
                  <TableCell align="right">{t("attendance.overtime.hours")}</TableCell>
                  <TableCell align="right">
                    {t("attendance.reports.overtimeRate")}
                  </TableCell>
                  <TableCell align="right">
                    {t("attendance.reports.overtimeAmount")}
                  </TableCell>
                  <TableCell>{t("attendance.reports.overtimeType")}</TableCell>
                  <TableCell>{t("attendance.status")}</TableCell>
                  <TableCell>{t("attendance.reports.isPaid")}</TableCell>
                  <TableCell align="center" width={320}>
                    {t("attendance.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => {
                  const pending = isOvertimePending(row.status);
                  const canDeleteRow = pending && !row.isPaid;
                  const rowChecked = snapshot
                    ? snapshot.ids.has(row.id) &&
                      !snapshot.excludedIds.has(row.id)
                    : activeSelectedIds.includes(row.id);
                  const rowSelectable =
                    pending &&
                    !snapshotExpired &&
                    (snapshot ? snapshot.ids.has(row.id) : true);

                  return (
                    <TableRow key={row.id} hover>
                      {bulkEnabled && (
                        <TableCell padding="checkbox">
                          <Checkbox
                            color="primary"
                            checked={rowChecked}
                            disabled={!rowSelectable}
                            onChange={() => handleToggleRow(row.id)}
                            slotProps={{
                              input: {
                                "aria-label": t(
                                  "attendance.overtime.bulkApproveSelectRow",
                                  { name: row.employeeName },
                                ),
                              },
                            }}
                          />
                        </TableCell>
                      )}
                      <TableCell>
                        {mode === "employee" ? (
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: typeScale.body.fontWeight }}
                          >
                            {row.employeeName}
                          </Typography>
                        ) : (
                          // Employee-scoped history is a real, permission-gated
                          // route (`HR.Overtime.View`), so the name links to it
                          // and carries the same origin state as every other
                          // navigation on this page. On the employee page itself
                          // it stays plain text instead of linking to itself.
                          <MuiLink
                            component={RouterLink}
                            to={`/attendance/overtime/employee/${row.employeeId}`}
                            state={listOrigin}
                            aria-label={t(
                              "attendance.overtime.employeeOvertimeLink",
                              { name: row.employeeName },
                            )}
                            sx={{
                              fontWeight: typeScale.body.fontWeight,
                              textDecoration: "none",
                              color: "text.primary",
                              "&:hover": {
                                color: "primary.main",
                                textDecoration: "underline",
                              },
                            }}
                          >
                            {row.employeeName}
                          </MuiLink>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {getOvertimeDepartmentName(row, language) ?? "—"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary", whiteSpace: "nowrap" }}
                        >
                          {formatOvertimeDateTime(row.startDateTime)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary", whiteSpace: "nowrap" }}
                        >
                          {formatOvertimeDateTime(row.endDateTime)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: typeScale.label.fontWeight,
                            fontVariantNumeric: "tabular-nums",
                            color: "primary.main",
                          }}
                        >
                          {formatOvertimeHours(row.totalHours)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {row.multiplier}x
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                          {formatOvertimeAmount(row.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getOvertimeTypeLabel(row.type, t)}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: typeScale.body.fontWeight, fontSize: "0.6875rem", height: 22 }}
                        />
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={getOvertimeStatusLabel(row.status, t)}
                          variant={getOvertimeStatusVariant(row.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={row.isPaid ? t("common.yes") : t("common.no")}
                          size="small"
                          variant="outlined"
                          color={row.isPaid ? "success" : "default"}
                          sx={{ fontWeight: typeScale.body.fontWeight, fontSize: "0.6875rem", height: 22 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Box
                          sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 0.5,
                            justifyContent: "center",
                          }}
                        >
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() =>
                              navigate(`/attendance/overtime/${row.id}`, {
                                state: listOrigin,
                              })
                            }
                          >
                            {t("common.view")}
                          </Button>
                          {pending && canUpdate && (
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() =>
                                navigate(`/attendance/overtime/${row.id}/edit`, {
                                  state: listOrigin,
                                })
                              }
                            >
                              {t("common.edit")}
                            </Button>
                          )}
                          {pending && canApprove && (
                            <Button
                              variant="outlined"
                              size="small"
                              color="success"
                              disabled={approveMutation.isPending}
                              onClick={() => handleApprove(row.id)}
                            >
                              {t("common.approve")}
                            </Button>
                          )}
                          {pending && canReject && (
                            <Button
                              variant="outlined"
                              size="small"
                              color="error"
                              onClick={() => setRejectTargetId(row.id)}
                            >
                              {t("common.reject")}
                            </Button>
                          )}
                          {canDeleteRow && canDelete && (
                            <Button
                              variant="outlined"
                              size="small"
                              color="error"
                              onClick={() =>
                                setDeleteTarget({ id: row.id, name: row.employeeName })
                              }
                            >
                              {t("common.delete")}
                            </Button>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </Card>

      <RejectOvertimeDialog
        key={rejectTargetId ?? "closed"}
        open={rejectTargetId != null}
        title={t("attendance.overtime.rejectTitle")}
        description={t("attendance.overtime.rejectDescription")}
        loading={rejectMutation.isPending}
        onCancel={() => setRejectTargetId(null)}
        onSubmit={handleRejectSubmit}
      />

      <ConfirmDialog
        open={deleteTarget != null}
        title={t("attendance.overtime.deleteTitle")}
        message={t("attendance.overtime.deleteMessage")}
        itemName={deleteTarget?.name}
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />

      <ConfirmDialog
        open={bulkConfirmOpen}
        title={t("attendance.overtime.bulkApproveTitle")}
        message={
          snapshot
            ? t("attendance.overtime.bulkApproveSnapshotMessage", {
                count: String(snapshotEffectiveCount),
                excluded: String(snapshotExcludedCount),
                time: formatSelectionTime(snapshot.capturedAtUtc, language),
              })
            : t("attendance.overtime.bulkApproveMessage")
        }
        itemName={
          snapshot
            ? t("attendance.overtime.bulkApproveSnapshotItem", {
                count: String(snapshotEffectiveCount),
              })
            : t("attendance.overtime.bulkApproveCount", {
                count: String(activeSelectedIds.length),
              })
        }
        confirmLabel={t("common.approve")}
        confirmColor="success"
        loading={bulkApproveMutation.isPending}
        onCancel={handleBulkApproveCancel}
        onConfirm={handleBulkApproveConfirm}
      />
    </PageShell>
  );
}

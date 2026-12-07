import { useMemo, useState } from "react";

import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import EventAvailable from "@mui/icons-material/EventAvailable";
import Refresh from "@mui/icons-material/Refresh";
import {
  Box,
  Button,
  Card,
  Checkbox,
  CircularProgress,
  FormControl,
  InputLabel,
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

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDate, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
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
import { buildYearRange } from "../../../utils/buildYearRange";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { getLocalizedName } from "../../employee/types/employee.types";
import { RejectCarryForwardDialog } from "../components/RejectCarryForwardDialog";
import {
  useApproveCarryForward,
  useBulkApproveCarryForwards,
  useCarryForwards,
  useRejectCarryForward,
} from "../hooks/useCarryForwards";
import { CarryForwardStatus } from "../types/leaveCarryForward.types";
import type {
  ApproveCarryForwardItemDto,
  CarryForwardDto,
  CarryForwardListFilterDto,
} from "../types/leaveCarryForward.types";
import { getStatusVariant } from "../utils/leaveUtils";

const STATUS_OPTION_IDS = [
  CarryForwardStatus.Pending,
  CarryForwardStatus.Approved,
  CarryForwardStatus.Rejected,
  CarryForwardStatus.Expired,
];

const STATUS_LABEL_KEYS: Record<number, string> = {
  [CarryForwardStatus.Unknown]: "carryForward.statusUnknown",
  [CarryForwardStatus.Pending]: "carryForward.statusPending",
  [CarryForwardStatus.Approved]: "carryForward.statusApproved",
  [CarryForwardStatus.Rejected]: "carryForward.statusRejected",
  [CarryForwardStatus.Expired]: "carryForward.statusExpired",
};

/**
 * Whole days only (mission Q7-6): integers between 1 and the eligible amount.
 * Returns `null` for anything the server would reject (zero, negative,
 * fractional, above eligible), so invalid values never reach the API.
 */
function parseApprovedDays(raw: string, eligibleDays: number): number | null {
  const trimmed = raw.trim();
  if (!/^\d{1,4}$/.test(trimmed)) return null;

  const value = Number(trimmed);
  if (!Number.isInteger(value) || value <= 0 || value > eligibleDays) {
    return null;
  }

  return value;
}

export function LeaveCarryForwardListPage() {
  const { t, language } = useTranslation();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canApprove = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.carryForwardApprove,
  );

  const [statusFilter, setStatusFilter] = useState<number | "">(
    CarryForwardStatus.Pending,
  );
  const [sourceYearFilter, setSourceYearFilter] = useState<number | "">("");
  const [employeeIdFilter, setEmployeeIdFilter] = useState<number>(0);

  const yearOptions = buildYearRange();

  const filter: CarryForwardListFilterDto = useMemo(
    () => ({
      ...(statusFilter !== "" ? { statusId: statusFilter } : {}),
      ...(sourceYearFilter !== "" ? { sourceYear: sourceYearFilter } : {}),
      ...(employeeIdFilter > 0 ? { employeeId: employeeIdFilter } : {}),
    }),
    [statusFilter, sourceYearFilter, employeeIdFilter],
  );

  const {
    data: carryForwardsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useCarryForwards(filter, { enabled: canApprove });

  const { data: employeeLookupData } = useEmployeeLookup();

  const approveMutation = useApproveCarryForward();
  const bulkApproveMutation = useBulkApproveCarryForwards();
  const rejectMutation = useRejectCarryForward();

  const employees = employeeLookupData?.data ?? [];
  const rows = carryForwardsData?.data ?? [];
  const listFailed = Boolean(
    carryForwardsData && carryForwardsData.success === false,
  );

  const mutating =
    approveMutation.isPending ||
    bulkApproveMutation.isPending ||
    rejectMutation.isPending;

  // Edited approved-days values; rows without an edit fall back to the full
  // eligible amount from the server.
  const [daysById, setDaysById] = useState<Record<number, string>>({});
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkTargetIds, setBulkTargetIds] = useState<number[] | null>(null);
  const [rejectTarget, setRejectTarget] = useState<CarryForwardDto | null>(
    null,
  );

  // Only rows that are Pending and not past `ValidTo` are actionable — the
  // server enforces the same rules; the client mirrors them so lapsed rows in
  // the "All" view cannot be selected or approved (no expiry is ever written
  // from here).
  const actionableRows = rows.filter(
    (row) => row.statusId === CarryForwardStatus.Pending && !row.isExpired,
  );
  const selectableIdSet = new Set(actionableRows.map((row) => row.id));
  const activeSelectedIds = selectedIds.filter((id) =>
    selectableIdSet.has(id),
  );
  const allSelected =
    selectableIdSet.size > 0 && activeSelectedIds.length === selectableIdSet.size;
  const someSelected = activeSelectedIds.length > 0 && !allSelected;

  const rowById = new Map(rows.map((row) => [row.id, row]));

  function daysValue(row: CarryForwardDto): string {
    return daysById[row.id] ?? String(row.eligibleDays);
  }

  function daysError(row: CarryForwardDto): boolean {
    return parseApprovedDays(daysValue(row), row.eligibleDays) === null;
  }

  // Only digits and a decimal separator are kept so a fractional entry such
  // as "1.5" stays visible and is then rejected by `parseApprovedDays` with
  // the whole-days error instead of being silently rewritten to 15.
  function handleDaysChange(row: CarryForwardDto, value: string) {
    const digits = value.replace(/[^0-9.]/g, "");
    setDaysById((prev) => ({ ...prev, [row.id]: digits }));
  }

  function handleToggleRow(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((value) => value !== id)
        : [...prev, id],
    );
  }

  function handleToggleAll() {
    setSelectedIds(allSelected ? [] : [...selectableIdSet]);
  }

  function handleApprove(row: CarryForwardDto) {
    if (mutating) return;

    const approvedDays = parseApprovedDays(daysValue(row), row.eligibleDays);
    if (approvedDays === null) {
      showError(
        t("carryForward.invalidDays", { max: String(row.eligibleDays) }),
      );
      return;
    }

    approveMutation.mutate(
      { id: row.id, approvedDays },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(result.message || t("carryForward.approveSuccess"));
          } else {
            showError(result.message || t("carryForward.approveError"));
          }
        },
        onError: () => showError(t("carryForward.approveError")),
      },
    );
  }

  function openBulkConfirm(ids: number[]) {
    if (mutating || ids.length === 0) return;

    const hasInvalid = ids.some((id) => {
      const row = rowById.get(id);
      return (
        !row || parseApprovedDays(daysValue(row), row.eligibleDays) === null
      );
    });

    if (hasInvalid) {
      showError(t("carryForward.invalidDaysBulk"));
      return;
    }

    setBulkTargetIds(ids);
  }

  function handleBulkApproveConfirm() {
    const ids = bulkTargetIds ?? [];

    const items: ApproveCarryForwardItemDto[] = [];
    for (const id of ids) {
      const row = rowById.get(id);
      if (!row) continue;

      const approvedDays = parseApprovedDays(
        daysValue(row),
        row.eligibleDays,
      );
      if (approvedDays === null) {
        showError(t("carryForward.invalidDaysBulk"));
        setBulkTargetIds(null);
        return;
      }

      items.push({ id, approvedDays });
    }

    if (items.length === 0) {
      setBulkTargetIds(null);
      return;
    }

    bulkApproveMutation.mutate(
      { items },
      {
        onSuccess: (result) => {
          setBulkTargetIds(null);

          if (result.success) {
            const count = String(result.data?.length ?? 0);
            showSuccess(
              result.message ||
                t("carryForward.bulkApproveSuccess", { count }),
            );
            setSelectedIds([]);
            setDaysById({});
          } else {
            // All-or-nothing: the server approved nothing, so the message
            // must say exactly that.
            showError(result.message || t("carryForward.bulkApproveError"));
          }
        },
        onError: () => {
          setBulkTargetIds(null);
          showError(t("carryForward.bulkApproveError"));
        },
      },
    );
  }

  function handleRejectConfirm(rejectionReason: string) {
    if (!rejectTarget || mutating) return;

    rejectMutation.mutate(
      { id: rejectTarget.id, rejectionReason },
      {
        onSuccess: (result) => {
          if (result.success) {
            setRejectTarget(null);
            showSuccess(result.message || t("carryForward.rejectSuccess"));
          } else {
            showError(result.message || t("carryForward.rejectError"));
          }
        },
        onError: () => showError(t("carryForward.rejectError")),
      },
    );
  }

  function statusLabel(row: CarryForwardDto): string {
    const key = STATUS_LABEL_KEYS[row.statusId];
    return key ? t(key) : row.status;
  }

  if (!canApprove) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("carryForward.title")}
          subtitle={t("carryForward.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("carryForward.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("carryForward.title")}
        subtitle={t("carryForward.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("carryForward.title") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={
                isLoading ? <CircularProgress size={16} /> : <Refresh />
              }
              onClick={() => void refetch()}
              disabled={isLoading}
            >
              {t("common.refresh")}
            </Button>
          </Box>
        }
      />

      {/* ── Filters ── */}
      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 3,
        }}
      >
        <FilterBar
          sx={{ alignItems: "center" }}
          label={t("carryForward.filtersLabel")}
        >
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t("leave.status")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("leave.status")}
              onChange={(e) => {
                const raw = String(e.target.value);
                setStatusFilter(raw === "" ? "" : Number(raw));
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {STATUS_OPTION_IDS.map((statusId) => (
                <MenuItem key={statusId} value={statusId}>
                  {t(STATUS_LABEL_KEYS[statusId])}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{t("carryForward.sourceYear")}</InputLabel>
            <Select
              value={sourceYearFilter}
              label={t("carryForward.sourceYear")}
              onChange={(e) => {
                const raw = String(e.target.value);
                setSourceYearFilter(raw === "" ? "" : Number(raw));
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {yearOptions.map((y) => (
                <MenuItem key={y} value={y}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>{t("leave.employee")}</InputLabel>
            <Select
              value={employeeIdFilter}
              label={t("leave.employee")}
              onChange={(e) => setEmployeeIdFilter(Number(e.target.value))}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value={0}>{t("common.all")}</MenuItem>
              {employees.map((emp) => (
                <MenuItem key={emp.value} value={emp.value}>
                  {getLocalizedName(emp, language)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </FilterBar>
      </Card>

      {/* ── Bulk actions (pending rows only) ── */}
      {actionableRows.length > 0 && (
        <Card
          elevation={0}
          sx={{
            border: 1,
            borderColor: "divider",
            borderRadius: 3,
            mb: 2,
            px: 2.5,
            py: 1.5,
            display: "flex",
            gap: 1.5,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("carryForward.pendingCount", {
              count: String(actionableRows.length),
            })}
          </Typography>

          <Box
            sx={{
              display: "flex",
              gap: 1,
              flexWrap: "wrap",
              marginInlineStart: "auto",
            }}
          >
            <Button
              size="small"
              onClick={() => setSelectedIds([])}
              disabled={mutating || activeSelectedIds.length === 0}
              sx={{ color: "text.secondary" }}
            >
              {t("common.clear")}
            </Button>

            <Button
              size="small"
              variant="outlined"
              color="success"
              startIcon={<CheckCircleOutlined />}
              disabled={mutating || activeSelectedIds.length === 0}
              onClick={() => openBulkConfirm(activeSelectedIds)}
            >
              {t("carryForward.approveSelected", {
                count: String(activeSelectedIds.length),
              })}
            </Button>

            <Button
              size="small"
              variant="contained"
              color="success"
              startIcon={<CheckCircleOutlined />}
              disabled={mutating}
              onClick={() =>
                openBulkConfirm(actionableRows.map((row) => row.id))
              }
            >
              {t("carryForward.approveAll", {
                count: String(actionableRows.length),
              })}
            </Button>
          </Box>
        </Card>
      )}

      {/* ── Records table ── */}
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        {isLoading && <LoadingSkeleton rows={5} columns={9} />}

        {(isError || listFailed) && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={
                (listFailed
                  ? carryForwardsData?.message
                  : error?.message) ??
                t("carryForward.loadError")
              }
              action={
                <Button size="small" onClick={() => void refetch()}>
                  {t("common.retry")}
                </Button>
              }
            />
          </Box>
        )}

        {!isLoading && !isError && !listFailed && rows.length === 0 && (
          <EmptyState
            icon={<EventAvailable sx={{ fontSize: "3rem" }} />}
            title={t("carryForward.noRecords")}
            description={t("carryForward.noRecordsDescription")}
          />
        )}

        {!isLoading && !isError && !listFailed && rows.length > 0 && (
          <TableRegion label={t("carryForward.title")}>
            <Table size="medium" sx={{ minWidth: { xs: 1040, sm: 1280 } }}>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      color="primary"
                      checked={allSelected}
                      indeterminate={someSelected}
                      onChange={handleToggleAll}
                      disabled={mutating || actionableRows.length === 0}
                      slotProps={{
                        input: {
                          "aria-label": t("carryForward.selectAll"),
                        },
                      }}
                    />
                  </TableCell>
                  <TableCell>{t("leave.employee")}</TableCell>
                  <TableCell>{t("leave.leaveType")}</TableCell>
                  <TableCell align="right">
                    {t("carryForward.sourceYear")}
                  </TableCell>
                  <TableCell align="right">
                    {t("carryForward.targetYear")}
                  </TableCell>
                  <TableCell align="right">
                    {t("carryForward.eligibleDays")}
                  </TableCell>
                  <TableCell align="right" sx={{ minWidth: 140 }}>
                    {t("carryForward.approvedDays")}
                  </TableCell>
                  <TableCell>{t("leave.status")}</TableCell>
                  <TableCell>{t("carryForward.validFrom")}</TableCell>
                  <TableCell>{t("carryForward.validTo")}</TableCell>
                  <TableCell align="right" sx={{ minWidth: 190 }}>
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => {
                  const pending =
                    row.statusId === CarryForwardStatus.Pending &&
                    !row.isExpired;
                  const checked = activeSelectedIds.includes(row.id);
                  const invalidDays = daysError(row);

                  return (
                    <TableRow key={row.id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox
                          color="primary"
                          checked={checked}
                          disabled={!pending || mutating}
                          onChange={() => handleToggleRow(row.id)}
                          slotProps={{
                            input: {
                              "aria-label": t("carryForward.selectRow", {
                                name: row.employeeName,
                              }),
                            },
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500 }}
                        >
                          {row.employeeName}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: "text.secondary" }}
                        >
                          #{row.employeeId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{row.leaveType}</Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {row.sourceYear}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {row.targetYear}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 500,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {row.eligibleDays}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        {row.statusId === CarryForwardStatus.Pending ? (
                          <TextField
                            size="small"
                            value={daysValue(row)}
                            onChange={(e) =>
                              handleDaysChange(row, e.target.value)
                            }
                            aria-label={t("carryForward.approvedDaysInput", {
                              name: row.employeeName,
                            })}
                            error={invalidDays}
                            helperText={
                              invalidDays
                                ? t("carryForward.invalidDays", {
                                    max: String(row.eligibleDays),
                                  })
                                : undefined
                            }
                            disabled={mutating}
                            slotProps={{
                              htmlInput: {
                                inputMode: "numeric",
                                min: 1,
                                max: row.eligibleDays,
                                step: 1,
                              },
                            }}
                            sx={{ width: 110 }}
                          />
                        ) : (
                          <Typography
                            variant="body2"
                            sx={{
                              fontVariantNumeric: "tabular-nums",
                              color: "text.secondary",
                            }}
                          >
                            {row.approvedDays ?? "—"}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={statusLabel(row)}
                          variant={getStatusVariant(row.statusId)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary", whiteSpace: "nowrap" }}
                        >
                          {formatDate(row.validFrom)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary", whiteSpace: "nowrap" }}
                        >
                          {formatDate(row.validTo)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Box
                          sx={{
                            display: "flex",
                            gap: 0.5,
                            justifyContent: "flex-end",
                            flexWrap: "wrap",
                          }}
                        >
                          <Button
                            size="small"
                            variant="outlined"
                            color="success"
                            disabled={mutating || !pending || invalidDays}
                            onClick={() => handleApprove(row)}
                          >
                            {t("common.approve")}
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            disabled={mutating || !pending}
                            onClick={() => setRejectTarget(row)}
                          >
                            {t("common.reject")}
                          </Button>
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

      <RejectCarryForwardDialog
        key={rejectTarget?.id ?? "closed"}
        open={rejectTarget !== null}
        itemName={
          rejectTarget
            ? `${rejectTarget.employeeName} · ${rejectTarget.leaveType} · ${rejectTarget.sourceYear} → ${rejectTarget.targetYear}`
            : undefined
        }
        loading={rejectMutation.isPending}
        onCancel={() => setRejectTarget(null)}
        onConfirm={handleRejectConfirm}
      />

      <ConfirmDialog
        open={bulkTargetIds !== null}
        title={t("carryForward.bulkApproveTitle")}
        message={t("carryForward.bulkApproveMessage")}
        itemName={t("carryForward.bulkApproveCount", {
          count: String(bulkTargetIds?.length ?? 0),
        })}
        confirmLabel={t("common.approve")}
        confirmColor="success"
        loading={bulkApproveMutation.isPending}
        onCancel={() => setBulkTargetIds(null)}
        onConfirm={handleBulkApproveConfirm}
      />
    </PageShell>
  );
}

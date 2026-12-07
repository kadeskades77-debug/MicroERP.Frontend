import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuthStore } from "../../auth/store/authStore";

import {
  Box,
  Button,
  Divider,
  Grid,
  Typography,
} from "@mui/material";
import {
  AccessDenied,
  PageHeader,
  PageShell,
  SectionCard,
  StatusBadge,
  DetailRow,
  PageLoading,
  PageError,
} from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAttendance } from "../hooks/useAttendance";
import { useAttendanceTransactions } from "../hooks/useAttendanceTransactions";
import {
  AttendanceTransactionType,
  ShiftNumber,
  type AttendanceTransactionDto,
} from "../types/attendance.types";
import {
  getAttendanceStatusLabel,
  getAttendanceStatusVariant,
  getAttendanceTransactionTypeLabel,
  getShiftNumberLabel,
} from "../utils/attendanceStatus";

function normalizeEnumValue(
  value: string | number | null | undefined,
  enumObject: Record<string, number>,
): number | null {
  if (value == null) return null;

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  const trimmed = value.trim();
  if (trimmed === "") return null;

  if (Object.prototype.hasOwnProperty.call(enumObject, trimmed)) {
    return enumObject[trimmed];
  }

  const numeric = Number(trimmed);
  return Number.isFinite(numeric) ? numeric : null;
}

interface ShiftCheckInOutBlock {
  shift: number;
  checkIn: string | null;
  checkOut: string | null;
}

/**
 * Groups the attendance transactions (the existing per-shift data source)
 * into one check-in / check-out pair per shift. A shift's check-in is its
 * earliest CheckIn transaction and its check-out is its latest CheckOut
 * transaction, mirroring how the record-level values are derived.
 * Returns an empty array when no shift-specific transactions exist.
 */
function buildShiftCheckInOutBlocks(
  transactions: AttendanceTransactionDto[],
): ShiftCheckInOutBlock[] {
  const groups = new Map<number, AttendanceTransactionDto[]>();

  for (const transaction of transactions) {
    const shift = normalizeEnumValue(transaction.shiftNumber, ShiftNumber);
    if (shift == null) continue;

    const existing = groups.get(shift);
    if (existing) {
      existing.push(transaction);
    } else {
      groups.set(shift, [transaction]);
    }
  }

  const shifts = [...groups.keys()].filter(
    (shift) => shift !== ShiftNumber.None,
  );
  if (shifts.length === 0) return [];

  const rank = (shift: number) =>
    shift === ShiftNumber.None ? Number.MAX_SAFE_INTEGER : shift;
  shifts.sort((a, b) => rank(a) - rank(b));

  return shifts.map((shift) => {
    let checkIn: string | null = null;
    let checkOut: string | null = null;

    for (const transaction of groups.get(shift) ?? []) {
      const type = normalizeEnumValue(transaction.type, AttendanceTransactionType);

      if (type === AttendanceTransactionType.CheckIn) {
        if (checkIn == null || transaction.transactionTime < checkIn) {
          checkIn = transaction.transactionTime;
        }
      } else if (type === AttendanceTransactionType.CheckOut) {
        if (checkOut == null || transaction.transactionTime > checkOut) {
          checkOut = transaction.transactionTime;
        }
      }
    }

    return { shift, checkIn, checkOut };
  });
}

export function AttendanceDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { id } = useParams<{ id: string }>();
  const attendanceId = Number(id);
  const hasValidId = Number.isInteger(attendanceId) && attendanceId > 0;

  const { data, isLoading, isError, error } = useAttendance(attendanceId);
  const employee = data?.data;

  const canView = hasPermission(currentUser?.permissions, permissions.attendance.view);

  const { data: transactionsData } = useAttendanceTransactions(attendanceId);
  const transactions = useMemo(
    () => transactionsData?.data ?? [],
    [transactionsData],
  );

  const shiftBlocks = useMemo(
    () => buildShiftCheckInOutBlocks(transactions),
    [transactions],
  );

  function handleBack() {
    navigate("/attendance/records");
  }

  if (!hasValidId) {
    return (
      <PageShell width="full" sx={{ py: 4 }}>
        <PageError message={t("attendance.invalidRecord")} />
        <Button
          variant="outlined"
          sx={{ mt: 2 }}
          onClick={handleBack}
        >
          {t("common.back")}
        </Button>
      </PageShell>
    );
  }

  if (isLoading) {
    return <PageLoading message={t("attendance.loading")} />;
  }

  if (isError || !employee) {
    return (
      <PageShell width="full" sx={{ py: 4 }}>
        <PageError
          message={getApiErrorMessage(error, t("attendance.loadError"))}
        />
        <Button
          variant="outlined"
          sx={{ mt: 2 }}
          onClick={handleBack}
        >
          {t("common.back")}
        </Button>
      </PageShell>
    );
  }

  if (!canView) {
    return (
      <PageShell width="full" sx={{ py: 4 }}>
        <AccessDenied
          action={
            <Button variant="outlined" onClick={handleBack}>
              {t("common.back")}
            </Button>
          }
        />
      </PageShell>
    );
  }

  const statusLabel = getAttendanceStatusLabel(employee.status, t);
  const statusVariant = getAttendanceStatusVariant(employee.status);

  return (
    <PageShell width="detail">
      <PageHeader
        title={employee.employeeName}
        subtitle={employee.departmentName || ""}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("navigation.attendanceRecords"), to: "/attendance/records" },
          { label: employee.employeeName },
        ]}
        actions={
          canView && (
            <Button
              variant="outlined"
              onClick={handleBack}
              sx={{ color: "text.secondary" }}
            >
              {t("common.back")}
            </Button>
          )
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: { xs: "flex-start", sm: "center" },
            flexDirection: { xs: "column", sm: "row" },
            gap: 3,
            mb: 3,
          }}
        >
<StatusBadge
              label={statusLabel}
              variant={statusVariant}
              size="medium"
            />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5, flexWrap: "wrap" }}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {employee.employeeName}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {t("attendance.date")}: {employee.date}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {t("attendance.status")}: {statusLabel}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {t("attendance.department")}: {employee.departmentName || "—"}
              </Typography>
            </Box>
          </Box>
        </Box>
      </SectionCard>

      {/* Attendance Summary Section */}
      <SectionCard sx={{ mb: 3 }}>
        <Box sx={{ px: 1, py: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.875rem", color: "text.secondary", mb: 1 }}>
            {t("attendance.attendanceSummary")}
          </Typography>
          <Grid container spacing={2}>
            <Grid sx={{ flex: 1, minWidth: 150 }}>
              <Typography variant="body1" sx={{ fontWeight: 500, color: "text.primary" }}>
                {t("attendance.expectedMinutes")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "primary.main" }}>
                {employee.expectedMinutes !== null ? `${employee.expectedMinutes}` : "—"}
              </Typography>
            </Grid>
            <Grid sx={{ flex: 1, minWidth: 150 }}>
              <Typography variant="body1" sx={{ fontWeight: 500, color: "text.secondary", mb: 0.5 }}>
                {t("attendance.workedMinutes")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "success" }}>
                {employee.workedMinutes !== null ? `${employee.workedMinutes}` : "—"}
              </Typography>
            </Grid>
          </Grid>
          <Divider sx={{ my: 2, borderColor: "divider" }} />
          <Grid container spacing={2}>
            <Grid sx={{ flex: 1, minWidth: 150 }}>
              <Typography variant="body1" sx={{ fontWeight: 500, color: "text.secondary", mb: 0.5 }}>
                {t("attendance.lateMinutes")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "error" }}>
                {employee.lateMinutes !== null ? `${employee.lateMinutes}` : "—"}
              </Typography>
            </Grid>
            <Grid sx={{ flex: 1, minWidth: 150 }}>
              <Typography variant="body1" sx={{ fontWeight: 500, color: "text.secondary", mb: 0.5 }}>
                {t("attendance.earlyLeaveMinutes")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "warning" }}>
                {employee.earlyLeaveMinutes !== null ? `${employee.earlyLeaveMinutes}` : "—"}
              </Typography>
            </Grid>
            <Grid sx={{ flex: 1, minWidth: 150 }}>
              <Typography variant="body1" sx={{ fontWeight: 500, color: "text.secondary", mb: 0.5 }}>
                {t("attendance.lostTimeMinutes")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "info" }}>
                {employee.lostTimeMinutes !== null ? `${employee.lostTimeMinutes}` : "—"}
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </SectionCard>

      {/* Check-In / Check-Out Section */}
      <SectionCard sx={{ mb: 3 }}>
        <Box sx={{ px: 1, py: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.875rem", color: "text.secondary", mb: 1 }}>
            {t("attendance.checkInOut")}
          </Typography>
          {shiftBlocks.length > 0 ? (
            <Grid container spacing={2}>
              {shiftBlocks.map((block) => (
                <Grid key={block.shift} sx={{ flex: 1, minWidth: 150 }}>
                  <Typography variant="subtitle1" sx={{ mb: 0.5 }}>
                    {getShiftNumberLabel(block.shift, t)}
                  </Typography>
                  <Typography variant="subtitle2" sx={{ color: "text.primary" }}>
                    {t("attendance.checkIn")}
                  </Typography>
                  <Typography variant="body2" sx={{ m: 1 }}>
                    {block.checkIn ?? t("attendance.missingCheckIn")}
                  </Typography>
                  <Typography variant="subtitle2" sx={{ color: "text.primary" }}>
                    {t("attendance.checkOut")}
                  </Typography>
                  <Typography variant="body2" sx={{ m: 1 }}>
                    {block.checkOut ?? t("attendance.missingCheckOut")}
                  </Typography>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Grid container spacing={2}>
              <Grid sx={{ flex: 1, minWidth: 150 }}>
                <Typography variant="body2" sx={{ color: "text.primary", fontWeight: 500 }}>
                  {t("attendance.checkIn")}
                </Typography>
                <Typography variant="body2" sx={{ m: 1 }}>
                  {employee.checkIn ? employee.checkIn : t("attendance.missingCheckIn")}
                </Typography>
              </Grid>
              <Grid sx={{ flex: 1, minWidth: 150 }}>
                <Typography variant="body2" sx={{ color: "text.primary", fontWeight: 500 }}>
                  {t("attendance.checkOut")}
                </Typography>
                <Typography variant="body2" sx={{ m: 1 }}>
                  {employee.checkOut ? employee.checkOut : t("attendance.missingCheckOut")}
                </Typography>
              </Grid>
            </Grid>
          )}
        </Box>
      </SectionCard>

      {/* Status Section */}
      <SectionCard sx={{ mb: 3 }}>
        <Box sx={{ px: 1, py: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.875rem", color: "text.secondary", mb: 1 }}>
            {t("attendance.statusDetail")}
          </Typography>
          <DetailRow
            label={t("attendance.status")}
            value={statusLabel}
          />
          <DetailRow
            label={t("attendance.employeeId")}
            value={employee.employeeId.toString()}
          />
          <DetailRow
            label={t("attendance.date")}
            value={employee.date}
          />
          <DetailRow
            label={t("attendance.createdAt")}
            value={employee.createdOn}
          />
        </Box>
      </SectionCard>

      {/* Attendance Transactions Section */}
      {transactions.length > 0 && (
        <SectionCard sx={{ mb: 3 }}>
          <Box sx={{ px: 1, py: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.875rem", color: "text.secondary", mb: 1 }}>
              {t("attendance.transactions")}
            </Typography>
            <Grid container spacing={2}>
              {transactions.map((transaction) => (
                <Grid key={transaction.id} sx={{ flex: 1, minWidth: 150 }}>
                  <Typography variant="body2" sx={{ color: "text.primary", fontWeight: 500, mb: 0.25 }}>
                    {t("attendance.transactionTime")}: {transaction.transactionTime}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.75rem", mb: 0.25 }}>
                    {t("attendance.transactionType")}: {getAttendanceTransactionTypeLabel(transaction.type, t)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.75rem", mb: 0.25 }}>
                    {t("attendance.shiftNumber")}: {getShiftNumberLabel(transaction.shiftNumber, t)}
                  </Typography>
                  {transaction.notes && (
                    <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.75rem", mb: 0.25 }}>
                      {t("attendance.notes")}: {transaction.notes}
                    </Typography>
                  )}
                </Grid>
              ))}
            </Grid>
          </Box>
        </SectionCard>
      )}

      {/* Notes Section */}
      {employee.notes && employee.notes.trim().length > 0 && (
        <SectionCard sx={{ mb: 3 }}>
          <Box sx={{ px: 1, py: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "0.875rem", color: "text.secondary", mb: 1 }}>
              {t("attendance.notes")}
            </Typography>
            <Typography variant="body1" sx={{ color: "text.primary", whiteSpace: "pre-wrap" }}>
              {employee.notes}
            </Typography>
          </Box>
        </SectionCard>
      )}
    </PageShell>
  );
}
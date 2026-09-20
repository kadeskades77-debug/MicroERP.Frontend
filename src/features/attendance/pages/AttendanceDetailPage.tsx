import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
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
  PageHeader,
  SectionCard,
  StatusBadge,
  DetailRow,
  PageLoading,
  PageError,
} from "../../../components";
import { useAttendance } from "../hooks/useAttendance";
import { useAttendanceTransactions } from "../hooks/useAttendanceTransactions";

function getAttendanceStatusLabel(status: number, t: (key: string) => string) {
  switch (status) {
    case 1:
      return t("attendance.statusPresent");
    case 2:
      return t("attendance.statusAbsent");
    case 3:
      return t("attendance.statusPartial");
    case 4:
      return t("attendance.statusMissingCheckIn");
    case 5:
      return t("attendance.statusMissingCheckOut");
    case 6:
      return t("attendance.statusOnLeave");
    case 7:
      return t("attendance.statusHoliday");
    case 8:
      return t("attendance.statusWeekend");
    default:
      return String(status);
  }
}

export function AttendanceDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { id } = useParams<{ id: string }>();
  const attendanceId = Number(id);

  const { data, isLoading, isError, error } = useAttendance(attendanceId);
  const employee = data?.data;

  const canView = hasPermission(currentUser?.permissions, permissions.attendance.view);

  const { data: transactionsData } = useAttendanceTransactions(attendanceId);
  const transactions = transactionsData?.data || [];

  function handleBack() {
    navigate("/attendance");
  }

  if (isLoading) {
    return <PageLoading message={t("attendance.loading")} />;
  }

  if (isError || !employee) {
    return (
      <Box sx={{ py: 4 }}>
        <PageError
          message={(error?.message ?? t("attendance.loadError"))}
        />
        <Button
          variant="outlined"
          sx={{ mt: 2 }}
          onClick={handleBack}
        >
          {t("common.back")}
        </Button>
      </Box>
    );
  }

  if (!canView) {
    return (
      <Box sx={{ py: 4 }}>
        <PageError
          message={t("attendance.noPermission")}
        />
        <Button
          variant="outlined"
          sx={{ mt: 2 }}
          onClick={handleBack}
        >
          {t("common.back")}
        </Button>
      </Box>
    );
  }

  const statusLabel = getAttendanceStatusLabel(employee.status, t);
  const statusVariant =
    employee.status === 1
      ? "active"
      : employee.status === 2
        ? "danger"
        : employee.status === 3
          ? "warning"
          : employee.status === 6 || employee.status === 7
            ? "info"
            : "default";

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={employee.employeeName}
        subtitle={employee.departmentName || ""}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.listTitle"), to: "/attendance" },
          { label: employee.employeeName },
        ]}
        actions={
          canView && (
            <Button
              variant="outlined"
              onClick={handleBack}
              sx={{ borderColor: "divider", color: "text.secondary" }}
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
              size="large"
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
            <Grid item sx={{ flex: 1, minWidth: 150 }}>
              <Typography variant="body1" sx={{ fontWeight: 500, color: "text.primary" }}>
                {t("attendance.expectedMinutes")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "primary.main" }}>
                {employee.expectedMinutes !== null ? `${employee.expectedMinutes}` : "—"}
              </Typography>
            </Grid>
            <Grid item sx={{ flex: 1, minWidth: 150 }}>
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
            <Grid item sx={{ flex: 1, minWidth: 150 }}>
              <Typography variant="body1" sx={{ fontWeight: 500, color: "text.secondary", mb: 0.5 }}>
                {t("attendance.lateMinutes")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "error" }}>
                {employee.lateMinutes !== null ? `${employee.lateMinutes}` : "—"}
              </Typography>
            </Grid>
            <Grid item sx={{ flex: 1, minWidth: 150 }}>
              <Typography variant="body1" sx={{ fontWeight: 500, color: "text.secondary", mb: 0.5 }}>
                {t("attendance.earlyLeaveMinutes")}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "warning" }}>
                {employee.earlyLeaveMinutes !== null ? `${employee.earlyLeaveMinutes}` : "—"}
              </Typography>
            </Grid>
            <Grid item sx={{ flex: 1, minWidth: 150 }}>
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
          <Grid container spacing={2}>
            <Grid item sx={{ flex: 1, minWidth: 150 }}>
              <Typography variant="body2" sx={{ color: "text.primary", fontWeight: 500 }}>
                {t("attendance.checkIn")}
              </Typography>
              <Typography variant="body2" sx={{ m: 1 }}>
                {employee.checkIn ? employee.checkIn : t("attendance.missingCheckIn")}
              </Typography>
            </Grid>
            <Grid item sx={{ flex: 1, minWidth: 150 }}>
              <Typography variant="body2" sx={{ color: "text.primary", fontWeight: 500 }}>
                {t("attendance.checkOut")}
              </Typography>
              <Typography variant="body2" sx={{ m: 1 }}>
                {employee.checkOut ? employee.checkOut : t("attendance.missingCheckOut")}
              </Typography>
            </Grid>
          </Grid>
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
            value={employee.createdAt}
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
                <Grid key={transaction.id} item sx={{ flex: 1, minWidth: 150 }}>
                  <Typography variant="body2" sx={{ color: "text.primary", fontWeight: 500, mb: 0.25 }}>
                    {t("attendance.transactionTime")}: {transaction.transactionDate}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.75rem", mb: 0.25 }}>
                    {t("attendance.transactionType")}: {String(transaction.transactionType)}
                  </Typography>
                  {transaction.workHours !== undefined && (
                    <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.75rem", mb: 0.25 }}>
                      {t("attendance.workHours")}: {transaction.workHours}h
                    </Typography>
                  )}
                  <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.75rem", mb: 0.25 }}>
                    {t("attendance.shiftNumber")}: {String(transaction.id)}
                  </Typography>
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
    </Box>
  );
}
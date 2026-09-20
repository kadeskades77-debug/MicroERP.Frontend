import {
  Alert,
  AlertTitle,
  Box,
  Button,
  CssBaseline,
  FormControl,
  Input,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";

import {
  EmptyState,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from "../../../components";
import { useAttendanceList } from "../hooks/useAttendanceList";

export function getAttendanceStatusLabel(status: number, t: (key: string) => string) {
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
      return "";
  }
}

export function AttendanceListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

  const canViewAttendance = hasPermission(
    currentUser?.permissions,
    permissions.attendance.view,
  );

  const {
    data: attendanceData,
    isLoading,
    isError,
    error,
    refetch,
  } = useAttendanceList();

  /* --- Filter State --- */
  const [employeeId, setEmployeeId] = useState<number | undefined>(undefined);
  const [departmentId, setDepartmentId] = useState<number | undefined>(undefined);
  const [status, setStatus] = useState<number | undefined>(undefined);
  const [dateFrom, setDateFrom] = useState<string | undefined>(undefined);
  const [dateTo, setDateTo] = useState<string | undefined>(undefined);

  /* --- Apply filters --- */
  useEffect(() => {
    refetch({
      employeeId,
      departmentId,
      status,
      dateFrom,
      dateTo,
    });
  }, [employeeId, departmentId, status, dateFrom, dateTo, refetch]);

  /* --- Toolbar / Filter Bar --- */
  const toolbar = (
    <Box sx={{ mb: 2, px: 1, flexWrap: "wrap", gap: 2 }}>
      {/* Employee Filter */}
      <Box sx={{ flex: 1, minWidth: 200 }}>
        <FormControl fullWidth component="fieldset">
          <InputLabel htmlFor="attendance-employee">{t("attendance.employee")}</InputLabel>
          <Select
            id="attendance-employee"
            value={employeeId ?? ""}
            onChange={(e) => {
              const val = e.target.value as unknown as number;
              setEmployeeId(val ? Number(val) : undefined);
            }}
            disabled={!canViewAttendance}
          >
            <MenuItem value="">
              <em>{t("attendance.all")}</em>
            </MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Department Filter */}
      <Box sx={{ flex: 1, minWidth: 200 }}>
        <FormControl fullWidth component="fieldset">
          <InputLabel htmlFor="attendance-department">{t("attendance.department")}</InputLabel>
          <Select
            id="attendance-department"
            value={departmentId ?? ""}
            onChange={(e) => {
              const val = e.target.value as unknown as number;
              setDepartmentId(val ? Number(val) : undefined);
            }}
            disabled={!canViewAttendance}
          >
            <MenuItem value="">
              <em>{t("attendance.all")}</em>
            </MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Status Filter */}
      <Box sx={{ flex: 1, minWidth: 200 }}>
        <FormControl fullWidth component="fieldset">
          <InputLabel htmlFor="attendance-status">{t("attendance.status")}</InputLabel>
          <Select
            id="attendance-status"
            value={status ?? ""}
            onChange={(e) => {
              const val = e.target.value as unknown as number;
              setStatus(val ? Number(val) : undefined);
            }}
            disabled={!canViewAttendance}
          >
            <MenuItem value="">
              <em>{t("attendance.all")}</em>
            </MenuItem>
            <MenuItem value={1}>{t("attendance.statusPresent")}</MenuItem>
            <MenuItem value={2}>{t("attendance.statusAbsent")}</MenuItem>
            <MenuItem value={3}>{t("attendance.statusPartial")}</MenuItem>
            <MenuItem value={4}>{t("attendance.statusMissingCheckIn")}</MenuItem>
            <MenuItem value={5}>{t("attendance.statusMissingCheckOut")}</MenuItem>
            <MenuItem value={6}>{t("attendance.statusOnLeave")}</MenuItem>
            <MenuItem value={7}>{t("attendance.statusHoliday")}</MenuItem>
            <MenuItem value={8}>{t("attendance.statusWeekend")}</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Date From */}
      <Box sx={{ flex: 1, minWidth: 200 }}>
        <FormControl fullWidth component="fieldset">
          <InputLabel htmlFor="attendance-date-from">{t("attendance.dateFrom")}</InputLabel>
          <Input
            id="attendance-date-from"
            type="date"
            value={dateFrom ?? ""}
            onChange={(e) =>
              setDateFrom(e.target.value || undefined)
            }
            disabled={!canViewAttendance}
          />
        </FormControl>
      </Box>

      {/* Date To */}
      <Box sx={{ flex: 1, minWidth: 200 }}>
        <FormControl fullWidth component="fieldset">
          <InputLabel htmlFor="attendance-date-to">{t("attendance.dateTo")}</InputLabel>
          <Input
            id="attendance-date-to"
            type="date"
            value={dateTo ?? ""}
            onChange={(e) =>
              setDateTo(e.target.value || undefined)
            }
            disabled={!canViewAttendance}
          />
        </FormControl>
      </Box>

      {/* Apply & Clear Buttons */}
      <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
        <Button
          variant="contained"
          disabled={!canViewAttendance}
          onClick={() => refetch({ employeeId, departmentId, status, dateFrom, dateTo })}
        >
          {t("common.apply")}
        </Button>
        <Button
          variant="outline"
          disabled={!canViewAttendance}
          onClick={() => {
            setEmployeeId(undefined);
            setDepartmentId(undefined);
            setStatus(undefined);
            setDateFrom(undefined);
            setDateTo(undefined);
            refetch({});
          }}
        >
          {t("common.clear")}
        </Button>
      </Box>
    </Box>
  );

  /* --- Loading State --- */
  if (isLoading) {
    return (
      <Box sx={{ py: 4, px: 1 }}>
        <CssBaseline />
        <Box
          sx={{
            height: 400,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <LoadingSkeleton rows={10} columns={18} variant="horizontal" />
        </Box>
      </Box>
    );
  }

  /* --- Error State --- */
  if (isError) {
    return (
      <Box sx={{ py: 4 }}>
        <Alert severity="error" sx={{ maxWidth: "md" }}>
          <AlertTitle>{t("attendance.loadError")}</AlertTitle>
          {error?.message || t("attendance.loadError")}
          <Button size="small" onClick={() => refetch({})} color="primary" sx={{ mt: 1 }}>
            {t("common.retry")}
          </Button>
        </Alert>
      </Box>
    );
  }

  /* --- Empty State --- */
  const records = attendanceData?.data || [];
  if (records.length === 0) {
    return (
      <Box sx={{ py: 4, textAlign: "center" }}>
        <CssBaseline />
        <EmptyState
          icon={<>
            <>{t("attendance.noRecords")}</>
          </>}
          title={t("attendance.noRecords")}
          description={t("attendance.noRecordsDescription")}
          action={canViewAttendance && (
            <Button
              variant="outline"
              onClick={() => {
                setEmployeeId(undefined);
                setDepartmentId(undefined);
                setStatus(undefined);
                setDateFrom(undefined);
                setDateTo(undefined);
                refetch({});
              }}
            >
              {t("common.clear")}
            </Button>
          )}
        />
      </Box>
    );
  }

  /* --- Table --- */
  const columns = [
    { key: "employeeName", label: t("attendance.employee") },
    { key: "departmentName", label: t("attendance.department") },
    { key: "date", label: t("attendance.date") },
    { key: "workHours", label: t("attendance.workHours"), align: "right" },
    { key: "checkIn", label: t("attendance.checkIn") },
    { key: "checkOut", label: t("attendance.checkOut") },
    { key: "expectedMinutes", label: t("attendance.expectedMinutes"), align: "right" },
    { key: "workedMinutes", label: t("attendance.workedMinutes"), align: "right" },
    { key: "lateMinutes", label: t("attendance.lateMinutes"), align: "right" },
    { key: "earlyLeaveMinutes", label: t("attendance.earlyLeaveMinutes"), align: "right" },
    { key: "lostTimeMinutes", label: t("attendance.lostTimeMinutes"), align: "right" },
    { key: "status", label: t("attendance.status") },
  ];

  return (
    <Box sx={{ pt: 1 }}>
      <PageHeader
        title={t("attendance.listTitle")}
        subtitle={t("attendance.listSubtitle")}
        actions={canViewAttendance && (
          <Button
            variant="outlined"
            onClick={() => navigate("/attendance/new")}
            startIcon={<>+</>}
          >
            {t("attendance.add")}
          </Button>
        )}
      />

      <Box sx={{ p: 1, borderBottom: 1, borderColor: "divider" }}>
        {toolbar}
      </Box>

      <Box sx={{ pt: 1 }}>
        <Box sx={{ overflowX: "auto" }}>
          <Table size="medium" aria-label="attendance table">
            <TableHead>
              <TableRow>
                <TableCell>{columns[0].label}</TableCell>
                <TableCell align="left">{columns[1].label}</TableCell>
                <TableCell align="center">{columns[2].label}</TableCell>
                <TableCell align="right">{columns[3].label}</TableCell>
                <TableCell align="center">{columns[4].label}</TableCell>
                <TableCell align="center">{columns[5].label}</TableCell>
                <TableCell align="right">{columns[6].label}</TableCell>
                <TableCell align="right">{columns[7].label}</TableCell>
                <TableCell align="right">{columns[8].label}</TableCell>
                <TableCell align="right">{columns[9].label}</TableCell>
                <TableCell align="right">{columns[10].label}</TableCell>
                <TableCell align="center">{columns[11].label}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((row) => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{ cursor: "pointer", "&:hover": { backgroundColor: "action.hover" } }}
                >
                  <TableCell>{row.employeeName}</TableCell>
                  <TableCell align="left">{row.departmentName || "-"}</TableCell>
                  <TableCell align="center">{row.date}</TableCell>
                  <TableCell align="right">{row.workHours !== null ? `${row.workHours}h` : "-"}</TableCell>
                  <TableCell align="center">{row.checkIn || "-"}</TableCell>
                  <TableCell align="center">{row.checkOut || "-"}</TableCell>
                  <TableCell align="right">{row.expectedMinutes !== null ? `${row.expectedMinutes}m` : "-"}</TableCell>
                  <TableCell align="right">{row.workedMinutes !== null ? `${row.workedMinutes}m` : "-"}</TableCell>
                  <TableCell align="right">{row.lateMinutes !== null ? `${row.lateMinutes}m` : "-"}</TableCell>
                  <TableCell align="right">{row.earlyLeaveMinutes !== null ? `${row.earlyLeaveMinutes}m` : "-"}</TableCell>
                  <TableCell align="right">{row.lostTimeMinutes !== null ? `${row.lostTimeMinutes}m` : "-"}</TableCell>
                  <TableCell align="center">
                      <StatusBadge label={getAttendanceStatusLabel(row.status, t)} size="small" />
                    </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>

        <Box sx={{ py: 2, display: "flex", justifyContent: "flex-end" }}>
          <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
            {t("attendance.showing")} {records.length} {t("attendance.of")} {attendanceData?.totalCount || records.length} {t("attendance.records")}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
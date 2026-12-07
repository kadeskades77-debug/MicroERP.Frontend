import {
  Alert,
  AlertTitle,
  Box,
  Button,
  FormControl,
  Input,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import { useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import { useDepartmentLookup } from "../../department/hooks/useDepartmentLookup";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";

import {
  EmptyState,
  LoadingSkeleton,
  PageHeader,
  PageShell,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAttendanceList } from "../hooks/useAttendanceList";
import {
  AttendanceStatus,
  type AttendanceFilterDto,
} from "../types/attendance.types";
import {
  getAttendanceStatusLabel,
  getAttendanceStatusVariant,
} from "../utils/attendanceStatus";

export function AttendanceListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

  const canViewAttendance = hasPermission(
    currentUser?.permissions,
    permissions.attendance.view,
  );
  const canCreateAttendance = hasPermission(
    currentUser?.permissions,
    permissions.attendance.create,
  );
  const canRequestCorrection = hasPermission(
    currentUser?.permissions,
    permissions.attendance.correctionCreate,
  );

  /* --- Filter lookups (existing sources) --- */
  const { data: employeeLookupData, isLoading: employeesLoading } =
    useEmployeeLookup();
  const { data: departmentLookupData, isLoading: departmentsLoading } =
    useDepartmentLookup();
  const employees = employeeLookupData?.data ?? [];
  const departments = departmentLookupData?.data ?? [];

  /* --- Filter State --- */
  const [employeeId, setEmployeeId] = useState<number | undefined>(undefined);
  const [departmentId, setDepartmentId] = useState<number | undefined>(undefined);
  const [status, setStatus] = useState<number | undefined>(undefined);
  const [dateFrom, setDateFrom] = useState<string | undefined>(undefined);
  const [dateTo, setDateTo] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const filters: AttendanceFilterDto = {
    employeeId,
    departmentId,
    status,
    dateFrom,
    dateTo,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const {
    data: attendanceData,
    isLoading,
    isError,
    error,
    refetch,
  } = useAttendanceList(filters);

  /* --- Pagination --- */
  function handleChangePage(_event: unknown, newPage: number) {
    setPage(newPage);
  }

  function handleChangeRowsPerPage(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    setRowsPerPage(Number(event.target.value));
    setPage(0);
  }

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
              setPage(0);
            }}
            disabled={!canViewAttendance || employeesLoading}
          >
            <MenuItem value="">
              <em>{t("attendance.all")}</em>
            </MenuItem>
            {employees.map((employee) => (
              <MenuItem key={employee.value} value={Number(employee.value)}>
                {employee.text}
              </MenuItem>
            ))}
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
              setPage(0);
            }}
            disabled={!canViewAttendance || departmentsLoading}
          >
            <MenuItem value="">
              <em>{t("attendance.all")}</em>
            </MenuItem>
            {departments.map((department) => (
              <MenuItem key={department.value} value={Number(department.value)}>
                {department.text}
              </MenuItem>
            ))}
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
              setPage(0);
            }}
            disabled={!canViewAttendance}
          >
            <MenuItem value="">
              <em>{t("attendance.all")}</em>
            </MenuItem>
            <MenuItem value={AttendanceStatus.Present}>{t("attendance.statusPresent")}</MenuItem>
            <MenuItem value={AttendanceStatus.Absent}>{t("attendance.statusAbsent")}</MenuItem>
            <MenuItem value={AttendanceStatus.PartialAttendance}>{t("attendance.statusPartial")}</MenuItem>
            <MenuItem value={AttendanceStatus.MissingCheckIn}>{t("attendance.statusMissingCheckIn")}</MenuItem>
            <MenuItem value={AttendanceStatus.MissingCheckOut}>{t("attendance.statusMissingCheckOut")}</MenuItem>
            <MenuItem value={AttendanceStatus.OnLeave}>{t("attendance.statusOnLeave")}</MenuItem>
            <MenuItem value={AttendanceStatus.Holiday}>{t("attendance.statusHoliday")}</MenuItem>
            <MenuItem value={AttendanceStatus.Weekend}>{t("attendance.statusWeekend")}</MenuItem>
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
            onChange={(e) => {
              setDateFrom(e.target.value || undefined);
              setPage(0);
            }}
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
            onChange={(e) => {
              setDateTo(e.target.value || undefined);
              setPage(0);
            }}
            disabled={!canViewAttendance}
          />
        </FormControl>
      </Box>

      {/* Apply & Clear Buttons */}
      <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
        <Button
          variant="contained"
          disabled={!canViewAttendance}
          onClick={() => refetch()}
        >
          {t("common.apply")}
        </Button>
        <Button
          variant="outlined"
          disabled={!canViewAttendance}
          onClick={() => {
            setEmployeeId(undefined);
            setDepartmentId(undefined);
            setStatus(undefined);
            setDateFrom(undefined);
            setDateTo(undefined);
            setPage(0);
            refetch();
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
      <PageShell width="full" padding="page">
        <Box
          sx={{
            height: 400,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <LoadingSkeleton rows={10} columns={18} />
        </Box>
      </PageShell>
    );
  }

  /* --- Error State --- */
  if (isError) {
    return (
      <PageShell width="full" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ maxWidth: "md" }}>
          <AlertTitle>{t("attendance.loadError")}</AlertTitle>
          {getApiErrorMessage(error, t("attendance.loadError"))}
          <Button size="small" onClick={() => refetch()} color="primary" sx={{ mt: 1 }}>
            {t("common.retry")}
          </Button>
        </Alert>
      </PageShell>
    );
  }

  /* --- Empty State --- */
  const records = attendanceData?.data?.items ?? [];
  const totalCount = attendanceData?.data?.totalCount ?? records.length;
  if (records.length === 0) {
    return (
      <PageShell width="full" sx={{ py: 4, textAlign: "center" }}>
        <EmptyState
          icon={<>
            <>{t("attendance.noRecords")}</>
          </>}
          title={t("attendance.noRecords")}
          description={t("attendance.noRecordsDescription")}
          action={canViewAttendance && (
            <Button
              variant="outlined"
              onClick={() => {
                setEmployeeId(undefined);
                setDepartmentId(undefined);
                setStatus(undefined);
                setDateFrom(undefined);
                setDateTo(undefined);
                setPage(0);
                refetch();
              }}
            >
              {t("common.clear")}
            </Button>
          )}
        />
      </PageShell>
    );
  }

  /* --- Table --- */
  const columns = [
    { key: "employeeName", label: t("attendance.employee") },
    { key: "departmentName", label: t("attendance.department") },
    { key: "date", label: t("attendance.date") },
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
    <PageShell width="full" sx={{ pt: 1 }}>
      <PageHeader
        title={t("navigation.attendanceRecords")}
        subtitle={t("attendance.listSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/" },
          { label: t("navigation.attendance"), to: "/attendance" },
          { label: t("navigation.attendanceRecords") },
        ]}
        actions={canCreateAttendance && (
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
        <TableRegion label={t("navigation.attendanceRecords")}>
          <Table size="medium" aria-label={t("navigation.attendanceRecords")}>
            <TableHead>
              <TableRow>
                <TableCell>{columns[0].label}</TableCell>
                <TableCell align="left">{columns[1].label}</TableCell>
                <TableCell align="center">{columns[2].label}</TableCell>
                <TableCell align="center">{columns[3].label}</TableCell>
                <TableCell align="center">{columns[4].label}</TableCell>
                <TableCell align="right">{columns[5].label}</TableCell>
                <TableCell align="right">{columns[6].label}</TableCell>
                <TableCell align="right">{columns[7].label}</TableCell>
                <TableCell align="right">{columns[8].label}</TableCell>
                <TableCell align="right">{columns[9].label}</TableCell>
                <TableCell align="center">{columns[10].label}</TableCell>
                {canRequestCorrection && (
                  <TableCell align="right">{t("common.rowActions")}</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((row) => (
                <TableRow
                  key={row.id}
                  hover
                  onClick={() => navigate(`/attendance/${row.id}`)}
                  {...rowKeyboardProps(() =>
                    navigate(`/attendance/${row.id}`),
                  )}
                >
                  <TableCell>{row.employeeName}</TableCell>
                  <TableCell align="left">{row.departmentName || "-"}</TableCell>
                  <TableCell align="center">{row.date}</TableCell>
                  <TableCell align="center">{row.checkIn || "-"}</TableCell>
                  <TableCell align="center">{row.checkOut || "-"}</TableCell>
                  <TableCell align="right">{row.expectedMinutes !== null ? `${row.expectedMinutes}m` : "-"}</TableCell>
                  <TableCell align="right">{row.workedMinutes !== null ? `${row.workedMinutes}m` : "-"}</TableCell>
                  <TableCell align="right">{row.lateMinutes !== null ? `${row.lateMinutes}m` : "-"}</TableCell>
                  <TableCell align="right">{row.earlyLeaveMinutes !== null ? `${row.earlyLeaveMinutes}m` : "-"}</TableCell>
                  <TableCell align="right">{row.lostTimeMinutes !== null ? `${row.lostTimeMinutes}m` : "-"}</TableCell>
                  <TableCell align="center">
                      <StatusBadge
                        label={getAttendanceStatusLabel(row.status, t)}
                        variant={getAttendanceStatusVariant(row.status)}
                        size="small"
                      />
                    </TableCell>
                  {canRequestCorrection && (
                    <TableCell
                      align="right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() =>
                          navigate(
                            `/attendance/corrections/new?recordId=${row.id}&date=${row.date}`,
                          )
                        }
                        aria-label={`${t("attendance.requestCorrection")} - ${row.employeeName}`}
                      >
                        {t("attendance.requestCorrection")}
                      </Button>
                    </TableCell>
                  )}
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
          sx={{ borderTop: 1, borderColor: "divider" }}
        />

        <Box sx={{ py: 2, display: "flex", justifyContent: "flex-end" }}>
          <Typography variant="body2" color="text.secondary" sx={{ marginInlineEnd: 1 }}>
            {t("attendance.showing")} {records.length} {t("attendance.of")} {totalCount} {t("attendance.records")}
          </Typography>
        </Box>
      </Box>
    </PageShell>
  );
}

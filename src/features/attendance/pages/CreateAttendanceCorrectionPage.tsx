import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  hasPermission,
  permissions,
  useHasPermission,
} from "../../../app/authorization";
import { formatDate, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  FormError,
  PageHeader,
  PageShell,
  SectionCard,
} from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useEmployee } from "../../employee/hooks/useEmployee";
import { useWorkSchedule } from "../../work-schedule/hooks/useWorkSchedule";
import { useAttendanceList } from "../hooks/useAttendanceList";
import { useCreateAttendanceCorrection } from "../hooks/useAttendanceCorrections";
import {
  createAttendanceCorrectionSchema,
  type CorrectionSchedule,
  type CreateAttendanceCorrectionFormData,
} from "../schemas/createAttendanceCorrectionSchema";
import {
  AttendanceStatus,
  ShiftNumber,
  type AttendanceFilterDto,
} from "../types/attendance.types";
import { getAttendanceStatusLabel } from "../utils/attendanceStatus";

/* Local calendar date (YYYY-MM-DD) used only to filter the record list. */
function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

const toTimeInput = (value: string | null | undefined): string =>
  value ? value.slice(0, 5) : "";

export function CreateAttendanceCorrectionPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const createCorrection = useCreateAttendanceCorrection();
  const [serverError, setServerError] = useState("");
  const [searchParams] = useSearchParams();

  /* Optional prepopulation (e.g. from the Attendance Records list action). */
  const prefillRecordId = Number(searchParams.get("recordId")) || 0;
  const prefillDate = searchParams.get("date") || "";

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.attendance.correctionCreate,
  );

  const canViewSchedule = useHasPermission(permissions.workSchedule.view);

  let schema = createAttendanceCorrectionSchema(t, null);

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateAttendanceCorrectionFormData>({
    resolver: (values, context, options) =>
      zodResolver(schema)(values, context, options),
    defaultValues: {
      date: prefillDate || today(),
      attendanceRecordId: prefillRecordId,
      newCheckIn: "",
      newCheckOut: "",
      shiftNumber: ShiftNumber.First,
      newStatus: "",
      reason: "",
    },
  });

  /* --- Attendance record lookup (existing list endpoint + filters) --- */
  const dateFilter = watch("date");
  const filters: AttendanceFilterDto = dateFilter
    ? { dateFrom: dateFilter, dateTo: dateFilter }
    : {};

  const {
    data: attendanceData,
    isLoading: recordsLoading,
    isError: recordsError,
  } = useAttendanceList(filters);

  const records = attendanceData?.data?.items ?? [];

  /* --- Authoritative shift source: record -> employee -> work schedule --- */
  const selectedRecordId = watch("attendanceRecordId");
  const selectedRecord = records.find(
    (record) => record.id === selectedRecordId,
  );

  const { data: employeeData, isLoading: employeeLoading } = useEmployee(
    selectedRecord?.employeeId ?? 0,
  );

  const workScheduleId = employeeData?.data?.workScheduleId ?? 0;

  const {
    data: workSchedule,
    isLoading: scheduleLoading,
    isError: scheduleError,
  } = useWorkSchedule(canViewSchedule ? workScheduleId : 0);

  const scheduleTimes = useMemo<CorrectionSchedule | null>(() => {
    if (!workSchedule) {
      return null;
    }

    return {
      firstShiftStart: toTimeInput(workSchedule.firstShiftStart),
      firstShiftEnd: toTimeInput(workSchedule.firstShiftEnd),
      secondShiftStart: workSchedule.secondShiftStart
        ? toTimeInput(workSchedule.secondShiftStart)
        : null,
      secondShiftEnd: workSchedule.secondShiftEnd
        ? toTimeInput(workSchedule.secondShiftEnd)
        : null,
    };
  }, [workSchedule]);

  schema = createAttendanceCorrectionSchema(t, scheduleTimes);

  const shiftNumberValue = watch("shiftNumber");
  const hasSecondShift = Boolean(
    scheduleTimes?.secondShiftStart && scheduleTimes?.secondShiftEnd,
  );
  const showSecondShift = scheduleTimes ? hasSecondShift : true;

  useEffect(() => {
    if (
      scheduleTimes &&
      !hasSecondShift &&
      shiftNumberValue === ShiftNumber.Second
    ) {
      setValue("shiftNumber", ShiftNumber.First, { shouldValidate: true });
    }
  }, [scheduleTimes, hasSecondShift, shiftNumberValue, setValue]);

  const scheduleStatus = !canViewSchedule
    ? "unavailable"
    : employeeLoading || scheduleLoading
      ? "loading"
      : !employeeData?.data
        ? "unavailable"
        : !workScheduleId
          ? "noSchedule"
          : scheduleError || !scheduleTimes
            ? "error"
            : "ready";

  const renderShiftRow = (
    shift: ShiftNumber,
    label: string,
    shiftStart: string,
    shiftEnd: string,
  ) => {
    const selected = shiftNumberValue === shift;

    return (
      <Box
        key={shift}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          p: 1.5,
          border: 1,
          borderColor: selected ? "primary.main" : "divider",
          borderRadius: (theme) => theme.shape.borderRadius,
          bgcolor: selected ? "action.selected" : "transparent",
          "&:not(:last-child)": { mb: 1.5 },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Typography
            variant="subtitle2"
            color={selected ? "primary.main" : "text.primary"}
          >
            {label}
          </Typography>
          {selected && (
            <Typography variant="caption" color="primary.main">
              {t("attendance.correctionSelectedShift")}
            </Typography>
          )}
        </Box>
        <Typography variant="body2" color="text.secondary">
          {`${shiftStart} – ${shiftEnd}`}
        </Typography>
      </Box>
    );
  };

  const onSubmit = (data: CreateAttendanceCorrectionFormData) => {
    setServerError("");

    createCorrection.mutate(
      {
        attendanceRecordId: data.attendanceRecordId,
        newCheckIn: data.newCheckIn || null,
        newCheckOut: data.newCheckOut || null,
        shiftNumber: data.shiftNumber,
        newStatus: data.newStatus === "" ? null : data.newStatus,
        reason: data.reason,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("attendance.correctionCreateSuccess"));
            navigate("/attendance/corrections");
          } else {
            setServerError(result.message || t("attendance.correctionCreateError"));
            showError(result.message || t("attendance.correctionCreateError"));
          }
        },
        onError: (error) => {
          const message = getApiErrorMessage(
            error,
            t("attendance.correctionCreateError"),
          );
          setServerError(message);
          showError(message);
        },
      },
    );
  };

  if (!canCreate) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("attendance.correctionCreateTitle")}
          subtitle={t("attendance.correctionCreateSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            {
              label: t("navigation.corrections"),
              to: "/attendance/corrections",
            },
            { label: t("attendance.correctionCreateTitle") },
          ]}
        />
        <SectionCard>
          <AccessDenied
            action={
              <Button
                variant="contained"
                onClick={() => navigate("/attendance/corrections")}
              >
                {t("common.back")}
              </Button>
            }
          />
        </SectionCard>
      </PageShell>
    );
  }

  return (
    <PageShell width="form">
      <PageHeader
        title={t("attendance.correctionCreateTitle")}
        subtitle={t("attendance.correctionCreateSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("navigation.corrections"), to: "/attendance/corrections" },
          { label: t("attendance.correctionCreateTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/attendance/corrections")}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

        <SectionCard
          title={t("attendance.correctionRecordSection")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.correctionRecordDate")}
                type="date"
                fullWidth
                disabled={isSubmitting}
                slotProps={{ inputLabel: { shrink: true } }}
                error={!!errors.date}
                helperText={errors.date?.message}
                {...register("date")}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                error={!!errors.attendanceRecordId}
                disabled={isSubmitting || recordsLoading}
              >
                <InputLabel id="correction-record-label">
                  {t("attendance.correctionRecord")}
                </InputLabel>
                <Controller
                  name="attendanceRecordId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      labelId="correction-record-label"
                      label={t("attendance.correctionRecord")}
                      value={field.value}
                      onChange={(event) =>
                        field.onChange(Number(event.target.value))
                      }
                    >
                      {records.map((record) => (
                        <MenuItem key={record.id} value={record.id}>
                          {`${record.employeeName} \u00B7 ${formatDate(
                            record.date,
                          )} \u00B7 ${getAttendanceStatusLabel(
                            record.status,
                            t,
                          )}`}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
                {recordsLoading && (
                  <FormHelperText>
                    {t("attendance.correctionRecordsLoading")}
                  </FormHelperText>
                )}
                {!recordsLoading && recordsError && (
                  <FormHelperText>{t("attendance.loadError")}</FormHelperText>
                )}
                {!recordsLoading &&
                  !recordsError &&
                  records.length === 0 && (
                    <FormHelperText>
                      {t("attendance.correctionNoRecords")}
                    </FormHelperText>
                  )}
                {!recordsLoading &&
                  !recordsError &&
                  records.length > 0 &&
                  errors.attendanceRecordId && (
                    <FormHelperText>
                      {errors.attendanceRecordId.message}
                    </FormHelperText>
                  )}
              </FormControl>
            </Grid>
          </Grid>
        </SectionCard>

        {selectedRecord && (
          <SectionCard
            title={t("attendance.scheduleTitle")}
            sx={{ mb: 3 }}
          >
            {scheduleStatus === "loading" ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <CircularProgress size={20} />
              </Box>
            ) : scheduleStatus === "unavailable" ? (
              <FormHelperText>
                {t("attendance.correctionScheduleUnavailable")}
              </FormHelperText>
            ) : scheduleStatus === "noSchedule" ? (
              <FormHelperText>{t("employee.noWorkSchedule")}</FormHelperText>
            ) : scheduleStatus === "error" ? (
              <FormHelperText error>
                {t("attendance.scheduleLoadError")}
              </FormHelperText>
            ) : (
              <>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  {workSchedule?.name}
                </Typography>

                {renderShiftRow(
                  ShiftNumber.First,
                  t("attendance.correctionShiftFirst"),
                  scheduleTimes?.firstShiftStart ?? "",
                  scheduleTimes?.firstShiftEnd ?? "",
                )}

                {scheduleTimes?.secondShiftStart &&
                  scheduleTimes?.secondShiftEnd &&
                  renderShiftRow(
                    ShiftNumber.Second,
                    t("attendance.correctionShiftSecond"),
                    scheduleTimes.secondShiftStart,
                    scheduleTimes.secondShiftEnd,
                  )}
              </>
            )}
          </SectionCard>
        )}

        <SectionCard
          title={t("attendance.correctionChangeSection")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.newCheckIn")}
                type="time"
                fullWidth
                disabled={isSubmitting}
                slotProps={{ inputLabel: { shrink: true } }}
                error={!!errors.newCheckIn}
                helperText={errors.newCheckIn?.message}
                {...register("newCheckIn")}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.newCheckOut")}
                type="time"
                fullWidth
                disabled={isSubmitting}
                slotProps={{ inputLabel: { shrink: true } }}
                error={!!errors.newCheckOut}
                helperText={errors.newCheckOut?.message}
                {...register("newCheckOut")}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                error={!!errors.shiftNumber}
                disabled={isSubmitting}
              >
                <InputLabel id="correction-shift-label">
                  {t("attendance.correctionShiftNumber")}
                </InputLabel>
                <Controller
                  name="shiftNumber"
                  control={control}
                  render={({ field }) => (
                    <Select
                      labelId="correction-shift-label"
                      label={t("attendance.correctionShiftNumber")}
                      value={field.value}
                      onChange={(event) =>
                        field.onChange(Number(event.target.value))
                      }
                    >
                      <MenuItem value={ShiftNumber.None}>
                        {t("attendance.correctionShiftNone")}
                      </MenuItem>
                      <MenuItem value={ShiftNumber.First}>
                        {t("attendance.correctionShiftFirst")}
                      </MenuItem>
                      {showSecondShift && (
                        <MenuItem value={ShiftNumber.Second}>
                          {t("attendance.correctionShiftSecond")}
                        </MenuItem>
                      )}
                    </Select>
                  )}
                />
                {errors.shiftNumber && (
                  <FormHelperText>
                    {errors.shiftNumber.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                error={!!errors.newStatus}
                disabled={isSubmitting}
              >
                <InputLabel id="correction-status-label">
                  {t("attendance.newStatus")}
                </InputLabel>
                <Controller
                  name="newStatus"
                  control={control}
                  render={({ field }) => (
                    <Select
                      labelId="correction-status-label"
                      label={t("attendance.newStatus")}
                      value={field.value}
                      onChange={(event) => {
                        const value = event.target.value;
                        field.onChange(
                          typeof value === "number" ? value : "",
                        );
                      }}
                    >
                      <MenuItem value="">
                        {t("attendance.correctionKeepStatus")}
                      </MenuItem>
                      <MenuItem value={AttendanceStatus.Present}>
                        {t("attendance.statusPresent")}
                      </MenuItem>
                      <MenuItem value={AttendanceStatus.Absent}>
                        {t("attendance.statusAbsent")}
                      </MenuItem>
                      <MenuItem value={AttendanceStatus.PartialAttendance}>
                        {t("attendance.statusPartial")}
                      </MenuItem>
                      <MenuItem value={AttendanceStatus.MissingCheckIn}>
                        {t("attendance.statusMissingCheckIn")}
                      </MenuItem>
                      <MenuItem value={AttendanceStatus.MissingCheckOut}>
                        {t("attendance.statusMissingCheckOut")}
                      </MenuItem>
                      <MenuItem value={AttendanceStatus.OnLeave}>
                        {t("attendance.statusOnLeave")}
                      </MenuItem>
                      <MenuItem value={AttendanceStatus.Holiday}>
                        {t("attendance.statusHoliday")}
                      </MenuItem>
                      <MenuItem value={AttendanceStatus.Weekend}>
                        {t("attendance.statusWeekend")}
                      </MenuItem>
                    </Select>
                  )}
                />
                {errors.newStatus && (
                  <FormHelperText>{errors.newStatus.message}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("attendance.reason")}
                fullWidth
                multiline
                minRows={3}
                disabled={isSubmitting}
                error={!!errors.reason}
                helperText={errors.reason?.message}
                {...register("reason")}
              />
            </Grid>
          </Grid>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 2 }}
          >
            {t("attendance.correctionChangeHint")}
          </Typography>
        </SectionCard>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 1.5,
            mt: 3,
          }}
        >
          <Button
            variant="outlined"
            onClick={() => navigate("/attendance/corrections")}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || createCorrection.isPending}
            sx={{ minWidth: 140 }}
          >
            {isSubmitting || createCorrection.isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("common.create")
            )}
          </Button>
        </Box>
      </Box>
    </PageShell>
  );
}

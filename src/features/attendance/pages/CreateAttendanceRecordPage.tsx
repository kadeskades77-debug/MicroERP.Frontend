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
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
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
import { useCreateAttendance } from "../hooks/useAttendance";
import {
  useAttendanceCreateEmployeeLookup,
  useAttendanceCreateEmployeeSchedule,
} from "../hooks/useAttendanceCreateOptions";
import {
  createAttendanceSchema,
  type CreateAttendanceFormData,
  type CreateAttendanceSchedule,
} from "../schemas/createAttendanceSchema";
import {
  AttendanceStatus,
  ShiftNumber,
} from "../types/attendance.types";

const toTimeInput = (value: string | null | undefined): string =>
  value ? value.slice(0, 5) : "";

export function CreateAttendanceRecordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const createAttendance = useCreateAttendance();
  const [serverError, setServerError] = useState("");

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.attendance.create,
  );

  const { data: employeeLookupData } = useAttendanceCreateEmployeeLookup(
    canCreate,
  );
  const employees = employeeLookupData?.data ?? [];

  let schema = createAttendanceSchema(t, null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateAttendanceFormData>({
    resolver: (values, context, options) =>
      zodResolver(schema)(values, context, options),
    defaultValues: {
      employeeId: 0,
      date: "",
      status: "",
      partialShift: ShiftNumber.First,
      firstShiftCheckIn: "",
      firstShiftCheckOut: "",
      secondShiftCheckIn: "",
      secondShiftCheckOut: "",
      notes: "",
    },
  });

  const employeeValue = watch("employeeId");
  const statusValue = watch("status");
  const partialShiftValue = watch("partialShift");

  const isPresent = statusValue === AttendanceStatus.Present;
  const isPartial = statusValue === AttendanceStatus.PartialAttendance;
  const needsSchedule = isPresent || isPartial;

  const {
    data: workSchedule,
    isLoading: scheduleLoading,
    isError: scheduleError,
  } = useAttendanceCreateEmployeeSchedule(
    needsSchedule ? employeeValue : 0,
    canCreate,
  );
  const schedule = workSchedule?.data ?? null;

  const scheduleTimes = useMemo<CreateAttendanceSchedule | null>(() => {
    if (!schedule) {
      return null;
    }

    return {
      firstShiftStart: toTimeInput(schedule.firstShiftStart),
      firstShiftEnd: toTimeInput(schedule.firstShiftEnd),
      secondShiftStart: schedule.secondShiftStart
        ? toTimeInput(schedule.secondShiftStart)
        : null,
      secondShiftEnd: schedule.secondShiftEnd
        ? toTimeInput(schedule.secondShiftEnd)
        : null,
    };
  }, [schedule]);

  schema = createAttendanceSchema(t, needsSchedule ? scheduleTimes : null);

  useEffect(() => {
    if (!needsSchedule) {
      setValue("firstShiftCheckIn", "");
      setValue("firstShiftCheckOut", "");
      setValue("secondShiftCheckIn", "");
      setValue("secondShiftCheckOut", "");
      return;
    }

    if (!scheduleTimes) {
      return;
    }

    setValue("firstShiftCheckIn", scheduleTimes.firstShiftStart);
    setValue("firstShiftCheckOut", scheduleTimes.firstShiftEnd);
    setValue("secondShiftCheckIn", scheduleTimes.secondShiftStart ?? "");
    setValue("secondShiftCheckOut", scheduleTimes.secondShiftEnd ?? "");

    if (
      !scheduleTimes.secondShiftStart &&
      partialShiftValue === ShiftNumber.Second
    ) {
      setValue("partialShift", ShiftNumber.First);
    }
  }, [needsSchedule, scheduleTimes, partialShiftValue, setValue]);

  const isBusy = isSubmitting || createAttendance.isPending;
  const scheduleBusy = scheduleLoading;

  const clearFirstShift = () => {
    if (!scheduleTimes) {
      return;
    }

    setValue("firstShiftCheckIn", scheduleTimes.firstShiftStart, {
      shouldValidate: true,
    });
    setValue("firstShiftCheckOut", scheduleTimes.firstShiftEnd, {
      shouldValidate: true,
    });
  };

  const clearSecondShift = () => {
    if (!scheduleTimes?.secondShiftStart || !scheduleTimes.secondShiftEnd) {
      return;
    }

    setValue("secondShiftCheckIn", scheduleTimes.secondShiftStart, {
      shouldValidate: true,
    });
    setValue("secondShiftCheckOut", scheduleTimes.secondShiftEnd, {
      shouldValidate: true,
    });
  };

  const onSubmit = (data: CreateAttendanceFormData) => {
    setServerError("");

    const activeStatus = data.status as number;

    const firstShiftActive =
      activeStatus === AttendanceStatus.Present ||
      (activeStatus === AttendanceStatus.PartialAttendance &&
        data.partialShift === ShiftNumber.First);

    const secondShiftActive =
      activeStatus === AttendanceStatus.Present ||
      (activeStatus === AttendanceStatus.PartialAttendance &&
        data.partialShift === ShiftNumber.Second);

    createAttendance.mutate(
      {
        employeeId: data.employeeId,
        date: data.date,
        status: activeStatus,
        firstShiftCheckIn: firstShiftActive
          ? data.firstShiftCheckIn || null
          : null,
        firstShiftCheckOut: firstShiftActive
          ? data.firstShiftCheckOut || null
          : null,
        secondShiftCheckIn: secondShiftActive
          ? data.secondShiftCheckIn || null
          : null,
        secondShiftCheckOut: secondShiftActive
          ? data.secondShiftCheckOut || null
          : null,
        notes: data.notes ? data.notes : null,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(result.message || t("attendance.createSuccess"));
            const createdId = result.data?.id;
            navigate(
              createdId ? `/attendance/${createdId}` : "/attendance/records",
            );
            return;
          }

          const message = result.message || t("attendance.createError");
          setServerError(message);
          showError(message);
        },
        onError: (error) => {
          const message = getApiErrorMessage(
            error,
            t("attendance.createError"),
          );
          setServerError(message);
          showError(message);
        },
      },
    );
  };

  const renderShiftGroup = (
    shift: ShiftNumber,
    label: string,
    scheduledStart: string,
    scheduledEnd: string,
    active: boolean,
    checkInName: "firstShiftCheckIn" | "secondShiftCheckIn",
    checkOutName: "firstShiftCheckOut" | "secondShiftCheckOut",
    onClear: () => void,
  ) => (
    <Box
      key={shift}
      sx={{
        p: 2,
        border: 1,
        borderColor: "divider",
        borderRadius: (theme) => theme.shape.borderRadius,
        "&:not(:last-child)": { mb: 2 },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          flexWrap: "wrap",
        }}
      >
        <Typography variant="subtitle2">{label}</Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Typography variant="body2" color="text.secondary">
            {scheduledStart} – {scheduledEnd}
          </Typography>
          {active && (
            <Button size="small" onClick={onClear} disabled={isBusy}>
              {t("common.clear")}
            </Button>
          )}
        </Box>
      </Box>

      {active && (
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("attendance.checkIn")}
              type="time"
              fullWidth
              disabled={isBusy}
              error={!!errors[checkInName]}
              helperText={errors[checkInName]?.message}
              slotProps={{ inputLabel: { shrink: true } }}
              {...register(checkInName)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("attendance.checkOut")}
              type="time"
              fullWidth
              disabled={isBusy}
              error={!!errors[checkOutName]}
              helperText={errors[checkOutName]?.message}
              slotProps={{ inputLabel: { shrink: true } }}
              {...register(checkOutName)}
            />
          </Grid>
        </Grid>
      )}
    </Box>
  );

  if (!canCreate) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("attendance.createTitle")}
          subtitle={t("attendance.createSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            {
              label: t("navigation.attendanceRecords"),
              to: "/attendance/records",
            },
            { label: t("attendance.createTitle") },
          ]}
        />
        <SectionCard>
          <AccessDenied
            action={
              <Button
                variant="contained"
                onClick={() => navigate("/attendance/records")}
              >
                {t("navigation.attendanceRecords")}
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
        title={t("attendance.createTitle")}
        subtitle={t("attendance.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          {
            label: t("navigation.attendanceRecords"),
            to: "/attendance/records",
          },
          { label: t("attendance.createTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/attendance/records")}
            disabled={isBusy}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

        <SectionCard title={t("attendance.createTitle")} sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                error={!!errors.employeeId}
                disabled={isBusy}
              >
                <InputLabel>{t("attendance.employee")}</InputLabel>
                <Select
                  label={t("attendance.employee")}
                  value={employeeValue > 0 ? String(employeeValue) : ""}
                  onChange={(event) =>
                    setValue("employeeId", Number(event.target.value), {
                      shouldValidate: true,
                    })
                  }
                >
                  <MenuItem value="">
                    <em>{t("attendance.selectEmployee")}</em>
                  </MenuItem>
                  {employees.map((employee) => (
                    <MenuItem key={employee.value} value={employee.value}>
                      {employee.text}
                    </MenuItem>
                  ))}
                </Select>
                {errors.employeeId && (
                  <FormHelperText>{errors.employeeId.message}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth error={!!errors.status} disabled={isBusy}>
                <InputLabel>{t("attendance.status")}</InputLabel>
                <Select
                  label={t("attendance.status")}
                  value={statusValue === "" ? "" : String(statusValue)}
                  onChange={(event) =>
                    setValue("status", Number(event.target.value), {
                      shouldValidate: true,
                    })
                  }
                >
                  <MenuItem value="">
                    <em>{t("attendance.selectStatus")}</em>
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
                {errors.status && (
                  <FormHelperText>{errors.status.message}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("attendance.date")}
                type="date"
                fullWidth
                disabled={isBusy}
                error={!!errors.date}
                helperText={errors.date?.message}
                slotProps={{ inputLabel: { shrink: true } }}
                {...register("date")}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("attendance.notes")}
                fullWidth
                multiline
                minRows={3}
                disabled={isBusy}
                error={!!errors.notes}
                helperText={errors.notes?.message}
                slotProps={{ htmlInput: { maxLength: 500 } }}
                {...register("notes")}
              />
            </Grid>
          </Grid>
        </SectionCard>

        {needsSchedule && (
          <SectionCard title={t("attendance.scheduleTitle")} sx={{ mb: 3 }}>
            {employeeValue <= 0 ? (
              <FormHelperText>{t("attendance.selectEmployee")}</FormHelperText>
            ) : scheduleBusy ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <CircularProgress size={20} />
              </Box>
            ) : scheduleError ? (
              <FormHelperText error>
                {t("attendance.scheduleLoadError")}
              </FormHelperText>
            ) : !scheduleTimes ? (
              <FormHelperText>{t("employee.noWorkSchedule")}</FormHelperText>
            ) : (
              <>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  {schedule?.name}
                </Typography>

                {isPartial && scheduleTimes.secondShiftStart && (
                  <FormControl
                    fullWidth
                    sx={{ mb: 2 }}
                    error={!!errors.partialShift}
                    disabled={isBusy}
                  >
                    <InputLabel>{t("attendance.shiftNumber")}</InputLabel>
                    <Select
                      label={t("attendance.shiftNumber")}
                      value={
                        partialShiftValue === ShiftNumber.Second
                          ? ShiftNumber.Second
                          : ShiftNumber.First
                      }
                      onChange={(event) =>
                        setValue("partialShift", Number(event.target.value), {
                          shouldValidate: true,
                        })
                      }
                    >
                      <MenuItem value={ShiftNumber.First}>
                        {t("attendance.correctionShiftFirst")}
                      </MenuItem>
                      <MenuItem value={ShiftNumber.Second}>
                        {t("attendance.correctionShiftSecond")}
                      </MenuItem>
                    </Select>
                    {errors.partialShift && (
                      <FormHelperText>
                        {errors.partialShift.message}
                      </FormHelperText>
                    )}
                  </FormControl>
                )}

                {renderShiftGroup(
                  ShiftNumber.First,
                  t("attendance.correctionShiftFirst"),
                  scheduleTimes.firstShiftStart,
                  scheduleTimes.firstShiftEnd,
                  isPresent ||
                    (isPartial && partialShiftValue === ShiftNumber.First),
                  "firstShiftCheckIn",
                  "firstShiftCheckOut",
                  clearFirstShift,
                )}

                {scheduleTimes.secondShiftStart &&
                  scheduleTimes.secondShiftEnd &&
                  renderShiftGroup(
                    ShiftNumber.Second,
                    t("attendance.correctionShiftSecond"),
                    scheduleTimes.secondShiftStart,
                    scheduleTimes.secondShiftEnd,
                    isPresent ||
                      (isPartial && partialShiftValue === ShiftNumber.Second),
                    "secondShiftCheckIn",
                    "secondShiftCheckOut",
                    clearSecondShift,
                  )}
              </>
            )}
          </SectionCard>
        )}

        <Box
          sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 3 }}
        >
          <Button
            variant="outlined"
            onClick={() => navigate("/attendance/records")}
            disabled={isBusy}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={
              isBusy ||
              (needsSchedule &&
                (!scheduleTimes || scheduleBusy || scheduleError))
            }
            sx={{ minWidth: 140 }}
          >
            {isBusy ? (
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

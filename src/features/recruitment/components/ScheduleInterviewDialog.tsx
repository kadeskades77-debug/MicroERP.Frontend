import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { INTERVIEW_TYPE_OPTIONS } from "../constants/recruitmentConstants";
import { useCreateInterview } from "../hooks/useInterviews";
import {
  createInterviewSchema,
  type CreateInterviewFormData,
} from "../schemas/interviewSchemas";
import { InterviewType } from "../types/recruitment.enums";

interface ScheduleInterviewDialogProps {
  open: boolean;
  jobApplicationId: number;
  onClose: () => void;
  onScheduled?: () => void;
}

export function ScheduleInterviewDialog({
  open,
  jobApplicationId,
  onClose,
  onScheduled,
}: ScheduleInterviewDialogProps) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const createInterview = useCreateInterview();
  const { data: employeeLookupData } = useEmployeeLookup();
  const [serverError, setServerError] = useState("");

  const employeeOptions = employeeLookupData?.data ?? [];
  const schema = useMemo(() => createInterviewSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateInterviewFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      interviewType: 0,
      interviewerEmployeeId: 0,
      scheduledOn: "",
      durationMinutes: 60,
      roundNumber: 1,
      meetingLink: "",
      location: "",
      notes: "",
    },
  });

  const watchedInterviewType = useWatch({ control, name: "interviewType" });
  const watchedInterviewerEmployeeId = useWatch({
    control,
    name: "interviewerEmployeeId",
  });

  function handleClose() {
    reset();
    setServerError("");
    onClose();
  }

  function onSubmit(data: CreateInterviewFormData) {
    setServerError("");

    createInterview.mutate(
      {
        jobApplicationId,
        interviewType: data.interviewType as InterviewType,
        interviewerEmployeeId: data.interviewerEmployeeId,
        scheduledOn: data.scheduledOn,
        durationMinutes: data.durationMinutes,
        roundNumber: data.roundNumber,
        meetingLink: data.meetingLink?.trim() || null,
        location: data.location?.trim() || null,
        notes: data.notes?.trim() || null,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(
              result.message ||
                t("recruitment.interviews.scheduleSuccess"),
            );
            reset();
            onScheduled?.();
            onClose();
          } else {
            setServerError(
              result.message || t("recruitment.common.saveError"),
            );
          }
        },
        onError: () => {
          showError(t("recruitment.common.saveError"));
        },
      },
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600, fontSize: "1.125rem" }}>
        {t("recruitment.interviews.scheduleTitle")}
      </DialogTitle>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogContent>
          {serverError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {serverError}
            </Alert>
          )}
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                error={!!errors.interviewType}
                disabled={isSubmitting}
              >
                <InputLabel>
                  {t("recruitment.interviews.type")}
                </InputLabel>
                <Select
                  label={t("recruitment.interviews.type")}
                  value={watchedInterviewType}
                  onChange={(event) =>
                    setValue("interviewType", Number(event.target.value), {
                      shouldValidate: true,
                    })
                  }
                >
                  <MenuItem value={0} disabled>
                    {t("recruitment.interviews.selectType")}
                  </MenuItem>
                  {INTERVIEW_TYPE_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {t(option.labelKey)}
                    </MenuItem>
                  ))}
                </Select>
                {errors.interviewType && (
                  <FormHelperText>
                    {errors.interviewType.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                error={!!errors.interviewerEmployeeId}
                disabled={isSubmitting}
              >
                <InputLabel>
                  {t("recruitment.interviews.interviewer")}
                </InputLabel>
                <Select
                  label={t("recruitment.interviews.interviewer")}
                  value={watchedInterviewerEmployeeId}
                  onChange={(event) =>
                    setValue(
                      "interviewerEmployeeId",
                      Number(event.target.value),
                      { shouldValidate: true },
                    )
                  }
                >
                  <MenuItem value={0} disabled>
                    {t("recruitment.interviews.selectInterviewer")}
                  </MenuItem>
                  {employeeOptions.map((option) => (
                    <MenuItem key={option.value} value={Number(option.value)}>
                      {option.text}
                    </MenuItem>
                  ))}
                </Select>
                {errors.interviewerEmployeeId && (
                  <FormHelperText>
                    {errors.interviewerEmployeeId.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("recruitment.interviews.scheduledOn")}
                type="datetime-local"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.scheduledOn}
                helperText={errors.scheduledOn?.message}
                slotProps={{ inputLabel: { shrink: true } }}
                {...register("scheduledOn")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("recruitment.interviews.durationMinutes")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.durationMinutes}
                helperText={errors.durationMinutes?.message}
                slotProps={{ htmlInput: { min: 1, max: 1440 } }}
                {...register("durationMinutes", {
                  setValueAs: (value) =>
                    value === "" ? NaN : Number(value),
                })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("recruitment.interviews.roundNumber")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.roundNumber}
                helperText={errors.roundNumber?.message}
                slotProps={{ htmlInput: { min: 1 } }}
                {...register("roundNumber", {
                  setValueAs: (value) =>
                    value === "" ? NaN : Number(value),
                })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("recruitment.interviews.location")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.location}
                helperText={errors.location?.message}
                {...register("location")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("recruitment.interviews.meetingLink")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.meetingLink}
                helperText={errors.meetingLink?.message}
                {...register("meetingLink")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("recruitment.interviews.notes")}
                fullWidth
                multiline
                minRows={2}
                disabled={isSubmitting}
                error={!!errors.notes}
                helperText={errors.notes?.message}
                {...register("notes")}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={handleClose}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            sx={{ minWidth: 120 }}
          >
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("recruitment.interviews.scheduleConfirm")
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

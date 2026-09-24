import { Box, Button, Grid, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  ConfirmDialog,
  DetailRow,
  PageError,
  PageLoading,
  SectionCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import {
  EvaluationDialog,
  RecruitmentAccessDenied,
  RecruitmentReasonDialog,
  RecruitmentStatusBadge,
  RescheduleInterviewDialog,
} from "../components";
import {
  useCancelInterview,
  useCompleteInterview,
  useInterview,
  useNoShowInterview,
} from "../hooks/useInterviews";
import { InterviewStatus } from "../types/recruitment.enums";
import { formatRecruitmentDateTime } from "../utils/format";

type ConfirmAction = "complete" | null;
type ReasonAction = "cancel" | "noshow" | null;
type EvaluationMode = "create" | "edit" | null;

export function InterviewDetailPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const interviewId = Number(id);
  const { currentUser } = useAuthStore();
  const { showSuccess, showError } = useSnackbar();

  const { data, isLoading, isError, error } = useInterview(interviewId);

  const cancelInterview = useCancelInterview();
  const completeInterview = useCompleteInterview();
  const noShowInterview = useNoShowInterview();

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [reasonAction, setReasonAction] = useState<ReasonAction>(null);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [evaluationMode, setEvaluationMode] = useState<EvaluationMode>(null);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.interview.view,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.interview.update,
  );
  const canCancel = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.interview.cancel,
  );
  const canComplete = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.interview.complete,
  );
  const canViewEvaluation = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.interviewEvaluation.view,
  );
  const canCreateEvaluation = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.interviewEvaluation.create,
  );
  const canUpdateEvaluation = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.interviewEvaluation.update,
  );

  const breadcrumbs = [
    { label: t("common.home"), to: "/dashboard" },
    { label: t("recruitment.interviews.title"), to: "/recruitment/interviews" },
    { label: id ?? t("recruitment.common.details") },
  ];

  if (!canView) {
    return (
      <RecruitmentAccessDenied
        title={t("recruitment.interviews.detailsTitle")}
        breadcrumbs={breadcrumbs}
      />
    );
  }

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !data?.data) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageError message={error?.message ?? t("recruitment.common.loadError")} />
      </Box>
    );
  }

  const interview = data.data;
  const isScheduled = interview.status === InterviewStatus.Scheduled;
  const evaluation = interview.evaluation;

  const canRescheduleCurrent = canUpdate && isScheduled;
  const canCancelCurrent = canCancel && isScheduled;
  const canCompleteCurrent = canComplete && isScheduled;
  const canCreateEvaluationCurrent =
    canCreateEvaluation &&
    interview.status === InterviewStatus.Completed &&
    evaluation == null;
  const canEditEvaluationCurrent = canUpdateEvaluation && evaluation != null;

  function runComplete() {
    completeInterview.mutate(interviewId, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(
            result.message || t("recruitment.interviews.completeSuccess"),
          );
        } else {
          showError(
            result.message || t("recruitment.interviews.completeError"),
          );
        }
        setConfirmAction(null);
      },
      onError: () => {
        showError(t("recruitment.interviews.completeError"));
        setConfirmAction(null);
      },
    });
  }

  function submitReason(value: string) {
    if (reasonAction === "cancel") {
      cancelInterview.mutate(
        { id: interviewId, dto: { cancelReason: value } },
        {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(
                result.message || t("recruitment.interviews.cancelSuccess"),
              );
            } else {
              showError(
                result.message || t("recruitment.interviews.cancelError"),
              );
            }
            setReasonAction(null);
          },
          onError: () => {
            showError(t("recruitment.interviews.cancelError"));
            setReasonAction(null);
          },
        },
      );
      return;
    }

    noShowInterview.mutate(
      { id: interviewId, dto: { notes: value || null } },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(
              result.message || t("recruitment.interviews.noShowSuccess"),
            );
          } else {
            showError(
              result.message || t("recruitment.interviews.noShowError"),
            );
          }
          setReasonAction(null);
        },
        onError: () => {
          showError(t("recruitment.interviews.noShowError"));
          setReasonAction(null);
        },
      },
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 2,
          flexWrap: "wrap",
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            {interview.candidateName ?? t("recruitment.interviews.detailsTitle")}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
            {interview.vacancyTitle ?? "—"}
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            gap: 1,
            flexWrap: "wrap",
            marginInlineStart: "auto",
          }}
        >
          <Button
            variant="outlined"
            onClick={() => navigate("/recruitment/interviews")}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("recruitment.common.backToList")}
          </Button>
          <Button
            variant="outlined"
            onClick={() =>
              navigate(`/recruitment/applications/${interview.jobApplicationId}`)
            }
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("recruitment.interviews.viewApplication")}
          </Button>
          {canRescheduleCurrent && (
            <Button
              variant="outlined"
              onClick={() => setRescheduleOpen(true)}
            >
              {t("recruitment.interviews.reschedule")}
            </Button>
          )}
          {canCompleteCurrent && (
            <Button
              variant="contained"
              onClick={() => setConfirmAction("complete")}
              disabled={completeInterview.isPending}
            >
              {t("recruitment.interviews.complete")}
            </Button>
          )}
          {canCancelCurrent && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => setReasonAction("cancel")}
            >
              {t("recruitment.interviews.cancel")}
            </Button>
          )}
          {canCompleteCurrent && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => setReasonAction("noshow")}
            >
              {t("recruitment.interviews.noShow")}
            </Button>
          )}
        </Box>
      </Box>

      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <RecruitmentStatusBadge kind="interview" value={interview.status} />
          <RecruitmentStatusBadge
            kind="interviewType"
            value={interview.interviewType}
          />
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("recruitment.interviews.roundNumber")}: {interview.roundNumber}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {formatRecruitmentDateTime(interview.scheduledOn, language)}
          </Typography>
        </Box>
      </SectionCard>

      <SectionCard
        title={t("recruitment.interviews.sectionDetails")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.interviews.interviewer")}
              value={interview.interviewerName ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.interviews.durationMinutes")}
              value={`${interview.durationMinutes} ${t("recruitment.interviews.minutesUnit")}`}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.interviews.location")}
              value={interview.location ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.interviews.meetingLink")}
              value={
                interview.meetingLink ? (
                  <Typography
                    variant="body2"
                    component="a"
                    href={interview.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    sx={{ color: "primary.main" }}
                  >
                    {interview.meetingLink}
                  </Typography>
                ) : (
                  "—"
                )
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.interviews.completedOn")}
              value={formatRecruitmentDateTime(interview.completedOn, language)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.interviews.statusColumn")}
              value={
                <RecruitmentStatusBadge
                  kind="interview"
                  value={interview.status}
                />
              }
            />
          </Grid>
          {interview.cancelReason && (
            <Grid size={{ xs: 12 }}>
              <DetailRow
                label={t("recruitment.interviews.cancelReason")}
                value={
                  <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                    {interview.cancelReason}
                  </Typography>
                }
              />
            </Grid>
          )}
          {interview.notes && (
            <Grid size={{ xs: 12 }}>
              <DetailRow
                label={t("recruitment.interviews.notes")}
                value={
                  <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                    {interview.notes}
                  </Typography>
                }
              />
            </Grid>
          )}
        </Grid>
      </SectionCard>

      {canViewEvaluation && (
        <SectionCard
          title={t("recruitment.evaluations.title")}
          action={
            canCreateEvaluationCurrent ? (
              <Button
                variant="contained"
                size="small"
                onClick={() => setEvaluationMode("create")}
              >
                {t("recruitment.evaluations.create")}
              </Button>
            ) : canEditEvaluationCurrent ? (
              <Button
                variant="outlined"
                size="small"
                onClick={() => setEvaluationMode("edit")}
              >
                {t("recruitment.evaluations.edit")}
              </Button>
            ) : undefined
          }
          sx={{ mb: 3 }}
        >
          {!evaluation && (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {interview.status === InterviewStatus.Completed
                ? t("recruitment.evaluations.emptyCompleted")
                : t("recruitment.evaluations.emptyPending")}
            </Typography>
          )}

          {evaluation && (
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("recruitment.evaluations.overallRating")}
                  value={`${evaluation.overallRating} / 5`}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailRow
                  label={t("recruitment.evaluations.recommendation")}
                  value={
                    <RecruitmentStatusBadge
                      kind="recommendation"
                      value={evaluation.recommendation}
                    />
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <DetailRow
                  label={t("recruitment.evaluations.technicalSkills")}
                  value={
                    evaluation.technicalSkillsRating != null
                      ? `${evaluation.technicalSkillsRating} / 5`
                      : "—"
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <DetailRow
                  label={t("recruitment.evaluations.communication")}
                  value={
                    evaluation.communicationRating != null
                      ? `${evaluation.communicationRating} / 5`
                      : "—"
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <DetailRow
                  label={t("recruitment.evaluations.cultureFit")}
                  value={
                    evaluation.cultureFitRating != null
                      ? `${evaluation.cultureFitRating} / 5`
                      : "—"
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <DetailRow
                  label={t("recruitment.evaluations.strengths")}
                  value={
                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                      {evaluation.strengths || "—"}
                    </Typography>
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <DetailRow
                  label={t("recruitment.evaluations.weaknesses")}
                  value={
                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                      {evaluation.weaknesses || "—"}
                    </Typography>
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <DetailRow
                  label={t("recruitment.evaluations.comments")}
                  value={
                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                      {evaluation.comments || "—"}
                    </Typography>
                  }
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <DetailRow
                  label={t("recruitment.evaluations.evaluatedOn")}
                  value={formatRecruitmentDateTime(
                    evaluation.evaluatedOn,
                    language,
                  )}
                />
              </Grid>
            </Grid>
          )}
        </SectionCard>
      )}

      <ConfirmDialog
        open={confirmAction === "complete"}
        title={t("recruitment.interviews.completeTitle")}
        message={t("recruitment.interviews.completeConfirm")}
        itemName={interview.candidateName ?? undefined}
        confirmLabel={t("recruitment.interviews.complete")}
        loading={completeInterview.isPending}
        onConfirm={runComplete}
        onCancel={() => setConfirmAction(null)}
      />

      <RecruitmentReasonDialog
        open={reasonAction === "cancel"}
        title={t("recruitment.interviews.cancelTitle")}
        message={t("recruitment.interviews.cancelConfirm")}
        label={t("recruitment.interviews.cancelReason")}
        required
        confirmLabel={t("recruitment.interviews.cancel")}
        confirmColor="error"
        loading={cancelInterview.isPending}
        onSubmit={submitReason}
        onCancel={() => setReasonAction(null)}
      />

      <RecruitmentReasonDialog
        open={reasonAction === "noshow"}
        title={t("recruitment.interviews.noShowTitle")}
        message={t("recruitment.interviews.noShowConfirm")}
        label={t("recruitment.interviews.notes")}
        required={false}
        confirmLabel={t("recruitment.interviews.noShow")}
        confirmColor="warning"
        loading={noShowInterview.isPending}
        onSubmit={submitReason}
        onCancel={() => setReasonAction(null)}
      />

      <RescheduleInterviewDialog
        open={rescheduleOpen}
        interviewId={interviewId}
        currentScheduledOn={interview.scheduledOn}
        onClose={() => setRescheduleOpen(false)}
      />

      <EvaluationDialog
        open={evaluationMode != null}
        interviewId={interviewId}
        editingEvaluation={evaluationMode === "edit" ? evaluation : null}
        onClose={() => setEvaluationMode(null)}
      />
    </Box>
  );
}

import {
  Alert,
  Box,
  Button,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  ConfirmDialog,
  DetailRow,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageLoading,
  SectionCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ApplicationPipelineStatus,
  CreateOfferDialog,
  RecruitmentAccessDenied,
  RecruitmentReasonDialog,
  RecruitmentStatusBadge,
  RejectApplicationDialog,
  ScheduleInterviewDialog,
} from "../components";
import {
  useHoldApplicationScreening,
  useJobApplication,
  usePassApplicationScreening,
  useReturnApplicationScreening,
  useStartApplicationScreening,
  useWithdrawJobApplication,
} from "../hooks/useApplications";
import { useHireCandidate } from "../hooks/useHiring";
import { useInterviews } from "../hooks/useInterviews";
import { useJobOffers } from "../hooks/useOffers";
import { ApplicationStatus } from "../types/recruitment.enums";
import {
  formatRecruitmentCurrency,
  formatRecruitmentDate,
  formatRecruitmentDateTime,
} from "../utils/format";

type ConfirmAction = "start" | "return" | "withdraw" | "hire" | null;
type NotesAction = "pass" | "hold" | null;

const TERMINAL_STATUSES: number[] = [
  ApplicationStatus.Hired,
  ApplicationStatus.Rejected,
  ApplicationStatus.Withdrawn,
  ApplicationStatus.Cancelled,
];

export function ApplicationDetailPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const applicationId = Number(id);
  const { currentUser } = useAuthStore();
  const { showSuccess, showError } = useSnackbar();

  const { data, isLoading, isError, error } = useJobApplication(applicationId);

  const startScreening = useStartApplicationScreening();
  const passScreening = usePassApplicationScreening();
  const holdScreening = useHoldApplicationScreening();
  const returnScreening = useReturnApplicationScreening();
  const withdrawApplication = useWithdrawJobApplication();
  const hireCandidate = useHireCandidate();

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [notesAction, setNotesAction] = useState<NotesAction>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);

  const interviewsQuery = useInterviews({
    jobApplicationId: applicationId,
    pageNumber: 1,
    pageSize: 50,
  });
  const offersQuery = useJobOffers({
    jobApplicationId: applicationId,
    pageNumber: 1,
    pageSize: 50,
  });

  const interviews = interviewsQuery.data?.data?.items ?? [];
  const offers = offersQuery.data?.data?.items ?? [];

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobApplication.view,
  );
  const canScreen = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobApplication.screen,
  );
  const canReject = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobApplication.reject,
  );
  const canWithdraw = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobApplication.withdraw,
  );
  const canHire = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobApplication.hire,
  );
  const canSchedule = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.interview.schedule,
  );
  const canCreateOffer = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobOffer.create,
  );

  const breadcrumbs = [
    { label: t("common.home"), to: "/dashboard" },
    {
      label: t("recruitment.applications.title"),
      to: "/recruitment/applications",
    },
    { label: id ?? t("recruitment.common.details") },
  ];

  if (!canView) {
    return (
      <RecruitmentAccessDenied
        title={t("recruitment.applications.detailsTitle")}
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

  const application = data.data;
  const isTerminal = TERMINAL_STATUSES.includes(application.status);

  const canStartScreening =
    canScreen && application.status === ApplicationStatus.Submitted;
  const canActOnScreening =
    canScreen && application.status === ApplicationStatus.Screening;
  const canScheduleCurrent =
    canSchedule && application.status === ApplicationStatus.Interviewing;
  const canCreateOfferCurrent =
    canCreateOffer && application.status === ApplicationStatus.Interviewing;
  const canHireCurrent =
    canHire && application.status === ApplicationStatus.Offer;

  function runConfirmAction() {
    switch (confirmAction) {
      case "start":
        startScreening.mutate(applicationId, {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(
                result.message ||
                  t("recruitment.applications.screeningStartSuccess"),
              );
            } else {
              showError(
                result.message || t("recruitment.applications.screeningError"),
              );
            }
            setConfirmAction(null);
          },
          onError: () => {
            showError(t("recruitment.applications.screeningError"));
            setConfirmAction(null);
          },
        });
        break;
      case "return":
        returnScreening.mutate(applicationId, {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(
                result.message ||
                  t("recruitment.applications.screeningReturnSuccess"),
              );
            } else {
              showError(
                result.message || t("recruitment.applications.screeningError"),
              );
            }
            setConfirmAction(null);
          },
          onError: () => {
            showError(t("recruitment.applications.screeningError"));
            setConfirmAction(null);
          },
        });
        break;
      case "withdraw":
        withdrawApplication.mutate(applicationId, {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(
                result.message || t("recruitment.applications.withdrawSuccess"),
              );
            } else {
              showError(
                result.message || t("recruitment.applications.withdrawError"),
              );
            }
            setConfirmAction(null);
          },
          onError: () => {
            showError(t("recruitment.applications.withdrawError"));
            setConfirmAction(null);
          },
        });
        break;
      case "hire":
        hireCandidate.mutate(applicationId, {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(
                result.message || t("recruitment.applications.hireSuccess"),
              );
            } else {
              showError(
                result.message || t("recruitment.applications.hireError"),
              );
            }
            setConfirmAction(null);
          },
          onError: () => {
            showError(t("recruitment.applications.hireError"));
            setConfirmAction(null);
          },
        });
        break;
      default:
        setConfirmAction(null);
    }
  }

  function submitNotes(value: string) {
    if (notesAction === "pass") {
      passScreening.mutate(
        { id: applicationId, dto: { screeningNotes: value || null } },
        {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(
                result.message ||
                  t("recruitment.applications.screeningPassSuccess"),
              );
            } else {
              showError(
                result.message || t("recruitment.applications.screeningError"),
              );
            }
            setNotesAction(null);
          },
          onError: () => {
            showError(t("recruitment.applications.screeningError"));
            setNotesAction(null);
          },
        },
      );
      return;
    }

    holdScreening.mutate(
      { id: applicationId, dto: { screeningNotes: value || null } },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(
              result.message ||
                t("recruitment.applications.screeningHoldSuccess"),
            );
          } else {
            showError(
              result.message || t("recruitment.applications.screeningError"),
            );
          }
          setNotesAction(null);
        },
        onError: () => {
          showError(t("recruitment.applications.screeningError"));
          setNotesAction(null);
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
            {application.candidateName ?? t("recruitment.applications.detailsTitle")}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
            {application.vacancyTitle ?? "—"}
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
            onClick={() => navigate("/recruitment/applications")}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("recruitment.common.backToList")}
          </Button>
          {canWithdraw && !isTerminal && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => setConfirmAction("withdraw")}
            >
              {t("recruitment.applications.withdraw")}
            </Button>
          )}
          {canReject && !isTerminal && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => setRejectOpen(true)}
            >
              {t("recruitment.applications.reject")}
            </Button>
          )}
        </Box>
      </Box>

      <SectionCard sx={{ mb: 3 }}>
        <ApplicationPipelineStatus status={application.status} />
      </SectionCard>

      <SectionCard
        title={t("recruitment.applications.sectionDetails")}
        sx={{ mb: 3 }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 3,
          }}
        >
          <DetailRow
            label={t("recruitment.applications.appliedOn")}
            value={formatRecruitmentDate(application.appliedOn, language)}
          />
          <DetailRow
            label={t("recruitment.applications.statusColumn")}
            value={
              <RecruitmentStatusBadge
                kind="application"
                value={application.status}
              />
            }
          />
          <DetailRow
            label={t("recruitment.applications.screeningResult")}
            value={
              <RecruitmentStatusBadge
                kind="screening"
                value={application.screeningResult}
              />
            }
          />
          <DetailRow
            label={t("recruitment.applications.screenedOn")}
            value={formatRecruitmentDateTime(application.screenedOn, language)}
          />
          {application.rejectionReason && (
            <Box sx={{ gridColumn: { xs: "auto", sm: "1 / -1" } }}>
              <DetailRow
                label={t("recruitment.applications.rejectionReason")}
                value={
                  <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                    {application.rejectionReason}
                  </Typography>
                }
              />
            </Box>
          )}
          {application.withdrawnOn && (
            <DetailRow
              label={t("recruitment.applications.withdrawnOn")}
              value={formatRecruitmentDateTime(
                application.withdrawnOn,
                language,
              )}
            />
          )}
        </Box>
        {application.screeningNotes && (
          <Box sx={{ mt: 2 }}>
            <DetailRow
              label={t("recruitment.applications.screeningNotes")}
              value={
                <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                  {application.screeningNotes}
                </Typography>
              }
            />
          </Box>
        )}
        {application.coverLetter && (
          <Box sx={{ mt: 2 }}>
            <DetailRow
              label={t("recruitment.applications.coverLetter")}
              value={
                <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                  {application.coverLetter}
                </Typography>
              }
            />
          </Box>
        )}
      </SectionCard>

      {!isTerminal && (canStartScreening || canActOnScreening) && (
        <SectionCard
          title={t("recruitment.applications.sectionScreening")}
          sx={{ mb: 3 }}
        >
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <RecruitmentStatusBadge
              kind="screening"
              value={application.screeningResult}
            />
            <Box sx={{ flex: 1 }} />
            {canStartScreening && (
              <Button
                variant="contained"
                onClick={() => setConfirmAction("start")}
                disabled={startScreening.isPending}
              >
                {t("recruitment.applications.screeningStart")}
              </Button>
            )}
            {canActOnScreening && (
              <>
                <Button
                  variant="contained"
                  color="success"
                  onClick={() => setNotesAction("pass")}
                  disabled={passScreening.isPending}
                >
                  {t("recruitment.applications.screeningPass")}
                </Button>
                <Button
                  variant="outlined"
                  color="warning"
                  onClick={() => setNotesAction("hold")}
                  disabled={holdScreening.isPending}
                >
                  {t("recruitment.applications.screeningHold")}
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => setConfirmAction("return")}
                  disabled={returnScreening.isPending}
                  sx={{ borderColor: "divider", color: "text.secondary" }}
                >
                  {t("recruitment.applications.screeningReturn")}
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => setRejectOpen(true)}
                >
                  {t("recruitment.applications.reject")}
                </Button>
              </>
            )}
          </Box>
        </SectionCard>
      )}

      <SectionCard
        title={t("recruitment.interviews.title")}
        action={
          canScheduleCurrent ? (
            <Button
              variant="contained"
              size="small"
              onClick={() => setScheduleOpen(true)}
            >
              {t("recruitment.applications.scheduleInterview")}
            </Button>
          ) : undefined
        }
        sx={{ mb: 3 }}
      >
        {interviewsQuery.isLoading && <LoadingSkeleton rows={2} columns={5} />}

        {interviewsQuery.isError && (
          <PageError
            message={
              interviewsQuery.error?.message ??
              t("recruitment.common.loadError")
            }
          />
        )}

        {!interviewsQuery.isLoading &&
          !interviewsQuery.isError &&
          interviews.length === 0 && (
            <EmptyState
              title={t("recruitment.interviews.emptyTitle")}
              description={t("recruitment.interviews.emptyDescription")}
            />
          )}

        {!interviewsQuery.isLoading &&
          !interviewsQuery.isError &&
          interviews.length > 0 && (
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: { xs: 560, sm: 800 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("recruitment.interviews.scheduledOn")}</TableCell>
                    <TableCell>{t("recruitment.interviews.type")}</TableCell>
                    <TableCell>{t("recruitment.interviews.interviewer")}</TableCell>
                    <TableCell>{t("recruitment.interviews.roundNumber")}</TableCell>
                    <TableCell>{t("recruitment.interviews.statusColumn")}</TableCell>
                    <TableCell sx={{ textAlign: "end" }}>
                      {t("recruitment.common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {interviews.map((interview) => (
                    <TableRow
                      key={interview.id}
                      hover
                      sx={{ cursor: "pointer" }}
                      onClick={() =>
                        navigate(`/recruitment/interviews/${interview.id}`)
                      }
                    >
                      <TableCell>
                        <Typography variant="body2">
                          {formatRecruitmentDateTime(
                            interview.scheduledOn,
                            language,
                          )}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <RecruitmentStatusBadge
                          kind="interviewType"
                          value={interview.interviewType}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {interview.interviewerName ?? "—"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {interview.roundNumber}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <RecruitmentStatusBadge
                          kind="interview"
                          value={interview.status}
                        />
                      </TableCell>
                      <TableCell sx={{ textAlign: "end" }}>
                        <Button
                          size="small"
                          onClick={(event) => {
                            event.stopPropagation();
                            navigate(`/recruitment/interviews/${interview.id}`);
                          }}
                        >
                          {t("recruitment.common.view")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
      </SectionCard>

      <SectionCard
        title={t("recruitment.offers.title")}
        action={
          canCreateOfferCurrent ? (
            <Button
              variant="contained"
              size="small"
              onClick={() => setOfferOpen(true)}
            >
              {t("recruitment.applications.createOffer")}
            </Button>
          ) : undefined
        }
        sx={{ mb: 3 }}
      >
        {offersQuery.isLoading && <LoadingSkeleton rows={2} columns={5} />}

        {offersQuery.isError && (
          <PageError
            message={
              offersQuery.error?.message ?? t("recruitment.common.loadError")
            }
          />
        )}

        {!offersQuery.isLoading &&
          !offersQuery.isError &&
          offers.length === 0 && (
            <EmptyState
              title={t("recruitment.offers.emptyTitle")}
              description={t("recruitment.offers.emptyDescription")}
            />
          )}

        {!offersQuery.isLoading &&
          !offersQuery.isError &&
          offers.length > 0 && (
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: { xs: 560, sm: 800 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("recruitment.offers.salary")}</TableCell>
                    <TableCell>{t("recruitment.offers.startDate")}</TableCell>
                    <TableCell>{t("recruitment.offers.expiryDate")}</TableCell>
                    <TableCell>{t("recruitment.offers.statusColumn")}</TableCell>
                    <TableCell sx={{ textAlign: "end" }}>
                      {t("recruitment.common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {offers.map((offer) => (
                    <TableRow
                      key={offer.id}
                      hover
                      sx={{ cursor: "pointer" }}
                      onClick={() => navigate(`/recruitment/offers/${offer.id}`)}
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {formatRecruitmentCurrency(offer.salary, language)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {formatRecruitmentDate(offer.startDate, language)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {formatRecruitmentDate(offer.expiryDate, language)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <RecruitmentStatusBadge
                          kind="offer"
                          value={offer.status}
                        />
                      </TableCell>
                      <TableCell sx={{ textAlign: "end" }}>
                        <Button
                          size="small"
                          onClick={(event) => {
                            event.stopPropagation();
                            navigate(`/recruitment/offers/${offer.id}`);
                          }}
                        >
                          {t("recruitment.common.view")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
      </SectionCard>

      {application.status === ApplicationStatus.Offer && (
        <SectionCard
          title={t("recruitment.applications.sectionHiring")}
          sx={{ mb: 3 }}
        >
          <Box
            sx={{
              display: "flex",
              gap: 2,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("recruitment.applications.hiringPrompt")}
            </Typography>
            <Box sx={{ flex: 1 }} />
            {canHireCurrent ? (
              <Button
                variant="contained"
                color="success"
                onClick={() => setConfirmAction("hire")}
                disabled={hireCandidate.isPending}
              >
                {t("recruitment.applications.hire")}
              </Button>
            ) : (
              <Alert severity="info" sx={{ borderRadius: 2 }}>
                {t("recruitment.applications.hirePermissionNeeded")}
              </Alert>
            )}
          </Box>
        </SectionCard>
      )}

      {application.status === ApplicationStatus.Hired && (
        <Alert severity="success" sx={{ borderRadius: 2, mb: 3 }}>
          {t("recruitment.applications.hiredMessage")}
        </Alert>
      )}

      <ConfirmDialog
        open={confirmAction === "start"}
        title={t("recruitment.applications.screeningStartTitle")}
        message={t("recruitment.applications.screeningStartConfirm")}
        itemName={application.candidateName ?? undefined}
        confirmLabel={t("recruitment.applications.screeningStart")}
        loading={startScreening.isPending}
        onConfirm={runConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
      <ConfirmDialog
        open={confirmAction === "return"}
        title={t("recruitment.applications.screeningReturnTitle")}
        message={t("recruitment.applications.screeningReturnConfirm")}
        itemName={application.candidateName ?? undefined}
        confirmLabel={t("recruitment.applications.screeningReturn")}
        confirmColor="warning"
        loading={returnScreening.isPending}
        onConfirm={runConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
      <ConfirmDialog
        open={confirmAction === "withdraw"}
        title={t("recruitment.applications.withdrawTitle")}
        message={t("recruitment.applications.withdrawConfirm")}
        itemName={application.candidateName ?? undefined}
        confirmLabel={t("recruitment.applications.withdraw")}
        confirmColor="warning"
        loading={withdrawApplication.isPending}
        onConfirm={runConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
      <ConfirmDialog
        open={confirmAction === "hire"}
        title={t("recruitment.applications.hireTitle")}
        message={t("recruitment.applications.hireConfirm")}
        itemName={application.candidateName ?? undefined}
        confirmLabel={t("recruitment.applications.hire")}
        confirmColor="success"
        loading={hireCandidate.isPending}
        onConfirm={runConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />

      <RecruitmentReasonDialog
        open={notesAction != null}
        title={
          notesAction === "pass"
            ? t("recruitment.applications.screeningPassTitle")
            : t("recruitment.applications.screeningHoldTitle")
        }
        message={
          notesAction === "pass"
            ? t("recruitment.applications.screeningPassConfirm")
            : t("recruitment.applications.screeningHoldConfirm")
        }
        label={t("recruitment.applications.screeningNotes")}
        required={false}
        confirmLabel={
          notesAction === "pass"
            ? t("recruitment.applications.screeningPass")
            : t("recruitment.applications.screeningHold")
        }
        confirmColor={notesAction === "pass" ? "success" : "warning"}
        loading={passScreening.isPending || holdScreening.isPending}
        onSubmit={submitNotes}
        onCancel={() => setNotesAction(null)}
      />

      <RejectApplicationDialog
        open={rejectOpen}
        applicationId={applicationId}
        fromScreening={application.status === ApplicationStatus.Screening}
        onClose={() => setRejectOpen(false)}
      />

      <ScheduleInterviewDialog
        open={scheduleOpen}
        jobApplicationId={applicationId}
        onClose={() => setScheduleOpen(false)}
      />

      <CreateOfferDialog
        open={offerOpen}
        jobApplicationId={applicationId}
        onClose={() => setOfferOpen(false)}
      />

      <Divider sx={{ display: "none" }} />
    </Box>
  );
}

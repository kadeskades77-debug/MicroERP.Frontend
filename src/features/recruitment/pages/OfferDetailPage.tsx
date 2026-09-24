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
  CreateOfferDialog,
  RecruitmentAccessDenied,
  RecruitmentReasonDialog,
  RecruitmentStatusBadge,
} from "../components";
import {
  useAcceptJobOffer,
  useDeleteJobOffer,
  useJobOffer,
  useRejectJobOffer,
  useSendJobOffer,
  useWithdrawJobOffer,
} from "../hooks/useOffers";
import { OfferStatus } from "../types/recruitment.enums";
import {
  formatRecruitmentCurrency,
  formatRecruitmentDate,
  formatRecruitmentDateTime,
} from "../utils/format";

type ConfirmAction = "delete" | "send" | null;
type NotesAction = "accept" | "reject" | "withdraw" | null;

export function OfferDetailPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const offerId = Number(id);
  const { currentUser } = useAuthStore();
  const { showSuccess, showError } = useSnackbar();

  const { data, isLoading, isError, error } = useJobOffer(offerId);

  const deleteOffer = useDeleteJobOffer();
  const sendOffer = useSendJobOffer();
  const acceptOffer = useAcceptJobOffer();
  const rejectOffer = useRejectJobOffer();
  const withdrawOffer = useWithdrawJobOffer();

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [notesAction, setNotesAction] = useState<NotesAction>(null);
  const [editOpen, setEditOpen] = useState(false);

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobOffer.view,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobOffer.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobOffer.delete,
  );
  const canSend = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobOffer.send,
  );
  const canAccept = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.offerApproval.approve,
  );
  const canReject = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.offerApproval.reject,
  );
  const canWithdraw = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobOffer.withdraw,
  );

  const breadcrumbs = [
    { label: t("common.home"), to: "/dashboard" },
    { label: t("recruitment.offers.title"), to: "/recruitment/offers" },
    { label: id ?? t("recruitment.common.details") },
  ];

  if (!canView) {
    return (
      <RecruitmentAccessDenied
        title={t("recruitment.offers.detailsTitle")}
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

  const offer = data.data;
  const isDraft = offer.status === OfferStatus.Draft;
  const isSent = offer.status === OfferStatus.Sent;

  const canEditCurrent = canUpdate && isDraft;
  const canDeleteCurrent = canDelete && isDraft;
  const canSendCurrent = canSend && isDraft;
  const canAcceptCurrent = canAccept && isSent;
  const canRejectCurrent = canReject && isSent;
  const canWithdrawCurrent = canWithdraw && isSent;

  function runConfirmAction() {
    switch (confirmAction) {
      case "delete":
        deleteOffer.mutate(offerId, {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(t("recruitment.common.deleteSuccess"));
              navigate("/recruitment/offers");
            } else {
              showError(
                result.message || t("recruitment.common.deleteError"),
              );
            }
            setConfirmAction(null);
          },
          onError: () => {
            showError(t("recruitment.common.deleteError"));
            setConfirmAction(null);
          },
        });
        break;
      case "send":
        sendOffer.mutate(offerId, {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(
                result.message || t("recruitment.offers.sendSuccess"),
              );
            } else {
              showError(
                result.message || t("recruitment.offers.sendError"),
              );
            }
            setConfirmAction(null);
          },
          onError: () => {
            showError(t("recruitment.offers.sendError"));
            setConfirmAction(null);
          },
        });
        break;
      default:
        setConfirmAction(null);
    }
  }

  function submitNotes(value: string) {
    if (notesAction === "accept") {
      acceptOffer.mutate(
        { id: offerId, dto: { decisionNotes: value || null } },
        {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(
                result.message || t("recruitment.offers.acceptSuccess"),
              );
            } else {
              showError(
                result.message || t("recruitment.offers.decisionError"),
              );
            }
            setNotesAction(null);
          },
          onError: () => {
            showError(t("recruitment.offers.decisionError"));
            setNotesAction(null);
          },
        },
      );
      return;
    }

    if (notesAction === "reject") {
      rejectOffer.mutate(
        { id: offerId, dto: { decisionNotes: value } },
        {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(
                result.message || t("recruitment.offers.rejectSuccess"),
              );
            } else {
              showError(
                result.message || t("recruitment.offers.decisionError"),
              );
            }
            setNotesAction(null);
          },
          onError: () => {
            showError(t("recruitment.offers.decisionError"));
            setNotesAction(null);
          },
        },
      );
      return;
    }

    withdrawOffer.mutate(
      { id: offerId, dto: { decisionNotes: value || null } },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(
              result.message || t("recruitment.offers.withdrawSuccess"),
            );
          } else {
            showError(
              result.message || t("recruitment.offers.decisionError"),
            );
          }
          setNotesAction(null);
        },
        onError: () => {
          showError(t("recruitment.offers.decisionError"));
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
            {offer.candidateName ?? t("recruitment.offers.detailsTitle")}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
            {offer.vacancyTitle ?? "—"}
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
            onClick={() => navigate("/recruitment/offers")}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("recruitment.common.backToList")}
          </Button>
          <Button
            variant="outlined"
            onClick={() =>
              navigate(`/recruitment/applications/${offer.jobApplicationId}`)
            }
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("recruitment.offers.viewApplication")}
          </Button>
          {canEditCurrent && (
            <Button variant="outlined" onClick={() => setEditOpen(true)}>
              {t("recruitment.common.edit")}
            </Button>
          )}
          {canSendCurrent && (
            <Button
              variant="contained"
              onClick={() => setConfirmAction("send")}
              disabled={sendOffer.isPending}
            >
              {t("recruitment.offers.send")}
            </Button>
          )}
          {canAcceptCurrent && (
            <Button
              variant="contained"
              color="success"
              onClick={() => setNotesAction("accept")}
              disabled={acceptOffer.isPending}
            >
              {t("recruitment.offers.accept")}
            </Button>
          )}
          {canRejectCurrent && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => setNotesAction("reject")}
              disabled={rejectOffer.isPending}
            >
              {t("recruitment.offers.reject")}
            </Button>
          )}
          {canWithdrawCurrent && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => setNotesAction("withdraw")}
              disabled={withdrawOffer.isPending}
            >
              {t("recruitment.offers.withdraw")}
            </Button>
          )}
          {canDeleteCurrent && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => setConfirmAction("delete")}
              disabled={deleteOffer.isPending}
            >
              {t("recruitment.offers.delete")}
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
          <RecruitmentStatusBadge kind="offer" value={offer.status} />
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("recruitment.offers.salary")}:
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {formatRecruitmentCurrency(offer.salary, language)}
          </Typography>
        </Box>
      </SectionCard>

      <SectionCard
        title={t("recruitment.offers.sectionTerms")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.offers.startDate")}
              value={formatRecruitmentDate(offer.startDate, language)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.offers.expiryDate")}
              value={formatRecruitmentDate(offer.expiryDate, language)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.offers.sentOn")}
              value={formatRecruitmentDateTime(offer.sentOn, language)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("recruitment.offers.decidedOn")}
              value={formatRecruitmentDateTime(offer.decidedOn, language)}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <DetailRow
              label={t("recruitment.offers.benefits")}
              value={
                <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                  {offer.benefits || "—"}
                </Typography>
              }
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <DetailRow
              label={t("recruitment.offers.terms")}
              value={
                <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                  {offer.termsNotes || "—"}
                </Typography>
              }
            />
          </Grid>
          {offer.decisionNotes && (
            <Grid size={{ xs: 12 }}>
              <DetailRow
                label={t("recruitment.offers.decisionNotes")}
                value={
                  <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                    {offer.decisionNotes}
                  </Typography>
                }
              />
            </Grid>
          )}
        </Grid>
      </SectionCard>

      <ConfirmDialog
        open={confirmAction === "delete"}
        title={t("recruitment.common.deleteTitle")}
        message={t("recruitment.offers.deleteConfirm")}
        itemName={offer.candidateName ?? undefined}
        confirmLabel={t("recruitment.offers.delete")}
        confirmColor="error"
        loading={deleteOffer.isPending}
        onConfirm={runConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
      <ConfirmDialog
        open={confirmAction === "send"}
        title={t("recruitment.offers.sendTitle")}
        message={t("recruitment.offers.sendConfirm")}
        itemName={offer.candidateName ?? undefined}
        confirmLabel={t("recruitment.offers.send")}
        loading={sendOffer.isPending}
        onConfirm={runConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />

      <RecruitmentReasonDialog
        open={notesAction === "accept"}
        title={t("recruitment.offers.acceptTitle")}
        message={t("recruitment.offers.acceptConfirm")}
        label={t("recruitment.offers.decisionNotes")}
        required={false}
        confirmLabel={t("recruitment.offers.accept")}
        confirmColor="success"
        loading={acceptOffer.isPending}
        onSubmit={submitNotes}
        onCancel={() => setNotesAction(null)}
      />
      <RecruitmentReasonDialog
        open={notesAction === "reject"}
        title={t("recruitment.offers.rejectTitle")}
        message={t("recruitment.offers.rejectConfirm")}
        label={t("recruitment.offers.decisionNotes")}
        required
        confirmLabel={t("recruitment.offers.reject")}
        confirmColor="error"
        loading={rejectOffer.isPending}
        onSubmit={submitNotes}
        onCancel={() => setNotesAction(null)}
      />
      <RecruitmentReasonDialog
        open={notesAction === "withdraw"}
        title={t("recruitment.offers.withdrawTitle")}
        message={t("recruitment.offers.withdrawConfirm")}
        label={t("recruitment.offers.decisionNotes")}
        required={false}
        confirmLabel={t("recruitment.offers.withdraw")}
        confirmColor="warning"
        loading={withdrawOffer.isPending}
        onSubmit={submitNotes}
        onCancel={() => setNotesAction(null)}
      />

      <CreateOfferDialog
        open={editOpen}
        jobApplicationId={offer.jobApplicationId}
        editingOffer={offer}
        onClose={() => setEditOpen(false)}
      />
    </Box>
  );
}

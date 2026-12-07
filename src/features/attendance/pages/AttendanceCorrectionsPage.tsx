import {
  Alert,
  AlertTitle,
  Box,
  Button,
  FormControl,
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
import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatDate, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";

import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageHeader,
  PageShell,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import {
  useAttendanceCorrectionsPending,
  useApproveAttendanceCorrection,
  useRejectAttendanceCorrection,
} from "../hooks/useAttendanceCorrections";
import { AttendanceCorrectionStatus } from "../types/attendance.types";
import type { AttendanceCorrectionDto } from "../types/attendance.types";
import {
  getAttendanceStatusLabel,
  getAttendanceStatusVariant,
  isAttendanceCorrectionPending,
} from "../utils/attendanceStatus";

/* --- Correction Row Component --- */
function CorrectionRow({
  correction,
  onApprove,
  onReject,
  canApprove,
  canReject,
  actionsDisabled,
  t,
}: {
  correction: AttendanceCorrectionDto;
  onApprove: (id: number) => void;
  onReject: (id: number, reason: string) => void;
  canApprove: boolean;
  canReject: boolean;
  actionsDisabled: boolean;
  t: (key: string) => string;
}) {
  return (
    <TableRow hover>
      <TableCell>
        {correction.employeeName}
      </TableCell>
      <TableCell align="center">
        {correction.date || "-"}
      </TableCell>
      <TableCell align="center">
        {correction.oldCheckIn || "-"}
      </TableCell>
      <TableCell align="center">
        {correction.oldCheckOut || "-"}
      </TableCell>
      <TableCell align="center">
        {correction.newCheckIn || "-"}
      </TableCell>
      <TableCell align="center">
        {correction.newCheckOut || "-"}
      </TableCell>
      <TableCell align="center">
        <StatusBadge
          label={getAttendanceStatusLabel(correction.oldStatus, t)}
          variant={getAttendanceStatusVariant(correction.oldStatus)}
          size="small"
        />
      </TableCell>
      <TableCell align="center">
        <StatusBadge
          label={getAttendanceStatusLabel(correction.newStatus, t)}
          variant={getAttendanceStatusVariant(correction.newStatus)}
          size="small"
        />
      </TableCell>
      <TableCell align="center">
        {correction.reason || "-"}
      </TableCell>
      <TableCell align="center">
        {correction.createdOn ? formatDate(correction.createdOn) : "-"}
      </TableCell>
      <TableCell align="center" sx={{ width: 120 }}>
        {canApprove && isAttendanceCorrectionPending(correction.status) && (
          <Button
            variant="outlined"
            size="small"
            disabled={actionsDisabled}
            onClick={() => onApprove(correction.id)}
          >
            {t("common.approve")}
          </Button>
        )}
        {canReject && isAttendanceCorrectionPending(correction.status) && (
          <Button
            variant="outlined"
            size="small"
            sx={{ ms: 1 }}
            disabled={actionsDisabled}
            onClick={() => onReject(correction.id, correction.reason || "")}
          >
            {t("common.reject")}
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
}

export function AttendanceCorrectionsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canViewCorrections = hasPermission(
    currentUser?.permissions,
    permissions.attendance.correctionView,
  );
  const canCreateCorrection = hasPermission(
    currentUser?.permissions,
    permissions.attendance.correctionCreate,
  );
  const canApproveCorrection = hasPermission(
    currentUser?.permissions,
    permissions.attendance.correctionApprovalApprove,
  );
  const canRejectCorrection = hasPermission(
    currentUser?.permissions,
    permissions.attendance.correctionApprovalReject,
  );

  const {
    data: correctionsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useAttendanceCorrectionsPending();

  const approveMutation = useApproveAttendanceCorrection();
  const rejectMutation = useRejectAttendanceCorrection();

  /* --- State for Status Filter --- */
  const [statusFilter, setStatusFilter] = useState<number | "">("");

  /* --- State for Approve Confirmation --- */
  const [approveConfirmId, setApproveConfirmId] = useState<number | null>(null);

  /* --- State for Reject Modal --- */
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectCorrectionId, setRejectCorrectionId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const rejectTriggerRef = useRef<HTMLElement | null>(null);
  const rejectTitleId = useId();

  const openRejectModal = (id: number) => {
    rejectTriggerRef.current = document.activeElement as HTMLElement | null;
    setRejectCorrectionId(id);
    setRejectReason("");
    setRejectModalOpen(true);
  };

  const closeRejectModal = () => {
    setRejectModalOpen(false);
    rejectTriggerRef.current?.focus();
  };

  useEffect(() => {
    if (!rejectModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setRejectModalOpen(false);
        rejectTriggerRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [rejectModalOpen]);

  const handleRejectSubmit = () => {
    if (!rejectCorrectionId || !rejectReason.trim()) return;

    rejectMutation.mutate(
      {
        correctionId: rejectCorrectionId,
        rejectionReason: rejectReason,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            closeRejectModal();
            setRejectReason("");
            refetch();
            showSuccess(result.message || t("common.operationSuccess"));
          } else {
            showError(result.message || t("common.operationError"));
          }
        },
        onError: (error) => {
          showError(getApiErrorMessage(error, t("common.operationError")));
        },
      },
    );
  };

  const handleApprove = (id: number) => {
    setApproveConfirmId(id);
  };

  const confirmApprove = () => {
    if (approveConfirmId === null) return;

    approveMutation.mutate(approveConfirmId, {
      onSuccess: (result) => {
        if (result.success) {
          setApproveConfirmId(null);
          showSuccess(result.message || t("common.operationSuccess"));
          refetch();
          return;
        }

        showError(result.message || t("common.operationError"));
      },
      onError: (error) => {
        showError(getApiErrorMessage(error, t("common.operationError")));
      },
    });
  };

  const actionsDisabled =
    approveMutation.isPending ||
    rejectMutation.isPending ||
    approveConfirmId !== null;

  const handleReject = (id: number) => {
    openRejectModal(id);
  };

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
  const corrections = correctionsData?.data || [];
  if (corrections.length === 0) {
    return (
      <PageShell width="full" sx={{ py: 4, textAlign: "center" }}>
        <EmptyState
          title={t("attendance.noPendingCorrections")}
          description={t("attendance.noPendingCorrectionsDescription")}
          action={canCreateCorrection && (
            <Button
              variant="contained"
              onClick={() => navigate("/attendance/corrections/new")}
            >
              {t("attendance.createCorrection")}
            </Button>
          )}
        />
      </PageShell>
    );
  }

  /* --- Client-side status filter over the loaded rows --- */
  const filteredCorrections =
    statusFilter === AttendanceCorrectionStatus.Pending
      ? corrections.filter((correction) =>
          isAttendanceCorrectionPending(correction.status),
        )
      : corrections;

  /* --- Toolbar --- */
  const toolbar = (
    <Box sx={{ mb: 2, px: 1, flexWrap: "wrap", gap: 2 }}>
      <Box sx={{ flex: 1, minWidth: 200 }}>
        <FormControl fullWidth component="fieldset">
          <InputLabel htmlFor="corrections-status">{t("attendance.status")}</InputLabel>
          <Select
            id="corrections-status"
            value={statusFilter}
            disabled={!canViewCorrections}
            onChange={(event) =>
              setStatusFilter(event.target.value as number | "")
            }
          >
            <MenuItem value="">
              <em>{t("attendance.all")}</em>
            </MenuItem>
            <MenuItem value={AttendanceCorrectionStatus.Pending}>{t("attendance.statusPending")}</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Box sx={{ flex: 1, minWidth: 200 }}>
        <Button
          variant="contained"
          disabled={!canCreateCorrection}
          sx={{ mt: 1 }}
          onClick={() => navigate("/attendance/corrections/new")}
        >
          {t("attendance.createCorrection")}
        </Button>
      </Box>

      <Box sx={{ flex: 1, minWidth: 200, display: "flex", justifyContent: "flex-end" }}>
        <Button
          variant="outlined"
          disabled={!canViewCorrections}
          sx={{ mt: 1 }}
          onClick={() => refetch()}
        >
          {t("common.refresh")}
        </Button>
      </Box>
    </Box>
  );

  return (
    <PageShell
      width="full"
      sx={{ pt: 1, maxHeight: "calc(100vh - 200px)", overflow: "hidden" }}
    >
      <PageHeader
        title={t("attendance.correctionsTitle")}
        subtitle={t("attendance.correctionsSubtitle")}
        actions={canCreateCorrection && (
          <Button
            variant="outlined"
            onClick={() => navigate("/attendance/corrections/new")}
            startIcon={<>+</>}
          >
            {t("attendance.createCorrection")}
          </Button>
        )}
      />

      <Box sx={{ p: 1, borderBottom: 1, borderColor: "divider" }}>
        {toolbar}
      </Box>

      <Box sx={{ pt: 1 }}>
        <TableRegion label={t("navigation.corrections")}>
          <Table size="medium">
            <TableHead>
              <TableRow>
                <TableCell>{t("attendance.employee")}</TableCell>
                <TableCell align="center">{t("attendance.date")}</TableCell>
                <TableCell align="center">{t("attendance.oldCheckIn")}</TableCell>
                <TableCell align="center">{t("attendance.oldCheckOut")}</TableCell>
                <TableCell align="center">{t("attendance.newCheckIn")}</TableCell>
                <TableCell align="center">{t("attendance.newCheckOut")}</TableCell>
                <TableCell align="center">{t("attendance.oldStatus")}</TableCell>
                <TableCell align="center">{t("attendance.newStatus")}</TableCell>
                <TableCell align="center">{t("attendance.reason")}</TableCell>
                <TableCell align="center">{t("attendance.created")}</TableCell>
                <TableCell align="center" width={120}>{t("attendance.actions")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCorrections.map((correction) => (
                <CorrectionRow
                  key={correction.id}
                  correction={correction}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  canApprove={canApproveCorrection}
                  canReject={canRejectCorrection}
                  actionsDisabled={actionsDisabled}
                  t={t}
                />
              ))}
            </TableBody>
          </Table>
        </TableRegion>

        <Box sx={{ py: 2, display: "flex", justifyContent: "flex-end" }}>
          <Typography color="text.secondary" sx={{ me: 1 }}>
            {t("attendance.showing")} {filteredCorrections.length} {t("attendance.of")} {corrections.length} {t("attendance.corrections")}
          </Typography>
        </Box>
      </Box>

      {/* Reject Modal */}
      {rejectModalOpen && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1300,
          }}
          onClick={closeRejectModal}
        >
          <Box
            role="dialog"
            aria-modal="true"
            aria-labelledby={rejectTitleId}
            sx={{ bgcolor: "background.paper", borderRadius: 2, p: 3, minWidth: 400 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Typography id={rejectTitleId} variant="h6" sx={{ mb: 2 }}>
              {t("attendance.rejectReason")}
            </Typography>
            <Box
              component="textarea"
              autoFocus
              value={rejectReason}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setRejectReason(e.target.value)}
              sx={{ width: "100%", minHeight: 100, p: 1, borderRadius: 1, border: 1, borderColor: "divider" }}
            />
            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 2 }}>
              <Button onClick={closeRejectModal} disabled={rejectMutation.isPending}>
                {t("common.cancel")}
              </Button>
              <Button
                variant="contained"
                color="error"
                disabled={rejectMutation.isPending}
                onClick={handleRejectSubmit}
              >
                {t("common.reject")}
              </Button>
            </Box>
          </Box>
        </Box>
      )}

      {/* Approve Confirmation Dialog */}
      <ConfirmDialog
        open={approveConfirmId !== null}
        title={t("attendance.correctionApproveTitle")}
        message={t("attendance.correctionApproveMessage")}
        confirmLabel={t("common.approve")}
        confirmColor="primary"
        loading={approveMutation.isPending}
        onConfirm={confirmApprove}
        onCancel={() => setApproveConfirmId(null)}
      />
    </PageShell>
  );
}

import {
  Alert,
  AlertTitle,
  Box,
  Button,
  CssBaseline,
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
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";

import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  StatusBadge,
} from "../../../components";
import { useAttendanceCorrectionsPending } from "../hooks/useAttendanceCorrections";
import { useCreateAttendanceCorrection } from "../hooks/useAttendanceCorrections";
import { useApproveAttendanceCorrection } from "../hooks/useAttendanceCorrections";
import { useRejectAttendanceCorrection } from "../hooks/useAttendanceCorrections";
import { AttendanceStatus, AttendanceCorrectionStatus } from "../types/attendance.types";

export function AttendanceCorrectionsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError } = useSnackbar();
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

  /* --- Refetch with fresh data --- */
  useEffect(() => {
    refetch();
  }, [refetch]);

  /* --- Correction Status Label --- */
  const getStatusLabel = (status: AttendanceCorrectionStatus): string => {
    switch (status) {
      case AttendanceCorrectionStatus.Pending:
        return t("attendance.statusPending");
      case AttendanceCorrectionStatus.Approved:
        return t("attendance.statusApproved");
      case AttendanceCorrectionStatus.Rejected:
        return t("attendance.statusRejected");
      default:
        return "";
    }
  };

  /* --- Correction Row Component --- */
  const CorrectionRow = ({
    correction,
    onApprove,
    onReject,
  }: {
    correction: AttendanceCorrectionDto;
    onApprove: (id: number) => void;
    onReject: (id: number, reason: string) => void;
  }) => {
    return (
      <TableRow
        hover
        sx={{
          cursor: "pointer",
          "&:hover": { backgroundColor: "action.hover" },
        }}
      >
        <TableCell>
          {correction.EmployeeName}
        </TableCell>
        <TableCell align="center">
          {correction.Date || "-"}
        </TableCell>
        <TableCell align="center">
          {correction.OldCheckIn || "-"}
        </TableCell>
        <TableCell align="center">
          {correction.OldCheckOut || "-"}
        </TableCell>
        <TableCell align="center">
          {correction.NewCheckIn || "-"}
        </TableCell>
        <TableCell align="center">
          {correction.NewCheckOut || "-"}
        </TableCell>
        <TableCell align="center">
          {getStatusLabel(correction.OldStatus) || "-"}
        </TableCell>
        <TableCell align="center">
          {getStatusLabel(correction.NewStatus) || "-"}
        </TableCell>
        <TableCell align="center">
          {correction.Reason || "-"}
        </TableCell>
        <TableCell align="center">
          {correction.CreatedOn ? new Date(correction.CreatedOn).toLocaleDateString() : "-"}
        </TableCell>
        <TableCell align="center" sx={{ width: 120 }}>
          {canApproveCorrection && correction.Status === AttendanceCorrectionStatus.Pending && (
            <Button
              variant="outline"
              size="small"
              onClick={() => onApprove(correction.Id)}
            >
              {t("common.approve")}
            </Button>
          )}
          {canRejectCorrection && correction.Status === AttendanceCorrectionStatus.Pending && (
            <>
              <Button
                variant="outline"
                size="small"
                sx={{ ml: 1 }}
                onClick={() => openRejectModal(correction.Id, correction.Reason || "")}
              >
                {t("common.reject")}
              </Button>
            </>
          )}
        </TableCell>
      </TableRow>
    );
  };

  /* --- State for Reject Modal --- */
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectCorrectionId, setRejectCorrectionId] = useState<number | null>(null);
  const [rejectOriginalReason, setRejectOriginalReason] = useState("");

  const openRejectModal = (id: number, originalReason: string) => {
    setRejectCorrectionId(id);
    setRejectOriginalReason(originalReason);
    setRejectModalOpen(true);
  };

  const handleRejectSubmit = () => {
    if (!rejectCorrectionId || !rejectReason.trim()) return;

    useRejectAttendanceCorrection().mutate(
      {
        correctionId: rejectCorrectionId,
        rejectionReason: rejectReason,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            setRejectModalOpen(false);
            setRejectReason("");
            refetch();
            showError
              ? showError(result.message || t("common.operationSuccess"))
              : null;
          } else {
            showError
              ? showError(result.message || t("common.operationError"))
              : null;
          }
        },
        onError: () => {
          showError
            ? showError(t("common.operationError"))
            : null;
        },
      },
    );
    setRejectModalOpen(false);
  };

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
          <Button size="small" onClick={() => refetch()} color="primary" sx={{ mt: 1 }}>
            {t("common.retry")}
          </Button>
        </Alert>
      </Box>
    );
  }

  /* --- Empty State --- */
  const corrections = correctionsData?.data || [];
  if (corrections.length === 0) {
    return (
      <Box sx={{ py: 4, textAlign: "center" }}>
        <CssBaseline />
        <EmptyState
          icon={<>
            <>{t("attendance.noCorrections")}</>
          </>}
          title={t("attendance.noCorrections")}
          description={t("attendance.noCorrectionsDescription")}
          action={canCreateCorrection && (
            <Button
              variant="contained"
              onClick={() => navigate("/attendance/corrections/new")}
            >
              {t("attendance.createCorrection")}
            </Button>
          )}
        />
      </Box>
    );
  }

  /* --- Toolbar --- */
  const toolbar = (
    <Box sx={{ mb: 3, px: 1, flexWrap: "wrap", gap: 2, mb: 2 }}>
      <Box sx={{ flex: 1, minWidth: 200 }}>
        <FormControl fullWidth component="fieldset">
          <InputLabel htmlFor="corrections-status">{t("attendance.status")}</InputLabel>
          <Select
            id="corrections-status"
            disabled={!canViewCorrections}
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
          variant="outline"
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
    <Box sx={{ pt: 1, maxHeight: "calc(100vh - 200px)", overflow: "hidden" }}>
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
        <Box sx={{ sx: { overflowX: "auto" } }}>
          <Table size="medium" aria-label="attendance corrections table">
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
              {corrections.map((correction) => (
                <CorrectionRow
                  key={correction.Id}
                  correction={correction}
                  onApprove={() => {
                    useApproveAttendanceCorrection().mutate(
                      correction.Id,
                      {
                        onSuccess: (result) => {
                          if (result.success) {
                            refetch();
                          }
                        },
                      },
                    );
                  }}
                  onReject={(id: number, originalReason: string) => {
                    setRejectCorrectionId(id);
                    setRejectOriginalReason(originalReason || "");
                    openRejectModal(id, originalReason);
                  }}
                />
              ))}
            </TableBody>
          </Table>
        </Box>

        <Box sx={{ py: 2, display: "flex", justifyContent: "flex-end" }}>
          <Text color="text.secondary" sx={{ mr: 1 }}>
            {t("attendance.showing")} {corrections.length} {t("attendance.of")} {correctionsData?.totalCount || corrections.length} {t("attendance.corrections")}
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
import { useState } from "react";

import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import { formatDateTime, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { TableRegion } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import {
  isStaleRecalculationPreview,
} from "../api/leavePolicyApi";
import {
  useApplyLeavePolicyRecalculation,
  usePreviewLeavePolicyRecalculation,
} from "../hooks/useLeavePolicies";
import type {
  RecalculationApplyResultDto,
  RecalculationPreviewDto,
} from "../types/leavePolicy.types";

interface RecalculateBalancesDialogProps {
  open: boolean;
  policyId: number;
  onClose: () => void;
}

type Step = "choice" | "preview" | "done";

function StatBlock({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <div>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
        {value}
      </Typography>
    </div>
  );
}

export function RecalculateBalancesDialog({
  open,
  policyId,
  onClose,
}: RecalculateBalancesDialogProps) {
  const { t } = useTranslation();
  const { showError, showSuccess } = useSnackbar();

  const [step, setStep] = useState<Step>("choice");
  const [preview, setPreview] =
    useState<RecalculationPreviewDto | null>(null);
  const [applyResult, setApplyResult] =
    useState<RecalculationApplyResultDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);

  const previewMutation = usePreviewLeavePolicyRecalculation();
  const applyMutation = useApplyLeavePolicyRecalculation();

  const previewBusy =
    previewMutation.isPending || applyMutation.isPending;

  function handleClose() {
    if (previewBusy) return;

    setStep("choice");
    setPreview(null);
    setApplyResult(null);
    setError(null);
    setIsStale(false);
    previewMutation.reset();
    applyMutation.reset();
    onClose();
  }

  function handlePreview() {
    setError(null);
    setIsStale(false);

    previewMutation.mutate(policyId, {
      onSuccess: (result) => {
        if (result.data) {
          setPreview(result.data);
          setStep("preview");
        } else {
          setError(t("leavePolicy.recalculation.previewError"));
        }
      },
      onError: (mutationError) => {
        setError(
          getApiErrorMessage(
            mutationError,
            t("leavePolicy.recalculation.previewError"),
          ),
        );
      },
    });
  }

  function handleApply() {
    if (!preview) return;

    setError(null);
    setIsStale(false);

    applyMutation.mutate(
      {
        id: policyId,
        request: {
          previewToken: preview.previewToken,
          confirmApply: true,
        },
      },
      {
        onSuccess: (result) => {
          if (result.data) {
            setApplyResult(result.data);
            setStep("done");
            showSuccess(t("leavePolicy.recalculation.successMessage"));
          } else {
            setError(t("leavePolicy.recalculation.applyError"));
          }
        },
        onError: (mutationError) => {
          const message = getApiErrorMessage(
            mutationError,
            t("leavePolicy.recalculation.applyError"),
          );
          setError(message);
          setIsStale(isStaleRecalculationPreview(mutationError));
          showError(message);
        },
      },
    );
  }

  const canApply =
    !!preview &&
    preview.isRecalculationApplicable &&
    preview.affectedRowCount > 0;

  return (
    <Dialog
      open={open}
      onClose={previewBusy ? undefined : handleClose}
      maxWidth="md"
      fullWidth
    >
      {step === "choice" && (
        <>
          <DialogTitle sx={{ fontWeight: 600 }}>
            {t("leavePolicy.recalculation.choiceTitle")}
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {t("leavePolicy.recalculation.choiceMessage")}
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={handleClose}
              sx={{ color: "text.secondary" }}
              disabled={previewBusy}
            >
              {t("leavePolicy.recalculation.notNow")}
            </Button>
            <Button
              variant="contained"
              onClick={handlePreview}
              disabled={previewBusy}
              startIcon={
                previewMutation.isPending ? (
                  <CircularProgress size={16} color="inherit" />
                ) : undefined
              }
            >
              {t("leavePolicy.recalculation.start")}
            </Button>
          </DialogActions>
        </>
      )}

      {step === "preview" && preview && (
        <>
          <DialogTitle sx={{ fontWeight: 600 }}>
            {t("leavePolicy.recalculation.previewTitle")}
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2 }}>
              {t("leavePolicy.recalculation.previewMessage")}
            </Typography>

            {!preview.isRecalculationApplicable && (
              <Alert severity="info" sx={{ mb: 2 }}>
                {t("leavePolicy.recalculation.notApplicable")}
              </Alert>
            )}

            {preview.isRecalculationApplicable &&
              preview.affectedRowCount === 0 && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  {t("leavePolicy.recalculation.noRowsForYear", {
                    year: String(preview.year),
                  })}
                </Alert>
              )}

            {preview.isRecalculationApplicable &&
              preview.affectedRowCount > 0 &&
              !preview.hasChanges && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  {t("leavePolicy.recalculation.noChanges")}
                </Alert>
              )}

            {error && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
                action={
                  isStale ? (
                    <Button
                      color="inherit"
                      size="small"
                      onClick={handlePreview}
                      disabled={previewBusy}
                    >
                      {t(
                        "leavePolicy.recalculation.refreshPreview",
                      )}
                    </Button>
                  ) : undefined
                }
              >
                {error}
              </Alert>
            )}

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(120px, 1fr))",
                gap: 12,
                marginBottom: 16,
              }}
            >
              <StatBlock
                label={t("leavePolicy.recalculation.targetYear")}
                value={preview.year}
              />
              <StatBlock
                label={t("leavePolicy.recalculation.generatedOn")}
                value={
                  preview.generatedOn
                    ? formatDateTime(preview.generatedOn)
                    : "—"
                }
              />
              <StatBlock
                label={t("leavePolicy.recalculation.employeeCount")}
                value={preview.employeeCount}
              />
              <StatBlock
                label={t("leavePolicy.recalculation.processedCount")}
                value={preview.affectedRowCount}
              />
              <StatBlock
                label={t("leavePolicy.recalculation.changedCount")}
                value={preview.changedRowCount}
              />
              <StatBlock
                label={t("leavePolicy.recalculation.skippedCount")}
                value={preview.skippedRowCount}
              />
              <StatBlock
                label={t("leavePolicy.recalculation.missingCount")}
                value={preview.missingRowReportCount}
              />
            </div>

            <Divider sx={{ mb: 1 }} />

            <TableRegion
              label={t("leavePolicy.recalculation.previewTitle")}
              stickyMaxHeight="min(60vh, 480px)"
            >
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      {t("leavePolicy.recalculation.colEmployee")}
                    </TableCell>
                    <TableCell align="right">
                      {t("leavePolicy.recalculation.colCurrentTotal")}
                    </TableCell>
                    <TableCell align="right">
                      {t("leavePolicy.recalculation.colUsed")}
                    </TableCell>
                    <TableCell align="right">
                      {t("leavePolicy.recalculation.colNewEntitlement")}
                    </TableCell>
                    <TableCell align="right">
                      {t("leavePolicy.recalculation.colNewTotal")}
                    </TableCell>
                    <TableCell align="right">
                      {t("leavePolicy.recalculation.colChange")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {preview.rows.map((row) => (
                    <TableRow key={row.employeeId}>
                      <TableCell>{row.employeeName}</TableCell>
                      <TableCell align="right">
                        {row.hasBalanceRow
                          ? row.currentTotalDays
                          : "—"}
                      </TableCell>
                      <TableCell align="right">
                        {row.hasBalanceRow ? row.usedDays : "—"}
                      </TableCell>
                      <TableCell align="right">
                        {row.newEntitlement}
                      </TableCell>
                      <TableCell align="right">
                        {row.hasBalanceRow ? row.newTotalDays : "—"}
                      </TableCell>
                      <TableCell align="right">
                        {row.changeType === "Increase"
                          ? t("leavePolicy.recalculation.changeIncrease")
                          : row.changeType === "Decrease"
                            ? t(
                                "leavePolicy.recalculation.changeDecrease",
                              )
                            : row.changeType === "MissingBalanceRow"
                              ? t(
                                  "leavePolicy.recalculation.changeMissingRow",
                                )
                              : t(
                                  "leavePolicy.recalculation.changeUnchanged",
                                )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={handleClose}
              sx={{ color: "text.secondary" }}
              disabled={previewBusy}
            >
              {t("common.cancel")}
            </Button>
            <Button
              variant="contained"
              onClick={handleApply}
              disabled={!canApply || previewBusy}
              startIcon={
                applyMutation.isPending ? (
                  <CircularProgress size={16} color="inherit" />
                ) : undefined
              }
            >
              {applyMutation.isPending
                ? t("leavePolicy.recalculation.applying")
                : t("leavePolicy.recalculation.apply")}
            </Button>
          </DialogActions>
        </>
      )}

      {step === "done" && applyResult && (
        <>
          <DialogTitle sx={{ fontWeight: 600 }}>
            {t("leavePolicy.recalculation.doneTitle")}
          </DialogTitle>
          <DialogContent>
            <Alert severity="success" sx={{ mb: 2 }}>
              {t("leavePolicy.recalculation.successMessage")}
            </Alert>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(120px, 1fr))",
                gap: 12,
              }}
            >
              <StatBlock
                label={t("leavePolicy.recalculation.employeeCount")}
                value={applyResult.employeeCount}
              />
              <StatBlock
                label={t("leavePolicy.recalculation.processedCount")}
                value={applyResult.processedRowCount}
              />
              <StatBlock
                label={t("leavePolicy.recalculation.changedCount")}
                value={applyResult.changedRowCount}
              />
              <StatBlock
                label={t("leavePolicy.recalculation.skippedCount")}
                value={applyResult.skippedRowCount}
              />
              <StatBlock
                label={t("leavePolicy.recalculation.missingCount")}
                value={applyResult.missingRowReportCount}
              />
            </div>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button variant="contained" onClick={handleClose}>
              {t("leavePolicy.recalculation.close")}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

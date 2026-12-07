import { useMemo } from "react";

import Cancel from "@mui/icons-material/Cancel";
import CheckCircle from "@mui/icons-material/CheckCircle";
import ErrorOutline from "@mui/icons-material/ErrorOutlineOutlined";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import WarningAmber from "@mui/icons-material/WarningAmber";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
} from "@mui/material";
import { useState } from "react";

import { useTranslation } from "../../../app/i18n";
import { semantic } from "../../../app/theme/tokens";
import type {
  PayrollValidationIssue,
  PayrollValidationResult,
  ValidationCategory,
  ValidationSeverity,
} from "../types/payroll.types";

interface PreCheckDialogProps {
  open: boolean;
  periodName: string;
  result: PayrollValidationResult | null | undefined;
  isLoading: boolean;
  error: unknown;
  onClose: () => void;
  onRetry: () => void;
}

const CATEGORY_KEYS: Record<ValidationCategory, string> = {
  Period: "payroll.preCheck.categoryPeriod",
  Employee: "payroll.preCheck.categoryEmployee",
  BankAccount: "payroll.preCheck.categoryBankAccount",
  Salary: "payroll.preCheck.categorySalary",
  Attendance: "payroll.preCheck.categoryAttendance",
  Overtime: "payroll.preCheck.categoryOvertime",
  Leave: "payroll.preCheck.categoryLeave",
  Loan: "payroll.preCheck.categoryLoan",
  Adjustment: "payroll.preCheck.categoryAdjustment",
};

function groupByCategory(
  issues: PayrollValidationIssue[],
): Map<ValidationCategory, PayrollValidationIssue[]> {
  const map = new Map<ValidationCategory, PayrollValidationIssue[]>();
  for (const issue of issues) {
    const existing = map.get(issue.category) ?? [];
    existing.push(issue);
    map.set(issue.category, existing);
  }
  return map;
}

function ValidationSummaryCard({
  severity,
  count,
  label,
  color,
  bgColor,
}: {
  severity: ValidationSeverity;
  count: number;
  label: string;
  color: string;
  bgColor: string;
}) {
  const Icon =
    severity === "Error"
      ? ErrorOutline
      : severity === "Warning"
        ? WarningAmber
        : CheckCircle;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 0.5,
        p: 1.5,
        borderRadius: 2,
        bgcolor: bgColor,
        flex: 1,
        minWidth: 0,
      }}
    >
      <Icon sx={{ color, fontSize: 28 }} />
      <Typography
        variant="h5"
        sx={{ fontWeight: 700, color, lineHeight: 1.2, fontVariantNumeric: "tabular-nums" }}
      >
        {count}
      </Typography>
      <Typography
        variant="caption"
        sx={{ color, fontWeight: 500, textAlign: "center" }}
      >
        {label}
      </Typography>
    </Box>
  );
}

function IssueGroup({
  title,
  issues,
  severity,
}: {
  title: string;
  issues: PayrollValidationIssue[];
  severity: ValidationSeverity;
}) {
  const [expanded, setExpanded] = useState(true);

  const color =
    severity === "Error"
      ? "error.main"
      : severity === "Warning"
        ? "warning.main"
        : "success.main";

  const Icon =
    severity === "Error"
      ? ErrorOutline
      : severity === "Warning"
        ? WarningAmber
        : CheckCircle;

  return (
    <Box sx={{ mb: 1 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          cursor: "pointer",
          py: 0.5,
          px: 1,
          borderRadius: 1,
          "&:hover": { bgcolor: "action.hover" },
        }}
        onClick={() => setExpanded(!expanded)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setExpanded(!expanded);
          }
        }}
        aria-expanded={expanded}
      >
        <Icon sx={{ color, fontSize: 20 }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 600, flex: 1 }}>
          {title}
        </Typography>
        <Chip
          label={issues.length}
          size="small"
          sx={{ height: 22, fontSize: "0.75rem", fontWeight: 600 }}
          color={severity === "Error" ? "error" : severity === "Warning" ? "warning" : "success"}
        />
        {expanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
      </Box>
      <Collapse in={expanded}>
        <List dense disablePadding sx={{ ps: 4 }}>
          {issues.map((issue, idx) => (
            <ListItem key={`${issue.code}-${idx}`} sx={{ py: 0.25, px: 0 }}>
              <ListItemIcon sx={{ minWidth: 24 }}>
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    bgcolor: color,
                  }}
                />
              </ListItemIcon>
              <ListItemText
                primary={
                  <Box component="span" sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    <Typography variant="body2" component="span">
                      {issue.message}
                    </Typography>
                    {issue.employeeName && (
                      <Typography
                        variant="body2"
                        component="span"
                        sx={{ color: "text.secondary", fontStyle: "italic" }}
                      >
                        ({issue.employeeName})
                      </Typography>
                    )}
                  </Box>
                }
                slotProps={{ primary: { variant: "body2" } }}
              />
            </ListItem>
          ))}
        </List>
      </Collapse>
      <Divider sx={{ mt: 0.5 }} />
    </Box>
  );
}

export function PreCheckDialog({
  open,
  periodName,
  result,
  isLoading,
  error,
  onClose,
  onRetry,
}: PreCheckDialogProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const statusSoft = semantic.statusSoft[theme.palette.mode];
  const statusOnSoft = semantic.statusOnSoft[theme.palette.mode];

  const errors = useMemo(() => result?.errors ?? [], [result?.errors]);
  const warnings = useMemo(() => result?.warnings ?? [], [result?.warnings]);

  const groupedErrors = useMemo(() => groupByCategory(errors), [errors]);
  const groupedWarnings = useMemo(() => groupByCategory(warnings), [warnings]);

  const overallBlocked = errors.length > 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      fullScreen={false}
      aria-labelledby="precheck-dialog-title"
    >
      <DialogTitle
        id="precheck-dialog-title"
        sx={{ fontWeight: 600, display: "flex", alignItems: "center", gap: 1 }}
      >
        {t("payroll.preCheck.title")}
      </DialogTitle>

      <DialogContent sx={{ pt: "8px !important" }}>
        <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
          {t("payroll.preCheck.periodLabel")}: <strong>{periodName}</strong>
        </Typography>

        {isLoading && (
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 6, gap: 2 }}>
            <CircularProgress />
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("payroll.preCheck.running")}
            </Typography>
          </Box>
        )}

        {!isLoading && Boolean(error) && (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <ErrorOutline sx={{ fontSize: 48, color: "error.main", mb: 1 }} />
            <Typography variant="body1" sx={{ fontWeight: 500, mb: 0.5 }}>
              {t("payroll.preCheck.loadError")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
              {t("payroll.preCheck.loadErrorDescription")}
            </Typography>
            <Button variant="outlined" onClick={onRetry} size="small">
              {t("common.retry")}
            </Button>
          </Box>
        )}

        {!isLoading && !error && result && (
          <>
            <Box
              sx={{
                display: "flex",
                gap: 1.5,
                mb: 3,
                flexDirection: { xs: "column", sm: "row" },
              }}
            >
              <ValidationSummaryCard
                severity="Error"
                count={result.summary.errorCount}
                label={t("payroll.preCheck.errors")}
                color={statusOnSoft.error}
                bgColor={statusSoft.error}
              />
              <ValidationSummaryCard
                severity="Warning"
                count={result.summary.warningCount}
                label={t("payroll.preCheck.warnings")}
                color={statusOnSoft.warning}
                bgColor={statusSoft.warning}
              />
              <ValidationSummaryCard
                severity="Passed"
                count={result.summary.passedCount}
                label={t("payroll.preCheck.passed")}
                color={statusOnSoft.success}
                bgColor={statusSoft.success}
              />
            </Box>

            {overallBlocked && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: statusSoft.error,
                  border: 1,
                  borderColor: "error.main",
                  borderStyle: "dashed",
                  mb: 2,
                }}
              >
                <Cancel sx={{ color: statusOnSoft.error, fontSize: 22 }} />
                <Typography variant="body2" sx={{ color: statusOnSoft.error, fontWeight: 600 }}>
                  {t("payroll.preCheck.blockedMessage")}
                </Typography>
              </Box>
            )}

            {errors.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 700, color: "error.main", mb: 1, display: "flex", alignItems: "center", gap: 0.5 }}
                >
                  <ErrorOutline fontSize="small" />
                  {t("payroll.preCheck.errors")} ({errors.length})
                </Typography>
                {Array.from(groupedErrors.entries()).map(([category, issues]) => (
                  <IssueGroup
                    key={category}
                    title={t(CATEGORY_KEYS[category])}
                    issues={issues}
                    severity="Error"
                  />
                ))}
              </Box>
            )}

            {warnings.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 700, color: "warning.main", mb: 1, display: "flex", alignItems: "center", gap: 0.5 }}
                >
                  <WarningAmber fontSize="small" />
                  {t("payroll.preCheck.warnings")} ({warnings.length})
                </Typography>
                {Array.from(groupedWarnings.entries()).map(([category, issues]) => (
                  <IssueGroup
                    key={category}
                    title={t(CATEGORY_KEYS[category])}
                    issues={issues}
                    severity="Warning"
                  />
                ))}
              </Box>
            )}

            {errors.length === 0 && warnings.length === 0 && (
              <Box sx={{ textAlign: "center", py: 3 }}>
                <CheckCircle sx={{ fontSize: 48, color: "success.main", mb: 1 }} />
                <Typography variant="body1" sx={{ fontWeight: 500, color: "success.main" }}>
                  {t("payroll.preCheck.allPassed")}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t("payroll.preCheck.allPassedDescription")}
                </Typography>
              </Box>
            )}
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} sx={{ color: "text.secondary" }}>
          {t("common.close")}
        </Button>
        {!isLoading && Boolean(error) && (
          <Button variant="contained" onClick={onRetry}>
            {t("common.retry")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

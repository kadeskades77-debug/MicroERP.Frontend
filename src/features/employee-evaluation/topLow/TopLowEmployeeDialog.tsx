import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
} from "@mui/material";

import { DetailRow } from "../../../components";
import { getLocalizedName } from "../../employee/types/employee.types";
import { EvaluationReportPeriod } from "../types/employeeEvaluation.types";
import { formatTopLowScore } from "./topLowExport";
import { useTopLowTranslation } from "./topLowTranslations";
import type { TopLowPeriodFilter, TopLowRankingItem } from "./types";

interface TopLowEmployeeDialogProps {
  item: TopLowRankingItem | null;
  period: TopLowPeriodFilter | null;
  onClose: () => void;
}

function localizePeriod(
  period: TopLowPeriodFilter | null,
  t: (key: string, params?: Record<string, string>) => string,
): string {
  if (!period) {
    return "";
  }

  switch (period.period) {
    case EvaluationReportPeriod.Monthly:
      return t("period.monthly", {
        month: String(period.month ?? ""),
        year: String(period.year),
      });
    case EvaluationReportPeriod.Quarterly:
      return t("period.quarterly", {
        quarter: String(period.quarter ?? ""),
        year: String(period.year),
      });
    case EvaluationReportPeriod.HalfYearly:
      return t("period.halfYearly", {
        halfYear: String(period.halfYear ?? ""),
        year: String(period.year),
      });
    case EvaluationReportPeriod.Yearly:
    default:
      return t("period.yearly", { year: String(period.year) });
  }
}

export function TopLowEmployeeDialog({
  item,
  period,
  onClose,
}: TopLowEmployeeDialogProps) {
  const { t, language } = useTopLowTranslation();

  return (
    <Dialog
      open={item !== null}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="toplow-employee-dialog-title"
    >
      <DialogTitle id="toplow-employee-dialog-title">
        {t("dialog.title")}
      </DialogTitle>
      {item && (
        <>
          <DialogContent dividers>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <DetailRow label={t("dialog.name")} value={item.employeeName} />
              <DetailRow
                label={t("dialog.employeeNumber")}
                value={String(item.employeeId)}
              />
              <DetailRow
                label={t("dialog.department")}
                value={getLocalizedName(
                  {
                    nameAr: item.departmentNameAr,
                    nameEn: item.departmentName,
                    text: item.departmentName,
                  },
                  language,
                )}
              />
              <DetailRow
                label={t("dialog.score")}
                value={formatTopLowScore(item.score)}
              />
              <DetailRow
                label={t("dialog.rank")}
                value={String(item.rank)}
              />
              <DetailRow
                label={t("dialog.period")}
                value={localizePeriod(period, t)}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose} autoFocus>
              {t("dialog.close")}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

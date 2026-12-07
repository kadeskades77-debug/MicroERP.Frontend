import { Alert, Box, Button, CircularProgress } from "@mui/material";
import type { FetchStatus } from "@tanstack/react-query";

import { useTranslation } from "../../../app/i18n";

/**
 * User-facing state of a report filter lookup (periods, departments,
 * employees). `ok` may still hold an empty list — an empty lookup is a
 * legitimate result and must stay distinguishable from a failed request.
 */
export type LookupFilterState = "ok" | "loading" | "error" | "unavailable";

interface LookupFilterQuery {
  isError: boolean;
  isPending: boolean;
  fetchStatus: FetchStatus;
}

/**
 * Maps a lookup query onto its UI state.
 *
 * `enabled` is supplied by the caller from the same permission the lookup
 * hook gates on: a disabled lookup is `unavailable` (no access), never
 * `loading` and never "no records", so a payroll-only role is not shown an
 * empty dropdown that implies the lookup returned nothing.
 */
export function getLookupFilterState(
  query: LookupFilterQuery,
  enabled: boolean,
): LookupFilterState {
  if (!enabled) return "unavailable";
  if (query.isError) return "error";
  if (query.isPending) return "loading";
  return "ok";
}

export interface LookupFilterItem {
  /** Already-localized lookup name, e.g. `t("payroll.period")`. */
  label: string;
  state: LookupFilterState;
  /** Re-runs the lookup query only; never touches the report query. */
  onRetry?: () => void;
}

interface LookupFilterNoticesProps {
  items: LookupFilterItem[];
}

export function LookupFilterNotices({ items }: LookupFilterNoticesProps) {
  const { t } = useTranslation();

  const visible = items.filter((item) => item.state !== "ok");

  if (visible.length === 0) {
    return null;
  }

  return (
    <Box
      sx={{ display: "flex", flexDirection: "column", gap: 1, px: 2.5, pt: 2 }}
    >
      {visible.map((item) => {
        if (item.state === "loading") {
          return (
            <Alert
              key={item.label}
              severity="info"
              role="status"
              icon={<CircularProgress size={18} />}
            >
              {t("payrollReports.lookupLoading", { label: item.label })}
            </Alert>
          );
        }

        if (item.state === "error") {
          return (
            <Alert
              key={item.label}
              severity="error"
              role="alert"
              action={
                item.onRetry ? (
                  <Button
                    color="inherit"
                    size="small"
                    onClick={item.onRetry}
                    aria-label={t("common.retry")}
                  >
                    {t("common.retry")}
                  </Button>
                ) : undefined
              }
            >
              {t("payrollReports.lookupFailed", { label: item.label })}
            </Alert>
          );
        }

        return (
          <Alert key={item.label} severity="info" role="status">
            {t("payrollReports.lookupUnavailable", { label: item.label })}
          </Alert>
        );
      })}
    </Box>
  );
}

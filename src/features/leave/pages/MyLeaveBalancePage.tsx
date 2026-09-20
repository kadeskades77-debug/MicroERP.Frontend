import { useState } from "react";

import {
  Box,
  FormControl,
  LinearProgress,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  SectionCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useMyLeaveBalance } from "../hooks/useMyLeaveBalance";
import { buildYearRange } from "../../../utils/buildYearRange";
import type { LeaveBalanceDto } from "../types/leave.types";

export function MyLeaveBalancePage() {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.myBalance,
  );

  const currentYear = new Date().getFullYear();
  const yearOptions = buildYearRange();
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const { data, isLoading, isError, error } = useMyLeaveBalance(selectedYear);

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("leave.myBalanceTitle")}
          subtitle={t("leave.myBalanceSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("leave.myBalanceTitle") },
          ]}
        />
        <EmptyState
          title={t("common.accessDenied")}
          description={t("common.noPermission")}
        />
      </Box>
    );
  }

  const balances = data?.data ?? [];

  return (
    <Box sx={{ maxWidth: 900 }}>
      <PageHeader
        title={t("leave.myBalanceTitle")}
        subtitle={t("leave.myBalanceSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("leave.myBalanceTitle") },
        ]}
        actions={
          <FormControl size="small" sx={{ minWidth: 90 }}>
            <Select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value as number)}
            >
              {yearOptions.map((y) => (
                <MenuItem key={y} value={y}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        }
      />

      {isLoading && (
        <SectionCard>
          <LoadingSkeleton rows={3} columns={3} />
        </SectionCard>
      )}

      {isError && (
        <SectionCard>
          <PageError message={error?.message ?? t("leave.loadError")} />
        </SectionCard>
      )}

      {!isLoading && !isError && balances.length === 0 && (
        <SectionCard>
          <EmptyState
            title={t("leave.myBalanceEmpty")}
            description={t("leave.myBalanceEmptyDescription")}
          />
        </SectionCard>
      )}

      {!isLoading && !isError && balances.length > 0 && (
        <SectionCard
          title={t("leave.myBalanceTitle")}
          subtitle={`${t("leave.year")}: ${selectedYear}`}
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {balances.map((balance: LeaveBalanceDto) => {
              const usagePercent =
                balance.totalDays > 0
                  ? Math.round((balance.usedDays / balance.totalDays) * 100)
                  : 0;

              return (
                <Box
                  key={balance.id}
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    border: 1,
                    borderColor: "divider",
                    bgcolor: "background.paper",
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
                    {balance.leaveType}
                  </Typography>

                  <Box sx={{ display: "flex", gap: 4, mb: 2 }}>
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          display: "block",
                          mb: 0.25,
                        }}
                      >
                        {t("leave.totalDays")}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {balance.totalDays}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          display: "block",
                          mb: 0.25,
                        }}
                      >
                        {t("leave.usedDays")}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {balance.usedDays}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          display: "block",
                          mb: 0.25,
                        }}
                      >
                        {t("leave.remainingDays")}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          fontVariantNumeric: "tabular-nums",
                          color:
                            balance.remainingDays < 0
                              ? "error.main"
                              : "success.main",
                        }}
                      >
                        {balance.remainingDays}
                      </Typography>
                    </Box>
                  </Box>

                  <LinearProgress
                    variant="determinate"
                    value={Math.min(usagePercent, 100)}
                    color={
                      usagePercent >= 90
                        ? "error"
                        : usagePercent >= 70
                          ? "warning"
                          : "primary"
                    }
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      bgcolor: "action.hover",
                    }}
                  />
                </Box>
              );
            })}
          </Box>
        </SectionCard>
      )}
    </Box>
  );
}

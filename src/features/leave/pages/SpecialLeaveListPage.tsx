import { useMemo } from "react";

import {
  Box,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { AccessDenied, EmptyState, LoadingSkeleton, PageError, PageHeader, PageShell, StatusBadge, TableRegion } from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useAuthStore } from "../../auth/store/authStore";
import { useSpecialLeaves } from "../hooks/useSpecialLeaves";
import { SPECIAL_LEAVE_STATUS_KEYS } from "../constants/leaveConstants";
import type { SpecialLeaveDto } from "../types/specialLeave.types";
import { getStatusVariant } from "../utils/leaveUtils";

export function SpecialLeaveListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.specialLeaveView,
  );
  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeLeave.specialLeaveCreate,
  );

  const {
    data: specialLeavesData,
    isLoading,
    isError,
    error,
  } = useSpecialLeaves();

  // Details view: newest request first. StartDate is the request date
  // field on the contract (the same field the API/report queries order
  // by); Id breaks ties so equal start dates stay deterministic.
  const specialLeaves = useMemo(() => {
    const rows = specialLeavesData?.data ?? [];
    return [...rows].sort((a, b) => {
      if (a.startDate !== b.startDate) {
        return a.startDate < b.startDate ? 1 : -1;
      }
      return b.id - a.id;
    });
  }, [specialLeavesData]);

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("specialLeave.title")}
          subtitle={t("specialLeave.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("specialLeave.title") },
          ]}
        />
        <Card
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  if (isLoading) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("specialLeave.title")}
          subtitle={t("specialLeave.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("specialLeave.title") },
          ]}
        />
        <LoadingSkeleton rows={5} columns={6} />
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("specialLeave.title")}
        subtitle={t("specialLeave.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("specialLeave.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/special-leave/new")}
            >
              {t("specialLeave.create")}
            </Button>
          ) : undefined
        }
      />

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("specialLeave.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && specialLeaves.length === 0 && (
          <EmptyState
            title={t("specialLeave.noLeaves")}
            description={t("specialLeave.noLeavesDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/special-leave/new")}
                >
                  {t("specialLeave.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && specialLeaves.length > 0 && (
          <TableRegion label={t("specialLeave.title")}>
            <Table sx={{ minWidth: { xs: 600, sm: 750 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("specialLeave.employee")}</TableCell>
                  <TableCell>{t("specialLeave.type")}</TableCell>
                  <TableCell>{t("specialLeave.startDate")}</TableCell>
                  <TableCell>{t("specialLeave.endDate")}</TableCell>
                  <TableCell align="right">{t("specialLeave.totalDays")}</TableCell>
                  <TableCell align="right">{t("specialLeave.status")}</TableCell>
                  <TableCell sx={{ width: 100 }} align="right">
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {specialLeaves.map((leave: SpecialLeaveDto) => (
                  <TableRow
                    key={leave.id}
                    hover
                    sx={{
                      cursor: "pointer",
                      "&:hover": { backgroundColor: "action.hover" },
                    }}
                    {...rowKeyboardProps(() => navigate(`/special-leave/${leave.id}`))}
                    onClick={() => navigate(`/special-leave/${leave.id}`)}
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {leave.employeeName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {leave.type}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {leave.startDate}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {leave.endDate}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {leave.totalDays}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <StatusBadge
                        label={t(SPECIAL_LEAVE_STATUS_KEYS[leave.statusId] ?? leave.status)}
                        variant={getStatusVariant(leave.statusId)}
                      />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "flex-end",
                          gap: 0.5,
                        }}
                      >
                        <Tooltip title={t("leave.viewDetails")}>
                          <Button
                            size="small"
                            aria-label={t("leave.viewDetails")}
                            onClick={() =>
                              navigate(`/special-leave/${leave.id}`)
                            }
                            sx={{ color: "text.secondary", minWidth: 0, px: 1 }}
                          >
                            →
                          </Button>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </Card>
    </PageShell>
  );
}

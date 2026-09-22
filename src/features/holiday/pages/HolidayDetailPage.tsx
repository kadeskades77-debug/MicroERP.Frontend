import { useState } from "react";

import {
  Box,
  Button,
  Chip,
  Divider,
  Grid,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  ConfirmDialog,
  DetailRow,
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useDeleteHoliday } from "../hooks/useDeleteHoliday";
import { useHoliday } from "../hooks/useHoliday";
import { HolidayType } from "../types/holiday.types";

const HOLIDAY_TYPE_KEYS: Record<number, string> = {
  [HolidayType.Official]: "holiday.typeOfficial",
  [HolidayType.Company]: "holiday.typeCompany",
  [HolidayType.Public]: "holiday.typePublic",
};

export function HolidayDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const holidayId = Number(id);

  const { data, isLoading, isError, error } = useHoliday(holidayId);
  const deleteMutation = useDeleteHoliday();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const canEdit = hasPermission(
    currentUser?.permissions,
    permissions.holiday.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.holiday.delete,
  );

  const holiday = data?.data;

  function handleDelete() {
    if (!holiday) return;
    deleteMutation.mutate(holiday.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("holiday.deleteSuccess"));
          setDeleteDialogOpen(false);
          void navigate("/holidays");
        } else {
          showError(result.message || t("holiday.deleteError"));
        }
      },
      onError: () => showError(t("holiday.deleteError")),
    });
  }

  if (isLoading) return <PageLoading />;
  if (isError || !holiday)
    return (
      <PageError message={error?.message ?? t("holiday.loadError")} />
    );

  return (
    <Box sx={{ maxWidth: 900 }}>
      <PageHeader
        title={t("holiday.detailTitle")}
        subtitle={holiday.name}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("holiday.title"), to: "/holidays" },
          { label: `#${holiday.id}` },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => void navigate("/holidays")}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("common.cancel")}
            </Button>
            {canEdit && (
              <Button
                variant="contained"
                onClick={() => void navigate(`/holidays/${holiday.id}/edit`)}
              >
                {t("holiday.edit")}
              </Button>
            )}
            {canDelete && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setDeleteDialogOpen(true)}
              >
                {t("holiday.delete")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("holiday.name")} value={holiday.name} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("holiday.type")}
              value={HOLIDAY_TYPE_KEYS[holiday.type] ? t(HOLIDAY_TYPE_KEYS[holiday.type]) : String(holiday.type)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("holiday.startDate")}
              value={holiday.startDate}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("holiday.endDate")}
              value={holiday.endDate}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("holiday.recurring")}
              value={
                holiday.isRecurring ? (
                  <Chip
                    label={t("holiday.yes")}
                    size="small"
                    color="info"
                    variant="outlined"
                  />
                ) : (
                  <Chip
                    label={t("holiday.no")}
                    size="small"
                    variant="outlined"
                  />
                )
              }
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <DetailRow
              label={t("holiday.notes")}
              value={holiday.notes || "—"}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("holiday.deleteTitle")}
        message={t("holiday.deleteConfirm")}
        confirmLabel={t("holiday.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </Box>
  );
}

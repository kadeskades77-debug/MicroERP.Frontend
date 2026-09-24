import {
  Box,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState } from "react";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { RecruitmentPageAccess, RecruitmentStatusBadge } from "../components";
import { useDeletedJobVacancies, useRestoreJobVacancy } from "../hooks/useVacancies";
import type { JobVacancyFilterDto, JobVacancyListDto } from "../types/vacancy.types";

export function DeletedVacancyListPage() {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [restoreTarget, setRestoreTarget] = useState<JobVacancyListDto | null>(
    null,
  );

  const canRestore = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobVacancy.delete,
  );

  const filters: JobVacancyFilterDto = {
    search: searchText || undefined,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, error } = useDeletedJobVacancies(filters);
  const restoreVacancy = useRestoreJobVacancy();
  const vacancies = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;

  function handleRestoreConfirm() {
    if (!restoreTarget) return;

    restoreVacancy.mutate(restoreTarget.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("recruitment.common.restoreSuccess"));
        } else {
          showError(result.message || t("recruitment.common.restoreError"));
        }
        setRestoreTarget(null);
      },
      onError: () => {
        showError(t("recruitment.common.restoreError"));
        setRestoreTarget(null);
      },
    });
  }

  return (
    <RecruitmentPageAccess
      permission={permissions.recruitment.jobVacancy.delete}
      title={t("recruitment.vacancies.deletedTitle")}
      subtitle={t("recruitment.vacancies.deletedSubtitle")}
      breadcrumbs={[
        { label: t("common.home"), to: "/dashboard" },
        { label: t("recruitment.vacancies.title"), to: "/recruitment/vacancies" },
        { label: t("recruitment.common.deleted") },
      ]}
    >
      <Box sx={{ p: 2.5, borderBottom: 1, borderColor: "divider" }}>
        <TextField
          size="small"
          placeholder={t("recruitment.common.searchPlaceholder")}
          value={searchText}
          onChange={(event) => {
            setSearchText(event.target.value);
            setPage(0);
          }}
          sx={{
            minWidth: { xs: "100%", sm: 320 },
            "& .MuiOutlinedInput-root": {
              backgroundColor: "background.default",
            },
          }}
        />
      </Box>

      {isLoading && <LoadingSkeleton rows={5} columns={5} />}

      {isError && (
        <Box sx={{ p: 3 }}>
          <PageError message={error?.message ?? t("recruitment.common.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && vacancies.length === 0 && (
        <EmptyState
          title={t("recruitment.vacancies.deletedEmptyTitle")}
          description={t("recruitment.vacancies.deletedEmptyDescription")}
        />
      )}

      {!isLoading && !isError && vacancies.length > 0 && (
        <>
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: { xs: 600, sm: 900 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("recruitment.vacancies.code")}</TableCell>
                  <TableCell>{t("recruitment.vacancies.titleColumn")}</TableCell>
                  <TableCell>{t("recruitment.vacancies.department")}</TableCell>
                  <TableCell>{t("recruitment.vacancies.statusColumn")}</TableCell>
                  <TableCell>{t("recruitment.vacancies.employmentType")}</TableCell>
                  <TableCell sx={{ textAlign: "end" }}>
                    {t("recruitment.common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {vacancies.map((vacancy) => (
                  <TableRow key={vacancy.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {vacancy.code}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {vacancy.titleEn || vacancy.titleAr}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {vacancy.departmentName ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <RecruitmentStatusBadge
                        kind="vacancy"
                        value={vacancy.status}
                      />
                    </TableCell>
                    <TableCell>
                      <RecruitmentStatusBadge
                        kind="employmentType"
                        value={vacancy.employmentType}
                      />
                    </TableCell>
                    <TableCell sx={{ textAlign: "end" }}>
                      {canRestore && (
                        <Tooltip title={t("recruitment.common.restore")}>
                          <IconButton
                            size="small"
                            aria-label={t("recruitment.common.restore")}
                            onClick={() => setRestoreTarget(vacancy)}
                            sx={{ color: "success.main" }}
                          >
                            ↩
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={totalCount}
            page={page}
            onPageChange={(_event, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 20, 50, 100]}
            sx={{ borderTop: 1, borderColor: "divider" }}
          />
        </>
      )}

      <ConfirmDialog
        open={restoreTarget != null}
        title={t("recruitment.common.restoreTitle")}
        message={t("recruitment.common.confirmRestore")}
        itemName={restoreTarget?.code}
        confirmLabel={t("recruitment.common.restore")}
        confirmColor="success"
        loading={restoreVacancy.isPending}
        onConfirm={handleRestoreConfirm}
        onCancel={() => setRestoreTarget(null)}
      />
    </RecruitmentPageAccess>
  );
}

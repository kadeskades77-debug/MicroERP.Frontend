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
import { useDeletedCandidates, useRestoreCandidate } from "../hooks/useCandidates";
import type {
  CandidateFilterDto,
  CandidateListDto,
} from "../types/candidate.types";

export function DeletedCandidateListPage() {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [restoreTarget, setRestoreTarget] = useState<CandidateListDto | null>(
    null,
  );

  const canRestore = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.candidate.delete,
  );

  const filters: CandidateFilterDto = {
    search: searchText || undefined,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, error } = useDeletedCandidates(filters);
  const restoreCandidate = useRestoreCandidate();
  const candidates = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;

  function handleRestoreConfirm() {
    if (!restoreTarget) return;

    restoreCandidate.mutate(restoreTarget.id, {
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
      permission={permissions.recruitment.candidate.delete}
      title={t("recruitment.candidates.deletedTitle")}
      subtitle={t("recruitment.candidates.deletedSubtitle")}
      breadcrumbs={[
        { label: t("common.home"), to: "/dashboard" },
        {
          label: t("recruitment.candidates.title"),
          to: "/recruitment/candidates",
        },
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

      {!isLoading && !isError && candidates.length === 0 && (
        <EmptyState
          title={t("recruitment.candidates.deletedEmptyTitle")}
          description={t("recruitment.candidates.deletedEmptyDescription")}
        />
      )}

      {!isLoading && !isError && candidates.length > 0 && (
        <>
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: { xs: 600, sm: 900 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("recruitment.candidates.fullName")}</TableCell>
                  <TableCell>{t("recruitment.candidates.email")}</TableCell>
                  <TableCell>{t("recruitment.candidates.phone")}</TableCell>
                  <TableCell>{t("recruitment.candidates.source")}</TableCell>
                  <TableCell sx={{ textAlign: "end" }}>
                    {t("recruitment.common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {candidates.map((candidate) => (
                  <TableRow key={candidate.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {candidate.fullName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {candidate.email ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {candidate.phone ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <RecruitmentStatusBadge
                        kind="source"
                        value={candidate.source}
                      />
                    </TableCell>
                    <TableCell sx={{ textAlign: "end" }}>
                      {canRestore && (
                        <Tooltip title={t("recruitment.common.restore")}>
                          <IconButton
                            size="small"
                            aria-label={t("recruitment.common.restore")}
                            onClick={() => setRestoreTarget(candidate)}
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
        itemName={restoreTarget?.fullName}
        confirmLabel={t("recruitment.common.restore")}
        confirmColor="success"
        loading={restoreCandidate.isPending}
        onConfirm={handleRestoreConfirm}
        onCancel={() => setRestoreTarget(null)}
      />
    </RecruitmentPageAccess>
  );
}

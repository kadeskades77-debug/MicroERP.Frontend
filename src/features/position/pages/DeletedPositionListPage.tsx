import {
  Box,
  Card,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useId, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  SearchField,
  TableRegion,
} from "../../../components";
import { useDeletedPositions } from "../hooks/useDeletedPositions";
import { useRestorePosition } from "../hooks/useRestorePosition";
import { positionKeys } from "../query-keys";
import {
  getAssignmentTypeLabel,
  getLocalizedName,
} from "../types/position.types";

export function DeletedPositionListPage() {
  const { t, language } = useTranslation();
  const queryClient = useQueryClient();
  const theme = useTheme();
  const tableTitleId = useId();
  const { showError, showSuccess } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const { currentUser } = useAuthStore();

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const filters = {
    search: searchText || undefined,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, error } = useDeletedPositions(filters);
  const restorePosition = useRestorePosition();

  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [positionToRestore, setPositionToRestore] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const canRestore = hasPermission(
    currentUser?.permissions,
    permissions.employee.delete,
  );

  const positions = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;

  function handleSearchChange(value: string) {
    setSearchText(value);
    setPage(0);
  }

  function handleChangePage(_event: unknown, newPage: number) {
    setPage(newPage);
  }

  function handleChangeRowsPerPage(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }

  function handleRestoreClick(id: number, name: string) {
    setPositionToRestore({ id, name });
    setRestoreDialogOpen(true);
  }

  function handleRestoreConfirm() {
    if (!positionToRestore) return;

    restorePosition.mutate(positionToRestore.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("position.restoreSuccess"));
          void queryClient.invalidateQueries({
            queryKey: positionKeys.all,
          });
        } else {
          showError(result.message || t("position.restoreError"));
        }
        setRestoreDialogOpen(false);
        setPositionToRestore(null);
      },
      onError: () => {
        showError(t("position.restoreError"));
        setRestoreDialogOpen(false);
        setPositionToRestore(null);
      },
    });
  }

  function handleRestoreCancel() {
    setRestoreDialogOpen(false);
    setPositionToRestore(null);
  }

  return (
    <PageShell>
      <PageHeader
        titleId={tableTitleId}
        title={t("position.deletedTitle")}
        subtitle={t("position.deletedSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("position.title"), to: "/positions" },
          { label: t("position.deletedTitle") },
        ]}
      />

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <FilterBar>
          <SearchField
            placeholder={t("position.searchPlaceholder")}
            value={searchText}
            onChange={handleSearchChange}
          />
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={5} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={error?.message ?? t("position.loadDeletedError")}
            />
          </Box>
        )}

        {!isLoading && !isError && positions.length === 0 && (
          <EmptyState
            title={t("position.noDeletedPositions")}
            description={t("position.noDeletedPositionsDescription")}
          />
        )}

        {!isLoading && !isError && positions.length > 0 && (
          <>
            <TableRegion labelId={tableTitleId}>
              <Table
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 600, sm: 750 } }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: { xs: "auto", md: "15%" } }}>
                      {t("position.code")}
                    </TableCell>
                    <TableCell sx={{ width: { xs: "35%", md: "25%" } }}>
                      {t("position.nameEn")}
                    </TableCell>
                    {!isMobile && (
                      <TableCell sx={{ width: "20%" }}>
                        {t("position.nameAr")}
                      </TableCell>
                    )}
                    <TableCell sx={{ width: "20%" }}>
                      {t("position.assignmentType")}
                    </TableCell>
                    <TableCell sx={{ width: "10%" }}>
                      {t("position.deletedStatus")}
                    </TableCell>
                    <TableCell
                      sx={{ width: { xs: 100, md: 120 }, textAlign: "end" }}
                    >
                      {t("position.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {positions.map((pos) => (
                    <TableRow key={pos.id} hover>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {pos.code}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {pos.nameEn}
                        </Typography>
                      </TableCell>

                      {!isMobile && (
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ color: "text.secondary" }}
                          >
                            {pos.nameAr}
                          </Typography>
                        </TableCell>
                      )}

                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {getAssignmentTypeLabel(pos.assignmentType, t)}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "error.main", fontWeight: 500 }}
                        >
                          {t("position.deleted")}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ textAlign: "end" }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          {canRestore && (
                            <Tooltip title={t("position.restore")}>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  handleRestoreClick(
                                    pos.id,
                                    getLocalizedName(pos, language),
                                  )
                                }
                                aria-label={t("position.restore")}
                                sx={{ color: "success.main" }}
                              >
                                ↺
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>

            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 20, 50, 100]}
              sx={{
                borderTop: 1,
                borderColor: "divider",
              }}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={restoreDialogOpen}
        title={t("position.restoreTitle")}
        message={t("position.confirmRestore")}
        itemName={positionToRestore?.name}
        confirmLabel={t("position.restore")}
        confirmColor="success"
        loading={restorePosition.isPending}
        onConfirm={handleRestoreConfirm}
        onCancel={handleRestoreCancel}
      />
    </PageShell>
  );
}

import {
  Box,
  Button,
  Card,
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
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  StatusBadge,
} from "../../../components";
import { useDeletePosition } from "../hooks/useDeletePosition";
import { usePositions } from "../hooks/usePositions";
import {
  getAssignmentTypeLabel,
  getLocalizedName,
} from "../types/position.types";

export function PositionListPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const filters = {
    search: searchText || undefined,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, error } = usePositions(filters);
  const { currentUser } = useAuthStore();
  const deletePosition = useDeletePosition();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [positionToDelete, setPositionToDelete] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employee.create,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.employee.delete,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employee.update,
  );
  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employee.view,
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

  function handleDeleteClick(id: number, name: string) {
    setPositionToDelete({ id, name });
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!positionToDelete) return;

    deletePosition.mutate(positionToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("position.deleteSuccess"));
        } else {
          showError(result.message || t("position.deleteError"));
        }
        setDeleteDialogOpen(false);
        setPositionToDelete(null);
      },
      onError: () => {
        showError(t("position.deleteError"));
        setDeleteDialogOpen(false);
        setPositionToDelete(null);
      },
    });
  }

  function handleDeleteCancel() {
    setDeleteDialogOpen(false);
    setPositionToDelete(null);
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("position.title")}
        subtitle={t("position.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("position.title") },
        ]}
        actions={
          <>
            {canDelete && (
              <Button
                variant="outlined"
                onClick={() => navigate("/positions/deleted")}
                sx={{ borderColor: "divider", color: "text.secondary" }}
              >
                {t("position.deletedTitle")}
              </Button>
            )}
            {canCreate && (
              <Button
                variant="contained"
                onClick={() => navigate("/positions/new")}
                startIcon={
                  <Box component="span" sx={{ fontSize: "1.1em" }}>
                    +
                  </Box>
                }
              >
                {t("position.create")}
              </Button>
            )}
          </>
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
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            p: 2.5,
            borderBottom: 1,
            borderColor: "divider",
            flexWrap: "wrap",
          }}
        >
          <TextField
            size="small"
            placeholder={t("position.searchPlaceholder")}
            value={searchText}
            onChange={(e) => handleSearchChange(e.target.value)}
            sx={{
              minWidth: { xs: "100%", sm: 280 },
              "& .MuiOutlinedInput-root": {
                backgroundColor: "background.default",
              },
            }}
          />
        </Box>

        {isLoading && <LoadingSkeleton rows={5} columns={5} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("position.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && positions.length === 0 && (
          <EmptyState
            title={t("position.noPositions")}
            description={t("position.noPositionsDescription")}
            action={
              canCreate && (
                <Button
                  variant="contained"
                  onClick={() => navigate("/positions/new")}
                >
                  {t("position.create")}
                </Button>
              )
            }
          />
        )}

        {!isLoading && !isError && positions.length > 0 && (
          <>
            <TableContainer sx={{ overflowX: "auto" }}>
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
                      {t("position.status")}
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
                    <TableRow
                      key={pos.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": {
                          backgroundColor: "action.hover",
                        },
                      }}
                      onClick={() => navigate(`/positions/${pos.id}`)}
                    >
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
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {getAssignmentTypeLabel(pos.assignmentType, t)}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <StatusBadge
                          label={
                            pos.isActive
                              ? t("position.active")
                              : t("position.inactive")
                          }
                          variant={pos.isActive ? "active" : "default"}
                        />
                      </TableCell>

                      <TableCell
                        sx={{ textAlign: "end" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          {canView && (
                            <Tooltip title={t("position.view")}>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  navigate(`/positions/${pos.id}`)
                                }
                                aria-label={t("position.view")}
                                sx={{ color: "text.secondary" }}
                              >
                                →
                              </IconButton>
                            </Tooltip>
                          )}

                          {canUpdate && (
                            <Tooltip title={t("position.edit")}>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  navigate(`/positions/${pos.id}/edit`)
                                }
                                aria-label={t("position.edit")}
                                sx={{ color: "text.secondary" }}
                              >
                                ✎
                              </IconButton>
                            </Tooltip>
                          )}

                          {canDelete && (
                            <Tooltip title={t("position.delete")}>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  handleDeleteClick(
                                    pos.id,
                                    getLocalizedName(pos, language),
                                  )
                                }
                                aria-label={t("position.delete")}
                                sx={{ color: "error.main" }}
                              >
                                🗑
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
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
        open={deleteDialogOpen}
        title={t("position.deleteTitle")}
        message={t("position.deleteMessage")}
        itemName={positionToDelete?.name}
        confirmLabel={t("position.delete")}
        confirmColor="error"
        loading={deletePosition.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </Box>
  );
}

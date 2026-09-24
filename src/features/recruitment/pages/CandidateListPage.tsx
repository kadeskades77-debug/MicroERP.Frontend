import {
  Box,
  Button,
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
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { RecruitmentPageAccess, RecruitmentStatusBadge } from "../components";
import { useCandidates } from "../hooks/useCandidates";
import type { CandidateFilterDto } from "../types/candidate.types";

export function CandidateListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.candidate.create,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.candidate.delete,
  );

  const filters: CandidateFilterDto = {
    search: searchText || undefined,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, error } = useCandidates(filters);
  const candidates = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;

  return (
    <RecruitmentPageAccess
      permission={permissions.recruitment.candidate.view}
      title={t("recruitment.candidates.title")}
      subtitle={t("recruitment.candidates.subtitle")}
      breadcrumbs={[
        { label: t("common.home"), to: "/dashboard" },
        { label: t("recruitment.candidates.title") },
      ]}
      actions={
        <>
          {canDelete && (
            <Button
              variant="outlined"
              onClick={() => navigate("/recruitment/candidates/deleted")}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("recruitment.common.deleted")}
            </Button>
          )}
          {canCreate && (
            <Button
              variant="contained"
              onClick={() => navigate("/recruitment/candidates/new")}
              startIcon={
                <Box component="span" sx={{ fontSize: "1.1em" }}>
                  +
                </Box>
              }
            >
              {t("recruitment.candidates.create")}
            </Button>
          )}
        </>
      }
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

      {isLoading && <LoadingSkeleton rows={5} columns={7} />}

      {isError && (
        <Box sx={{ p: 3 }}>
          <PageError message={error?.message ?? t("recruitment.common.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && candidates.length === 0 && (
        <EmptyState
          title={t("recruitment.candidates.emptyTitle")}
          description={t("recruitment.candidates.emptyDescription")}
          action={
            canCreate ? (
              <Button
                variant="contained"
                onClick={() => navigate("/recruitment/candidates/new")}
              >
                {t("recruitment.candidates.create")}
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && candidates.length > 0 && (
        <>
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: { xs: 700, sm: 1000 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("recruitment.candidates.fullName")}</TableCell>
                  <TableCell>{t("recruitment.candidates.email")}</TableCell>
                  <TableCell>{t("recruitment.candidates.phone")}</TableCell>
                  <TableCell>{t("recruitment.candidates.source")}</TableCell>
                  <TableCell>{t("recruitment.candidates.currentTitle")}</TableCell>
                  <TableCell align="center">
                    {t("recruitment.candidates.yearsExperience")}
                  </TableCell>
                  <TableCell sx={{ textAlign: "end" }}>
                    {t("recruitment.common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {candidates.map((candidate) => (
                  <TableRow
                    key={candidate.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() =>
                      navigate(`/recruitment/candidates/${candidate.id}`)
                    }
                  >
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
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {candidate.currentTitle ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        {candidate.yearsOfExperience}
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{ textAlign: "end" }}
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Tooltip title={t("recruitment.common.view")}>
                        <IconButton
                          size="small"
                          aria-label={t("recruitment.common.view")}
                          onClick={() =>
                            navigate(`/recruitment/candidates/${candidate.id}`)
                          }
                          sx={{ color: "text.secondary" }}
                        >
                          →
                        </IconButton>
                      </Tooltip>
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
    </RecruitmentPageAccess>
  );
}

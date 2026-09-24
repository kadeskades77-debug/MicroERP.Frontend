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
import { useJobVacancies } from "../hooks/useVacancies";
import type { JobVacancyFilterDto } from "../types/vacancy.types";
import { formatRecruitmentDate } from "../utils/format";

export function VacancyListPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobVacancy.create,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobVacancy.delete,
  );

  const filters: JobVacancyFilterDto = {
    search: searchText || undefined,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, error } = useJobVacancies(filters);
  const vacancies = data?.data?.items ?? [];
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

  return (
    <RecruitmentPageAccess
      permission={permissions.recruitment.jobVacancy.view}
      title={t("recruitment.vacancies.title")}
      subtitle={t("recruitment.vacancies.subtitle")}
      breadcrumbs={[
        { label: t("common.home"), to: "/dashboard" },
        { label: t("recruitment.vacancies.title") },
      ]}
      actions={
        <>
          {canDelete && (
            <Button
              variant="outlined"
              onClick={() => navigate("/recruitment/vacancies/deleted")}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("recruitment.common.deleted")}
            </Button>
          )}
          {canCreate && (
            <Button
              variant="contained"
              onClick={() => navigate("/recruitment/vacancies/new")}
              startIcon={
                <Box component="span" sx={{ fontSize: "1.1em" }}>
                  +
                </Box>
              }
            >
              {t("recruitment.vacancies.create")}
            </Button>
          )}
        </>
      }
    >
      <Box
        sx={{
          p: 2.5,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <TextField
          size="small"
          placeholder={t("recruitment.common.searchPlaceholder")}
          value={searchText}
          onChange={(event) => handleSearchChange(event.target.value)}
          sx={{
            minWidth: { xs: "100%", sm: 320 },
            "& .MuiOutlinedInput-root": {
              backgroundColor: "background.default",
            },
          }}
        />
      </Box>

      {isLoading && <LoadingSkeleton rows={5} columns={9} />}

      {isError && (
        <Box sx={{ p: 3 }}>
          <PageError message={error?.message ?? t("recruitment.common.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && vacancies.length === 0 && (
        <EmptyState
          title={t("recruitment.vacancies.emptyTitle")}
          description={t("recruitment.vacancies.emptyDescription")}
          action={
            canCreate ? (
              <Button
                variant="contained"
                onClick={() => navigate("/recruitment/vacancies/new")}
              >
                {t("recruitment.vacancies.create")}
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && vacancies.length > 0 && (
        <>
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: { xs: 700, sm: 1100 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("recruitment.vacancies.code")}</TableCell>
                  <TableCell>{t("recruitment.vacancies.titleColumn")}</TableCell>
                  <TableCell>{t("recruitment.vacancies.department")}</TableCell>
                  <TableCell>{t("recruitment.vacancies.position")}</TableCell>
                  <TableCell>{t("recruitment.vacancies.statusColumn")}</TableCell>
                  <TableCell>{t("recruitment.vacancies.employmentType")}</TableCell>
                  <TableCell align="center">{t("recruitment.vacancies.openings")}</TableCell>
                  <TableCell>{t("recruitment.vacancies.expiresOn")}</TableCell>
                  <TableCell sx={{ textAlign: "end" }}>{t("recruitment.common.actions")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {vacancies.map((vacancy) => (
                  <TableRow
                    key={vacancy.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() =>
                      navigate(`/recruitment/vacancies/${vacancy.id}`)
                    }
                  >
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
                      >
                        {vacancy.code}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {language === "ar"
                          ? vacancy.titleAr || vacancy.titleEn
                          : vacancy.titleEn || vacancy.titleAr}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {vacancy.departmentName ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {vacancy.positionName ?? "—"}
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
                    <TableCell align="center">
                      <Typography variant="body2">
                        {vacancy.numberOfOpenings}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {vacancy.expiresOn
                          ? formatRecruitmentDate(vacancy.expiresOn, language)
                          : "—"}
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
                            navigate(`/recruitment/vacancies/${vacancy.id}`)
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
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[10, 20, 50, 100]}
            sx={{ borderTop: 1, borderColor: "divider" }}
          />
        </>
      )}
    </RecruitmentPageAccess>
  );
}

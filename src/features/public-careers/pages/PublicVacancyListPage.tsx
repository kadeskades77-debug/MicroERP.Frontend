import { Box, Button, Grid, TablePagination, Typography } from "@mui/material";
import { useState } from "react";

import { useTranslation } from "../../../app/i18n";
import {
  EmptyState,
  PageError,
  PageHeader,
  PageShell,
  SearchField,
} from "../../../components";
import { PublicVacancyCard } from "../components/PublicVacancyCard";
import { usePublicJobVacancies } from "../hooks/usePublicJobPortal";
import type { PublicJobVacancyListFilter } from "../types/publicCareers.types";

export function PublicVacancyListPage() {
  const { t } = useTranslation();

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const filters: PublicJobVacancyListFilter = {
    search: searchText || undefined,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, refetch, isRefetching } =
    usePublicJobVacancies(filters);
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
    <PageShell width="list" padding="page">
      <PageHeader
        title={t("publicCareers.list.title")}
        subtitle={t("publicCareers.list.subtitle")}
      />

      <Box sx={{ mb: 3 }}>
        <SearchField
          value={searchText}
          onChange={handleSearchChange}
          placeholder={t("publicCareers.list.searchPlaceholder")}
          label={t("publicCareers.list.searchLabel")}
        />
      </Box>

      {isLoading && (
        <Box sx={{ py: 4 }} role="status" aria-live="polite">
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("common.loading")}
          </Typography>
        </Box>
      )}

      {isError && (
        <PageError
          message={t("publicCareers.list.loadError")}
          action={
            <Button
              variant="outlined"
              size="small"
              onClick={() => void refetch()}
              disabled={isRefetching}
              sx={{ color: "text.secondary" }}
            >
              {t("common.retry")}
            </Button>
          }
        />
      )}

      {!isLoading && !isError && vacancies.length === 0 && (
        <EmptyState
          title={t("publicCareers.list.emptyTitle")}
          description={t("publicCareers.list.emptyDescription")}
        />
      )}

      {!isLoading && !isError && vacancies.length > 0 && (
        <>
          <Grid container spacing={2.5}>
            {vacancies.map((vacancy) => (
              <Grid key={vacancy.id} size={{ xs: 12, md: 6, lg: 4 }}>
                <PublicVacancyCard vacancy={vacancy} />
              </Grid>
            ))}
          </Grid>

          <TablePagination
            component="div"
            count={totalCount}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[10, 20, 50, 100]}
            sx={{ borderTop: 1, borderColor: "divider", mt: 3 }}
          />
        </>
      )}
    </PageShell>
  );
}

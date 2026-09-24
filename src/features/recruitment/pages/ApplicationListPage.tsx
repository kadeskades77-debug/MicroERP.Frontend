import {
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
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
import { useNavigate, useSearchParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { RecruitmentPageAccess, RecruitmentStatusBadge } from "../components";
import { APPLICATION_STATUS_OPTIONS } from "../constants/recruitmentConstants";
import { useJobApplications } from "../hooks/useApplications";
import { useCandidate } from "../hooks/useCandidates";
import { useJobVacancy } from "../hooks/useVacancies";
import type { JobApplicationFilterDto } from "../types/application.types";
import type { ApplicationStatus } from "../types/recruitment.enums";
import { formatRecruitmentDate } from "../utils/format";

export function ApplicationListPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const vacancyFilter = Number(searchParams.get("vacancyId")) || null;
  const candidateFilter = Number(searchParams.get("candidateId")) || null;
  const statusParam = searchParams.get("status");
  const statusFilter = statusParam ? Number(statusParam) || null : null;

  const hasDeepLinkFilters =
    vacancyFilter != null || candidateFilter != null || statusFilter != null;

  const { data: vacancyFilterData } = useJobVacancy(vacancyFilter ?? 0);
  const { data: candidateFilterData } = useCandidate(candidateFilter ?? 0);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.jobApplication.apply,
  );

  const filters: JobApplicationFilterDto = {
    search: searchText || undefined,
    vacancyId: vacancyFilter,
    candidateId: candidateFilter,
    status: statusFilter as ApplicationStatus | null,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, error } = useJobApplications(filters);
  const applications = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;

  function clearFilters() {
    setSearchParams({});
    setPage(0);
  }

  const vacancyFilterTitle = vacancyFilterData?.data
    ? language === "ar"
      ? vacancyFilterData.data.titleAr || vacancyFilterData.data.titleEn
      : vacancyFilterData.data.titleEn || vacancyFilterData.data.titleAr
    : vacancyFilter != null
      ? `#${vacancyFilter}`
      : null;

  return (
    <RecruitmentPageAccess
      permission={permissions.recruitment.jobApplication.view}
      title={t("recruitment.applications.title")}
      subtitle={t("recruitment.applications.subtitle")}
      breadcrumbs={[
        { label: t("common.home"), to: "/dashboard" },
        { label: t("recruitment.applications.title") },
      ]}
      actions={
        canCreate ? (
          <Button
            variant="contained"
            onClick={() => navigate("/recruitment/applications/new")}
            startIcon={
              <Box component="span" sx={{ fontSize: "1.1em" }}>
                +
              </Box>
            }
          >
            {t("recruitment.applications.create")}
          </Button>
        ) : undefined
      }
    >
      <Box
        sx={{
          p: 2.5,
          borderBottom: 1,
          borderColor: "divider",
          display: "flex",
          gap: 2,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <TextField
          size="small"
          placeholder={t("recruitment.common.searchPlaceholder")}
          value={searchText}
          onChange={(event) => {
            setSearchText(event.target.value);
            setPage(0);
          }}
          sx={{
            minWidth: { xs: "100%", sm: 280 },
            "& .MuiOutlinedInput-root": {
              backgroundColor: "background.default",
            },
          }}
        />
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>{t("recruitment.applications.statusColumn")}</InputLabel>
          <Select
            label={t("recruitment.applications.statusColumn")}
            value={statusFilter != null ? String(statusFilter) : ""}
            onChange={(event) => {
              const value = event.target.value;
              const next = new URLSearchParams(searchParams);
              if (value) {
                next.set("status", value);
              } else {
                next.delete("status");
              }
              setSearchParams(next);
              setPage(0);
            }}
          >
            <MenuItem value="">
              {t("recruitment.applications.allStatuses")}
            </MenuItem>
            {APPLICATION_STATUS_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={String(option.value)}>
                {t(option.labelKey)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {vacancyFilter != null && vacancyFilterTitle && (
          <Chip
            size="small"
            label={`${t("recruitment.applications.vacancy")}: ${vacancyFilterTitle}`}
            onDelete={() => {
              const next = new URLSearchParams(searchParams);
              next.delete("vacancyId");
              setSearchParams(next);
              setPage(0);
            }}
          />
        )}
        {candidateFilter != null && (
          <Chip
            size="small"
            label={`${t("recruitment.applications.candidate")}: ${
              candidateFilterData?.data?.fullName ?? `#${candidateFilter}`
            }`}
            onDelete={() => {
              const next = new URLSearchParams(searchParams);
              next.delete("candidateId");
              setSearchParams(next);
              setPage(0);
            }}
          />
        )}
        {hasDeepLinkFilters && (
          <Button size="small" onClick={clearFilters}>
            {t("recruitment.applications.clearFilters")}
          </Button>
        )}
      </Box>

      {isLoading && <LoadingSkeleton rows={5} columns={6} />}

      {isError && (
        <Box sx={{ p: 3 }}>
          <PageError message={error?.message ?? t("recruitment.common.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && applications.length === 0 && (
        <EmptyState
          title={t("recruitment.applications.emptyTitle")}
          description={t("recruitment.applications.emptyDescription")}
          action={
            canCreate ? (
              <Button
                variant="contained"
                onClick={() => navigate("/recruitment/applications/new")}
              >
                {t("recruitment.applications.create")}
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && applications.length > 0 && (
        <>
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: { xs: 700, sm: 1000 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("recruitment.applications.candidate")}</TableCell>
                  <TableCell>{t("recruitment.applications.vacancy")}</TableCell>
                  <TableCell>{t("recruitment.applications.statusColumn")}</TableCell>
                  <TableCell>{t("recruitment.applications.screeningColumn")}</TableCell>
                  <TableCell>{t("recruitment.applications.appliedOn")}</TableCell>
                  <TableCell sx={{ textAlign: "end" }}>
                    {t("recruitment.common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {applications.map((application) => (
                  <TableRow
                    key={application.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() =>
                      navigate(`/recruitment/applications/${application.id}`)
                    }
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {application.candidateName ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {application.vacancyTitle ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <RecruitmentStatusBadge
                        kind="application"
                        value={application.status}
                      />
                    </TableCell>
                    <TableCell>
                      <RecruitmentStatusBadge
                        kind="screening"
                        value={application.screeningResult}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {formatRecruitmentDate(application.appliedOn, language)}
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
                            navigate(
                              `/recruitment/applications/${application.id}`,
                            )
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

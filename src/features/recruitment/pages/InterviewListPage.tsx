import {
  Box,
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

import { permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
} from "../../../components";
import { RecruitmentPageAccess, RecruitmentStatusBadge } from "../components";
import { INTERVIEW_STATUS_OPTIONS } from "../constants/recruitmentConstants";
import { useInterviews } from "../hooks/useInterviews";
import type { InterviewFilterDto } from "../types/interview.types";
import type { InterviewStatus } from "../types/recruitment.enums";
import { formatRecruitmentDateTime } from "../utils/format";

export function InterviewListPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const statusParam = searchParams.get("status");
  const statusFilter = statusParam ? Number(statusParam) || null : null;
  const applicationFilter =
    Number(searchParams.get("jobApplicationId")) || null;

  const filters: InterviewFilterDto = {
    search: searchText || undefined,
    status: statusFilter as InterviewStatus | null,
    jobApplicationId: applicationFilter,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, error } = useInterviews(filters);
  const interviews = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;

  return (
    <RecruitmentPageAccess
      permission={permissions.recruitment.interview.view}
      title={t("recruitment.interviews.title")}
      subtitle={t("recruitment.interviews.subtitle")}
      breadcrumbs={[
        { label: t("common.home"), to: "/dashboard" },
        { label: t("recruitment.interviews.title") },
      ]}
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
          <InputLabel>{t("recruitment.interviews.statusColumn")}</InputLabel>
          <Select
            label={t("recruitment.interviews.statusColumn")}
            value={statusFilter != null ? String(statusFilter) : ""}
            onChange={(event) => {
              const next = new URLSearchParams(searchParams);
              if (event.target.value) {
                next.set("status", event.target.value);
              } else {
                next.delete("status");
              }
              setSearchParams(next);
              setPage(0);
            }}
          >
            <MenuItem value="">
              {t("recruitment.interviews.allStatuses")}
            </MenuItem>
            {INTERVIEW_STATUS_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={String(option.value)}>
                {t(option.labelKey)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {applicationFilter != null && (
          <Tooltip title={t("recruitment.interviews.clearApplicationFilter")}>
            <TextField
              size="small"
              disabled
              value={`${t("recruitment.applications.title")} #${applicationFilter}`}
              sx={{ minWidth: 200 }}
              slotProps={{
                input: {
                  endAdornment: (
                    <Box
                      component="button"
                      type="button"
                      aria-label={t("recruitment.interviews.clearApplicationFilter")}
                      onClick={() => {
                        const next = new URLSearchParams(searchParams);
                        next.delete("jobApplicationId");
                        setSearchParams(next);
                        setPage(0);
                      }}
                      sx={{
                        border: "none",
                        background: "none",
                        cursor: "pointer",
                        color: "text.secondary",
                        fontSize: "1rem",
                        lineHeight: 1,
                        p: 0,
                      }}
                    >
                      ✕
                    </Box>
                  ),
                },
              }}
            />
          </Tooltip>
        )}
      </Box>

      {isLoading && <LoadingSkeleton rows={5} columns={7} />}

      {isError && (
        <Box sx={{ p: 3 }}>
          <PageError message={error?.message ?? t("recruitment.common.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && interviews.length === 0 && (
        <EmptyState
          title={t("recruitment.interviews.emptyTitle")}
          description={t("recruitment.interviews.emptyDescription")}
        />
      )}

      {!isLoading && !isError && interviews.length > 0 && (
        <>
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: { xs: 800, sm: 1100 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("recruitment.interviews.candidate")}</TableCell>
                  <TableCell>{t("recruitment.interviews.type")}</TableCell>
                  <TableCell>{t("recruitment.interviews.interviewer")}</TableCell>
                  <TableCell>{t("recruitment.interviews.scheduledOn")}</TableCell>
                  <TableCell align="center">
                    {t("recruitment.interviews.roundNumber")}
                  </TableCell>
                  <TableCell>{t("recruitment.interviews.statusColumn")}</TableCell>
                  <TableCell sx={{ textAlign: "end" }}>
                    {t("recruitment.common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {interviews.map((interview) => (
                  <TableRow
                    key={interview.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() =>
                      navigate(`/recruitment/interviews/${interview.id}`)
                    }
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {interview.candidateName ?? "—"}
                      </Typography>
                      {interview.location && (
                        <Typography
                          variant="caption"
                          sx={{ color: "text.secondary", display: "block" }}
                        >
                          {interview.location}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <RecruitmentStatusBadge
                        kind="interviewType"
                        value={interview.interviewType}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {interview.interviewerName ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {formatRecruitmentDateTime(
                          interview.scheduledOn,
                          language,
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        {interview.roundNumber}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <RecruitmentStatusBadge
                        kind="interview"
                        value={interview.status}
                      />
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
                            navigate(`/recruitment/interviews/${interview.id}`)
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

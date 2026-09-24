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
import { OFFER_STATUS_OPTIONS } from "../constants/recruitmentConstants";
import { useJobOffers } from "../hooks/useOffers";
import type { JobOfferFilterDto } from "../types/offer.types";
import type { OfferStatus } from "../types/recruitment.enums";
import {
  formatRecruitmentCurrency,
  formatRecruitmentDate,
} from "../utils/format";

export function OfferListPage() {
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

  const filters: JobOfferFilterDto = {
    search: searchText || undefined,
    status: statusFilter as OfferStatus | null,
    jobApplicationId: applicationFilter,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, error } = useJobOffers(filters);
  const offers = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;

  return (
    <RecruitmentPageAccess
      permission={permissions.recruitment.jobOffer.view}
      title={t("recruitment.offers.title")}
      subtitle={t("recruitment.offers.subtitle")}
      breadcrumbs={[
        { label: t("common.home"), to: "/dashboard" },
        { label: t("recruitment.offers.title") },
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
          <InputLabel>{t("recruitment.offers.statusColumn")}</InputLabel>
          <Select
            label={t("recruitment.offers.statusColumn")}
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
            <MenuItem value="">{t("recruitment.offers.allStatuses")}</MenuItem>
            {OFFER_STATUS_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={String(option.value)}>
                {t(option.labelKey)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {applicationFilter != null && (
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
                    aria-label={t("recruitment.offers.clearApplicationFilter")}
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
        )}
      </Box>

      {isLoading && <LoadingSkeleton rows={5} columns={6} />}

      {isError && (
        <Box sx={{ p: 3 }}>
          <PageError message={error?.message ?? t("recruitment.common.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && offers.length === 0 && (
        <EmptyState
          title={t("recruitment.offers.emptyTitle")}
          description={t("recruitment.offers.emptyDescription")}
        />
      )}

      {!isLoading && !isError && offers.length > 0 && (
        <>
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: { xs: 700, sm: 1000 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("recruitment.offers.candidate")}</TableCell>
                  <TableCell>{t("recruitment.offers.vacancy")}</TableCell>
                  <TableCell>{t("recruitment.offers.salary")}</TableCell>
                  <TableCell>{t("recruitment.offers.startDate")}</TableCell>
                  <TableCell>{t("recruitment.offers.expiryDate")}</TableCell>
                  <TableCell>{t("recruitment.offers.statusColumn")}</TableCell>
                  <TableCell sx={{ textAlign: "end" }}>
                    {t("recruitment.common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {offers.map((offer) => (
                  <TableRow
                    key={offer.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/recruitment/offers/${offer.id}`)}
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {offer.candidateName ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {offer.vacancyTitle ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {formatRecruitmentCurrency(offer.salary, language)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {formatRecruitmentDate(offer.startDate, language)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {formatRecruitmentDate(offer.expiryDate, language)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <RecruitmentStatusBadge
                        kind="offer"
                        value={offer.status}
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
                            navigate(`/recruitment/offers/${offer.id}`)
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

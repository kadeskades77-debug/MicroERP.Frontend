import { useState } from "react";

import {
  Box,
  Button,
  Card,
  Chip,
  FormControl,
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
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useHolidays } from "../hooks/useHolidays";
import { HolidayType } from "../types/holiday.types";

const HOLIDAY_TYPE_KEYS: Record<number, string> = {
  [HolidayType.Official]: "holiday.typeOfficial",
  [HolidayType.Company]: "holiday.typeCompany",
  [HolidayType.Public]: "holiday.typePublic",
};

export function HolidayListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.holiday.create,
  );

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [yearFilter, setYearFilter] = useState<string>("");
  const [recurringFilter, setRecurringFilter] = useState<string>("");

  const filter = {
    ...(typeFilter !== "" ? { type: Number(typeFilter) as HolidayType } : {}),
    ...(yearFilter !== "" ? { year: Number(yearFilter) } : {}),
    ...(recurringFilter !== "" ? { isRecurring: recurringFilter === "true" } : {}),
  };

  const { data, isLoading, isError, error } = useHolidays(
    filter,
    page + 1,
    rowsPerPage,
  );

  const holidays = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  function handleChangePage(_event: unknown, newPage: number) {
    setPage(newPage);
  }

  function handleChangeRowsPerPage(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }

  if (isLoading) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("holiday.title")}
          subtitle={t("holiday.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("holiday.title") },
          ]}
        />
        <LoadingSkeleton rows={5} columns={6} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("holiday.title")}
        subtitle={t("holiday.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("holiday.title") },
        ]}
        actions={
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              onClick={() => navigate("/holidays/calendar")}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("holiday.calendarView")}
            </Button>
            {canCreate && (
              <Button
                variant="contained"
                onClick={() => navigate("/holidays/new")}
              >
                {t("holiday.create")}
              </Button>
            )}
          </Box>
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
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{t("holiday.filterYear")}</InputLabel>
            <Select
              value={yearFilter}
              label={t("holiday.filterYear")}
              onChange={(e) => {
                setYearFilter(e.target.value);
                setPage(0);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {yearOptions.map((y) => (
                <MenuItem key={y} value={String(y)}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("holiday.filterType")}</InputLabel>
            <Select
              value={typeFilter}
              label={t("holiday.filterType")}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(0);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              {Object.entries(HOLIDAY_TYPE_KEYS).map(([key, labelKey]) => (
                <MenuItem key={key} value={key}>
                  {t(labelKey)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("holiday.filterRecurring")}</InputLabel>
            <Select
              value={recurringFilter}
              label={t("holiday.filterRecurring")}
              onChange={(e) => {
                setRecurringFilter(e.target.value);
                setPage(0);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value="true">{t("holiday.yes")}</MenuItem>
              <MenuItem value="false">{t("holiday.no")}</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("holiday.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && holidays.length === 0 && (
          <EmptyState
            title={t("holiday.noHolidays")}
            description={t("holiday.noHolidaysDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/holidays/new")}
                >
                  {t("holiday.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && holidays.length > 0 && (
          <>
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: { xs: 600, sm: 750 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>{t("holiday.name")}</TableCell>
                    <TableCell>{t("holiday.startDate")}</TableCell>
                    <TableCell>{t("holiday.endDate")}</TableCell>
                    <TableCell>{t("holiday.type")}</TableCell>
                    <TableCell align="center">{t("holiday.recurring")}</TableCell>
                    <TableCell sx={{ width: 100 }} align="right">
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {holidays.map((holiday) => (
                    <TableRow
                      key={holiday.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                      onClick={() => navigate(`/holidays/${holiday.id}`)}
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {holiday.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {holiday.startDate}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {holiday.endDate}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {HOLIDAY_TYPE_KEYS[holiday.type] ? t(HOLIDAY_TYPE_KEYS[holiday.type]) : String(holiday.type)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {holiday.isRecurring ? (
                          <Chip
                            label={t("holiday.yes")}
                            size="small"
                            color="info"
                            variant="outlined"
                          />
                        ) : (
                          <Chip
                            label={t("holiday.no")}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Tooltip title={t("holiday.viewDetails")}>
                          <Button
                            size="small"
                            onClick={() => navigate(`/holidays/${holiday.id}`)}
                            sx={{ color: "text.secondary", minWidth: 0, px: 1 }}
                          >
                            →
                          </Button>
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
              rowsPerPageOptions={[10, 20, 50]}
            />
          </>
        )}
      </Card>
    </Box>
  );
}

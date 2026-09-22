import { useMemo, useState } from "react";

import {
  Box,
  Button,
  Card,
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
  useMediaQuery,
  useTheme,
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
import { useWorkSchedules } from "../hooks/useWorkSchedules";
import type { WorkScheduleFilterDto } from "../types/workSchedule.types";

export function WorkScheduleListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));
  const { currentUser } = useAuthStore();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.workSchedule.create,
  );

  const [nameFilter, setNameFilter] = useState("");
  const [defaultFilter, setDefaultFilter] = useState<string>("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const filter: WorkScheduleFilterDto = useMemo(
    () => ({
      ...(nameFilter !== "" ? { name: nameFilter } : {}),
      ...(defaultFilter !== "" ? { isDefault: defaultFilter === "true" } : {}),
    }),
    [nameFilter, defaultFilter],
  );

  const { data, isLoading, isError, error } = useWorkSchedules(filter);

  const allSchedules = data ?? [];
  const totalCount = allSchedules.length;
  const schedules = allSchedules.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const hasActiveFilters = nameFilter !== "" || defaultFilter !== "";

  function handleResetFilters() {
    setNameFilter("");
    setDefaultFilter("");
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

  if (isLoading) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("workSchedule.title")}
          subtitle={t("workSchedule.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("workSchedule.title") },
          ]}
        />
        <LoadingSkeleton rows={5} columns={isMobile ? 5 : 8} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("workSchedule.title")}
        subtitle={t("workSchedule.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("workSchedule.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/work-schedules/new")}
              startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
            >
              {t("workSchedule.create")}
            </Button>
          ) : undefined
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
            alignItems: "center",
          }}
        >
          <TextField
            size="small"
            placeholder={t("workSchedule.searchPlaceholder")}
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setPage(0);
            }}
            sx={{
              minWidth: { xs: "100%", sm: 200 },
              "& .MuiOutlinedInput-root": {
                backgroundColor: "background.default",
              },
            }}
          />

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("workSchedule.filterDefault")}</InputLabel>
            <Select
              value={defaultFilter}
              label={t("workSchedule.filterDefault")}
              onChange={(e) => {
                setDefaultFilter(e.target.value);
                setPage(0);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value="true">{t("workSchedule.default")}</MenuItem>
              <MenuItem value="false">{t("workSchedule.nonDefault")}</MenuItem>
            </Select>
          </FormControl>

          {hasActiveFilters && (
            <Button
              variant="outlined"
              onClick={handleResetFilters}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("common.clear")}
            </Button>
          )}

          {hasActiveFilters && (
            <Typography variant="body2" sx={{ color: "text.secondary", ml: "auto" }}>
              {t("workSchedule.resultCount", { count: String(totalCount) })}
            </Typography>
          )}
        </Box>

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("workSchedule.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && allSchedules.length === 0 && (
          <EmptyState
            title={t("workSchedule.noSchedules")}
            description={
              hasActiveFilters
                ? t("workSchedule.noSchedulesFiltered")
                : t("workSchedule.noSchedulesDescription")
            }
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/work-schedules/new")}
                >
                  {t("workSchedule.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && allSchedules.length > 0 && (
          <>
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 600, sm: 900 } }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: { xs: "auto", md: "20%" } }}>
                      {t("workSchedule.name")}
                    </TableCell>
                    <TableCell sx={{ width: { xs: "20%", md: "15%" } }}>
                      {t("workSchedule.firstShift")}
                    </TableCell>
                    {!isMobile && (
                      <TableCell sx={{ width: "15%" }}>
                        {t("workSchedule.secondShift")}
                      </TableCell>
                    )}
                    {!isTablet && (
                      <TableCell align="center" sx={{ width: "10%" }}>
                        {t("workSchedule.lateGrace")}
                      </TableCell>
                    )}
                    {!isTablet && (
                      <TableCell align="center" sx={{ width: "10%" }}>
                        {t("workSchedule.earlyLeaveGrace")}
                      </TableCell>
                    )}
                    {!isTablet && (
                      <TableCell align="center" sx={{ width: "10%" }}>
                        {t("workSchedule.minimumWorkMinutes")}
                      </TableCell>
                    )}
                    <TableCell align="center" sx={{ width: "10%" }}>
                      {t("workSchedule.default")}
                    </TableCell>
                    <TableCell align="center" sx={{ width: "8%" }}>
                      {t("workSchedule.employees")}
                    </TableCell>
                    <TableCell
                      sx={{ width: { xs: 80, md: 100 } }}
                      align="right"
                    >
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {schedules.map((schedule) => (
                    <TableRow
                      key={schedule.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "action.hover" },
                      }}
                      onClick={() =>
                        void navigate(`/work-schedules/${schedule.id}`)
                      }
                    >
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {schedule.name}
                          </Typography>
                          {schedule.isDefault && (
                            <Chip
                              label={t("workSchedule.default")}
                              size="small"
                              color="primary"
                              variant="outlined"
                              sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                            />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {schedule.firstShiftStart} – {schedule.firstShiftEnd}
                        </Typography>
                      </TableCell>
                      {!isMobile && (
                        <TableCell>
                          {schedule.secondShiftStart && schedule.secondShiftEnd ? (
                            <Typography variant="body2" sx={{ color: "text.secondary" }}>
                              {schedule.secondShiftStart} – {schedule.secondShiftEnd}
                            </Typography>
                          ) : (
                            <Typography
                              variant="body2"
                              sx={{ color: "text.disabled", fontStyle: "italic" }}
                            >
                              {t("workSchedule.optional")}
                            </Typography>
                          )}
                        </TableCell>
                      )}
                      {!isTablet && (
                        <TableCell align="center">
                          <Typography variant="body2">
                            {schedule.lateGraceMinutes} {t("workSchedule.minutes")}
                          </Typography>
                        </TableCell>
                      )}
                      {!isTablet && (
                        <TableCell align="center">
                          <Typography variant="body2">
                            {schedule.earlyLeaveGraceMinutes} {t("workSchedule.minutes")}
                          </Typography>
                        </TableCell>
                      )}
                      {!isTablet && (
                        <TableCell align="center">
                          <Typography variant="body2">
                            {schedule.minimumWorkMinutes} {t("workSchedule.minutes")}
                          </Typography>
                        </TableCell>
                      )}
                      <TableCell align="center">
                        {schedule.isDefault ? (
                          <Chip
                            label={t("workSchedule.default")}
                            size="small"
                            color="primary"
                            variant="filled"
                            sx={{ fontWeight: 500, fontSize: "0.6875rem", height: 22 }}
                          />
                        ) : (
                          <Typography variant="body2" sx={{ color: "text.disabled" }}>
                            —
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <Typography
                          variant="body2"
                          sx={{
                            color: schedule.employeeCount > 0 ? "text.primary" : "text.disabled",
                            fontWeight: schedule.employeeCount > 0 ? 500 : 400,
                          }}
                        >
                          {schedule.employeeCount}
                        </Typography>
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Tooltip title={t("workSchedule.viewDetails")}>
                          <IconButton
                            size="small"
                            onClick={() =>
                              void navigate(`/work-schedules/${schedule.id}`)
                            }
                            aria-label={t("workSchedule.viewDetails")}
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
              rowsPerPageOptions={[10, 20, 50]}
            />
          </>
        )}
      </Card>
    </Box>
  );
}

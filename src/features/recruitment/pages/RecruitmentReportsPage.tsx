import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import Assessment from "@mui/icons-material/Assessment";
import Description from "@mui/icons-material/Description";
import EventNote from "@mui/icons-material/EventNote";
import FileDownload from "@mui/icons-material/FileDownload";
import PictureAsPdf from "@mui/icons-material/PictureAsPdf";
import Search from "@mui/icons-material/Search";
import TrendingUp from "@mui/icons-material/TrendingUp";
import WorkOutline from "@mui/icons-material/Work";
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
} from "../../../components";
import { sanitizeFilename, triggerDownload } from "../../../utils/downloadUtils";
import { useAuthStore } from "../../auth/store/authStore";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import {
  exportRecruitmentReportExcel,
  exportRecruitmentReportPdf,
} from "../api/recruitmentReportApi";
import { RecruitmentStatusBadge } from "../components";
import {
  APPLICATION_STATUS_OPTIONS,
  CANDIDATE_SOURCE_OPTIONS,
  INTERVIEW_STATUS_OPTIONS,
  OFFER_STATUS_OPTIONS,
} from "../constants/recruitmentConstants";
import {
  useApplicationPipelineReport,
  useCandidateReport,
  useHiringReport,
  useInterviewReport,
  useOfferReport,
  useRecruitmentDashboard,
  useVacancyReport,
} from "../hooks/useReports";
import type {
  ApplicationPipelineReportDto,
  CandidateReportDto,
  HiringReportDto,
  InterviewReportDto,
  OfferReportDto,
  RecruitmentDashboardDto,
  RecruitmentPagedRequest,
  RecruitmentReportFilterDto,
  RecruitmentReportType,
  VacancyReportDto,
} from "../types/report.types";
import type {
  ApplicationStatus,
  CandidateSource,
  InterviewStatus,
  OfferStatus,
} from "../types/recruitment.enums";
import {
  formatRecruitmentCurrency,
  formatRecruitmentDate,
  formatRecruitmentDateTime,
  formatRecruitmentNumber,
  formatRecruitmentPercent,
} from "../utils/format";

const REPORT_TYPES: RecruitmentReportType[] = [
  "vacancies",
  "candidates",
  "applications",
  "interviews",
  "offers",
  "hiring",
];

type SortableReport = Exclude<RecruitmentReportType, "applications">;

const SORT_OPTIONS: Record<
  SortableReport,
  Array<{ value: string; labelKey: string }>
> = {
  vacancies: [
    { value: "code", labelKey: "recruitment.reports.sortCode" },
    { value: "title", labelKey: "recruitment.reports.sortTitle" },
    { value: "status", labelKey: "recruitment.reports.sortStatus" },
    { value: "published", labelKey: "recruitment.reports.sortPublished" },
  ],
  candidates: [
    { value: "name", labelKey: "recruitment.reports.sortName" },
    { value: "source", labelKey: "recruitment.reports.sortSource" },
    { value: "created", labelKey: "recruitment.reports.sortCreated" },
    { value: "experience", labelKey: "recruitment.reports.sortExperience" },
  ],
  interviews: [
    { value: "scheduled", labelKey: "recruitment.reports.sortScheduled" },
    { value: "status", labelKey: "recruitment.reports.sortStatus" },
    { value: "candidate", labelKey: "recruitment.reports.sortCandidate" },
    { value: "round", labelKey: "recruitment.reports.sortRound" },
  ],
  offers: [
    { value: "status", labelKey: "recruitment.reports.sortStatus" },
    { value: "salary", labelKey: "recruitment.reports.sortSalary" },
    { value: "sent", labelKey: "recruitment.reports.sortSent" },
  ],
  hiring: [
    { value: "hireDate", labelKey: "recruitment.reports.sortHireDate" },
    { value: "salary", labelKey: "recruitment.reports.sortSalary" },
    { value: "candidate", labelKey: "recruitment.reports.sortCandidate" },
  ],
};

const DEFAULT_SORT: Record<RecruitmentReportType, string> = {
  vacancies: "code",
  candidates: "name",
  applications: "",
  interviews: "scheduled",
  offers: "status",
  hiring: "hireDate",
};

interface FilterState {
  dateFrom: string;
  dateTo: string;
  search: string;
  departmentId: string;
  statusFilter: string;
  sortBy: string;
  sortDescending: boolean;
}

function emptyFilters(type: RecruitmentReportType): FilterState {
  return {
    dateFrom: "",
    dateTo: "",
    search: "",
    departmentId: "",
    statusFilter: "",
    sortBy: DEFAULT_SORT[type],
    sortDescending: false,
  };
}

function buildFilter(
  draft: FilterState,
  type: RecruitmentReportType,
): RecruitmentReportFilterDto {
  const filter: RecruitmentReportFilterDto = {};
  if (draft.dateFrom) filter.dateFrom = draft.dateFrom;
  if (draft.dateTo) filter.dateTo = draft.dateTo;
  if (draft.departmentId) filter.departmentId = Number(draft.departmentId);
  if (draft.statusFilter) {
    const status = Number(draft.statusFilter);
    if (type === "applications") {
      filter.applicationStatus = status as ApplicationStatus;
    } else if (type === "interviews") {
      filter.interviewStatus = status as InterviewStatus;
    } else if (type === "offers") {
      filter.offerStatus = status as OfferStatus;
    } else if (type === "candidates") {
      filter.candidateSource = status as CandidateSource;
    }
  }
  return filter;
}

function buildPagedRequest(
  draft: FilterState,
  type: RecruitmentReportType,
  page: number,
  pageSize: number,
): RecruitmentPagedRequest {
  const request: RecruitmentPagedRequest = {
    pageNumber: page + 1,
    pageSize,
  };
  if (type === "applications") return request;
  if (draft.search) request.search = draft.search;
  if (draft.sortBy) {
    request.sortBy = draft.sortBy;
    request.descending = draft.sortDescending;
  }
  return request;
}

function exportFileBaseName(
  type: RecruitmentReportType,
  filter: RecruitmentReportFilterDto,
): string {
  const parts: string[] = [type];
  if (filter.dateFrom) parts.push(filter.dateFrom);
  if (filter.dateTo) parts.push(filter.dateTo);
  if (filter.departmentId) parts.push(`dept${filter.departmentId}`);
  if (filter.applicationStatus != null)
    parts.push(`st${filter.applicationStatus}`);
  if (filter.interviewStatus != null)
    parts.push(`st${filter.interviewStatus}`);
  if (filter.offerStatus != null) parts.push(`st${filter.offerStatus}`);
  if (filter.candidateSource != null)
    parts.push(`src${filter.candidateSource}`);
  return sanitizeFilename(parts.join("_"));
}

export function RecruitmentReportsPage() {
  const { t, language } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.report.view,
  );
  const canExport = hasPermission(
    currentUser?.permissions,
    permissions.recruitment.report.export,
  );

  const reportParam = searchParams.get("report");
  const activeTab: RecruitmentReportType =
    reportParam && REPORT_TYPES.includes(reportParam as RecruitmentReportType)
      ? (reportParam as RecruitmentReportType)
      : "vacancies";

  const [draft, setDraft] = useState<FilterState>(() =>
    emptyFilters("vacancies"),
  );
  const [applied, setApplied] = useState<FilterState>(() =>
    emptyFilters("vacancies"),
  );
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [dateError, setDateError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<"excel" | "pdf" | null>(null);

  const { data: departmentLookupData } = useDepartmentLookup();
  const departments = departmentLookupData?.data ?? [];

  const dashboardQuery = useRecruitmentDashboard();

  const filter = useMemo(
    () => buildFilter(applied, activeTab),
    [applied, activeTab],
  );
  const pagedRequest = useMemo(
    () => buildPagedRequest(applied, activeTab, page, pageSize),
    [applied, activeTab, page, pageSize],
  );

  const vacancyQuery = useVacancyReport(filter, pagedRequest, {
    enabled: activeTab === "vacancies",
  });
  const candidateQuery = useCandidateReport(filter, pagedRequest, {
    enabled: activeTab === "candidates",
  });
  const pipelineQuery = useApplicationPipelineReport(filter, {
    enabled: activeTab === "applications",
  });
  const interviewQuery = useInterviewReport(filter, pagedRequest, {
    enabled: activeTab === "interviews",
  });
  const offerQuery = useOfferReport(filter, pagedRequest, {
    enabled: activeTab === "offers",
  });
  const hiringQuery = useHiringReport(filter, pagedRequest, {
    enabled: activeTab === "hiring",
  });

  const activeQuery =
    activeTab === "vacancies"
      ? vacancyQuery
      : activeTab === "candidates"
        ? candidateQuery
        : activeTab === "applications"
          ? pipelineQuery
          : activeTab === "interviews"
            ? interviewQuery
            : activeTab === "offers"
              ? offerQuery
              : hiringQuery;

  const isLoading = activeQuery.isLoading;
  const isError = activeQuery.isError;
  const errorObj = activeQuery.error;

  const pagedData =
    activeTab === "vacancies"
      ? vacancyQuery.data?.data
      : activeTab === "candidates"
        ? candidateQuery.data?.data
        : activeTab === "interviews"
          ? interviewQuery.data?.data
          : activeTab === "offers"
            ? offerQuery.data?.data
            : activeTab === "hiring"
              ? hiringQuery.data?.data
              : undefined;

  const items = pagedData?.items ?? [];
  const totalCount = pagedData?.totalCount ?? 0;
  const pipeline = pipelineQuery.data?.data;
  const dashboard: RecruitmentDashboardDto | undefined =
    dashboardQuery.data?.data ?? undefined;

  function handleTabChange(_event: React.SyntheticEvent, newValue: string) {
    const next = newValue as RecruitmentReportType;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("report", next);
    setSearchParams(nextParams, { replace: true });
    setPage(0);
    const reset = emptyFilters(next);
    setDraft(reset);
    setApplied(reset);
    setDateError(null);
  }

  function handleApplyFilters() {
    if (draft.dateFrom && draft.dateTo && draft.dateFrom > draft.dateTo) {
      setDateError(t("recruitment.reports.dateRangeError"));
      return;
    }
    setDateError(null);
    setApplied(draft);
    setPage(0);
  }

  function handleResetFilters() {
    const cleared = emptyFilters(activeTab);
    setDraft(cleared);
    setApplied(cleared);
    setDateError(null);
    setPage(0);
  }

  async function handleExport(format: "excel" | "pdf") {
    if (!canExport || exporting) return;
    setExporting(format);
    try {
      const file =
        format === "excel"
          ? await exportRecruitmentReportExcel(activeTab, filter)
          : await exportRecruitmentReportPdf(activeTab, filter);
      const fallback = `${exportFileBaseName(activeTab, filter)}.${
        format === "excel" ? "xlsx" : "pdf"
      }`;
      triggerDownload(
        file.blob,
        file.filename ? sanitizeFilename(file.filename) : fallback,
      );
      showSuccess(t("recruitment.reports.exportSuccess"));
    } catch {
      showError(t("recruitment.reports.exportFailed"));
    } finally {
      setExporting(null);
    }
  }

  const hasActiveFilters =
    Boolean(draft.dateFrom) ||
    Boolean(draft.dateTo) ||
    Boolean(draft.search) ||
    Boolean(draft.departmentId) ||
    Boolean(draft.statusFilter);

  const isSortable = activeTab !== "applications";
  const showSearch = activeTab !== "applications";
  const showDepartment = activeTab !== "candidates";
  const showStatusFilter =
    activeTab === "candidates" ||
    activeTab === "interviews" ||
    activeTab === "offers";

  const statusOptions =
    activeTab === "candidates"
      ? CANDIDATE_SOURCE_OPTIONS
      : activeTab === "interviews"
        ? INTERVIEW_STATUS_OPTIONS
        : activeTab === "offers"
          ? OFFER_STATUS_OPTIONS
          : APPLICATION_STATUS_OPTIONS;

  const statusLabel =
    activeTab === "candidates"
      ? t("recruitment.reports.source")
      : t("employee.status");

  const allStatusesLabel =
    activeTab === "candidates"
      ? t("common.all")
      : activeTab === "interviews"
        ? t("recruitment.interviews.allStatuses")
        : activeTab === "offers"
          ? t("recruitment.offers.allStatuses")
          : t("recruitment.applications.allStatuses");

  if (!canView) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <PageHeader
          title={t("recruitment.reports.title")}
          subtitle={t("recruitment.reports.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("recruitment.reports.title") },
          ]}
        />
        <EmptyState
          title={t("common.accessDenied")}
          description={t("recruitment.common.noPermission")}
        />
      </Box>
    );
  }

  const dashboardCards: Array<{
    key: string;
    icon: React.ReactNode;
    label: string;
    color: string;
    lightColor: string;
    displayValue: string;
  }> = dashboard
    ? [
        {
          key: "openVacancies",
          icon: <WorkOutline fontSize="small" />,
          label: t("recruitment.reports.kpiOpenVacancies"),
          color: "#4F46E5",
          lightColor: "rgba(79,70,229,0.1)",
          displayValue: formatRecruitmentNumber(
            dashboard.openVacancies,
            language,
          ),
        },
        {
          key: "totalCandidates",
          icon: <Assessment fontSize="small" />,
          label: t("recruitment.reports.kpiTotalCandidates"),
          color: "#0891B2",
          lightColor: "rgba(8,145,178,0.1)",
          displayValue: formatRecruitmentNumber(
            dashboard.totalCandidates,
            language,
          ),
        },
        {
          key: "totalApplications",
          icon: <Description fontSize="small" />,
          label: t("recruitment.reports.kpiTotalApplications"),
          color: "#7C3AED",
          lightColor: "rgba(124,58,237,0.1)",
          displayValue: formatRecruitmentNumber(
            dashboard.totalApplications,
            language,
          ),
        },
        {
          key: "totalInterviews",
          icon: <EventNote fontSize="small" />,
          label: t("recruitment.reports.kpiTotalInterviews"),
          color: "#DB2777",
          lightColor: "rgba(219,39,119,0.1)",
          displayValue: formatRecruitmentNumber(
            dashboard.totalInterviews,
            language,
          ),
        },
        {
          key: "pendingOffers",
          icon: <Description fontSize="small" />,
          label: t("recruitment.reports.kpiPendingOffers"),
          color: "#D97706",
          lightColor: "rgba(217,119,6,0.1)",
          displayValue: formatRecruitmentNumber(
            dashboard.pendingOffers,
            language,
          ),
        },
        {
          key: "totalHires",
          icon: <WorkOutline fontSize="small" />,
          label: t("recruitment.reports.kpiTotalHires"),
          color: "#059669",
          lightColor: "rgba(5,150,105,0.1)",
          displayValue: formatRecruitmentNumber(dashboard.totalHires, language),
        },
        {
          key: "avgTimeToHire",
          icon: <TrendingUp fontSize="small" />,
          label: t("recruitment.reports.kpiAvgTimeToHire"),
          color: "#DC2626",
          lightColor: "rgba(220,38,38,0.1)",
          displayValue:
            dashboard.averageTimeToHireDays == null
              ? "—"
              : `${formatRecruitmentNumber(dashboard.averageTimeToHireDays, language)} ${t("recruitment.reports.days")}`,
        },
        {
          key: "conversionRate",
          icon: <TrendingUp fontSize="small" />,
          label: t("recruitment.reports.kpiConversionRate"),
          color: "#2563EB",
          lightColor: "rgba(37,99,235,0.1)",
          displayValue: formatRecruitmentPercent(
            dashboard.applicationToHireConversionRate,
            language,
          ),
        },
      ]
    : [];

  function renderPipeline(data: ApplicationPipelineReportDto | undefined) {
    if (!data) return null;
    const rows: Array<{ key: string; label: string; value: number }> = [
      {
        key: "submitted",
        label: t("recruitment.statuses.application.submitted"),
        value: data.submitted,
      },
      {
        key: "screening",
        label: t("recruitment.statuses.application.screening"),
        value: data.screening,
      },
      {
        key: "interviewing",
        label: t("recruitment.statuses.application.interviewing"),
        value: data.interviewing,
      },
      {
        key: "offer",
        label: t("recruitment.statuses.application.offer"),
        value: data.offer,
      },
      {
        key: "hired",
        label: t("recruitment.statuses.application.hired"),
        value: data.hired,
      },
      {
        key: "rejected",
        label: t("recruitment.statuses.application.rejected"),
        value: data.rejected,
      },
      {
        key: "withdrawn",
        label: t("recruitment.statuses.application.withdrawn"),
        value: data.withdrawn,
      },
      {
        key: "cancelled",
        label: t("recruitment.statuses.application.cancelled"),
        value: data.cancelled,
      },
      {
        key: "total",
        label: t("recruitment.reports.total"),
        value: data.total,
      },
    ];

    return (
      <TableContainer sx={{ overflowX: "auto" }}>
        <Table size={isMobile ? "small" : "medium"} sx={{ minWidth: 400 }}>
          <TableHead>
            <TableRow>
              <TableCell>{t("recruitment.reports.pipelineStage")}</TableCell>
              <TableCell align="right">
                {t("recruitment.reports.count")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.key} hover>
                <TableCell>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: row.key === "total" ? 600 : 400 }}
                  >
                    {row.label}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography
                    variant="body2"
                    sx={{
                      fontVariantNumeric: "tabular-nums",
                      fontWeight: row.key === "total" ? 600 : 400,
                    }}
                  >
                    {formatRecruitmentNumber(row.value, language)}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  function renderTableHead() {
    if (activeTab === "applications") return null;

    if (activeTab === "vacancies") {
      return (
        <TableRow>
          <TableCell>{t("recruitment.vacancies.code")}</TableCell>
          <TableCell>{t("recruitment.reports.columnTitle")}</TableCell>
          <TableCell>{t("employee.department")}</TableCell>
          <TableCell>{t("employee.status")}</TableCell>
          <TableCell align="right">
            {t("recruitment.reports.columnOpenings")}
          </TableCell>
          <TableCell align="right">
            {t("recruitment.reports.columnApplications")}
          </TableCell>
          <TableCell align="right">
            {t("recruitment.reports.columnInterviewing")}
          </TableCell>
          <TableCell align="right">
            {t("recruitment.reports.columnHired")}
          </TableCell>
          <TableCell>{t("recruitment.reports.columnPublished")}</TableCell>
        </TableRow>
      );
    }

    if (activeTab === "candidates") {
      return (
        <TableRow>
          <TableCell>{t("recruitment.reports.columnCandidate")}</TableCell>
          <TableCell>{t("employee.email")}</TableCell>
          <TableCell>{t("recruitment.reports.source")}</TableCell>
          <TableCell align="right">
            {t("recruitment.reports.columnExperience")}
          </TableCell>
          <TableCell align="right">
            {t("recruitment.reports.columnApplications")}
          </TableCell>
          <TableCell align="right">
            {t("recruitment.reports.columnHired")}
          </TableCell>
          <TableCell>{t("recruitment.reports.columnLatestStatus")}</TableCell>
          <TableCell>{t("recruitment.reports.columnCreated")}</TableCell>
        </TableRow>
      );
    }

    if (activeTab === "interviews") {
      return (
        <TableRow>
          <TableCell>{t("recruitment.reports.columnCandidate")}</TableCell>
          <TableCell>{t("recruitment.reports.columnVacancy")}</TableCell>
          <TableCell>{t("recruitment.reports.columnType")}</TableCell>
          <TableCell>{t("recruitment.reports.columnScheduled")}</TableCell>
          <TableCell>{t("employee.status")}</TableCell>
          <TableCell align="right">
            {t("recruitment.reports.columnRound")}
          </TableCell>
          <TableCell>
            {t("recruitment.reports.columnRecommendation")}
          </TableCell>
        </TableRow>
      );
    }

    if (activeTab === "offers") {
      return (
        <TableRow>
          <TableCell>{t("recruitment.reports.columnCandidate")}</TableCell>
          <TableCell>{t("recruitment.reports.columnVacancy")}</TableCell>
          <TableCell align="right">
            {t("recruitment.offers.salary")}
          </TableCell>
          <TableCell>{t("employee.status")}</TableCell>
          <TableCell>{t("recruitment.reports.columnStartDate")}</TableCell>
          <TableCell>{t("recruitment.reports.columnExpiry")}</TableCell>
          <TableCell>{t("recruitment.reports.columnSent")}</TableCell>
        </TableRow>
      );
    }

    return (
      <TableRow>
        <TableCell>{t("recruitment.reports.columnCandidate")}</TableCell>
        <TableCell>{t("recruitment.reports.columnVacancy")}</TableCell>
        <TableCell>{t("employee.department")}</TableCell>
        <TableCell>{t("recruitment.reports.columnHireDate")}</TableCell>
        <TableCell align="right">{t("recruitment.offers.salary")}</TableCell>
        <TableCell>{t("recruitment.reports.columnRecruiter")}</TableCell>
      </TableRow>
    );
  }

  function renderTableBody() {
    if (activeTab === "applications") {
      return renderPipeline(pipeline ?? undefined);
    }

    if (activeTab === "vacancies") {
      return (items as VacancyReportDto[]).map((row) => (
        <TableRow key={row.vacancyId} hover>
          <TableCell>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {row.code}
            </Typography>
          </TableCell>
          <TableCell>
            <Typography variant="body2">{row.title}</Typography>
          </TableCell>
          <TableCell>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {row.department ?? "—"}
            </Typography>
          </TableCell>
          <TableCell>
            <RecruitmentStatusBadge kind="vacancy" value={row.status} />
          </TableCell>
          <TableCell align="right">
            <Typography
              variant="body2"
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatRecruitmentNumber(row.numberOfOpenings, language)}
            </Typography>
          </TableCell>
          <TableCell align="right">
            <Typography
              variant="body2"
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatRecruitmentNumber(row.applicationCount, language)}
            </Typography>
          </TableCell>
          <TableCell align="right">
            <Typography
              variant="body2"
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatRecruitmentNumber(row.interviewingCount, language)}
            </Typography>
          </TableCell>
          <TableCell align="right">
            <Typography
              variant="body2"
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatRecruitmentNumber(row.hiredCount, language)}
            </Typography>
          </TableCell>
          <TableCell>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {formatRecruitmentDate(row.publishedOn, language)}
            </Typography>
          </TableCell>
        </TableRow>
      ));
    }

    if (activeTab === "candidates") {
      return (items as CandidateReportDto[]).map((row) => (
        <TableRow key={row.candidateId} hover>
          <TableCell>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {row.fullName}
            </Typography>
          </TableCell>
          <TableCell>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {row.email ?? "—"}
            </Typography>
          </TableCell>
          <TableCell>
            <RecruitmentStatusBadge kind="source" value={row.source} />
          </TableCell>
          <TableCell align="right">
            <Typography
              variant="body2"
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatRecruitmentNumber(row.yearsOfExperience, language)}
            </Typography>
          </TableCell>
          <TableCell align="right">
            <Typography
              variant="body2"
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatRecruitmentNumber(row.applicationCount, language)}
            </Typography>
          </TableCell>
          <TableCell align="right">
            <Typography
              variant="body2"
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatRecruitmentNumber(row.hiredApplicationCount, language)}
            </Typography>
          </TableCell>
          <TableCell>
            {row.latestApplicationStatus != null ? (
              <RecruitmentStatusBadge
                kind="application"
                value={row.latestApplicationStatus}
              />
            ) : (
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                —
              </Typography>
            )}
          </TableCell>
          <TableCell>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {formatRecruitmentDate(row.createdOn, language)}
            </Typography>
          </TableCell>
        </TableRow>
      ));
    }

    if (activeTab === "interviews") {
      return (items as InterviewReportDto[]).map((row) => (
        <TableRow key={row.interviewId} hover>
          <TableCell>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {row.candidateName}
            </Typography>
          </TableCell>
          <TableCell>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {row.vacancyTitle ?? "—"}
            </Typography>
          </TableCell>
          <TableCell>
            <RecruitmentStatusBadge
              kind="interviewType"
              value={row.interviewType}
            />
          </TableCell>
          <TableCell>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {formatRecruitmentDateTime(row.scheduledOn, language)}
            </Typography>
          </TableCell>
          <TableCell>
            <RecruitmentStatusBadge kind="interview" value={row.status} />
          </TableCell>
          <TableCell align="right">
            <Typography
              variant="body2"
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatRecruitmentNumber(row.roundNumber, language)}
            </Typography>
          </TableCell>
          <TableCell>
            {row.recommendation != null ? (
              <RecruitmentStatusBadge
                kind="recommendation"
                value={row.recommendation}
              />
            ) : (
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                —
              </Typography>
            )}
          </TableCell>
        </TableRow>
      ));
    }

    if (activeTab === "offers") {
      return (items as OfferReportDto[]).map((row) => (
        <TableRow key={row.offerId} hover>
          <TableCell>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {row.candidateName}
            </Typography>
          </TableCell>
          <TableCell>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {row.vacancyTitle ?? "—"}
            </Typography>
          </TableCell>
          <TableCell align="right">
            <Typography
              variant="body2"
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              {formatRecruitmentCurrency(row.salary, language)}
            </Typography>
          </TableCell>
          <TableCell>
            <RecruitmentStatusBadge kind="offer" value={row.status} />
          </TableCell>
          <TableCell>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {formatRecruitmentDate(row.startDate, language)}
            </Typography>
          </TableCell>
          <TableCell>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {formatRecruitmentDate(row.expiryDate, language)}
            </Typography>
          </TableCell>
          <TableCell>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {formatRecruitmentDate(row.sentOn, language)}
            </Typography>
          </TableCell>
        </TableRow>
      ));
    }

    return (items as HiringReportDto[]).map((row, index) => (
      <TableRow key={`${row.jobApplicationId}-${index}`} hover>
        <TableCell>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {row.candidateName}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {row.vacancyTitle ?? "—"}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {row.departmentName ?? "—"}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {formatRecruitmentDate(row.hireDate, language)}
          </Typography>
        </TableCell>
        <TableCell align="right">
          <Typography
            variant="body2"
            sx={{ fontVariantNumeric: "tabular-nums" }}
          >
            {row.hireSalary != null
              ? formatRecruitmentCurrency(row.hireSalary, language)
              : "—"}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {row.recruiterName ?? "—"}
          </Typography>
        </TableCell>
      </TableRow>
    ));
  }

  const minWidthByTab: Record<RecruitmentReportType, number> = {
    vacancies: 1100,
    candidates: 1000,
    applications: 500,
    interviews: 900,
    offers: 900,
    hiring: 900,
  };

  const skeletonColumns =
    activeTab === "applications"
      ? 2
      : activeTab === "vacancies"
        ? 9
        : activeTab === "candidates"
          ? 8
          : activeTab === "interviews"
            ? 7
            : activeTab === "offers"
              ? 7
              : 6;

  const showEmpty =
    !isLoading &&
    !isError &&
    (activeTab === "applications" ? !pipeline : items.length === 0);

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("recruitment.reports.title")}
        subtitle={t("recruitment.reports.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("recruitment.reports.title") },
        ]}
        actions={
          canExport ? (
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={
                  exporting === "excel" ? (
                    <CircularProgress size={16} />
                  ) : (
                    <FileDownload />
                  )
                }
                onClick={() => void handleExport("excel")}
                disabled={exporting != null}
              >
                {t("recruitment.reports.exportExcel")}
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={
                  exporting === "pdf" ? (
                    <CircularProgress size={16} />
                  ) : (
                    <PictureAsPdf />
                  )
                }
                onClick={() => void handleExport("pdf")}
                disabled={exporting != null}
              >
                {t("recruitment.reports.exportPdf")}
              </Button>
            </Box>
          ) : null
        }
      />

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 2,
          p: 2.5,
        }}
      >
        {dashboardQuery.isLoading && <LoadingSkeleton rows={2} columns={4} />}
        {dashboardQuery.isError && (
          <Box sx={{ py: 1 }}>
            <PageError
              message={
                dashboardQuery.error?.message ??
                t("recruitment.reports.loadError")
              }
            />
          </Box>
        )}
        {!dashboardQuery.isLoading && !dashboardQuery.isError && dashboard && (
          <Grid container spacing={{ xs: 1.5, sm: 2 }}>
            {dashboardCards.map((card) => (
              <Grid key={card.key} size={{ xs: 6, md: 3 }}>
                <Card
                  elevation={0}
                  sx={{
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 3,
                    height: "100%",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 1.5,
                      p: { xs: 1.5, sm: 2 },
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 1.5,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: card.lightColor,
                        color: card.color,
                        flexShrink: 0,
                      }}
                    >
                      {card.icon}
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="h4"
                        sx={{
                          fontWeight: 700,
                          lineHeight: 1.2,
                          fontSize: { xs: "1.25rem", sm: "1.375rem" },
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {card.displayValue}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                          fontSize: { xs: "0.6875rem", sm: "0.75rem" },
                          fontWeight: 500,
                          lineHeight: 1.4,
                        }}
                      >
                        {card.label}
                      </Typography>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Card>

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 2,
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            px: 2,
            minHeight: 44,
            "& .MuiTab-root": {
              minHeight: 44,
              textTransform: "none",
              fontWeight: 500,
            },
          }}
        >
          <Tab
            label={t("recruitment.reports.tabVacancies")}
            value="vacancies"
          />
          <Tab
            label={t("recruitment.reports.tabCandidates")}
            value="candidates"
          />
          <Tab
            label={t("recruitment.reports.tabApplications")}
            value="applications"
          />
          <Tab
            label={t("recruitment.reports.tabInterviews")}
            value="interviews"
          />
          <Tab label={t("recruitment.reports.tabOffers")} value="offers" />
          <Tab label={t("recruitment.reports.tabHiring")} value="hiring" />
        </Tabs>
      </Card>

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          mb: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            p: 2.5,
            borderBottom: hasActiveFilters ? 1 : 0,
            borderColor: "divider",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <TextField
            size="small"
            type="date"
            label={t("recruitment.reports.dateFrom")}
            value={draft.dateFrom}
            onChange={(e) =>
              setDraft((p) => ({ ...p, dateFrom: e.target.value }))
            }
            sx={{ minWidth: 150 }}
            slotProps={{ inputLabel: { shrink: true } }}
            error={Boolean(dateError)}
          />
          <TextField
            size="small"
            type="date"
            label={t("recruitment.reports.dateTo")}
            value={draft.dateTo}
            onChange={(e) =>
              setDraft((p) => ({ ...p, dateTo: e.target.value }))
            }
            sx={{ minWidth: 150 }}
            slotProps={{ inputLabel: { shrink: true } }}
            error={Boolean(dateError)}
            helperText={dateError ?? undefined}
          />

          {showDepartment && (
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>{t("employee.department")}</InputLabel>
              <Select
                value={draft.departmentId}
                label={t("employee.department")}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, departmentId: e.target.value }))
                }
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">{t("common.all")}</MenuItem>
                {departments.map((dept) => (
                  <MenuItem key={dept.value} value={dept.value}>
                    {dept.text}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {showStatusFilter && (
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>{statusLabel}</InputLabel>
              <Select
                value={draft.statusFilter}
                label={statusLabel}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, statusFilter: e.target.value }))
                }
                sx={{ backgroundColor: "background.default" }}
              >
                <MenuItem value="">{allStatusesLabel}</MenuItem>
                {statusOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {t(opt.labelKey)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {showSearch && (
            <TextField
              size="small"
              label={t("common.search")}
              value={draft.search}
              onChange={(e) =>
                setDraft((p) => ({ ...p, search: e.target.value }))
              }
              sx={{ minWidth: 160 }}
            />
          )}

          {isSortable && (
            <>
              <FormControl size="small" sx={{ minWidth: 130 }}>
                <InputLabel>{t("recruitment.reports.sortBy")}</InputLabel>
                <Select
                  value={draft.sortBy}
                  label={t("recruitment.reports.sortBy")}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, sortBy: e.target.value }))
                  }
                  sx={{ backgroundColor: "background.default" }}
                >
                  {SORT_OPTIONS[activeTab as SortableReport].map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {t(opt.labelKey)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>
                  {t("recruitment.reports.sortDirection")}
                </InputLabel>
                <Select
                  value={draft.sortDescending ? "desc" : "asc"}
                  label={t("recruitment.reports.sortDirection")}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      sortDescending: e.target.value === "desc",
                    }))
                  }
                  sx={{ backgroundColor: "background.default" }}
                >
                  <MenuItem value="asc">
                    {t("recruitment.reports.ascending")}
                  </MenuItem>
                  <MenuItem value="desc">
                    {t("recruitment.reports.descending")}
                  </MenuItem>
                </Select>
              </FormControl>
            </>
          )}

          <Box sx={{ display: "flex", gap: 1, ml: { xs: 0, sm: "auto" } }}>
            <Button
              variant="outlined"
              size="small"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("common.clear")}
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={handleApplyFilters}
              startIcon={<Search />}
            >
              {t("recruitment.reports.apply")}
            </Button>
          </Box>
        </Box>

        {hasActiveFilters && (
          <Box
            sx={{ px: 2.5, py: 1, display: "flex", gap: 1, flexWrap: "wrap" }}
          >
            {applied.dateFrom && (
              <Chip
                size="small"
                label={`${t("recruitment.reports.dateFrom")}: ${applied.dateFrom}`}
                onDelete={() => {
                  setDraft((p) => ({ ...p, dateFrom: "" }));
                  setApplied((p) => ({ ...p, dateFrom: "" }));
                }}
              />
            )}
            {applied.dateTo && (
              <Chip
                size="small"
                label={`${t("recruitment.reports.dateTo")}: ${applied.dateTo}`}
                onDelete={() => {
                  setDraft((p) => ({ ...p, dateTo: "" }));
                  setApplied((p) => ({ ...p, dateTo: "" }));
                }}
              />
            )}
            {applied.departmentId && (
              <Chip
                size="small"
                label={`${t("employee.department")}: ${
                  departments.find((d) => d.value === applied.departmentId)
                    ?.text ?? applied.departmentId
                }`}
                onDelete={() => {
                  setDraft((p) => ({ ...p, departmentId: "" }));
                  setApplied((p) => ({ ...p, departmentId: "" }));
                }}
              />
            )}
            {applied.statusFilter && (
              <Chip
                size="small"
                label={`${statusLabel}: ${
                  statusOptions.find(
                    (o) => String(o.value) === applied.statusFilter,
                  )
                    ? t(
                        statusOptions.find(
                          (o) => String(o.value) === applied.statusFilter,
                        )!.labelKey,
                      )
                    : applied.statusFilter
                }`}
                onDelete={() => {
                  setDraft((p) => ({ ...p, statusFilter: "" }));
                  setApplied((p) => ({ ...p, statusFilter: "" }));
                }}
              />
            )}
            {applied.search && (
              <Chip
                size="small"
                label={`${t("common.search")}: ${applied.search}`}
                onDelete={() => {
                  setDraft((p) => ({ ...p, search: "" }));
                  setApplied((p) => ({ ...p, search: "" }));
                }}
              />
            )}
          </Box>
        )}
      </Card>

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        {isLoading && <LoadingSkeleton rows={5} columns={skeletonColumns} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={errorObj?.message ?? t("recruitment.reports.loadError")}
            />
          </Box>
        )}

        {showEmpty && (
          <EmptyState
            icon={<Assessment sx={{ fontSize: "3rem" }} />}
            title={t("recruitment.reports.noData")}
            description={t("recruitment.reports.noDataDescription")}
          />
        )}

        {!isLoading && !isError && !showEmpty && (
          <>
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 700, sm: minWidthByTab[activeTab] } }}
              >
                <TableHead>{renderTableHead()}</TableHead>
                <TableBody>{renderTableBody()}</TableBody>
              </Table>
            </TableContainer>
            {activeTab !== "applications" && (
              <TablePagination
                component="div"
                count={totalCount}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={pageSize}
                onRowsPerPageChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(0);
                }}
                rowsPerPageOptions={[10, 20, 50, 100]}
                sx={{ borderTop: 1, borderColor: "divider" }}
              />
            )}
          </>
        )}
      </Card>
    </Box>
  );
}

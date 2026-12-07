import { useState } from "react";
import FileDownload from "@mui/icons-material/FileDownload";
import EmojiEvents from "@mui/icons-material/EmojiEvents";
import Warning from "@mui/icons-material/Warning";
import {
  Alert,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";

import { hasPermission, permissions } from "../../../app/authorization";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { EmptyState, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { EvaluationRankingType } from "../types/employeeEvaluation.types";
import { TopLowChart } from "./TopLowChart";
import { TopLowEmployeeDialog } from "./TopLowEmployeeDialog";
import { TopLowList } from "./TopLowList";
import { useTopLowRanking } from "./hooks";
import {
  extractRankingErrorMessage,
  resolveExportErrorMessage,
} from "./topLowErrors";
import { downloadTopLowExcel } from "./topLowExport";
import { useTopLowTranslation } from "./topLowTranslations";
import type {
  TopLowExportKind,
  TopLowFilterParams,
  TopLowRankingItem,
  TopLowReportProps,
  TopLowView,
} from "./types";

const COUNT_OPTIONS = Array.from({ length: 20 }, (_, index) => index + 1);

interface RankingSectionProps {
  title: string;
  variant: "top" | "low";
  query: ReturnType<typeof useTopLowRanking>;
  onOpenItem: (item: TopLowRankingItem) => void;
}

function RankingSection({
  title,
  variant,
  query,
  onOpenItem,
}: RankingSectionProps) {
  const { t } = useTopLowTranslation();

  if (query.isLoading) {
    return (
      <SectionCard title={title} titleComponent="h2">
        <Stack spacing={1} aria-label={t("loading")} aria-busy="true">
          <Skeleton variant="rounded" height={40} />
          <Skeleton variant="rounded" height={40} />
          <Skeleton variant="rounded" height={40} />
          <Skeleton variant="rounded" height={200} />
        </Stack>
      </SectionCard>
    );
  }

  if (query.isError) {
    return (
      <SectionCard title={title} titleComponent="h2">
        <Alert severity="error" role="alert">
          {extractRankingErrorMessage(query.error, t)}
        </Alert>
      </SectionCard>
    );
  }

  const result = query.data;
  if (!result) {
    return (
      <SectionCard title={title} titleComponent="h2">
        <Alert severity="error" role="alert">
          {t("error.generic")}
        </Alert>
      </SectionCard>
    );
  }
  if (!result.success) {
    return (
      <SectionCard title={title} titleComponent="h2">
        <Alert severity="error" role="alert">
          {result.message || t("error.generic")}
        </Alert>
      </SectionCard>
    );
  }

  const rows = result.data ?? [];
  if (rows.length === 0) {
    return (
      <SectionCard title={title} titleComponent="h2">
        <EmptyState title={t("empty")} titleComponent="h3" />
      </SectionCard>
    );
  }

  return (
    <SectionCard title={title} titleComponent="h2">
      <Stack spacing={3}>
        <TopLowList rows={rows} label={title} />
        <TopLowChart
          rows={rows}
          title={title}
          variant={variant}
          onOpenItem={onOpenItem}
        />
      </Stack>
    </SectionCard>
  );
}

export default function TopLowReport({
  appliedPeriod,
  appliedDepartmentId,
}: TopLowReportProps) {
  const { t, language } = useTopLowTranslation();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const [count, setCount] = useState(5);
  const [view, setView] = useState<TopLowView>("both");
  const [selectedItem, setSelectedItem] = useState<TopLowRankingItem | null>(
    null,
  );
  const [exporting, setExporting] = useState<TopLowExportKind | null>(null);

  const canExport = hasPermission(
    currentUser?.permissions,
    permissions.employeeEvaluation.export,
  );

  const filterParams: TopLowFilterParams | null = appliedPeriod
    ? {
        period: appliedPeriod.period,
        year: appliedPeriod.year,
        month: appliedPeriod.month,
        quarter: appliedPeriod.quarter,
        halfYear: appliedPeriod.halfYear,
        departmentId: appliedDepartmentId ?? undefined,
        count,
      }
    : null;

  const showTop = view === "both" || view === "top";
  const showLow = view === "both" || view === "low";

  const topQuery = useTopLowRanking(
    filterParams && showTop
      ? { ...filterParams, type: EvaluationRankingType.Top }
      : null,
  );
  const lowQuery = useTopLowRanking(
    filterParams && showLow
      ? { ...filterParams, type: EvaluationRankingType.Low }
      : null,
  );

  async function handleExport(kind: TopLowExportKind) {
    if (!filterParams) {
      return;
    }
    setExporting(kind);
    try {
      const filename = await downloadTopLowExcel(kind, filterParams, language);
      showSuccess(t("exportSuccess", { filename }));
    } catch (error) {
      showError(await resolveExportErrorMessage(error, t));
    } finally {
      setExporting(null);
    }
  }

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        sx={{
          mb: 3,
          justifyContent: "space-between",
          alignItems: { xs: "stretch", md: "center" },
        }}
      >
        <RadioGroup
          row
          value={view === "both" ? "" : view}
          onChange={(event) => {
            setView(event.target.value as TopLowView);
            setSelectedItem(null);
          }}
          aria-label={t("view.groupLabel")}
        >
          <FormControlLabel
            value="top"
            control={<Radio />}
            label={
              <Box
                component="span"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.75,
                }}
              >
                <EmojiEvents fontSize="small" color="warning" />
                <Typography component="span" variant="body2">
                  {t("view.top")}
                </Typography>
              </Box>
            }
          />
          <FormControlLabel
            value="low"
            control={<Radio />}
            label={
              <Box
                component="span"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.75,
                }}
              >
                <Warning fontSize="small" color="error" />
                <Typography component="span" variant="body2">
                  {t("view.low")}
                </Typography>
              </Box>
            }
          />
        </RadioGroup>

        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <FormControl size="small" sx={{ minWidth: 96 }}>
            <InputLabel id="toplow-count-label">{t("count.label")}</InputLabel>
            <Select
              labelId="toplow-count-label"
              value={count}
              label={t("count.label")}
              onChange={(event) => setCount(Number(event.target.value))}
              aria-label={t("count.label")}
            >
              {COUNT_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {canExport && (
            <>
              {(view === "both" || view === "top") && (
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<FileDownload />}
                  disabled={exporting !== null || !filterParams}
                  onClick={() => handleExport("top")}
                >
                  {exporting === "top"
                    ? t("exportButtons.exporting")
                    : t("exportButtons.top")}
                </Button>
              )}
              {(view === "both" || view === "low") && (
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<FileDownload />}
                  disabled={exporting !== null || !filterParams}
                  onClick={() => handleExport("low")}
                >
                  {exporting === "low"
                    ? t("exportButtons.exporting")
                    : t("exportButtons.low")}
                </Button>
              )}
              {view === "both" && (
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<FileDownload />}
                  disabled={exporting !== null || !filterParams}
                  onClick={() => handleExport("combined")}
                >
                  {exporting === "combined"
                    ? t("exportButtons.exporting")
                    : t("exportButtons.combined")}
                </Button>
              )}
            </>
          )}
        </Stack>
      </Stack>

      {filterParams === null ? (
        <EmptyState title={t("noPeriod")} />
      ) : (
        <Stack spacing={3}>
          {showTop && (
            <RankingSection
              title={t("titles.top")}
              variant="top"
              query={topQuery}
              onOpenItem={setSelectedItem}
            />
          )}
          {showLow && (
            <RankingSection
              title={t("titles.low")}
              variant="low"
              query={lowQuery}
              onOpenItem={setSelectedItem}
            />
          )}
        </Stack>
      )}

      <TopLowEmployeeDialog
        item={selectedItem}
        period={appliedPeriod}
        onClose={() => setSelectedItem(null)}
      />
    </Box>
  );
}

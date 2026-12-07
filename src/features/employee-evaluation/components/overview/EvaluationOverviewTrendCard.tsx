import { useMemo } from "react";
import type { JSX } from "react";

import {
  Alert,
  Box,
  Button,
  Skeleton,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { lighten } from "@mui/material/styles";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useTranslation } from "../../../../app/i18n";
import { EmptyState, PageError, SectionCard } from "../../../../components";
import { useTrendTranslation } from "../../trendTranslations";
import type { TrendPointDto } from "../../types/overviewTrend.types";

const visuallyHiddenSx = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

const CHART_HEIGHT = 280;

export interface EvaluationOverviewTrendCardProps {
  loading: boolean;
  forbidden: boolean;
  error: boolean;
  data: TrendPointDto[] | null;
  onRetry: () => void;
}

interface TrendChartRow {
  month: number;
  periodLabel: string;
  [key: string]: string | number | null;
}

interface TrendSeries {
  id: number;
  name: string;
  deleted: boolean;
}

interface TrendTooltipEntry {
  dataKey?: string | number;
  name?: string | number;
  value?: number | string | null;
  payload?: TrendChartRow;
}

interface TrendTooltipProps {
  t: (key: string, params?: Record<string, string>) => string;
  active?: boolean;
  label?: string | number;
  payload?: TrendTooltipEntry[];
}

// Called directly by recharts (not as a React component) — keep it hook-free.
function TrendTooltip({ t, active, label, payload }: TrendTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <Box
      sx={{
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        px: 1.5,
        py: 1,
        boxShadow: 2,
      }}
    >
      <Typography
        variant="caption"
        sx={{ color: "text.secondary", display: "block" }}
      >
        {String(label ?? "")}
      </Typography>
      {payload.map((entry) => {
        const dataKey = String(entry.dataKey ?? "");
        const templateId = Number(dataKey.replace(/^avg_/, ""));
        const row = entry.payload;
        const average = row?.[dataKey];
        const count = row?.[`cnt_${templateId}`];

        return (
          <Box key={dataKey}>
            <Typography variant="body2">{entry.name}</Typography>
            <Typography variant="caption" sx={{ display: "block" }}>
              {t("trend.averageLabel")}:{" "}
              {average === null || average === undefined
                ? t("trend.scoreUnavailable")
                : String(average)}
              {" · "}
              {t("trend.countLabel")}:{" "}
              {count === null || count === undefined
                ? t("trend.scoreUnavailable")
                : String(count)}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}

export function EvaluationOverviewTrendCard({
  loading,
  forbidden,
  error,
  data,
  onRetry,
}: EvaluationOverviewTrendCardProps): JSX.Element {
  const { t } = useTrendTranslation();
  const { t: tShared } = useTranslation();
  const theme = useTheme();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const hasData = data !== null && data.length > 0;

  const announcement = loading
    ? t("trend.loading")
    : forbidden
      ? t("trend.forbiddenTitle")
      : error
        ? t("trend.errorTitle")
        : hasData
          ? ""
          : t("trend.emptyTitle");

  const { templates, rows } = useMemo(() => {
    if (!hasData || !data) {
      return {
        templates: [] as TrendSeries[],
        rows: [] as TrendChartRow[],
      };
    }

    const templateMap = new Map<number, TrendSeries>();
    const bucketMap = new Map<number, string>();

    for (const point of data) {
      if (!templateMap.has(point.templateId)) {
        templateMap.set(point.templateId, {
          id: point.templateId,
          name:
            point.templateName ??
            t("trend.templateFallback", { id: String(point.templateId) }),
          deleted: point.templateIsDeleted,
        });
      }
      if (!bucketMap.has(point.month)) {
        bucketMap.set(point.month, point.periodLabel);
      }
    }

    const series = [...templateMap.values()].sort((a, b) => a.id - b.id);
    const months = [...bucketMap.keys()].sort((a, b) => a - b);

    const chartRows: TrendChartRow[] = months.map((month) => {
      const row: TrendChartRow = {
        month,
        periodLabel: bucketMap.get(month) ?? String(month),
      };
      for (const s of series) {
        const point = data.find(
          (p) => p.month === month && p.templateId === s.id,
        );
        row[`avg_${s.id}`] = point ? point.averageScore : null;
        row[`cnt_${s.id}`] = point ? point.evaluatedCount : null;
      }
      return row;
    });

    return {
      templates: series,
      rows: chartRows,
    };
  }, [data, hasData, t]);

  const seriesColors = useMemo(() => {
    const isDark = theme.palette.mode === "dark";
    const accent = (main: string) => (isDark ? lighten(main, 0.3) : main);
    return [
      accent(theme.palette.primary.main),
      accent(theme.palette.secondary.main),
      accent(theme.palette.info.main),
      accent(theme.palette.success.main),
      accent(theme.palette.warning.main),
    ];
  }, [theme]);

  const colorFor = (index: number): string =>
    seriesColors[index % seriesColors.length];

  const tableRows = useMemo(() => {
    if (!data) {
      return [];
    }
    return [...data].sort(
      (a, b) =>
        a.month - b.month ||
        a.templateId - b.templateId ||
        a.periodLabel.localeCompare(b.periodLabel),
    );
  }, [data]);

  return (
    <SectionCard
      titleComponent="h2"
      title={t("trend.sectionTitle")}
      subtitle={t("trend.sectionSubtitle")}
    >
      <Box role="status" aria-live="polite" sx={visuallyHiddenSx}>
        {announcement}
      </Box>
      <Box aria-busy={loading}>
        {loading ? (
          <Box>
            <Skeleton variant="rounded" height={24} sx={{ mb: 1.5 }} />
            <Skeleton variant="rounded" height={CHART_HEIGHT} />
          </Box>
        ) : forbidden ? (
          <PageError message={t("trend.forbiddenTitle")} />
        ) : error && !data ? (
          <PageError
            message={t("trend.errorTitle")}
            action={
              <Button variant="outlined" size="small" onClick={onRetry}>
                {tShared("common.retry")}
              </Button>
            }
          />
        ) : hasData ? (
          <>
            {error && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
                action={
                  <Button size="small" onClick={onRetry}>
                    {tShared("common.retry")}
                  </Button>
                }
              >
                {t("trend.errorTitle")}
              </Alert>
            )}
            <Box
              role="img"
              aria-label={t("trend.chartAria")}
              sx={{ width: "100%" }}
            >
              <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
                <LineChart
                  data={rows}
                  margin={{ top: 8, right: 16, bottom: 8, left: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme.palette.divider}
                  />
                  <XAxis
                    dataKey="periodLabel"
                    tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
                    width={40}
                  />
                  <Tooltip content={<TrendTooltip t={t} />} />
                  {templates.map((s, index) => (
                    <Line
                      key={s.id}
                      type="monotone"
                      dataKey={`avg_${s.id}`}
                      name={s.name}
                      stroke={colorFor(index)}
                      strokeWidth={2}
                      dot={{ r: 2.5 }}
                      connectNulls={false}
                      isAnimationActive={!reduceMotion}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </Box>
            <Box
              component="ul"
              aria-label={t("trend.templateLabel")}
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1.5,
                listStyle: "none",
                m: 0,
                p: 0,
                mt: 1,
              }}
            >
              {templates.map((s, index) => (
                <Box
                  component="li"
                  key={s.id}
                  sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{
                      width: 12,
                      height: 3,
                      borderRadius: 1.5,
                      bgcolor: colorFor(index),
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      color: s.deleted ? "text.secondary" : "text.primary",
                    }}
                  >
                    {s.name}
                  </Typography>
                </Box>
              ))}
            </Box>
            <Box sx={visuallyHiddenSx}>
              <table>
                <caption>{t("trend.tableCaption")}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t("trend.periodLabel")}</th>
                    <th scope="col">{t("trend.templateLabel")}</th>
                    <th scope="col">{t("trend.averageLabel")}</th>
                    <th scope="col">{t("trend.countLabel")}</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((point) => (
                    <tr key={`${point.month}-${point.templateId}`}>
                      <th scope="row">{point.periodLabel}</th>
                      <td>
                        {point.templateName ??
                          t("trend.templateFallback", {
                            id: String(point.templateId),
                          })}
                      </td>
                      <td>
                        {point.averageScore === null
                          ? t("trend.scoreUnavailable")
                          : String(point.averageScore)}
                      </td>
                      <td>{String(point.evaluatedCount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>
          </>
        ) : (
          <EmptyState
            title={t("trend.emptyTitle")}
            titleComponent="h3"
            description={t("trend.emptyDescription")}
          />
        )}
      </Box>
    </SectionCard>
  );
}

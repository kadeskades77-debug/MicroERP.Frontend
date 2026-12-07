type DashboardLanguage = "en" | "ar";

/**
 * Single Dashboard convention for rate/share percentages:
 * whole numbers (attendance rate, leave usage, department share,
 * recruitment conversion). Sub-unit precision is kept only for
 * change deltas such as the workforce trend indicator.
 */
export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function formatCompactNumber(
  value: number,
  language: DashboardLanguage,
): string {
  return new Intl.NumberFormat(
    language === "ar" ? "ar-EG-u-nu-latn" : "en-US",
    {
      notation: "compact",
      maximumFractionDigits: 0,
    },
  ).format(value);
}

export function formatScore(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "\u2014";
  }
  return value.toFixed(1);
}

type RecruitmentLanguage = "en" | "ar";

function resolveLocale(language: RecruitmentLanguage): string {
  return language === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
}

function resolveNumberLocale(language: RecruitmentLanguage): string {
  return language === "ar" ? "ar-EG-u-nu-latn" : "en-US";
}

function parseDate(value: string): Date | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatRecruitmentDate(
  value: string | null | undefined,
  language: RecruitmentLanguage,
): string {
  if (!value) return "—";

  const date = parseDate(value);
  if (!date) return "—";

  return date.toLocaleDateString(resolveLocale(language), {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export function formatRecruitmentDateTime(
  value: string | null | undefined,
  language: RecruitmentLanguage,
): string {
  if (!value) return "—";

  const date = parseDate(value);
  if (!date) return "—";

  return date.toLocaleString(resolveLocale(language), {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatRecruitmentNumber(
  value: number | null | undefined,
  language: RecruitmentLanguage,
): string {
  if (value == null || Number.isNaN(value)) return "—";

  return value.toLocaleString(resolveNumberLocale(language));
}

export function formatRecruitmentCurrency(
  value: number | null | undefined,
  language: RecruitmentLanguage,
): string {
  if (value == null || Number.isNaN(value)) return "—";

  return value.toLocaleString(resolveNumberLocale(language), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Backend `ApplicationToHireConversionRate` is already expressed as a
 * percentage (0–100), rounded to 2 decimals. Do not multiply by 100.
 */
export function formatRecruitmentPercent(
  value: number | null | undefined,
  language: RecruitmentLanguage,
): string {
  if (value == null || Number.isNaN(value)) return "—";

  return `${value.toLocaleString(resolveNumberLocale(language), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })}%`;
}

/**
 * Global presentation formatting (Global-06 / audit finding B11).
 *
 * Every helper pins an explicit locale so output no longer depends on the
 * browser/user default locale:
 *
 *   numbers  en -> "en-US"           ar -> "ar-EG-u-nu-latn"
 *   dates    en -> "en-GB"           ar -> "ar-EG-u-nu-latn"
 *
 * `-u-nu-latn` keeps Latin digits in Arabic UI, matching the convention
 * already used by `features/recruitment/utils/format.ts` and the dashboard
 * formatters. Date ordering follows the existing explicit formatters
 * (`en-GB` / `ar-EG`, i.e. day-month-year).
 *
 * The language is resolved from the persisted `appLanguage` key (same key,
 * same validation and same default as `AppSettingsProvider`,
 * `authStore` and `loginSchema`). The key is written before React
 * re-renders on a language switch, so callers always format with the
 * language that is about to be displayed. Because the value is read far more
 * often than it changes (per cell, per render), it is cached and invalidated
 * by `AppSettingsProvider.setLanguage` and by cross-tab `storage` events;
 * `Intl` instances are cached per locale + options for the same reason.
 *
 * Presentation only: these helpers never change values, precision,
 * currency semantics, calendar semantics or timezone semantics.
 */

type FormatLanguage = "en" | "ar";

const LANGUAGE_KEY = "appLanguage";

const NUMBER_LOCALES: Record<FormatLanguage, string> = {
  en: "en-US",
  ar: "ar-EG-u-nu-latn",
};

const DATE_LOCALES: Record<FormatLanguage, string> = {
  en: "en-GB",
  ar: "ar-EG-u-nu-latn",
};

let cachedLanguage: FormatLanguage | null = null;

function resolveLanguage(): FormatLanguage {
  if (cachedLanguage !== null) {
    return cachedLanguage;
  }

  let stored: string | null = null;

  try {
    stored = localStorage.getItem(LANGUAGE_KEY);
  } catch {
    /* storage unavailable: fall back to default */
  }

  cachedLanguage = stored === "ar" || stored === "en" ? stored : "en";

  return cachedLanguage;
}

/**
 * Drops the cached language so the next call re-reads storage.
 *
 * The key is written by `AppSettingsProvider.setLanguage` in this tab, and
 * the `storage` listener below covers writes from other tabs; without one of
 * those invalidations the cache would keep formatting in the previous
 * language after a switch.
 */
export function invalidateFormatLanguage(): void {
  cachedLanguage = null;
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === null || event.key === LANGUAGE_KEY) {
      invalidateFormatLanguage();
    }
  });
}

/**
 * `Intl.NumberFormat` / `Intl.DateTimeFormat` construction dominates the
 * cost of formatting large tables, so instances are reused per
 * locale + options combination. Keyed by locale, so switching language never
 * returns a formatter built for the previous locale. Returns `null` when the
 * options cannot be serialized, in which case the caller bypasses the cache.
 */
function optionsKey(options?: object): string | null {
  if (options === undefined) {
    return "";
  }

  try {
    return JSON.stringify(options);
  } catch {
    return null;
  }
}

const numberFormatters = new Map<string, Intl.NumberFormat>();
const dateFormatters = new Map<string, Intl.DateTimeFormat>();

function numberFormatter(options?: Intl.NumberFormatOptions): Intl.NumberFormat | null {
  const key = optionsKey(options);

  if (key === null) {
    return null;
  }

  const cacheKey = `${numberLocale()}|${key}`;
  let formatter = numberFormatters.get(cacheKey);

  if (!formatter) {
    formatter = new Intl.NumberFormat(numberLocale(), options);
    numberFormatters.set(cacheKey, formatter);
  }

  return formatter;
}

function dateFormatter(options?: Intl.DateTimeFormatOptions): Intl.DateTimeFormat | null {
  const key = optionsKey(options);

  if (key === null) {
    return null;
  }

  const cacheKey = `${dateLocale()}|${key}`;
  let formatter = dateFormatters.get(cacheKey);

  if (!formatter) {
    formatter = new Intl.DateTimeFormat(dateLocale(), options);
    dateFormatters.set(cacheKey, formatter);
  }

  return formatter;
}

function numberLocale(): string {
  return NUMBER_LOCALES[resolveLanguage()];
}

function dateLocale(): string {
  return DATE_LOCALES[resolveLanguage()];
}

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Calendar-date safe parsing: `new Date("YYYY-MM-DD")` is parsed as UTC
 * midnight, which renders the previous day in any timezone behind UTC.
 * Date-only values are therefore built from local calendar components;
 * timestamps keep their existing instant/timezone behaviour.
 */
function toDate(value: string | number | Date): Date {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value === "string") {
    const match = DATE_ONLY_PATTERN.exec(value);

    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);

      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        return new Date(year, month - 1, day);
      }
    }
  }

  return new Date(value);
}

export function formatNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  const formatter = numberFormatter(options);

  return formatter
    ? formatter.format(value)
    : value.toLocaleString(numberLocale(), options);
}

/** Fixed-precision grouped number (payroll/money style presentation). */
export function formatDecimal(
  value: number,
  fractionDigits = 2,
): string {
  return formatNumber(value, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

export function formatDate(
  value: string | number | Date,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = toDate(value);
  const formatter = dateFormatter(options);

  return formatter
    ? formatter.format(date)
    : date.toLocaleDateString(dateLocale(), options);
}

export function formatDateTime(
  value: string | number | Date,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = toDate(value);
  const formatter = dateFormatter(options);

  return formatter
    ? formatter.format(date)
    : date.toLocaleString(dateLocale(), options);
}

export function formatTime(
  value: string | number | Date,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = toDate(value);
  const formatter = dateFormatter(options);

  return formatter
    ? formatter.format(date)
    : date.toLocaleTimeString(dateLocale(), options);
}

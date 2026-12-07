export interface SafeReturnOptions {
  allowPrefix?: string;
}

const FALLBACK = "/dashboard";

const RAW_UNSAFE = /[\\\s\u0000-\u001f\u007f]/;
const DECODED_UNSAFE = /[\\\u0000-\u001f\u007f]/;
const ENCODED_DANGER = /%(2f|5c|00|0d|0a|09)/i;

function hasDotSegments(path: string): boolean {
  const pathOnly = path.split(/[?#]/, 1)[0];
  return pathOnly
    .split("/")
    .some((segment) => segment === "." || segment === "..");
}

function isUnsafe(raw: string): boolean {
  if (raw.length === 0) return true;
  if (RAW_UNSAFE.test(raw)) return true;
  if (raw.includes("://")) return true;
  if (!raw.startsWith("/") || raw.startsWith("//")) return true;

  const lower = raw.toLowerCase();
  if (ENCODED_DANGER.test(lower)) return true;

  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return true;
  }

  if (decoded !== raw) {
    if (DECODED_UNSAFE.test(decoded)) return true;
    if (decoded.includes("://")) return true;
    if (!decoded.startsWith("/") || decoded.startsWith("//")) return true;
  }

  if (hasDotSegments(decoded)) return true;

  return false;
}

export function resolveSafeReturnPath(
  raw: string | null | undefined,
  options?: SafeReturnOptions
): string {
  if (typeof raw !== "string" || raw.length === 0) {
    return FALLBACK;
  }

  if (isUnsafe(raw)) {
    return FALLBACK;
  }

  const allowPrefix = options?.allowPrefix;
  if (typeof allowPrefix === "string" && allowPrefix.length > 0) {
    const prefix = allowPrefix.endsWith("/")
      ? allowPrefix.slice(0, -1)
      : allowPrefix;
    const withinPrefix =
      raw === prefix ||
      raw.startsWith(`${prefix}/`) ||
      raw.startsWith(`${prefix}?`) ||
      raw.startsWith(`${prefix}#`);
    if (!withinPrefix) {
      return FALLBACK;
    }
  }

  return raw;
}

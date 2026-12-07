/**
 * Mirrors the Backend `SensitiveValueMasker` contract so management-surface
 * raw values are never rendered in full. Self-service responses already carry
 * masked fields and must not be re-masked.
 */
export function maskSensitiveValue(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }

  if (value.length <= 4) {
    return "*".repeat(value.length);
  }

  return `${"*".repeat(value.length - 4)}${value.slice(-4)}`;
}

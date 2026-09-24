/** Convert an ISO date/datetime string to an `input[type=date]` value (yyyy-MM-dd). */
export function toDateInputValue(
  value: string | null | undefined,
): string {
  if (!value) return "";
  return value.slice(0, 10);
}

/** Convert an ISO datetime string to an `input[type=datetime-local]` value. */
export function toDateTimeInputValue(
  value: string | null | undefined,
): string {
  if (!value) return "";
  return value.slice(0, 16);
}

/** Today's date as yyyy-MM-dd for `min` attributes. */
export function todayInputValue(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

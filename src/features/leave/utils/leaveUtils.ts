export function getStatusVariant(
  statusId: number,
): "active" | "warning" | "danger" | "info" | "default" {
  if (statusId === 2) return "active";
  if (statusId === 1) return "warning";
  if (statusId === 3) return "danger";
  if (statusId === 4) return "default";
  return "info";
}

export function getUsageColor(
  percentage: number,
): "success" | "warning" | "error" {
  if (percentage >= 80) return "error";
  if (percentage >= 50) return "warning";
  return "success";
}

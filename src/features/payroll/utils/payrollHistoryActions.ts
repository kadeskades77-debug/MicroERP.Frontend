export const PAYROLL_ACTIONS = [
  "Generate Payroll",
  "Regenerate Payroll",
  "Approve Payroll",
  "Approve Payroll Period",
  "Pay Payroll",
  "Pay Payroll Period",
  "Close",
  "Update",
  "Delete",
  "Create",
  "Deactivate",
  "Cancel",
  "Suspend",
  "Resume",
];

export function getActionColor(action: string): "success" | "error" | "primary" | "warning" | "info" | "default" {
  if (action === "Regenerate Payroll") return "info";
  if (action.includes("Generate")) return "info";
  if (action.includes("Approve")) return "success";
  if (action.includes("Pay") && !action.includes("Payroll Period")) return "warning";
  if (action === "Close") return "error";
  if (action === "Create") return "success";
  if (action === "Update") return "primary";
  if (action === "Delete") return "error";
  if (action === "Deactivate") return "error";
  if (action === "Cancel") return "error";
  if (action === "Suspend") return "warning";
  if (action === "Resume") return "success";
  return "default";
}

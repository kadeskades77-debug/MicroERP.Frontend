import { Chip, type ChipProps } from "@mui/material";

type BadgeVariant = "active" | "warning" | "danger" | "info" | "default" | "success";

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: ChipProps["size"];
}

const VARIANT_STYLES: Record<BadgeVariant, { color: ChipProps["color"] }> = {
  active: { color: "success" },
  success: { color: "success" },
  warning: { color: "warning" },
  danger: { color: "error" },
  info: { color: "info" },
  default: { color: "default" },
};

export function StatusBadge({
  label,
  variant = "default",
  size = "small",
}: StatusBadgeProps) {
  const style = VARIANT_STYLES[variant];

  return (
    <Chip
      label={label}
      color={style.color}
      size={size}
      sx={{
        fontWeight: 500,
        fontSize: "0.75rem",
        height: 24,
      }}
    />
  );
}

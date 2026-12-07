import { Chip, type ChipProps } from "@mui/material";

import { componentTokens } from "../app/theme/tokens";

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
        fontWeight: componentTokens.badge.fontWeight,
        fontSize: `${componentTokens.badge.fontSize}px`,
        borderRadius: `${componentTokens.badge.radius}px`,
        height: 24,
      }}
    />
  );
}

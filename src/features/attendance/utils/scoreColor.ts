import { lighten } from "@mui/material/styles";

import { semantic } from "../../../app/theme/tokens";

function tone(color: string, isDark: boolean): string {
  return isDark ? lighten(color, 0.3) : color;
}

export function getScoreColor(score: number, isDark: boolean): string {
  if (score >= 90) return tone(semantic.status.success, isDark);
  if (score >= 75) return tone(semantic.status.info, isDark);
  if (score >= 60) return tone(semantic.status.warning, isDark);
  return tone(semantic.status.error, isDark);
}

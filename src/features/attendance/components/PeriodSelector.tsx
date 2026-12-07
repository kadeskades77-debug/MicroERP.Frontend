import { Box, FormControl, MenuItem, Select } from "@mui/material";

import { useTranslation } from "../../../app/i18n";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const MONTH_KEYS = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
] as const;

interface PeriodSelectorProps {
  year: number;
  month: number;
  yearOptions: number[];
  onYearChange: (y: number) => void;
  onMonthChange: (m: number) => void;
}

export function PeriodSelector({
  year,
  month,
  yearOptions,
  onYearChange,
  onMonthChange,
}: PeriodSelectorProps) {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
      <FormControl size="small" sx={{ minWidth: 90 }}>
        <Select
          value={year}
          onChange={(e) => onYearChange(e.target.value as number)}
        >
          {yearOptions.map((y) => (
            <MenuItem key={y} value={y}>
              {y}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <Select
          value={month}
          onChange={(e) => onMonthChange(e.target.value as number)}
        >
          {MONTHS.map((m) => (
            <MenuItem key={m} value={m}>
              {t(`attendance.months.${MONTH_KEYS[m - 1]}`)}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}

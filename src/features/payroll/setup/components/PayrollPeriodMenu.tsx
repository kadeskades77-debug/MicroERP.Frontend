import CheckIcon from "@mui/icons-material/Check";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import {
  Box,
  Button,
  Divider,
  Menu,
  MenuItem,
  Typography,
  useTheme,
} from "@mui/material";
import { useMemo, useState } from "react";

import { useTranslation } from "../../../../app/i18n";
import type { PayrollPeriodDto } from "../../types/payroll.types";
import type { PeriodSelection } from "../../utils/periodSelection";
import {
  getAvailableYears,
  getPeriodsOfYear,
  getSelectionYear,
} from "../../utils/periodSelection";
import { MONTH_NAMES } from "../../utils/payrollUtils";

interface PayrollPeriodMenuProps {
  periods: readonly PayrollPeriodDto[];
  value: PeriodSelection | null;
  onChange: (selection: PeriodSelection) => void;
  disabled?: boolean;
}

function CheckSlot({ selected }: { selected: boolean }) {
  return (
    <CheckIcon
      fontSize="small"
      sx={{ opacity: selected ? 1 : 0, color: selected ? "primary.main" : undefined }}
    />
  );
}

/**
 * Three-level period selector for the Payroll Adjustments filter:
 *
 * 1. Root menu — periods of the current calendar year (newest first) plus an
 *    "All Periods" row that opens the years submenu.
 * 2. Years submenu — only years that actually have periods, newest first.
 * 3. Year submenu — "All Periods", "All Periods Closed", a divider, then the
 *    year's existing monthly periods (January → December). Missing months are
 *    never generated.
 *
 * All interaction is click/tap driven (no hover behaviour). MUI Menu
 * anchoring/origins are mirrored manually per direction following the TopBar
 * pattern because MUI does not auto-flip for RTL.
 */
export function PayrollPeriodMenu({
  periods,
  value,
  onChange,
  disabled = false,
}: PayrollPeriodMenuProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isRtl = theme.direction === "rtl";

  const [rootAnchor, setRootAnchor] = useState<HTMLElement | null>(null);
  const [yearsAnchor, setYearsAnchor] = useState<HTMLElement | null>(null);
  const [yearMenu, setYearMenu] = useState<{
    anchor: HTMLElement;
    year: number;
  } | null>(null);

  const currentYear = new Date().getFullYear();
  const years = useMemo(() => getAvailableYears(periods), [periods]);
  const selectionYear = getSelectionYear(value, periods);
  const showOlderYearNotice =
    selectionYear != null && selectionYear !== currentYear;

  // Server returns periods sorted Year desc → Month desc; filtering the
  // current year preserves newest-first order.
  const currentYearPeriods = useMemo(
    () => periods.filter((period) => period.year === currentYear),
    [periods, currentYear],
  );

  const selectedPeriod =
    value?.kind === "single"
      ? periods.find((period) => period.id === value.periodId)
      : undefined;

  let label = t("adjustment.filterPeriod");
  if (value?.kind === "single" && selectedPeriod) {
    const monthName = MONTH_NAMES[selectedPeriod.month - 1];
    label = monthName
      ? `${t(monthName)} ${selectedPeriod.year}`
      : `${selectedPeriod.month}/${selectedPeriod.year}`;
  } else if (value?.kind === "year") {
    label = t("adjustment.filterPeriodInYear", { year: String(value.year) });
  } else if (value?.kind === "closedYear") {
    label = t("adjustment.filterPeriodClosedInYear", {
      year: String(value.year),
    });
  }

  const closeAll = () => {
    setRootAnchor(null);
    setYearsAnchor(null);
    setYearMenu(null);
  };

  const handleSelect = (selection: PeriodSelection) => {
    onChange(selection);
    closeAll();
  };

  const openYears = (event: React.MouseEvent<HTMLElement>) => {
    setYearsAnchor(event.currentTarget);
  };

  const openYearMenu = (event: React.MouseEvent<HTMLElement>, year: number) => {
    setYearMenu({ anchor: event.currentTarget, year });
  };

  const closeYears = () => {
    setYearsAnchor(null);
    setYearMenu(null);
  };

  // Dropdown-style origins (trigger row), TopBar pattern.
  const dropdownOrigins = {
    transformOrigin: {
      horizontal: isRtl ? ("left" as const) : ("right" as const),
      vertical: "top" as const,
    },
    anchorOrigin: {
      horizontal: isRtl ? ("left" as const) : ("right" as const),
      vertical: "bottom" as const,
    },
  };

  // Cascading submenu origins: opens beside the parent row, mirrored in RTL.
  const subMenuOrigins = {
    transformOrigin: {
      horizontal: isRtl ? ("right" as const) : ("left" as const),
      vertical: "top" as const,
    },
    anchorOrigin: {
      horizontal: isRtl ? ("left" as const) : ("right" as const),
      vertical: "top" as const,
    },
  };

  return (
    <>
      <Button
        size="small"
        variant="outlined"
        disabled={disabled}
        onClick={(event) => setRootAnchor(event.currentTarget)}
        endIcon={<KeyboardArrowDownIcon />}
        aria-haspopup="menu"
        aria-expanded={Boolean(rootAnchor)}
        sx={{
          minWidth: 180,
          maxWidth: 280,
          backgroundColor: "background.default",
          borderColor: "divider",
          color: "text.primary",
          justifyContent: "space-between",
          textTransform: "none",
          fontWeight: 400,
          "& .MuiButton-endIcon": { marginInlineStart: 1 },
        }}
      >
        <Box
          component="span"
          sx={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </Box>
      </Button>

      <Menu
        anchorEl={rootAnchor}
        open={Boolean(rootAnchor)}
        onClose={closeAll}
        {...dropdownOrigins}
      >
        {showOlderYearNotice && (
          <MenuItem disabled sx={{ opacity: 1, display: "block", py: 0.75 }}>
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", display: "block" }}
            >
              {t("adjustment.filterPeriodOlderYearNotice", {
                year: String(selectionYear),
              })}
            </Typography>
          </MenuItem>
        )}

        <MenuItem
          onClick={openYears}
          selected={value?.kind === "year" || value?.kind === "closedYear"}
        >
          <Box
            component="span"
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            {t("adjustment.filterPeriodAllPeriods")}
            <KeyboardArrowRightIcon
              fontSize="small"
              sx={{ color: "action.active" }}
            />
          </Box>
        </MenuItem>

        <Divider />

        {currentYearPeriods.length === 0 && (
          <MenuItem disabled sx={{ opacity: 1 }}>
            {t("payroll.noPeriods")}
          </MenuItem>
        )}

        {currentYearPeriods.map((period) => {
          const selected =
            value?.kind === "single" && value.periodId === period.id;
          const monthName = MONTH_NAMES[period.month - 1];
          return (
            <MenuItem
              key={period.id}
              selected={selected}
              onClick={() =>
                handleSelect({ kind: "single", periodId: period.id })
              }
            >
              <Box
                component="span"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  width: "100%",
                }}
              >
                <CheckSlot selected={selected} />
                {monthName
                  ? `${t(monthName)} ${period.year}`
                  : `${period.month}/${period.year}`}
              </Box>
            </MenuItem>
          );
        })}
      </Menu>

      <Menu
        anchorEl={yearsAnchor}
        open={Boolean(yearsAnchor)}
        onClose={closeYears}
        {...subMenuOrigins}
      >
        {years.map((year) => {
          const selected =
            (value?.kind === "year" || value?.kind === "closedYear") &&
            value.year === year;
          return (
            <MenuItem
              key={year}
              selected={selected}
              onClick={(event) => openYearMenu(event, year)}
            >
              <Box
                component="span"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                }}
              >
                {year}
                <KeyboardArrowRightIcon
                  fontSize="small"
                  sx={{ color: "action.active" }}
                />
              </Box>
            </MenuItem>
          );
        })}
      </Menu>

      <Menu
        anchorEl={yearMenu?.anchor ?? null}
        open={Boolean(yearMenu)}
        onClose={() => setYearMenu(null)}
        {...subMenuOrigins}
      >
        {yearMenu && (
          <>
            <MenuItem
              selected={value?.kind === "year" && value.year === yearMenu.year}
              onClick={() =>
                handleSelect({ kind: "year", year: yearMenu.year })
              }
            >
              <Box
                component="span"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  width: "100%",
                }}
              >
                <CheckSlot
                  selected={
                    value?.kind === "year" && value.year === yearMenu.year
                  }
                />
                {t("adjustment.filterPeriodAllPeriods")}
              </Box>
            </MenuItem>
            <MenuItem
              selected={
                value?.kind === "closedYear" && value.year === yearMenu.year
              }
              onClick={() =>
                handleSelect({ kind: "closedYear", year: yearMenu.year })
              }
            >
              <Box
                component="span"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  width: "100%",
                }}
              >
                <CheckSlot
                  selected={
                    value?.kind === "closedYear" &&
                    value.year === yearMenu.year
                  }
                />
                {t("adjustment.filterPeriodAllClosed")}
              </Box>
            </MenuItem>

            <Divider />

            {getPeriodsOfYear(periods, yearMenu.year).map((period) => {
              const selected =
                value?.kind === "single" && value.periodId === period.id;
              const monthName = MONTH_NAMES[period.month - 1];
              return (
                <MenuItem
                  key={period.id}
                  selected={selected}
                  onClick={() =>
                    handleSelect({ kind: "single", periodId: period.id })
                  }
                >
                  <Box
                    component="span"
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      width: "100%",
                    }}
                  >
                    <CheckSlot selected={selected} />
                    {monthName
                      ? `${t(monthName)} ${period.year}`
                      : `${period.month}/${period.year}`}
                  </Box>
                </MenuItem>
              );
            })}
          </>
        )}
      </Menu>
    </>
  );
}

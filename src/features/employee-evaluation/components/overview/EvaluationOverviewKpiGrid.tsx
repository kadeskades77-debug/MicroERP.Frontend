import type { JSX } from "react";

import { Grid, Typography } from "@mui/material";

import { EvaluationOverviewKpiCard } from "./EvaluationOverviewKpiCard";

export interface EvaluationOverviewKpiItem {
  id: string;
  label: string;
  value: string;
  caption?: string;
  icon: React.ReactNode;
  color: string;
  lightColor: string;
}

export interface EvaluationOverviewKpiGridProps {
  items: EvaluationOverviewKpiItem[];
  ariaLabel?: string;
  /**
   * Rendered when `items` is empty; when omitted, the grid renders
   * nothing as before.
   */
  emptyMessage?: React.ReactNode;
}

export function EvaluationOverviewKpiGrid({
  items,
  ariaLabel,
  emptyMessage,
}: EvaluationOverviewKpiGridProps): JSX.Element | null {
  if (items.length === 0) {
    if (!emptyMessage) {
      return null;
    }
    return (
      <Typography variant="body2" color="text.secondary">
        {emptyMessage}
      </Typography>
    );
  }

  return (
    <Grid container spacing={{ xs: 2, sm: 3 }} role="list" aria-label={ariaLabel}>
      {items.map((item) => (
        <Grid key={item.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }} role="listitem">
          <EvaluationOverviewKpiCard
            label={item.label}
            value={item.value}
            caption={item.caption}
            icon={item.icon}
            color={item.color}
            lightColor={item.lightColor}
          />
        </Grid>
      ))}
    </Grid>
  );
}

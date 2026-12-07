import type { JSX } from "react";

import { StatCard } from "../../../../components";

export interface EvaluationOverviewKpiCardProps {
  label: string;
  value: string;
  caption?: string;
  icon: React.ReactNode;
  color: string;
  lightColor: string;
}

export function EvaluationOverviewKpiCard({
  label,
  value,
  caption,
  icon,
  color,
  lightColor,
}: EvaluationOverviewKpiCardProps): JSX.Element {
  return (
    <StatCard
      icon={icon}
      label={label}
      value={value}
      color={color}
      lightColor={lightColor}
      subtitle={caption}
      subtitleWrap
      labelWrap
    />
  );
}

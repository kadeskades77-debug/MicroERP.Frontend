import Lock from "@mui/icons-material/Lock";
import type { ReactNode } from "react";

import { useTranslation } from "../app/i18n";
import { EmptyState } from "./EmptyState";

interface AccessDeniedProps {
  action?: ReactNode;
}

export function AccessDenied({ action }: AccessDeniedProps) {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon={<Lock />}
      title={t("common.accessDenied")}
      description={t("common.noPermission")}
      action={action}
    />
  );
}

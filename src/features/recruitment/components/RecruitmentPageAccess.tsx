import { Card } from "@mui/material";
import type { ReactNode } from "react";

import { hasPermission } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import {
  AccessDenied,
  EmptyState,
  PageHeader,
  PageShell,
  type BreadcrumbItem,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";

interface RecruitmentPageAccessProps {
  permission: string;
  title: string;
  subtitle?: string;
  breadcrumbs: BreadcrumbItem[];
  actions?: ReactNode;
  children?: ReactNode;
}

interface RecruitmentAccessDeniedProps {
  title: string;
  subtitle?: string;
  breadcrumbs: BreadcrumbItem[];
}

export function RecruitmentAccessDenied({
  title,
  subtitle,
  breadcrumbs,
}: RecruitmentAccessDeniedProps) {
  return (
    <PageShell width="list">
      <PageHeader
        title={title}
        subtitle={subtitle}
        breadcrumbs={breadcrumbs}
      />
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        <AccessDenied />
      </Card>
    </PageShell>
  );
}

/**
 * Shared page shell for Recruitment routes:
 * in-page permission guard, PageHeader, and a foundation empty state
 * until a section receives its full Window 2/3 implementation.
 */
export function RecruitmentPageAccess({
  permission,
  title,
  subtitle,
  breadcrumbs,
  actions,
  children,
}: RecruitmentPageAccessProps) {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();
  const canAccess = hasPermission(
    currentUser?.permissions,
    permission,
  );

  if (!canAccess) {
    return (
      <RecruitmentAccessDenied
        title={title}
        subtitle={subtitle}
        breadcrumbs={breadcrumbs}
      />
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={title}
        subtitle={subtitle}
        breadcrumbs={breadcrumbs}
        actions={actions}
      />
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        {children ?? (
          <EmptyState
            title={t("recruitment.empty.foundationTitle")}
            description={t("recruitment.empty.foundationDescription")}
          />
        )}
      </Card>
    </PageShell>
  );
}

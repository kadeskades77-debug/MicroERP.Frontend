import { Box, Card, Typography } from "@mui/material";
import type { ReactNode } from "react";

import { hasPermission } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import {
  EmptyState,
  PageHeader,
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
  const { t } = useTranslation();

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={title}
        subtitle={subtitle}
        breadcrumbs={breadcrumbs}
      />
      <Card
        elevation={0}
        sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        <Box sx={{ py: 8, textAlign: "center" }}>
          <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
            {t("common.accessDenied")}
          </Typography>
        </Box>
      </Card>
    </Box>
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
    <Box sx={{ maxWidth: 1400 }}>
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
    </Box>
  );
}

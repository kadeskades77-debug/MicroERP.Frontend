import { useTranslation } from "../../../app/i18n";
import { PageHeader, PageShell } from "../../../components";
import { AuditHistorySection } from "../components/AuditHistorySection";

export function AuditHistoryPage() {
  const { t } = useTranslation();

  return (
    <PageShell width="list">
      <PageHeader
        title={t("superadmin.auditHistory.title")}
        subtitle={t("superadmin.auditHistory.subtitle")}
        breadcrumbs={[
          { label: t("superadmin.dashboard"), to: "/superadmin" },
          { label: t("superadmin.auditHistory.title") },
        ]}
      />
      <AuditHistorySection />
    </PageShell>
  );
}

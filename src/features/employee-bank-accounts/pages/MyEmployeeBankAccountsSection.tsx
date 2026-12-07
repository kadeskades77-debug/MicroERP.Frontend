import { Box } from "@mui/material";

import {
  hasPermission,
  permissions,
} from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  SectionCard,
} from "../../../components";
import { getQueryErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import {
  EmployeeBankAccountTable,
  type EmployeeBankAccountTableRow,
} from "../components/EmployeeBankAccountTable";
import { useMyEmployeeBankAccounts } from "../hooks/useMyEmployeeBankAccounts";
import type { MyBankAccountDto } from "../types/employeeBankAccount.types";

function toTableRow(
  account: MyBankAccountDto,
): EmployeeBankAccountTableRow {
  return {
    id: account.id,
    bankName: account.bankName,
    branchName: account.branchName,
    maskedAccountNumber: account.maskedAccountNumber,
    maskedIban: account.maskedIban,
    isPrimary: account.isPrimary,
    isActive: account.isActive,
  };
}

export function MyEmployeeBankAccountsSection() {
  const { t } = useTranslation();
  const { currentUser } = useAuthStore();
  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeBankAccount.my,
  );

  const { data, isLoading, isError, error } =
    useMyEmployeeBankAccounts();

  if (!canView) return null;

  const accounts = data?.data ?? [];

  return (
    <SectionCard
      title={t("employeeBankAccounts.selfServiceTitle")}
      subtitle={t(
        "employeeBankAccounts.selfServiceSubtitle",
      )}
    >
      {isLoading && <LoadingSkeleton rows={2} columns={5} />}

      {isError && (
        <Box sx={{ py: 2 }}>
          <PageError
            message={getQueryErrorMessage(
              error,
              t("employeeBankAccounts.loadError"),
            )}
          />
        </Box>
      )}

      {!isLoading && !isError && accounts.length === 0 && (
        <EmptyState
          title={t(
            "employeeBankAccounts.selfServiceNoAccounts",
          )}
          description={t(
            "employeeBankAccounts.selfServiceNoAccountsDescription",
          )}
        />
      )}

      {!isLoading && !isError && accounts.length > 0 && (
        <EmployeeBankAccountTable
          accounts={accounts.map(toTableRow)}
          label={t(
            "employeeBankAccounts.selfServiceTitle",
          )}
        />
      )}
    </SectionCard>
  );
}

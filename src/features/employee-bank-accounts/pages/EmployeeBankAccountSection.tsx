import Add from "@mui/icons-material/Add";
import { Box, Button } from "@mui/material";
import { useState } from "react";

import {
  hasPermission,
  permissions,
} from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  SectionCard,
} from "../../../components";
import { getQueryErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { EmployeeBankAccountFormDialog } from "../components/EmployeeBankAccountFormDialog";
import {
  EmployeeBankAccountTable,
  type EmployeeBankAccountTableRow,
} from "../components/EmployeeBankAccountTable";
import { useActivateEmployeeBankAccount } from "../hooks/useActivateEmployeeBankAccount";
import { useDeactivateEmployeeBankAccount } from "../hooks/useDeactivateEmployeeBankAccount";
import { useDeleteEmployeeBankAccount } from "../hooks/useDeleteEmployeeBankAccount";
import { useEmployeeBankAccounts } from "../hooks/useEmployeeBankAccounts";
import { useSetPrimaryEmployeeBankAccount } from "../hooks/useSetPrimaryEmployeeBankAccount";
import type { EmployeeBankAccountDto } from "../types/employeeBankAccount.types";
import { maskSensitiveValue } from "../utils/maskSensitiveValue";

interface Props {
  employeeId: number;
}

function toTableRow(
  account: EmployeeBankAccountDto,
): EmployeeBankAccountTableRow {
  return {
    id: account.id,
    bankName: account.bankName,
    branchName: account.branchName,
    maskedAccountNumber:
      maskSensitiveValue(account.accountNumber) ?? "—",
    maskedIban: maskSensitiveValue(account.iban),
    isPrimary: account.isPrimary,
    isActive: account.isActive,
  };
}

export function EmployeeBankAccountSection({
  employeeId,
}: Props) {
  const { t } = useTranslation();
  const { showSuccess, showError } = useSnackbar();
  const { currentUser } = useAuthStore();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.employeeBankAccount.view,
  );
  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employeeBankAccount.create,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employeeBankAccount.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.employeeBankAccount.delete,
  );

  const { data, isLoading, isError, error } =
    useEmployeeBankAccounts(employeeId);

  const setPrimary = useSetPrimaryEmployeeBankAccount();
  const activate = useActivateEmployeeBankAccount();
  const deactivate = useDeactivateEmployeeBankAccount();
  const deleteAccount = useDeleteEmployeeBankAccount();

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">(
    "create",
  );
  const [editingAccount, setEditingAccount] =
    useState<EmployeeBankAccountDto | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<EmployeeBankAccountDto | null>(null);
  const [deactivateTarget, setDeactivateTarget] =
    useState<EmployeeBankAccountDto | null>(null);

  if (!canView) return null;

  const accounts = data?.data ?? [];
  const pending =
    setPrimary.isPending ||
    activate.isPending ||
    deactivate.isPending ||
    deleteAccount.isPending;

  function findAccount(
    row: EmployeeBankAccountTableRow,
  ): EmployeeBankAccountDto | undefined {
    return accounts.find((account) => account.id === row.id);
  }

  function handleCreateOpen() {
    setFormMode("create");
    setEditingAccount(null);
    setFormOpen(true);
  }

  function handleEdit(row: EmployeeBankAccountTableRow) {
    const account = findAccount(row);
    if (!account) return;
    setFormMode("edit");
    setEditingAccount(account);
    setFormOpen(true);
  }

  function handleSetPrimary(row: EmployeeBankAccountTableRow) {
    setPrimary.mutate(
      { employeeId, id: row.id },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(
              t("employeeBankAccounts.setPrimarySuccess"),
            );
          } else {
            showError(
              result.message ||
                t("employeeBankAccounts.setPrimaryError"),
            );
          }
        },
        onError: (mutationError) => {
          showError(
            getQueryErrorMessage(
              mutationError,
              t("employeeBankAccounts.setPrimaryError"),
            ),
          );
        },
      },
    );
  }

  function handleActivate(row: EmployeeBankAccountTableRow) {
    activate.mutate(
      { employeeId, id: row.id },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(
              t("employeeBankAccounts.activateSuccess"),
            );
          } else {
            showError(
              result.message ||
                t("employeeBankAccounts.activateError"),
            );
          }
        },
        onError: (mutationError) => {
          showError(
            getQueryErrorMessage(
              mutationError,
              t("employeeBankAccounts.activateError"),
            ),
          );
        },
      },
    );
  }

  function handleDeactivateConfirm() {
    if (!deactivateTarget) return;

    deactivate.mutate(
      { employeeId, id: deactivateTarget.id },
      {
        onSuccess: (result) => {
          if (result.success) {
            setDeactivateTarget(null);
            showSuccess(
              t("employeeBankAccounts.deactivateSuccess"),
            );
          } else {
            showError(
              result.message ||
                t("employeeBankAccounts.deactivateError"),
            );
          }
        },
        onError: (mutationError) => {
          showError(
            getQueryErrorMessage(
              mutationError,
              t("employeeBankAccounts.deactivateError"),
            ),
          );
        },
      },
    );
  }

  function handleDeleteConfirm() {
    if (!deleteTarget) return;

    deleteAccount.mutate(
      { employeeId, id: deleteTarget.id },
      {
        onSuccess: (result) => {
          if (result.success) {
            setDeleteTarget(null);
            showSuccess(
              t("employeeBankAccounts.deleteSuccess"),
            );
          } else {
            showError(
              result.message ||
                t("employeeBankAccounts.deleteError"),
            );
          }
        },
        onError: (mutationError) => {
          showError(
            getQueryErrorMessage(
              mutationError,
              t("employeeBankAccounts.deleteError"),
            ),
          );
        },
      },
    );
  }

  function targetLabel(account: EmployeeBankAccountDto): string {
    return `${account.bankName} · ${
      maskSensitiveValue(account.accountNumber) ?? "—"
    }`;
  }

  return (
    <SectionCard
      title={t("employeeBankAccounts.title")}
      subtitle={t("employeeBankAccounts.subtitle")}
      action={
        canCreate ? (
          <Button
            variant="contained"
            size="small"
            onClick={handleCreateOpen}
            startIcon={<Add />}
          >
            {t("employeeBankAccounts.addAccount")}
          </Button>
        ) : undefined
      }
    >
      {isLoading && <LoadingSkeleton rows={3} columns={6} />}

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
          title={t("employeeBankAccounts.noAccounts")}
          description={t(
            "employeeBankAccounts.noAccountsDescription",
          )}
          action={
            canCreate ? (
              <Button
                variant="contained"
                size="small"
                onClick={handleCreateOpen}
              >
                {t("employeeBankAccounts.addAccount")}
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !isError && accounts.length > 0 && (
        <EmployeeBankAccountTable
          accounts={accounts.map(toTableRow)}
          label={t("employeeBankAccounts.title")}
          pending={pending}
          onSetPrimary={canUpdate ? handleSetPrimary : undefined}
          onActivate={canUpdate ? handleActivate : undefined}
          onDeactivate={
            canUpdate
              ? (row) => {
                  const account = findAccount(row);
                  if (account) setDeactivateTarget(account);
                }
              : undefined
          }
          onEdit={canUpdate ? handleEdit : undefined}
          onDelete={
            canDelete
              ? (row) => {
                  const account = findAccount(row);
                  if (account) setDeleteTarget(account);
                }
              : undefined
          }
        />
      )}

      <EmployeeBankAccountFormDialog
        open={formOpen}
        mode={formMode}
        employeeId={employeeId}
        account={editingAccount}
        onClose={() => {
          setFormOpen(false);
          setEditingAccount(null);
        }}
        onSaved={() => {
          setFormOpen(false);
          setEditingAccount(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t(
          "employeeBankAccounts.confirmDeleteTitle",
        )}
        message={t("employeeBankAccounts.confirmDelete")}
        itemName={
          deleteTarget ? targetLabel(deleteTarget) : undefined
        }
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteAccount.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        title={t(
          "employeeBankAccounts.confirmDeactivateTitle",
        )}
        message={t(
          "employeeBankAccounts.confirmDeactivate",
        )}
        itemName={
          deactivateTarget
            ? targetLabel(deactivateTarget)
            : undefined
        }
        confirmLabel={t(
          "employeeBankAccounts.deactivate",
        )}
        confirmColor="warning"
        loading={deactivate.isPending}
        onConfirm={handleDeactivateConfirm}
        onCancel={() => setDeactivateTarget(null)}
      />
    </SectionCard>
  );
}

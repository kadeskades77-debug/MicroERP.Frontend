import Block from "@mui/icons-material/Block";
import CheckCircle from "@mui/icons-material/CheckCircle";
import Delete from "@mui/icons-material/Delete";
import Edit from "@mui/icons-material/Edit";
import Star from "@mui/icons-material/Star";
import StarBorder from "@mui/icons-material/StarBorder";
import {
  Box,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";

import { useTranslation } from "../../../app/i18n";
import { StatusBadge, TableRegion } from "../../../components";
import { MaskedAccountValue } from "./MaskedAccountValue";

export interface EmployeeBankAccountTableRow {
  id: number;
  bankName: string;
  branchName: string | null;
  maskedAccountNumber: string;
  maskedIban: string | null;
  isPrimary: boolean;
  isActive: boolean;
}

interface EmployeeBankAccountTableProps {
  accounts: EmployeeBankAccountTableRow[];
  label: string;
  pending?: boolean;
  onSetPrimary?: (account: EmployeeBankAccountTableRow) => void;
  onActivate?: (account: EmployeeBankAccountTableRow) => void;
  onDeactivate?: (account: EmployeeBankAccountTableRow) => void;
  onEdit?: (account: EmployeeBankAccountTableRow) => void;
  onDelete?: (account: EmployeeBankAccountTableRow) => void;
}

export function EmployeeBankAccountTable({
  accounts,
  label,
  pending = false,
  onSetPrimary,
  onActivate,
  onDeactivate,
  onEdit,
  onDelete,
}: EmployeeBankAccountTableProps) {
  const { t } = useTranslation();
  const showActions = Boolean(
    onSetPrimary ||
      onActivate ||
      onDeactivate ||
      onEdit ||
      onDelete,
  );

  return (
    <TableRegion label={label}>
      <Table aria-label={label}>
        <TableHead>
          <TableRow>
            <TableCell>{t("employeeBankAccounts.bankName")}</TableCell>
            <TableCell>{t("employeeBankAccounts.branchName")}</TableCell>
            <TableCell>
              {t("employeeBankAccounts.accountNumber")}
            </TableCell>
            <TableCell>{t("employeeBankAccounts.iban")}</TableCell>
            <TableCell>
              {t("employeeBankAccounts.status")}
            </TableCell>
            <TableCell>{t("employeeBankAccounts.primary")}</TableCell>
            {showActions && (
              <TableCell sx={{ textAlign: "end" }}>
                {t("employeeBankAccounts.actions")}
              </TableCell>
            )}
          </TableRow>
        </TableHead>

        <TableBody>
          {accounts.map((account) => (
            <TableRow key={account.id} hover>
              <TableCell>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {account.bankName}
                </Typography>
              </TableCell>

              <TableCell>
                <Typography
                  variant="body2"
                  sx={{ color: "text.secondary" }}
                >
                  {account.branchName ?? "—"}
                </Typography>
              </TableCell>

              <TableCell>
                <MaskedAccountValue
                  value={account.maskedAccountNumber}
                />
              </TableCell>

              <TableCell>
                <MaskedAccountValue value={account.maskedIban} />
              </TableCell>

              <TableCell>
                <StatusBadge
                  label={
                    account.isActive
                      ? t("employeeBankAccounts.active")
                      : t("employeeBankAccounts.inactive")
                  }
                  variant={account.isActive ? "active" : "default"}
                />
              </TableCell>

              <TableCell>
                {account.isPrimary ? (
                  <StatusBadge
                    label={t("employeeBankAccounts.primaryBadge")}
                    variant="info"
                  />
                ) : (
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary" }}
                  >
                    —
                  </Typography>
                )}
              </TableCell>

              {showActions && (
                <TableCell sx={{ textAlign: "end" }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: 0.5,
                    }}
                  >
                    {onSetPrimary &&
                      account.isActive &&
                      !account.isPrimary && (
                        <Tooltip
                          title={t(
                            "employeeBankAccounts.makePrimary",
                          )}
                        >
                          <IconButton
                            size="small"
                            aria-label={t(
                              "employeeBankAccounts.makePrimary",
                            )}
                            disabled={pending}
                            onClick={() => onSetPrimary(account)}
                            sx={{ color: "primary.main" }}
                          >
                            <StarBorder fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}

                    {onSetPrimary &&
                      account.isActive &&
                      account.isPrimary && (
                        <Star
                          fontSize="small"
                          aria-hidden
                          sx={{ color: "warning.main", mx: 1 }}
                        />
                      )}

                    {onActivate && !account.isActive && (
                      <Tooltip
                        title={t("employeeBankAccounts.activate")}
                      >
                        <IconButton
                          size="small"
                          aria-label={t(
                            "employeeBankAccounts.activate",
                          )}
                          disabled={pending}
                          onClick={() => onActivate(account)}
                          sx={{ color: "success.main" }}
                        >
                          <CheckCircle fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}

                    {onDeactivate && account.isActive && (
                      <Tooltip
                        title={t("employeeBankAccounts.deactivate")}
                      >
                        <IconButton
                          size="small"
                          aria-label={t(
                            "employeeBankAccounts.deactivate",
                          )}
                          disabled={pending}
                          onClick={() => onDeactivate(account)}
                          sx={{ color: "warning.main" }}
                        >
                          <Block fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}

                    {onEdit && (
                      <Tooltip title={t("common.edit")}>
                        <IconButton
                          size="small"
                          aria-label={t("common.edit")}
                          disabled={pending}
                          onClick={() => onEdit(account)}
                          sx={{ color: "text.secondary" }}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}

                    {onDelete && (
                      <Tooltip title={t("common.delete")}>
                        <IconButton
                          size="small"
                          aria-label={t("common.delete")}
                          disabled={pending}
                          onClick={() => onDelete(account)}
                          sx={{ color: "error.main" }}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableRegion>
  );
}

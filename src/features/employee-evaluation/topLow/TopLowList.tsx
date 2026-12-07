import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";

import { TableRegion } from "../../../components";
import { getLocalizedName } from "../../employee/types/employee.types";
import { formatTopLowScore } from "./topLowExport";
import { useTopLowTranslation } from "./topLowTranslations";
import type { TopLowRankingItem } from "./types";

interface TopLowListProps {
  rows: TopLowRankingItem[];
  /** Visible/accessible name for the table region. */
  label: string;
}

export function TopLowList({ rows, label }: TopLowListProps) {
  const { t, language } = useTopLowTranslation();

  return (
    <TableRegion label={label}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell scope="col">{t("table.rank")}</TableCell>
            <TableCell scope="col">{t("table.employee")}</TableCell>
            <TableCell scope="col">{t("table.employeeNumber")}</TableCell>
            <TableCell scope="col">{t("table.department")}</TableCell>
            <TableCell scope="col" align="right">
              {t("table.score")}
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={`${row.type}-${row.rank}-${row.employeeId}`}
            >
              <TableCell>{row.rank}</TableCell>
              <TableCell>{row.employeeName}</TableCell>
              <TableCell>{row.employeeId}</TableCell>
              <TableCell>
                {getLocalizedName(
                  {
                    nameAr: row.departmentNameAr,
                    nameEn: row.departmentName,
                    text: row.departmentName,
                  },
                  language,
                )}
              </TableCell>
              <TableCell align="right">
                {formatTopLowScore(row.score)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableRegion>
  );
}

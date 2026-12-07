import { CanceledError } from "axios";
import * as XLSX from "xlsx";

import { formatDate } from "../../../app/i18n";
import { getTickets } from "../api/ticketApi";
import {
  getPriorityLabel,
  getStatusLabel,
  type TicketDto,
  type TicketFilterDto,
} from "../types/ticket.types";

const EXPORT_PAGE_SIZE = 100;

// D-06 product decision: hard cap on exported rows = 5,000 (= 50 page
// requests at EXPORT_PAGE_SIZE, each re-running the backend CountAsync),
// bounding worst-case export duration and browser memory while covering
// well above realistic ticket-report volumes. The pagination loop stops at
// the cap; the caller is told how many rows exist so the UI can disclose
// the truncation. This is a row cap only — page size remains 100.
export const EXPORT_MAX_ROWS = 5_000;

// Per-request timeout for one export page (count + up to 100 rows), not a
// total export-duration or row-count policy. The shared Axios client has no
// timeout (it also serves long uploads/downloads), so a single page request
// must bound itself: 30s is far above normal page latency yet guarantees the
// pagination loop can never hang indefinitely and leave the spinner stuck.
export const EXPORT_PAGE_TIMEOUT_MS = 30_000;

interface FetchAllFilteredTicketsOptions {
  signal?: AbortSignal;
}

export interface FetchAllFilteredTicketsResult {
  tickets: TicketDto[];
  truncated: boolean;
  totalRowCount: number;
}

export async function fetchAllFilteredTickets(
  filters: TicketFilterDto,
  options?: FetchAllFilteredTicketsOptions,
): Promise<FetchAllFilteredTicketsResult> {
  const items: TicketDto[] = [];
  let pageNumber = 1;
  let totalRowCount: number;

  for (;;) {
    const signal = options?.signal;

    if (signal?.aborted) {
      throw new CanceledError("Export canceled before the next page request.");
    }

    const response = await getTickets(
      {
        ...filters,
        pageNumber,
        pageSize: EXPORT_PAGE_SIZE,
      },
      {
        signal,
        timeout: EXPORT_PAGE_TIMEOUT_MS,
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.message);
    }

    const page = response.data;
    totalRowCount = page.totalCount;
    items.push(...page.items);

    if (
      items.length >= EXPORT_MAX_ROWS ||
      page.items.length === 0 ||
      items.length >= totalRowCount
    ) {
      break;
    }

    pageNumber += 1;
  }

  const tickets =
    items.length > EXPORT_MAX_ROWS ? items.slice(0, EXPORT_MAX_ROWS) : items;

  return {
    tickets,
    truncated: totalRowCount > tickets.length,
    totalRowCount,
  };
}

interface ExportColumn {
  headerKey: string;
  width: number;
  value: (
    ticket: TicketDto,
    t: (key: string) => string,
  ) => string | number;
}

function exportColumns(): ExportColumn[] {
  return [
    {
      headerKey: "ticket.ticketNumber",
      width: 14,
      value: (r) => r.ticketNumber,
    },
    { headerKey: "ticket.title_label", width: 30, value: (r) => r.title },
    {
      headerKey: "ticket.category",
      width: 18,
      value: (r) => r.categoryName,
    },
    {
      headerKey: "ticket.priority",
      width: 12,
      value: (r, t) => getPriorityLabel(r.priority, t),
    },
    {
      headerKey: "ticket.status",
      width: 12,
      value: (r, t) => getStatusLabel(r.status, t),
    },
    {
      headerKey: "ticket.assignedEmployee",
      width: 20,
      value: (r) => r.assignedToEmployeeName ?? "",
    },
    {
      headerKey: "ticket.assignedDepartment",
      width: 20,
      value: (r) => r.assignedDepartmentName ?? "",
    },
    {
      headerKey: "ticket.createdBy",
      width: 20,
      value: (r) => r.createdByName ?? "",
    },
    {
      headerKey: "ticket.createdOn",
      width: 14,
      value: (r) => formatDate(r.createdOn),
    },
    {
      headerKey: "ticket.dueDate",
      width: 14,
      value: (r) => (r.dueOn ? formatDate(r.dueOn) : ""),
    },
    {
      headerKey: "ticket.resolvedOn",
      width: 14,
      value: (r) => (r.resolvedOn ? formatDate(r.resolvedOn) : ""),
    },
    {
      headerKey: "ticket.closedOn",
      width: 14,
      value: (r) => (r.closedOn ? formatDate(r.closedOn) : ""),
    },
  ];
}

export function exportTicketsReport({
  tickets,
  t,
}: {
  tickets: TicketDto[];
  t: (key: string) => string;
}): void {
  const columns = exportColumns();
  const headerRow = columns.map((c) => t(c.headerKey));
  const dataRows = tickets.map((ticket) =>
    columns.map((c) => c.value(ticket, t)),
  );

  const ws = XLSX.utils.aoa_to_sheet([headerRow, ...dataRows]);
  ws["!cols"] = columns.map((c) => ({ wch: c.width }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, t("ticket.title"));

  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  XLSX.writeFile(wb, `Tickets_${datePart}.xlsx`);
}

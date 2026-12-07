import { act } from "react";
import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import { configure } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

// Chained queries (search refetch, invalidate + refetch) can exceed the
// default 1s async-util timeout on slow runs.
configure({ asyncUtilTimeout: 5000 });

import { permissions } from "../../../../app/authorization";
import { apiSuccess } from "../../../../test/fixtures";
import { renderWithProviders } from "../../../../test/render";
import { server } from "../../../../test/server";
import { PermissionGroupListPage } from "./PermissionGroupListPage";

// jsdom has no IntersectionObserver / ResizeObserver; TableRegion's
// sticky horizontal scrollbar uses both on mount (same approach as
// LeaveListPage.test.tsx).
class IntersectionObserverMock {
  root = null;
  rootMargin = "";
  thresholds: number[] = [];
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}
globalThis.IntersectionObserver =
  IntersectionObserverMock as unknown as typeof IntersectionObserver;

class ResizeObserverMock {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver =
  ResizeObserverMock as unknown as typeof ResizeObserver;

interface GroupRow {
  id: number;
  name: string;
  key: string;
  description: string | null;
  isSystem: boolean;
  permissions: string[];
}

const makeGroup = (id: number): GroupRow => ({
  id,
  name: `Alpha ${id}`,
  key: `ALPHA_${id}`,
  description: null,
  isSystem: false,
  permissions: [],
});

const GROUPS = Array.from({ length: 25 }, (_, index) => makeGroup(index + 1));

const TOTAL_KEY = ["permissionGroups", "list", undefined];

function installGroupHandler(
  resolve: () => GroupRow[] | Promise<GroupRow[]>,
) {
  server.use(
    http.get("*/PermissionGroups", async ({ request }) => {
      const rows = await resolve();
      const term = (
        new URL(request.url).searchParams.get("search") ?? ""
      ).trim().toLowerCase();
      const filtered = term
        ? rows.filter(
            (row) =>
              row.name.toLowerCase().includes(term) ||
              row.key.toLowerCase().includes(term),
          )
        : rows;
      return HttpResponse.json(apiSuccess(filtered));
    }),
  );
}

function installFailingGroupHandler() {
  server.use(
    http.get(
      "*/PermissionGroups",
      () =>
        HttpResponse.json({ message: "backend exploded" }, { status: 500 }),
    ),
  );
}

async function renderPage() {
  return renderWithProviders(<PermissionGroupListPage />, {
    route: "/admin/permission-groups",
    permissions: [permissions.rolePermission.permissionGroupView],
  });
}

/** The count summary is the element that sits directly before the table Card. */
function countSummary(): HTMLElement {
  const card = document.querySelector(".MuiCard-root");
  const node = card?.previousElementSibling;
  if (!(node instanceof HTMLElement)) {
    throw new Error("count summary node not found above the table Card");
  }
  return node;
}

describe("PermissionGroupListPage total count states", () => {
  it("shows a skeleton instead of a misleading zero while loading", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    installGroupHandler(async () => {
      await gate;
      return GROUPS.slice(0, 3);
    });

    await renderPage();

    const summary = countSummary();
    expect(summary.querySelector(".MuiSkeleton-root")).not.toBeNull();
    expect(summary.querySelector('[role="status"]')).not.toBeNull();
    expect(summary.textContent).toContain("Loading...");
    expect(summary.textContent).not.toMatch(/Total Groups:/);
    expect(screen.queryByText("Total Groups: 0")).not.toBeInTheDocument();

    release();

    expect(await screen.findByText("Total Groups: 3")).toBeInTheDocument();
  });

  it("renders the unfiltered total once the query resolves", async () => {
    installGroupHandler(() => GROUPS);

    await renderPage();

    expect(await screen.findByText("Total Groups: 25")).toBeInTheDocument();
    expect(
      screen.queryByText("Total groups could not be loaded."),
    ).not.toBeInTheDocument();
  });

  it("shows the localized count error when the query fails with no cached data", async () => {
    installFailingGroupHandler();

    await renderPage();

    expect(
      await screen.findByText("Total groups could not be loaded."),
    ).toBeInTheDocument();

    const summary = countSummary();
    expect(summary).toHaveAttribute("role", "alert");
    expect(summary.textContent).not.toContain("500");
    expect(summary.textContent).not.toContain("backend exploded");
    expect(summary.textContent).not.toContain("0");
    expect(screen.queryByText(/Total Groups:/)).not.toBeInTheDocument();
  });

  it("keeps the cached total visible when a background refetch fails", async () => {
    installGroupHandler(() => GROUPS.slice(0, 3));

    const { queryClient } = await renderPage();
    expect(await screen.findByText("Total Groups: 3")).toBeInTheDocument();

    installFailingGroupHandler();

    await act(async () => {
      await queryClient.invalidateQueries({ queryKey: ["permissionGroups"] });
    });

    await waitFor(() => {
      expect(queryClient.getQueryState(TOTAL_KEY)?.status).toBe("error");
    });

    expect(screen.getByText("Total Groups: 3")).toBeInTheDocument();
    expect(
      screen.queryByText("Total groups could not be loaded."),
    ).not.toBeInTheDocument();
  });

  it("keeps the total unchanged while searching", async () => {
    installGroupHandler(() => GROUPS);

    await renderPage();
    expect(await screen.findByText("Total Groups: 25")).toBeInTheDocument();

    await userEvent.type(
      screen.getByRole("textbox", { name: "Search permission groups..." }),
      "zzz",
    );

    expect(
      await screen.findByText("No permission groups found", {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Total Groups: 25")).toBeInTheDocument();
  });

  it("keeps the total unchanged while paginating", async () => {
    installGroupHandler(() => GROUPS);

    await renderPage();
    expect(await screen.findByText("Total Groups: 25")).toBeInTheDocument();

    expect(screen.getAllByRole("row")).toHaveLength(21);

    await userEvent.click(
      await screen.findByRole("button", { name: "Go to page 2" }),
    );

    await waitFor(() => expect(screen.getAllByRole("row")).toHaveLength(6));
    expect(screen.getByText("Total Groups: 25")).toBeInTheDocument();
  }, 15000);
});

import { act } from "react";
import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import { configure } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

// Chained queries (invalidate + refetch) can exceed the default 1s
// async-util timeout on slow runs.
configure({ asyncUtilTimeout: 5000 });

import { permissions } from "../../../../app/authorization";
import { apiSuccess } from "../../../../test/fixtures";
import { renderWithProviders } from "../../../../test/render";
import { server } from "../../../../test/server";
import { RoleListPage } from "./RoleListPage";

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

interface RoleRow {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissionGroupKeys: string[];
}

const makeRole = (index: number): RoleRow => ({
  id: `role-${index}`,
  name: `Alpha ${index}`,
  description: null,
  isSystem: false,
  permissionGroupKeys: [],
});

const ROLES = Array.from({ length: 25 }, (_, index) => makeRole(index + 1));

const TOTAL_KEY = ["roles", "list"];

function installRolesHandler(
  resolve: () => RoleRow[] | Promise<RoleRow[]>,
) {
  server.use(
    http.get("*/Roles", async () =>
      HttpResponse.json(apiSuccess(await resolve())),
    ),
  );
}

function installFailingRolesHandler() {
  server.use(
    http.get(
      "*/Roles",
      () =>
        HttpResponse.json({ message: "backend exploded" }, { status: 500 }),
    ),
  );
}

async function renderPage() {
  return renderWithProviders(<RoleListPage />, {
    route: "/admin/roles",
    permissions: [permissions.rolePermission.roleView],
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

describe("RoleListPage total count states", () => {
  it("shows a skeleton instead of a misleading zero while loading", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    installRolesHandler(async () => {
      await gate;
      return ROLES.slice(0, 3);
    });

    await renderPage();

    const summary = countSummary();
    expect(summary.querySelector(".MuiSkeleton-root")).not.toBeNull();
    expect(summary.querySelector('[role="status"]')).not.toBeNull();
    expect(summary.textContent).toContain("Loading...");
    expect(summary.textContent).not.toMatch(/Total Roles:/);
    expect(screen.queryByText("Total Roles: 0")).not.toBeInTheDocument();

    release();

    expect(await screen.findByText("Total Roles: 3")).toBeInTheDocument();
  });

  it("renders the unfiltered total once the query resolves", async () => {
    installRolesHandler(() => ROLES);

    await renderPage();

    expect(await screen.findByText("Total Roles: 25")).toBeInTheDocument();
    expect(
      screen.queryByText("Total roles could not be loaded."),
    ).not.toBeInTheDocument();
  });

  it("shows the localized count error when the query fails with no cached data", async () => {
    installFailingRolesHandler();

    await renderPage();

    expect(
      await screen.findByText("Total roles could not be loaded."),
    ).toBeInTheDocument();

    const summary = countSummary();
    expect(summary).toHaveAttribute("role", "alert");
    expect(summary.textContent).not.toContain("500");
    expect(summary.textContent).not.toContain("backend exploded");
    expect(summary.textContent).not.toContain("0");
    expect(screen.queryByText(/Total Roles:/)).not.toBeInTheDocument();
  });

  it("keeps the cached total visible when a background refetch fails", async () => {
    installRolesHandler(() => ROLES.slice(0, 3));

    const { queryClient } = await renderPage();
    expect(await screen.findByText("Total Roles: 3")).toBeInTheDocument();

    installFailingRolesHandler();

    await act(async () => {
      await queryClient.invalidateQueries({ queryKey: ["roles"] });
    });

    await waitFor(() => {
      expect(queryClient.getQueryState(TOTAL_KEY)?.status).toBe("error");
    });

    expect(screen.getByText("Total Roles: 3")).toBeInTheDocument();
    expect(
      screen.queryByText("Total roles could not be loaded."),
    ).not.toBeInTheDocument();
  });

  it("keeps the total unchanged while searching", async () => {
    installRolesHandler(() => ROLES);

    await renderPage();
    expect(await screen.findByText("Total Roles: 25")).toBeInTheDocument();

    await userEvent.type(
      screen.getByRole("textbox", { name: "Search roles..." }),
      "zzz",
    );

    expect(
      await screen.findByText("No roles found", {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Total Roles: 25")).toBeInTheDocument();
  });

  it("keeps the total unchanged while paginating", async () => {
    installRolesHandler(() => ROLES);

    await renderPage();
    expect(await screen.findByText("Total Roles: 25")).toBeInTheDocument();

    expect(screen.getAllByRole("row")).toHaveLength(21);

    await userEvent.click(
      await screen.findByRole("button", { name: "Go to page 2" }),
    );

    await waitFor(() => expect(screen.getAllByRole("row")).toHaveLength(6));
    expect(screen.getByText("Total Roles: 25")).toBeInTheDocument();
  }, 15000);
});

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { FetchStatus } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "../../../test/render";
import {
  getLookupFilterState,
  LookupFilterNotices,
} from "./LookupFilterNotices";

interface LookupFilterQuery {
  isError: boolean;
  isPending: boolean;
  fetchStatus: FetchStatus;
}

function makeQuery(
  overrides: Partial<LookupFilterQuery> = {},
): LookupFilterQuery {
  return {
    isError: false,
    isPending: false,
    fetchStatus: "idle",
    ...overrides,
  };
}

describe("getLookupFilterState", () => {
  it("reports an unavailable lookup when the caller is not enabled", () => {
    expect(getLookupFilterState(makeQuery({ isError: true }), false)).toBe(
      "unavailable",
    );
  });

  it("reports a failed lookup as an error", () => {
    expect(getLookupFilterState(makeQuery({ isError: true }), true)).toBe(
      "error",
    );
  });

  it("reports a pending lookup as loading", () => {
    expect(getLookupFilterState(makeQuery({ isPending: true }), true)).toBe(
      "loading",
    );
  });

  it("treats an empty successful lookup as ok, not as an error", () => {
    expect(getLookupFilterState(makeQuery(), true)).toBe("ok");
  });
});

describe("LookupFilterNotices", () => {
  it("renders nothing when every lookup is ok, including an empty result", async () => {
    const { container } = await renderWithProviders(
      <LookupFilterNotices items={[{ label: "Period", state: "ok" }]} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("shows a loading notice while the lookup is pending", async () => {
    await renderWithProviders(
      <LookupFilterNotices
        items={[{ label: "Period", state: "loading" }]}
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading the Period filter...",
    );
  });

  it("shows a distinguishable failure with a working retry action", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();

    await renderWithProviders(
      <LookupFilterNotices
        items={[{ label: "Department", state: "error", onRetry }]}
      />,
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(
      "Couldn't load the Department filter. Try again.",
    );

    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("explains an unavailable lookup instead of showing it as empty", async () => {
    await renderWithProviders(
      <LookupFilterNotices
        items={[{ label: "Department", state: "unavailable" }]}
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "The Department filter isn't available for your account.",
    );
  });
});

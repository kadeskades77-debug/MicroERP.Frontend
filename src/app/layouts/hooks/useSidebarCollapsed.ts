import { useCallback, useState } from "react";

/**
 * Presentation-only persistence for the desktop sidebar.
 *
 * Stores a single boolean ("expanded" | "collapsed"). It never touches
 * permissions, roles, routes or business data, and it intentionally lives
 * inside the shell so no second global settings architecture is introduced.
 */
const SIDEBAR_STATE_KEY = "appSidebarCollapsed";

function readStoredState(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STATE_KEY) === "true";
  } catch {
    return false;
  }
}

export function useSidebarCollapsed(): [
  boolean,
  (collapsed: boolean) => void,
] {
  const [collapsed, setCollapsedState] =
    useState<boolean>(readStoredState);

  const setCollapsed = useCallback((value: boolean) => {
    setCollapsedState(value);

    try {
      localStorage.setItem(
        SIDEBAR_STATE_KEY,
        value ? "true" : "false",
      );
    } catch {
      /* storage unavailable: keep in-memory state only */
    }
  }, []);

  return [collapsed, setCollapsed];
}

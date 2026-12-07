/**
 * Safe Web Storage access for application bootstrap code.
 *
 * Storage can be unavailable (blocked cookies, privacy mode) or
 * entirely missing outside the browser. Every helper below never
 * throws, so importing or initializing auth infrastructure before
 * React mounts cannot crash the application. Callers degrade to
 * `null` / no-op while keeping all in-memory behavior unchanged.
 */

function sessionStore(): Storage | null {
  try {
    if (typeof window === "undefined") {
      return null;
    }

    return window.sessionStorage;
  } catch {
    /* storage access itself throws (e.g. blocked in this context) */
    return null;
  }
}

export function readSessionItem(key: string): string | null {
  try {
    return sessionStore()?.getItem(key) ?? null;
  } catch {
    /* storage unavailable: treat as an empty store */
    return null;
  }
}

export function writeSessionItem(key: string, value: string): void {
  try {
    sessionStore()?.setItem(key, value);
  } catch {
    /* storage unavailable: keep in-memory state only */
  }
}

export function removeSessionItem(key: string): void {
  try {
    sessionStore()?.removeItem(key);
  } catch {
    /* storage unavailable: nothing to clear */
  }
}

import { readSessionItem } from "../../../utils/safeStorage";

const NAME_IDENTIFIER_CLAIM_KEYS = [
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier",
  "nameid",
  "sub",
] as const;

export function getAuthenticatedUserId(): string | null {
  const token = readSessionItem("accessToken");

  if (!token) {
    return null;
  }

  const parts = token.split(".");

  if (parts.length < 2) {
    return null;
  }

  try {
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded =
      payload + "=".repeat((4 - (payload.length % 4)) % 4);
    const bytes = Uint8Array.from(atob(padded), (char) =>
      char.charCodeAt(0),
    );
    const claims: unknown = JSON.parse(
      new TextDecoder().decode(bytes),
    );

    if (typeof claims !== "object" || claims === null) {
      return null;
    }

    for (const key of NAME_IDENTIFIER_CLAIM_KEYS) {
      const value = (claims as Record<string, unknown>)[key];

      if (typeof value === "string" && value.trim()) {
        return value;
      }
    }

    return null;
  } catch {
    return null;
  }
}

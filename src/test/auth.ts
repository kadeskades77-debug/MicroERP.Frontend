import { http, HttpResponse } from "msw";

import { authStore } from "../features/auth/store/authStore";
import type { CurrentUser } from "../features/auth/types/auth.types";
import { writeSessionItem } from "../utils/safeStorage";
import { apiSuccess } from "./fixtures";
import { server } from "./server";

export async function seedAuth(
  user: CurrentUser | null,
): Promise<void> {
  if (user === null) {
    authStore.logout();
    return;
  }

  writeSessionItem("accessToken", "test-access-token");
  server.use(
    http.get("*/Auth/me", () =>
      HttpResponse.json(apiSuccess(user)),
    ),
  );

  await authStore.initializeAuth();
}

import { Card } from "@mui/material";

import { radius } from "../app/theme/tokens";
import { AccessDenied } from "./AccessDenied";

/**
 * Shared forbidden-state card used by in-page `canView` guards (which keep
 * their PageShell + PageHeader) and by route-level guards such as
 * RequirePermission (which render no page header because they wrap the page
 * component). Header retention is therefore the caller's decision; the card
 * styling is centralized here.
 */
export function AccessDeniedCard() {
  return (
    <Card
      elevation={0}
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: `${radius.card}px`,
      }}
    >
      <AccessDenied />
    </Card>
  );
}

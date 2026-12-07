import { Box } from "@mui/material";
import type { ReactNode } from "react";

import { useHasAllPermissions } from "../authorization";
import { AccessDeniedCard } from "../../components";

interface RequirePermissionProps {
  permission: string | readonly string[];
  children: ReactNode;
}

export function RequirePermission({
  permission,
  children,
}: RequirePermissionProps) {
  const canAccess = useHasAllPermissions(
    typeof permission === "string" ? [permission] : permission,
  );

  if (!canAccess) {
    return (
      <Box sx={{ maxWidth: 1400 }}>
        <AccessDeniedCard />
      </Box>
    );
  }

  return <>{children}</>;
}

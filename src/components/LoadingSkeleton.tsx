import {
  Box,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import { useTranslation } from "../app/i18n";

const visuallyHiddenSx = {
  position: "absolute",
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

interface LoadingSkeletonProps {
  rows?: number;
  columns?: number;
}

export function LoadingSkeleton({
  rows = 5,
  columns = 6,
}: LoadingSkeletonProps) {
  const { t } = useTranslation();

  return (
    <TableContainer>
      <Box
        component="span"
        role="status"
        aria-live="polite"
        sx={visuallyHiddenSx}
      >
        {t("common.loading")}
      </Box>
      <Table aria-hidden="true">
        <TableHead>
          <TableRow>
            {Array.from({ length: columns }).map((_, i) => (
              <TableCell key={i}>
                <Skeleton
                  variant="text"
                  width="80%"
                  height={20}
                  sx={{ bgcolor: "action.hover" }}
                />
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <TableRow key={rowIndex}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <TableCell key={colIndex}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {colIndex === 0 && (
                      <Skeleton
                        variant="circular"
                        width={32}
                        height={32}
                        sx={{ bgcolor: "action.hover" }}
                      />
                    )}
                    <Skeleton
                      variant="text"
                      width={colIndex === 0 ? "60%" : "80%"}
                      height={18}
                      sx={{ bgcolor: "action.hover" }}
                    />
                  </Box>
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

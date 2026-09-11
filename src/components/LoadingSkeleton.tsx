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

interface LoadingSkeletonProps {
  rows?: number;
  columns?: number;
}

export function LoadingSkeleton({
  rows = 5,
  columns = 6,
}: LoadingSkeletonProps) {
  return (
    <TableContainer>
      <Table>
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

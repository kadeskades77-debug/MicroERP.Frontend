import { Box, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";

import { getScoreColor } from "../utils/scoreColor";

interface ScoreChipProps {
  score: number;
  isDark: boolean;
}

export function ScoreChip({ score, isDark }: ScoreChipProps) {
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        px: 1,
        py: 0.25,
        borderRadius: 1,
        bgcolor: alpha(getScoreColor(score, isDark), isDark ? 0.13 : 0.08),
        color: getScoreColor(score, isDark),
      }}
    >
      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.8125rem" }}>
        {score}
      </Typography>
    </Box>
  );
}

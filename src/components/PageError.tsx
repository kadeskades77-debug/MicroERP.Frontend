import {
  Alert,
  Box,
  Typography,
} from "@mui/material";

interface PageErrorProps {
  message?: string;
}

export function PageError({ message }: PageErrorProps) {
  return (
    <Box sx={{ py: 4 }}>
      <Alert
        severity="error"
        sx={{
          borderRadius: 2,
          "& .MuiAlert-message": { width: "100%" },
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {message ?? "Something went wrong. Please try again."}
        </Typography>
      </Alert>
    </Box>
  );
}

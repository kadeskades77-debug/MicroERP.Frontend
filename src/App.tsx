import { Box, CircularProgress } from "@mui/material";
import { useEffect, useState } from "react";

import { AppRouter } from "./app/router/AppRouter";
import { authStore } from "./features/auth/store/authStore";

function AppLoading() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        gap: 2,
        backgroundColor: "background.default",
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: 3,
          bgcolor: "primary.main",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "primary.contrastText",
          fontWeight: 700,
          fontSize: "1.25rem",
        }}
      >
        M
      </Box>
      <CircularProgress size={24} sx={{ color: "primary.main" }} />
    </Box>
  );
}

function App() {
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    authStore
      .initializeAuth()
      .finally(() => {
        setIsInitializing(false);
      });
  }, []);

  if (isInitializing) {
    return <AppLoading />;
  }

  return <AppRouter />;
}

export default App;

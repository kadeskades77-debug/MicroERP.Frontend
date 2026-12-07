import { Box, CircularProgress } from "@mui/material";
import { useEffect, useState } from "react";

import { AppRouter } from "./app/router/AppRouter";
import { semantic } from "./app/theme/tokens";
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
          // 6C-B: raw brand primary so the white "M" keeps 6.29:1 —
          // on the dark-lifted `primary.main` white is 2.54:1.
          bgcolor: semantic.brand.primary,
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

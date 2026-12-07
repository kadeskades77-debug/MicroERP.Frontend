import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuthStore } from "../../features/auth/store/authStore";

export function ProtectedRoute() {
  const { currentUser } = useAuthStore();
  const location = useLocation();

  if (!currentUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return <Outlet />;
}
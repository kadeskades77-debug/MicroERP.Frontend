import { Navigate, Outlet } from "react-router-dom";

import { useAuthStore } from "../../features/auth/store/authStore";

export function ProtectedRoute() {
  const { currentUser } = useAuthStore();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { AppLayout } from "../layouts/AppLayout";
import { LoginPage } from "../../features/auth/pages/LoginPage";
import { DashboardPage } from "../../features/dashboard/pages/DashboardPage";
import { EmployeeListPage } from "../../features/employee/pages/EmployeeListPage";
import { DeletedEmployeeListPage } from "../../features/employee/pages/DeletedEmployeeListPage";
import { EmployeeDetailPage } from "../../features/employee/pages/EmployeeDetailPage";
import { CreateEmployeePage } from "../../features/employee/pages/CreateEmployeePage";
import { UpdateEmployeePage } from "../../features/employee/pages/UpdateEmployeePage";
import { ProtectedRoute } from "./ProtectedRoute";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route
              path="/dashboard"
              element={<DashboardPage />}
            />
            <Route
              path="/employees"
              element={<EmployeeListPage />}
            />
            <Route
              path="/employees/deleted"
              element={<DeletedEmployeeListPage />}
            />
            <Route
              path="/employees/new"
              element={<CreateEmployeePage />}
            />
            <Route
              path="/employees/:id"
              element={<EmployeeDetailPage />}
            />
            <Route
              path="/employees/:id/edit"
              element={<UpdateEmployeePage />}
            />
          </Route>
        </Route>

        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

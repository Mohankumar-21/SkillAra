import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { ToastProvider } from "./components/ui/Toast.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminLayout from "./components/AdminLayout.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Tenants from "./pages/Tenants.jsx";
import CreateTenant from "./pages/CreateTenant.jsx";
import EditTenant from "./pages/EditTenant.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";
import OrganizationTypes from "./pages/OrganizationTypes.jsx";
import RolesPermissions from "./pages/RolesPermissions.jsx";
import OwnershipRequests from "./pages/OwnershipRequests.jsx";
import SuperAdminHostGuard from "./components/SuperAdminHostGuard.jsx";

function AppRoutes() {
  const { loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute roles={["SUPER_ADMIN", "superadmin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="tenants" element={<Tenants />} />
        <Route path="tenants/new" element={<CreateTenant />} />
        <Route path="tenants/:id/edit" element={<EditTenant />} />
        <Route path="organization-types" element={<OrganizationTypes />} />
        <Route path="billing" element={<ComingSoon title="Billing and plans" />} />
        <Route path="platform/users" element={<ComingSoon title="Platform users" />} />
        <Route path="roles" element={<RolesPermissions />} />
        <Route path="ownership-transfers" element={<OwnershipRequests />} />
        <Route path="moderation" element={<ComingSoon title="Moderation" />} />
        <Route path="analytics" element={<ComingSoon title="Analytics" />} />
        <Route path="ai-system" element={<ComingSoon title="AI and system" />} />
        <Route path="settings" element={<ComingSoon title="Settings" />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <SuperAdminHostGuard>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </SuperAdminHostGuard>
      </ToastProvider>
    </AuthProvider>
  );
}

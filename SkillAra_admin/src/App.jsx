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
import OrganizationTypes from "./pages/OrganizationTypes.jsx";
import RolesPermissions from "./pages/RolesPermissions.jsx";
import OwnershipRequests from "./pages/OwnershipRequests.jsx";
import SuperAdminHostGuard from "./components/SuperAdminHostGuard.jsx";
import BillingPlans from "./pages/BillingPlans.jsx";
import Analytics from "./pages/Analytics.jsx";
import AISystem from "./pages/AISystem.jsx";
import PlatformSettings from "./pages/PlatformSettings.jsx";

function AppRoutes() {
  const { loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />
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
        <Route path="billing" element={<BillingPlans />} />
        <Route path="roles" element={<RolesPermissions />} />
        <Route path="ownership-transfers" element={<OwnershipRequests />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="ai-system" element={<AISystem />} />
        <Route path="settings" element={<PlatformSettings />} />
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

import { Navigate } from "react-router-dom";

export default function CreateTenant() {
  return <Navigate to="/tenants?new=1" replace />;
}

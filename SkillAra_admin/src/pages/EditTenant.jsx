import { Navigate, useParams } from "react-router-dom";

export default function EditTenant() {
  const { id } = useParams();
  return <Navigate to={`/tenants?edit=${id}`} replace />;
}

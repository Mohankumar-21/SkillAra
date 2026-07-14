import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchTenants } from "../api/admin.js";
import Pagination from "../components/ui/Pagination.jsx";
import { usePagination } from "../hooks/usePagination.js";
import { getTenantDisplayHost, getTenantSubdomain, getRootDomain } from "../utils/tenant.js";

function StatCard({ label, value, prefix = "" }) {
  return (
    <div className="admin-card p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">
        {prefix}
        {typeof value === "number" ? value.toLocaleString() : value}
      </p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    ACTIVE: "text-emerald-600",
    TRIAL: "text-amber-600",
    EXPIRED: "text-red-600",
  };
  const labels = { ACTIVE: "Active", TRIAL: "Trial", EXPIRED: "Expired" };
  return (
    <span className={`font-medium ${styles[status] || "text-slate-500"}`}>
      {labels[status] || status}
    </span>
  );
}

export default function Dashboard() {
  const { user, superAdmin } = useAuth();
  const tenant = getTenantSubdomain();
  const root = getRootDomain() || "skillara.com";
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(superAdmin);

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalItems,
    pagedItems: pagedTenants,
  } = usePagination(tenants);

  useEffect(() => {
    if (!superAdmin) return;
    fetchTenants()
      .then((data) => setTenants(Array.isArray(data) ? data : []))
      .catch(() => setTenants([]))
      .finally(() => setLoading(false));
  }, [superAdmin]);

  if (superAdmin) {
    const totalUsers = tenants.reduce((sum, t) => sum + (t.user_count || 0), 0);
    const recent = pagedTenants;

    return (
      <div>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Platform dashboard</h1>
            <p className="mt-1 text-slate-500">Welcome, Admin</p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Organizations" value={tenants.length} />
          <StatCard label="Total users" value={totalUsers} />
          <StatCard label="Monthly revenue" value={0} prefix="$" />
          <StatCard label="Active courses" value={0} />
        </div>

        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Recent organizations</h2>
            <Link
              to="/tenants?new=1"
              className="admin-btn-primary"
            >
              + New organization
            </Link>
          </div>

          <div className="admin-table">
            {loading ? (
              <p className="p-8 text-center text-slate-500">Loading...</p>
            ) : (
              <>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="px-5 py-3 font-medium">Organization</th>
                      <th className="px-5 py-3 font-medium">Plan</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((t) => (
                      <tr key={t._id} className="admin-table-row border-b border-slate-100 last:border-0">
                        <td className="px-5 py-4 font-mono text-indigo-600">
                          {t.sub_domain}.{root}
                        </td>
                        <td className="px-5 py-4 text-slate-700">{t.plan || "FREE"}</td>
                        <td className="px-5 py-4">
                          <StatusBadge
                            status={t.subscriptionStatus || (t.status ? "ACTIVE" : "EXPIRED")}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {recent.length === 0 && (
                  <p className="p-8 text-center text-slate-500">No organizations yet.</p>
                )}
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  pageSize={pageSize}
                  onPageChange={setPage}
                  onPageSizeChange={setPageSize}
                  itemLabel="organization"
                />
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Organization dashboard</h1>
      <p className="mt-1 text-slate-500">
        {getTenantDisplayHost(tenant)} — {user?.email}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          to="/users"
          className="admin-card admin-card-interactive p-6"
        >
          <h2 className="font-semibold text-slate-900">Manage users</h2>
          <p className="mt-1 text-sm text-slate-500">View students and tutors</p>
        </Link>
        <Link
          to="/users/new"
          className="admin-card admin-card-interactive p-6"
        >
          <h2 className="font-semibold text-slate-900">+ Create user</h2>
          <p className="mt-1 text-sm text-slate-500">Add a student or tutor account</p>
        </Link>
      </div>
    </div>
  );
}

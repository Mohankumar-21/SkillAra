import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchTenants, resetTenantAdminPassword, updateTenantStatus } from "../api/admin.js";
import { getErrorMessage } from "../api/client.js";
import CreateTenantForm from "../components/CreateTenantForm.jsx";
import EditTenantPanel from "../components/EditTenantPanel.jsx";
import SlidePanel from "../components/ui/SlidePanel.jsx";
import FilterBar from "../components/ui/FilterBar.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import { useToast } from "../components/ui/Toast.jsx";
import { usePagination } from "../hooks/usePagination.js";
import { getRootDomain } from "../utils/tenant.js";

function StatusBadge({ subscriptionStatus }) {
  const styles = { ACTIVE: "text-emerald-400", TRIAL: "text-amber-400", EXPIRED: "text-red-400" };
  const labels = { ACTIVE: "Active", TRIAL: "Trial", EXPIRED: "Expired" };
  return (
    <span className={`font-medium ${styles[subscriptionStatus] || "text-slate-400"}`}>
      {labels[subscriptionStatus] || subscriptionStatus}
    </span>
  );
}

function StatusToggle({ active, disabled, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      disabled={disabled}
      onClick={() => onChange(!active)}
      title={active ? "Set inactive" : "Set active"}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
        active ? "bg-emerald-500" : "bg-slate-600"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          active ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export default function Tenants() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const showCreatePanel = searchParams.get("new") === "1";
  const editId = searchParams.get("edit");
  const panelOpen = showCreatePanel || Boolean(editId);

  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [resettingId, setResettingId] = useState(null);
  const [search, setSearch] = useState("");
  const root = getRootDomain() || "skillara.com";

  const filteredTenants = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tenants;
    return tenants.filter(
      (t) =>
        t.tenant_name?.toLowerCase().includes(q) ||
        t.sub_domain?.toLowerCase().includes(q) ||
        t.email?.toLowerCase().includes(q) ||
        (t.plan || "").toLowerCase().includes(q)
    );
  }, [tenants, search]);

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalItems,
    pagedItems: pagedTenants,
  } = usePagination(filteredTenants, { resetDeps: [search] });

  const loadTenants = useCallback(() => {
    setLoading(true);
    fetchTenants()
      .then((data) => setTenants(Array.isArray(data) ? data : []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadTenants();
  }, [loadTenants]);

  const closePanel = () => setSearchParams({});
  const openCreatePanel = () => setSearchParams({ new: "1" });
  const openEditPanel = (id) => setSearchParams({ edit: id });

  const handleCreated = () => {
    loadTenants();
    closePanel();
  };

  const handleStatusToggle = async (tenant) => {
    const next = tenant.status === false;
    setTogglingId(tenant._id);
    try {
      await updateTenantStatus(tenant._id, next);
      setTenants((list) =>
        list.map((t) => (t._id === tenant._id ? { ...t, status: next } : t))
      );
      toast(next ? "Organization activated" : "Organization deactivated", "success");
    } catch (err) {
      toast(getErrorMessage(err), "error");
    } finally {
      setTogglingId(null);
    }
  };

  const handleResetOwnerLogin = async (tenant) => {
    setResettingId(tenant._id);
    try {
      const data = await resetTenantAdminPassword(tenant._id);
      const loginHost = `${tenant.sub_domain}.localhost:5173`;
      if (data.temporaryPassword) {
        toast(
          `Owner login reset. Open http://${loginHost}/login — email: ${data.email} — password: ${data.temporaryPassword}`,
          "success"
        );
      } else {
        toast(`New temporary password emailed to ${data.email}`, "success");
      }
    } catch (err) {
      toast(getErrorMessage(err), "error");
    } finally {
      setResettingId(null);
    }
  };

  return (
    <>
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Organizations</h1>
            <p className="mt-1 text-slate-500">All tenant workspaces on the platform</p>
          </div>
          {!panelOpen && (
            <button
              type="button"
              onClick={openCreatePanel}
              className="admin-btn-primary"
            >
              + New organization
            </button>
          )}
        </div>

        <FilterBar onClear={() => setSearch("")} showClear={Boolean(search.trim())}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search organizations..."
            className="admin-input admin-filter-search"
          />
        </FilterBar>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="mt-8 text-slate-500">Loading...</p>
        ) : (
          <div className="admin-table mt-6 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-5 py-3 font-medium">Organization</th>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Users</th>
                  <th className="px-5 py-3 font-medium">Plan</th>
                  <th className="px-5 py-3 font-medium">Subscription</th>
                  <th className="px-5 py-3 font-medium">Active</th>
                  <th className="px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedTenants.map((t) => (
                  <tr key={t._id} className="admin-table-row border-b border-slate-100 last:border-0">
                    <td className="px-5 py-4 font-mono text-indigo-600">
                      {t.sub_domain}.{root}
                    </td>
                    <td className="px-5 py-4 text-slate-800">{t.tenant_name}</td>
                    <td className="px-5 py-4 text-slate-500">{t.user_count || 0}</td>
                    <td className="px-5 py-4 text-slate-700">{t.plan || "FREE"}</td>
                    <td className="px-5 py-4">
                      <StatusBadge subscriptionStatus={t.subscriptionStatus} />
                    </td>
                    <td className="px-5 py-4">
                      <StatusToggle
                        active={t.status !== false}
                        disabled={togglingId === t._id}
                        onChange={() => handleStatusToggle(t)}
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openEditPanel(t._id)}
                          className="admin-btn-secondary px-3 py-1.5 text-xs"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={resettingId === t._id}
                          onClick={() => handleResetOwnerLogin(t)}
                          className="admin-btn-secondary px-3 py-1.5 text-xs"
                        >
                          {resettingId === t._id ? "Resetting…" : "Reset owner login"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredTenants.length === 0 && (
              <p className="p-8 text-center text-slate-500">
                {tenants.length === 0 ? "No organizations yet." : "No organizations match your search."}
              </p>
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
          </div>
        )}
      </div>

      <SlidePanel
        open={panelOpen}
        onClose={closePanel}
        ariaLabel={showCreatePanel ? "Create organization" : "Edit organization"}
        width="w-full max-w-[min(100vw,72rem)]"
      >
        {showCreatePanel ? (
          <CreateTenantForm onSuccess={handleCreated} onCancel={closePanel} />
        ) : (
          <EditTenantPanel
            tenantId={editId}
            onClose={closePanel}
            onSaved={() => {
              loadTenants();
              closePanel();
            }}
          />
        )}
      </SlidePanel>
    </>
  );
}

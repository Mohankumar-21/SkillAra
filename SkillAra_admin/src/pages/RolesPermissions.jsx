import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MOCK_PLATFORM_USERS } from "../data/rolesPermissions.js";
import PermissionMatrix from "../components/roles/PermissionMatrix.jsx";
import { usePlatformRoles } from "../hooks/usePlatformRoles.js";
import FilterBar from "../components/ui/FilterBar.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import PanelCloseButton from "../components/ui/PanelCloseButton.jsx";
import { useToast } from "../components/ui/Toast.jsx";
import { usePagination } from "../hooks/usePagination.js";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function RoleBadge({ type }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
        type === "system" ? "bg-violet-100 text-violet-600" : "bg-sky-100 text-sky-600"
      }`}
    >
      {type === "system" ? "System" : "Custom"}
    </span>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
        status === "active" ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-600"
      }`}
    >
      {status === "active" ? "Active" : "Inactive"}
    </span>
  );
}

export default function RolesPermissions() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const panel = searchParams.get("panel");
  const roleId = searchParams.get("id");

  const {
    allRoles,
    permissionModules,
    loading,
    reload,
    createRole,
    updateRole,
    deleteRole,
    toggleRoleStatus,
    countPermissions,
  } = usePlatformRoles();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [permSearch, setPermSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [cloneSource, setCloneSource] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    roleType: "custom",
    status: "active",
    permissions: {},
  });

  const filtered = useMemo(() => {
    let list = [...allRoles];
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          (r.createdBy || "").toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") list = list.filter((r) => r.status === statusFilter);
    if (typeFilter !== "all") list = list.filter((r) => r.roleType === typeFilter);

    list.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "created") return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === "permissions") return countPermissions(b.permissions) - countPermissions(a.permissions);
      if (sortBy === "users") return (b.usersAssigned || 0) - (a.usersAssigned || 0);
      return 0;
    });
    return list;
  }, [allRoles, search, statusFilter, typeFilter, sortBy]);

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalItems,
    pagedItems: paged,
  } = usePagination(filtered, {
    resetDeps: [search, statusFilter, typeFilter, sortBy],
  });

  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== "all" || typeFilter !== "all" || sortBy !== "name";

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setTypeFilter("all");
    setSortBy("name");
  };

  const activeRole = allRoles.find((r) => r.id === roleId);

  const openPanel = (mode, id = null) => {
    if (mode === "create") {
      setForm({ name: "", description: "", roleType: "custom", status: "active", permissions: {} });
      setSearchParams({ panel: "create" });
    } else if (mode === "edit" && id) {
      const role = allRoles.find((r) => r.id === id);
      if (role) setForm({ name: role.name, description: role.description, roleType: role.roleType, status: role.status, permissions: { ...role.permissions } });
      setSearchParams({ panel: "edit", id });
    } else if (mode === "view" && id) {
      setSearchParams({ panel: "view", id });
    }
  };

  const closePanel = () => setSearchParams({});

  const refresh = async () => {
    await reload();
    toast("Roles refreshed", "info");
  };

  const exportRoles = () => {
    const header = "Name,Type,Status,Users,Permissions,Created By,Created\n";
    const rows = filtered
      .map(
        (r) =>
          `"${r.name}","${r.roleType}","${r.status}",${r.usersAssigned || 0},${countPermissions(r.permissions)},"${r.createdBy}","${r.createdAt}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "platform-roles.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("Roles exported", "success");
  };

  const validateForm = () => {
    const name = form.name.trim();
    if (name.length < 3 || name.length > 50) {
      toast("Role name must be 3–50 characters", "error");
      return false;
    }
    if (form.description.length > 250) {
      toast("Description max 250 characters", "error");
      return false;
    }
    const dup = allRoles.find(
      (r) => r.name.toLowerCase() === name.toLowerCase() && r.id !== roleId
    );
    if (dup) {
      toast("Role name already exists", "error");
      return false;
    }
    return true;
  };

  const saveRole = async () => {
    if (!validateForm()) return;

    try {
      if (panel === "create" || cloneSource) {
        await createRole({
          name: form.name,
          description: form.description,
          status: form.status,
          permissions: form.permissions,
        });
        toast(cloneSource ? "Role cloned" : "Role created", "success");
        setCloneSource(null);
        closePanel();
        return;
      }

      if (panel === "edit" && roleId) {
        const role = allRoles.find((r) => r.id === roleId);
        if (role?.roleType === "system" && role?.protected) {
          await updateRole(roleId, { permissions: form.permissions });
        } else {
          await updateRole(roleId, form);
        }
        toast("Role updated", "success");
        closePanel();
      }
    } catch {
      toast("Could not save role. Please try again.", "error");
    }
  };

  const toggleStatus = async (role) => {
    if (role.slug === "super-admin" && role.status === "active") {
      toast("At least one Super Admin must remain active", "error");
      return;
    }
    if (role.protected && role.roleType === "system") {
      toast("System roles cannot be disabled", "info");
      return;
    }
    try {
      await toggleRoleStatus(role.id);
      toast(`Role ${role.status === "active" ? "disabled" : "enabled"}`, "success");
    } catch {
      toast("Could not update role status", "error");
    }
  };

  const confirmDelete = async () => {
    const role = deleteTarget;
    if (!role || role.roleType === "system") return;
    if (role.usersAssigned > 0) {
      toast("Cannot delete role with assigned users", "error");
      setDeleteTarget(null);
      return;
    }
    try {
      await deleteRole(role.id);
      toast("Role deleted", "success");
    } catch {
      toast("Could not delete role", "error");
    }
    setDeleteTarget(null);
  };

  const assignedUsers = useMemo(
    () => MOCK_PLATFORM_USERS.filter((u) => u.roleId === roleId),
    [roleId]
  );

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Roles & Permissions</h1>
          <p className="mt-1 text-slate-500">Platform super admin roles — not organization roles</p>
        </div>
        <button
          type="button"
          onClick={() => openPanel("create")}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          + Create Role
        </button>
      </div>

      <FilterBar onClear={clearFilters} showClear={hasActiveFilters}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search roles..."
          className="admin-input admin-filter-search"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="admin-input admin-filter-select text-slate-700"
          aria-label="Filter by status"
        >
          <option value="all">All status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="admin-input admin-filter-select text-slate-700"
          aria-label="Filter by type"
        >
          <option value="all">All types</option>
          <option value="system">System</option>
          <option value="custom">Custom</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="admin-input admin-filter-select text-slate-700"
          aria-label="Sort roles"
        >
          <option value="name">Sort: Name</option>
          <option value="created">Sort: Created</option>
          <option value="permissions">Sort: Permissions</option>
          <option value="users">Sort: Users</option>
        </select>
        <button type="button" onClick={refresh} className="admin-btn-secondary">
          ↻ Refresh
        </button>
        <button type="button" onClick={exportRoles} className="admin-btn-secondary">
          Export
        </button>
      </FilterBar>

      <div className="admin-table mt-4">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : paged.length === 0 ? (
          <p className="p-12 text-center text-slate-500">No roles match your filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-5 py-3 font-medium">Role Name</th>
                  <th className="px-5 py-3 font-medium">Description</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Users</th>
                  <th className="px-5 py-3 font-medium">Permissions</th>
                  <th className="px-5 py-3 font-medium">Created By</th>
                  <th className="px-5 py-3 font-medium">Created</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((role) => (
                  <tr key={role.id} className="admin-table-row border-b border-slate-100 last:border-0">
                    <td className="px-5 py-4 font-medium text-slate-900">{role.name}</td>
                    <td className="max-w-[200px] truncate px-5 py-4 text-slate-500">{role.description}</td>
                    <td className="px-5 py-4"><RoleBadge type={role.roleType} /></td>
                    <td className="px-5 py-4 text-slate-500">{role.usersAssigned || 0}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-600">
                        {countPermissions(role.permissions)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-500">{role.createdBy}</td>
                    <td className="px-5 py-4 text-slate-500">{formatDate(role.createdAt)}</td>
                    <td className="px-5 py-4"><StatusBadge status={role.status} /></td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        <button type="button" onClick={() => openPanel("view", role.id)} className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-900">View</button>
                        <button type="button" onClick={() => openPanel("edit", role.id)} className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-900">Edit</button>
                        <button type="button" onClick={() => { setCloneSource(role); setForm({ name: `${role.name} Copy`, description: role.description, roleType: "custom", status: "active", permissions: { ...role.permissions } }); setSearchParams({ panel: "create" }); }} className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-900">Clone</button>
                        <button type="button" onClick={() => toggleStatus(role)} className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-900">{role.status === "active" ? "Disable" : "Enable"}</button>
                        {role.roleType === "custom" && (
                          <button type="button" onClick={() => setDeleteTarget(role)} className="rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50">Delete</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="role"
        />
      </div>

      {panel && (
        <div className="fixed inset-0 z-50 flex">
          <button type="button" className="flex-1 bg-black/60 backdrop-blur-sm" onClick={closePanel} aria-label="Close" />
          <aside className="flex w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl">
            <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold text-slate-900">
                  {panel === "create" && (cloneSource ? "Clone Role" : "Create Role")}
                  {panel === "edit" && "Edit Role"}
                  {panel === "view" && "Role Details"}
                </h2>
              </div>
              <PanelCloseButton onClick={closePanel} />
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {panel === "view" && activeRole ? (
                <div className="space-y-6">
                  <div className="admin-card space-y-3 p-4">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-semibold text-slate-900">{activeRole.name}</h3>
                      <RoleBadge type={activeRole.roleType} />
                      <StatusBadge status={activeRole.status} />
                    </div>
                    <p className="text-sm text-slate-500">{activeRole.description}</p>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div><span className="text-slate-500">Created by</span><p className="text-slate-800">{activeRole.createdBy}</p></div>
                      <div><span className="text-slate-500">Created</span><p className="text-slate-800">{formatDate(activeRole.createdAt)}</p></div>
                      <div><span className="text-slate-500">Updated</span><p className="text-slate-800">{formatDate(activeRole.updatedAt)}</p></div>
                      <div><span className="text-slate-500">Permissions</span><p className="text-slate-800">{countPermissions(activeRole.permissions)}</p></div>
                    </div>
                  </div>
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-slate-700">Assigned users</h4>
                    {assignedUsers.length === 0 ? (
                      <p className="text-sm text-slate-500">No users assigned</p>
                    ) : (
                      <ul className="space-y-2">
                        {assignedUsers.map((u) => (
                          <li key={u.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
                            <div>
                              <p className="text-slate-800">{u.name}</p>
                              <p className="text-xs text-slate-500">{u.email}</p>
                            </div>
                            <span className="text-xs text-slate-500">Last login {formatDate(u.lastLogin)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <PermissionMatrix permissions={activeRole.permissions} onChange={() => {}} readOnly modules={permissionModules} />
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm text-slate-500">Role name *</label>
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      disabled={panel === "edit" && activeRole?.roleType === "system"}
                      className="admin-input disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm text-slate-500">Description</label>
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value.slice(0, 250) })}
                      rows={3}
                      className="admin-input"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-sm text-slate-500">Role type</label>
                      <input value={form.roleType === "system" ? "System" : "Custom"} disabled className="admin-input text-slate-500" />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm text-slate-500">Status</label>
                      <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="admin-input"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                  <input
                    value={permSearch}
                    onChange={(e) => setPermSearch(e.target.value)}
                    placeholder="Search permissions..."
                    className="admin-input"
                  />
                  <PermissionMatrix
                    permissions={form.permissions}
                    onChange={(permissions) => setForm({ ...form, permissions })}
                    search={permSearch}
                    modules={permissionModules}
                    readOnly={panel === "edit" && activeRole?.protected && activeRole?.slug === "super-admin"}
                  />
                </div>
              )}
            </div>
            {panel !== "view" && (
              <footer className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
                <button type="button" onClick={closePanel} className="admin-btn-secondary">Cancel</button>
                <button type="button" onClick={saveRole} className="admin-btn-primary">
                  {panel === "create" ? "Create Role" : "Save Changes"}
                </button>
              </footer>
            )}
          </aside>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="admin-card w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-900">Delete role?</h3>
            <p className="mt-2 text-sm text-slate-500">
              Permanently delete <strong className="text-slate-800">{deleteTarget.name}</strong>? This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">Cancel</button>
              <button type="button" onClick={confirmDelete} className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-500">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

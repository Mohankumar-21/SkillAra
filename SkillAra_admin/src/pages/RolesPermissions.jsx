import Icon from "../components/ui/Icon.jsx";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MOCK_PLATFORM_USERS } from "../data/rolesPermissions.js";
import PermissionMatrix from "../components/roles/PermissionMatrix.jsx";
import { usePlatformRoles } from "../hooks/usePlatformRoles.js";
import FilterBar from "../components/ui/FilterBar.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import PanelCloseButton from "../components/ui/PanelCloseButton.jsx";
import { TableAction, TableActions } from "../components/ui/TableActions.jsx";
import {
  Button,
  EmptyState,
  PageHeader,
  TableSkeleton,
} from "../components/ui/primitives.jsx";
import { useToast } from "../components/ui/Toast.jsx";
import { usePagination } from "../hooks/usePagination.js";
import { BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, TABLE_SHELL } from "../components/ui/styles.js";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function RoleBadge({ type }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
        type === "system" ? "bg-brand-subtle text-brand" : "bg-surface-sunken text-ink-muted"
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
        status === "active" ? "bg-success-subtle text-success" : "bg-surface-sunken text-ink-muted"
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
      <PageHeader
        title="Roles and permissions"
        description="Platform super-admin roles. Organization roles are managed inside each tenant."
        actions={
          <Button onClick={() => openPanel("create")}>
            <Icon name="plus" size={16} />
            Create role
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchLabel="Search roles"
        searchPlaceholder="Search roles by name or description"
        filters={[
          {
            id: "status",
            label: "Status",
            value: statusFilter,
            onChange: setStatusFilter,
            defaultValue: "all",
            options: [
              { value: "all", label: "All statuses" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ],
          },
          {
            id: "type",
            label: "Role type",
            value: typeFilter,
            onChange: setTypeFilter,
            defaultValue: "all",
            options: [
              { value: "all", label: "All types" },
              { value: "system", label: "System" },
              { value: "custom", label: "Custom" },
            ],
          },
        ]}
        sort={{
          label: "Sort roles",
          value: sortBy,
          onChange: setSortBy,
          options: [
            { value: "name", label: "Sort: name" },
            { value: "created", label: "Sort: created" },
            { value: "permissions", label: "Sort: permissions" },
            { value: "users", label: "Sort: users" },
          ],
        }}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={refresh}>
              <Icon name="refresh" size={14} />
              Refresh
            </Button>
            <Button variant="secondary" size="sm" onClick={exportRoles}>
              <Icon name="download" size={14} />
              Export
            </Button>
          </>
        }
      />

      <div className={`${TABLE_SHELL} mt-4`}>
        {loading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : paged.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              icon="search"
              title="No roles match those filters"
              description="Try a different search term, or clear the filters."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon="roles"
              title="No roles yet"
              description="Create a role to define what platform operators can reach."
              action={
                <Button onClick={() => openPanel("create")}>
                  <Icon name="plus" size={16} />
                  Create role
                </Button>
              }
            />
          )
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[900px]">
              <thead>
                <tr>
                  <th scope="col">Role</th>
                  <th scope="col">Type</th>
                  <th scope="col" className="text-right">Users</th>
                  <th scope="col" className="text-right">Permissions</th>
                  <th scope="col">Created</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((role) => (
                  <tr key={role.id}>
                    <td>
                      <p className="font-medium text-ink">{role.name}</p>
                      {role.description && (
                        <p className="mt-0.5 max-w-[32ch] truncate text-xs text-ink-subtle">
                          {role.description}
                        </p>
                      )}
                    </td>
                    <td><RoleBadge type={role.roleType} /></td>
                    <td className="tabular text-right">{role.usersAssigned || 0}</td>
                    <td className="tabular text-right">{countPermissions(role.permissions)}</td>
                    <td>
                      <p>{formatDate(role.createdAt)}</p>
                      <p className="text-xs text-ink-subtle">{role.createdBy}</p>
                    </td>
                    <td><StatusBadge status={role.status} /></td>
                    <td className="text-right">
                      <TableActions>
                        <TableAction variant="view" onClick={() => openPanel("view", role.id)}>
                          <Icon name="view" size={13} />
                          View
                        </TableAction>
                        <TableAction variant="edit" onClick={() => openPanel("edit", role.id)}>
                          <Icon name="edit" size={13} />
                          Edit
                        </TableAction>
                        <TableAction
                          onClick={() => {
                            setCloneSource(role);
                            setForm({
                              name: `${role.name} Copy`,
                              description: role.description,
                              roleType: "custom",
                              status: "active",
                              permissions: { ...role.permissions },
                            });
                            setSearchParams({ panel: "create" });
                          }}
                        >
                          <Icon name="copy" size={13} />
                          Clone
                        </TableAction>
                        <TableAction onClick={() => toggleStatus(role)}>
                          {role.status === "active" ? "Disable" : "Enable"}
                        </TableAction>
                        {role.roleType === "custom" && (
                          <TableAction variant="danger" onClick={() => setDeleteTarget(role)}>
                            <Icon name="trash" size={13} />
                            Delete
                          </TableAction>
                        )}
                      </TableActions>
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
          <aside className="flex w-full max-w-2xl flex-col border-l border-line bg-surface shadow-2xl">
            <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold text-ink">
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
                  <div className={`${CARD} space-y-3 p-4`}>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-semibold text-ink">{activeRole.name}</h3>
                      <RoleBadge type={activeRole.roleType} />
                      <StatusBadge status={activeRole.status} />
                    </div>
                    <p className="text-sm text-ink-subtle">{activeRole.description}</p>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div><span className="text-ink-subtle">Created by</span><p className="text-ink">{activeRole.createdBy}</p></div>
                      <div><span className="text-ink-subtle">Created</span><p className="text-ink">{formatDate(activeRole.createdAt)}</p></div>
                      <div><span className="text-ink-subtle">Updated</span><p className="text-ink">{formatDate(activeRole.updatedAt)}</p></div>
                      <div><span className="text-ink-subtle">Permissions</span><p className="text-ink">{countPermissions(activeRole.permissions)}</p></div>
                    </div>
                  </div>
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-ink-muted">Assigned users</h4>
                    {assignedUsers.length === 0 ? (
                      <p className="text-sm text-ink-subtle">No users assigned</p>
                    ) : (
                      <ul className="space-y-2">
                        {assignedUsers.map((u) => (
                          <li key={u.id} className="flex items-center justify-between rounded-control border border-line bg-surface px-3 py-2 text-sm">
                            <div>
                              <p className="text-ink">{u.name}</p>
                              <p className="text-xs text-ink-subtle">{u.email}</p>
                            </div>
                            <span className="text-xs text-ink-subtle">Last login {formatDate(u.lastLogin)}</span>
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
                    <label className="mb-1 block text-sm text-ink-subtle">Role name *</label>
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      disabled={panel === "edit" && activeRole?.roleType === "system"}
                      className={`${INPUT} disabled:opacity-60`}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm text-ink-subtle">Description</label>
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value.slice(0, 250) })}
                      rows={3}
                      className={`${INPUT}`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-sm text-ink-subtle">Role type</label>
                      <input value={form.roleType === "system" ? "System" : "Custom"} disabled className={`${INPUT} text-ink-subtle`} />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm text-ink-subtle">Status</label>
                      <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className={`${INPUT}`}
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
                    className={`${INPUT}`}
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
              <footer className="flex justify-end gap-3 border-t border-line bg-surface-sunken px-6 py-4">
                <button type="button" onClick={closePanel} className={`${BTN_SECONDARY}`}>Cancel</button>
                <button type="button" onClick={saveRole} className={`${BTN_PRIMARY}`}>
                  {panel === "create" ? "Create Role" : "Save Changes"}
                </button>
              </footer>
            )}
          </aside>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className={`${CARD} w-full max-w-md p-6 shadow-2xl`}>
            <h3 className="text-lg font-semibold text-ink">Delete role?</h3>
            <p className="mt-2 text-sm text-ink-subtle">
              Permanently delete <strong className="text-ink">{deleteTarget.name}</strong>? This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-control border border-line px-4 py-2 text-sm text-ink-muted hover:bg-surface-sunken">Cancel</button>
              <button type="button" onClick={confirmDelete} className="rounded-control bg-danger px-4 py-2 text-sm text-white hover:bg-red-500">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Breadcrumb from "../components/ui/Breadcrumb.jsx";
import Drawer from "../components/ui/Drawer.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import FilterBar from "../components/ui/FilterBar.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import { EmptyState, TableSkeleton } from "../components/ui/OrgBadges.jsx";
import { TableAction, TableActions } from "../components/ui/TableActions.jsx";
import { useToast } from "../components/ui/Toast.jsx";
import { usePagination } from "../hooks/usePagination.js";
import { useOrganizationTypes } from "../hooks/useOrganizationTypes.js";

const inputClass = "admin-input";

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

export default function OrganizationTypes() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const panel = searchParams.get("panel");
  const itemId = searchParams.get("id");

  const { items, loading, createItem, updateItem, deleteItem } = useOrganizationTypes();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", description: "", status: "active" });

  const filtered = useMemo(() => {
    let list = [...items];
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.code || "").toLowerCase().includes(q) ||
          (i.description || "").toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") list = list.filter((i) => i.status === statusFilter);
    list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name));
    return list;
  }, [items, search, statusFilter]);

  const { page, setPage, pageSize, setPageSize, totalPages, totalItems, pagedItems } = usePagination(
    filtered,
    { resetDeps: [search, statusFilter] }
  );

  const openCreate = () => {
    setForm({ name: "", code: "", description: "", status: "active" });
    setSearchParams({ panel: "create" });
  };

  const openEdit = (item) => {
    setForm({
      name: item.name,
      code: item.code || "",
      description: item.description || "",
      status: item.status,
    });
    setSearchParams({ panel: "edit", id: item.id });
  };

  const closePanel = () => setSearchParams({});

  const saveItem = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (name.length < 2) {
      toast("Name must be at least 2 characters", "error");
      return;
    }

    setSubmitting(true);
    try {
      if (panel === "create") {
        await createItem({
          name,
          code: form.code.trim(),
          description: form.description.trim(),
          status: form.status,
        });
        toast("Organization type created", "success");
      } else if (panel === "edit" && itemId) {
        await updateItem(itemId, {
          name,
          code: form.code.trim(),
          description: form.description.trim(),
          status: form.status,
        });
        toast("Organization type updated", "success");
      }
      closePanel();
    } catch {
      toast("Could not save. Check for duplicate names.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteItem(deleteTarget.id);
      toast("Deleted successfully", "success");
    } catch {
      toast("Cannot delete — type may be assigned to organizations", "error");
    }
    setDeleteTarget(null);
  };

  const panelOpen = panel === "create" || panel === "edit";
  const panelTitle = panel === "create" ? "Add organization type" : "Edit organization type";

  return (
    <div>
      <Breadcrumb items={[{ label: "Platform", to: "/" }, { label: "Organization types" }]} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Organization types</h1>
          <p className="mt-1 text-slate-500">
            Manage organization types used when creating tenants. Each tenant stores the selected type&apos;s MongoDB ID.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="admin-btn-primary">
          + Add organization type
        </button>
      </div>

      <FilterBar
        onClear={() => {
          setSearch("");
          setStatusFilter("all");
        }}
        showClear={Boolean(search.trim()) || statusFilter !== "all"}
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search organization types..."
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
      </FilterBar>

      <div className="admin-table mt-4">
        {loading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : pagedItems.length === 0 ? (
          <EmptyState
            title="No organization types yet"
            description="Create organization types to use in the tenant creation wizard."
            action={
              <button type="button" onClick={openCreate} className="admin-btn-primary">
                + Add organization type
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Code</th>
                  <th>Status</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((item) => (
                  <tr key={item.id} className="admin-table-row border-b border-slate-100 last:border-0">
                    <td>
                      <p className="font-medium text-slate-900">{item.name}</p>
                    </td>
                    <td>
                      <span className="block max-w-[280px] truncate text-slate-500" title={item.description || undefined}>
                        {item.description || "—"}
                      </span>
                    </td>
                    <td>
                      <span className="font-mono text-xs text-slate-600">{item.code || "—"}</span>
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <TableActions>
                        <TableAction variant="edit" onClick={() => openEdit(item)}>
                          Edit
                        </TableAction>
                        <TableAction variant="warn" onClick={() => setDeleteTarget(item)}>
                          Delete
                        </TableAction>
                      </TableActions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && pagedItems.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        )}
      </div>

      <Drawer open={panelOpen} onClose={closePanel} title={panelTitle}>
        <form onSubmit={saveItem} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
            <input
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
              placeholder="Training Institute"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Code</label>
            <input
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className={inputClass}
              placeholder="training-institute"
            />
            <p className="mt-1 text-xs text-slate-500">Optional slug — auto-generated from name if empty.</p>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
              placeholder="Optional description"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className={inputClass}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={closePanel} className="admin-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="admin-btn-primary">
              {submitting ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete organization type?"
        message={`"${deleteTarget?.name}" will be removed. This cannot be undone if no tenants use it.`}
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Drawer from "../components/ui/Drawer.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import FilterBar from "../components/ui/FilterBar.jsx";
import Icon from "../components/ui/Icon.jsx";
import { TableAction, TableActions } from "../components/ui/TableActions.jsx";
import { useToast } from "../components/ui/Toast.jsx";
import { usePagination } from "../hooks/usePagination.js";
import { useOrganizationTypes } from "../hooks/useOrganizationTypes.js";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  PageHeader,
  Select,
  Table,
  TableSkeleton,
  TableWrap,
  Td,
  Th,
  Tr,
} from "../components/ui/primitives.jsx";

const CODE_RE = /^[A-Z0-9]{3}$/;

function suggestCode(name) {
  const words = String(name || "")
    .trim()
    .split(/[\s-_]+/)
    .filter(Boolean);
  let code = words
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (code.length < 3) {
    code = (code + String(name || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase()).slice(0, 3);
  }
  return code.slice(0, 3).padEnd(3, "X");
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
  const [deleting, setDeleting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", status: "active" });
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    let list = [...items];
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (i) => i.name.toLowerCase().includes(q) || (i.code || "").toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") list = list.filter((i) => i.status === statusFilter);
    list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name));
    return list;
  }, [items, search, statusFilter]);

  const { page, setPage, pageSize, setPageSize, totalPages, totalItems, pagedItems } =
    usePagination(filtered, { resetDeps: [search, statusFilter] });

  const filtersActive = Boolean(search.trim()) || statusFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
  };

  const openCreate = () => {
    setForm({ name: "", code: "", status: "active" });
    setErrors({});
    setSearchParams({ panel: "create" });
  };

  const openEdit = (item) => {
    setForm({ name: item.name, code: String(item.code || "").toUpperCase(), status: item.status });
    setErrors({});
    setSearchParams({ panel: "edit", id: item.id });
  };

  const closePanel = () => setSearchParams({});

  const saveItem = async (e) => {
    e.preventDefault();

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase() || suggestCode(name);
    const nextErrors = {};

    if (name.length < 2) nextErrors.name = "Name must be at least 2 characters.";
    if (!CODE_RE.test(code)) nextErrors.code = "Code must be exactly 3 letters or numbers.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      if (panel === "create") {
        await createItem({ name, code, status: form.status });
        toast("Organization type created", "success");
      } else if (panel === "edit" && itemId) {
        await updateItem(itemId, { name, code, status: form.status });
        toast("Organization type updated", "success");
      }
      closePanel();
    } catch {
      setErrors({ name: "Could not save. That name or code may already exist." });
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteItem(deleteTarget.id);
      toast("Organization type deleted", "success");
      setDeleteTarget(null);
    } catch {
      toast("Could not delete. This type may still be assigned to organizations.", "error");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const panelOpen = panel === "create" || panel === "edit";
  const inUseCount = items.find((i) => i.id === itemId)?.organizationCount ?? 0;

  return (
    <>
      <PageHeader
        title="Organization types"
        description="The types offered when creating an organization. Each code is exactly 3 characters."
        actions={
          <Button onClick={openCreate}>
            <Icon name="plus" size={16} />
            Add type
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchLabel="Search organization types"
        searchPlaceholder="Search by name or code"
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
        ]}
      />

      <div className="mt-4">
        <TableWrap>
          {loading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : pagedItems.length === 0 ? (
            filtersActive ? (
              <EmptyState
                icon="search"
                title="No types match those filters"
                description="Try a different search term, or clear the filters."
                action={
                  <Button variant="secondary" onClick={clearFilters}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon="tag"
                title="No organization types yet"
                description="Add a type so it can be picked in the create-organization wizard."
                action={
                  <Button onClick={openCreate}>
                    <Icon name="plus" size={16} />
                    Add type
                  </Button>
                }
              />
            )
          ) : (
            <>
              <Table busy={loading}>
                <thead>
                  <tr>
                    <Th>Name</Th>
                    <Th>Code</Th>
                    <Th className="text-right">Organizations</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {pagedItems.map((item) => (
                    <Tr key={item.id}>
                      <Td className="font-medium text-ink">{item.name}</Td>
                      <Td>
                        <span className="font-mono text-xs text-ink-muted">{item.code || "—"}</span>
                      </Td>
                      <Td className="tabular text-right">{item.organizationCount ?? 0}</Td>
                      <Td>
                        <Badge variant={item.status === "active" ? "success" : "default"}>
                          {item.status === "active" ? "Active" : "Inactive"}
                        </Badge>
                      </Td>
                      <Td className="text-right">
                        <TableActions>
                          <TableAction variant="edit" onClick={() => openEdit(item)}>
                            <Icon name="edit" size={13} />
                            Edit
                          </TableAction>
                          <TableAction variant="danger" onClick={() => setDeleteTarget(item)}>
                            <Icon name="trash" size={13} />
                            Delete
                          </TableAction>
                        </TableActions>
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>

              <Pagination
                page={page}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                itemLabel="type"
              />
            </>
          )}
        </TableWrap>
      </div>

      <Drawer
        open={panelOpen}
        onClose={closePanel}
        title={panel === "create" ? "Add organization type" : "Edit organization type"}
        subtitle="Codes are used as a short identifier across the platform."
        width="max-w-lg"
        footer={
          <>
            <Button variant="secondary" onClick={closePanel} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" form="org-type-form" loading={submitting}>
              Save
            </Button>
          </>
        }
      >
        <form id="org-type-form" onSubmit={saveItem} className="space-y-5" noValidate>
          <Input
            label="Name"
            required
            minLength={2}
            value={form.name}
            error={errors.name}
            placeholder="Training Institute"
            onChange={(e) => {
              const name = e.target.value;
              setForm((f) => ({
                ...f,
                name,
                code: panel === "create" && !f.code ? suggestCode(name) : f.code,
              }));
            }}
          />

          <Input
            label="Code"
            required
            maxLength={3}
            value={form.code}
            error={errors.code}
            hint="Exactly 3 characters, A–Z and 0–9."
            placeholder="TRI"
            className="font-mono"
            onChange={(e) =>
              setForm({
                ...form,
                code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3),
              })
            }
          />

          <Select
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
          />

          {panel === "edit" && itemId && (
            <p className="flex items-start gap-1.5 rounded-control border border-line bg-surface-sunken p-3 text-sm text-ink-muted">
              <Icon name="info" size={15} className="mt-0.5 shrink-0" />
              <span>
                <span className="tabular font-semibold text-ink">{inUseCount}</span>{" "}
                {inUseCount === 1 ? "organization uses" : "organizations use"} this type.
              </span>
            </p>
          )}
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        danger
        loading={deleting}
        title="Delete this organization type?"
        message={
          <>
            <strong className="font-semibold text-ink">{deleteTarget?.name}</strong> will be removed
            and can no longer be chosen when creating an organization. Types already assigned to an
            organization cannot be deleted.
          </>
        }
        confirmLabel="Delete type"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

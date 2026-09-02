import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchTenants, resetTenantAdminPassword, updateTenantStatus } from "../api/admin.js";
import { getErrorMessage } from "../api/client.js";
import CreateTenantForm from "../components/CreateTenantForm.jsx";
import EditTenantPanel from "../components/EditTenantPanel.jsx";
import SlidePanel from "../components/ui/SlidePanel.jsx";
import FilterBar from "../components/ui/FilterBar.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import Icon from "../components/ui/Icon.jsx";
import { TableAction, TableActions } from "../components/ui/TableActions.jsx";
import { useToast } from "../components/ui/Toast.jsx";
import { usePagination } from "../hooks/usePagination.js";
import { getRootDomain } from "../utils/tenant.js";
import {
  BulkActionBar,
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  SortableTh,
  StatusDot,
  Table,
  TableSkeleton,
  TableWrap,
  Td,
  Th,
  Tr,
} from "../components/ui/primitives.jsx";

const STATUS_VARIANT = { ACTIVE: "success", TRIAL: "warning", EXPIRED: "error" };
const STATUS_LABEL = { ACTIVE: "Active", TRIAL: "Trial", EXPIRED: "Expired" };

const SUBSCRIPTION_FILTERS = [
  { value: "", label: "All subscriptions" },
  { value: "ACTIVE", label: "Active" },
  { value: "TRIAL", label: "Trial" },
  { value: "EXPIRED", label: "Expired" },
];

const ACTIVE_FILTERS = [
  { value: "", label: "Active and inactive" },
  { value: "on", label: "Active only" },
  { value: "off", label: "Inactive only" },
];

/**
 * Active/inactive switch. State is carried by the accessible switch role and a
 * visible label, never by colour alone (`color-not-only`).
 */
function StatusToggle({ active, disabled, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!active)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ease-standard disabled:cursor-not-allowed disabled:opacity-50 ${
        active ? "bg-success" : "bg-line-strong"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ease-standard ${
          active ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function sortTenants(list, sort) {
  if (!sort?.key) return list;
  const dir = sort.direction === "asc" ? 1 : -1;

  return [...list].sort((a, b) => {
    let av;
    let bv;

    switch (sort.key) {
      case "users":
        av = Number(a.user_count) || 0;
        bv = Number(b.user_count) || 0;
        break;
      case "workspace":
        av = String(a.sub_domain || "").toLowerCase();
        bv = String(b.sub_domain || "").toLowerCase();
        break;
      case "plan":
        av = String(a.plan || "").toLowerCase();
        bv = String(b.plan || "").toLowerCase();
        break;
      default:
        av = String(a.tenant_name || "").toLowerCase();
        bv = String(b.tenant_name || "").toLowerCase();
    }

    if (av < bv) return -1 * dir;
    if (av > bv) return 1 * dir;
    return 0;
  });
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
  const [busyId, setBusyId] = useState(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const [search, setSearch] = useState("");
  const [subscription, setSubscription] = useState("");
  const [activeState, setActiveState] = useState("");
  const [sort, setSort] = useState({ key: "name", direction: "asc" });
  const [selected, setSelected] = useState(() => new Set());

  const [resetTarget, setResetTarget] = useState(null);
  const [resetResult, setResetResult] = useState(null);

  const root = getRootDomain() || "skillara.com";

  const loadTenants = useCallback(() => {
    setLoading(true);
    setError("");
    fetchTenants()
      .then((data) => setTenants(Array.isArray(data) ? data : []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadTenants();
  }, [loadTenants]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    const matched = tenants.filter((t) => {
      if (subscription && (t.subscriptionStatus || "") !== subscription) return false;
      if (activeState === "on" && t.status === false) return false;
      if (activeState === "off" && t.status !== false) return false;
      if (!q) return true;
      return (
        t.tenant_name?.toLowerCase().includes(q) ||
        t.sub_domain?.toLowerCase().includes(q) ||
        t.email?.toLowerCase().includes(q) ||
        (t.plan || "").toLowerCase().includes(q)
      );
    });

    return sortTenants(matched, sort);
  }, [tenants, search, subscription, activeState, sort]);

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalItems,
    pagedItems: pagedTenants,
  } = usePagination(filtered, { resetDeps: [search, subscription, activeState] });

  const filtersActive = Boolean(search.trim() || subscription || activeState);

  const clearFilters = () => {
    setSearch("");
    setSubscription("");
    setActiveState("");
  };

  const closePanel = () => setSearchParams({});
  const openCreatePanel = () => setSearchParams({ new: "1" });
  const openEditPanel = (id) => setSearchParams({ edit: id });

  const handleCreated = () => {
    loadTenants();
    closePanel();
  };

  const applyStatus = async (tenant, next) => {
    await updateTenantStatus(tenant._id, next);
    setTenants((list) => list.map((t) => (t._id === tenant._id ? { ...t, status: next } : t)));
  };

  const handleStatusToggle = async (tenant) => {
    const next = tenant.status === false;
    setBusyId(tenant._id);
    try {
      await applyStatus(tenant, next);
      toast(
        `${tenant.tenant_name || "Organization"} ${next ? "activated" : "deactivated"}`,
        "success"
      );
    } catch (err) {
      toast(getErrorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkStatus = async (next) => {
    const targets = pagedTenants.filter((t) => selected.has(t._id));
    if (targets.length === 0) return;

    setBulkBusy(true);
    const results = await Promise.allSettled(targets.map((t) => applyStatus(t, next)));
    const failed = results.filter((r) => r.status === "rejected").length;
    setBulkBusy(false);
    setSelected(new Set());

    if (failed === 0) {
      toast(
        `${targets.length} organization${targets.length === 1 ? "" : "s"} ${next ? "activated" : "deactivated"}`,
        "success"
      );
    } else {
      toast(`${failed} of ${targets.length} could not be updated`, "error");
      loadTenants();
    }
  };

  const handleResetOwnerLogin = async () => {
    const tenant = resetTarget;
    if (!tenant) return;

    setBusyId(tenant._id);
    try {
      const data = await resetTenantAdminPassword(tenant._id);
      setResetTarget(null);
      setResetResult({
        tenant,
        email: data.email,
        temporaryPassword: data.temporaryPassword || null,
      });
    } catch (err) {
      setResetTarget(null);
      toast(getErrorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  };

  const allOnPageSelected =
    pagedTenants.length > 0 && pagedTenants.every((t) => selected.has(t._id));

  const toggleSelectAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allOnPageSelected) pagedTenants.forEach((t) => next.delete(t._id));
      else pagedTenants.forEach((t) => next.add(t._id));
      return next;
    });
  };

  const toggleRow = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedCount = pagedTenants.filter((t) => selected.has(t._id)).length;

  return (
    <>
      <PageHeader
        title="Organizations"
        description="Every tenant workspace running on the platform."
        actions={
          !panelOpen && (
            <Button onClick={openCreatePanel}>
              <Icon name="plus" size={16} />
              New organization
            </Button>
          )
        }
      />

      {selectedCount > 0 ? (
        <BulkActionBar
          count={selectedCount}
          itemLabel="organization"
          onClear={() => setSelected(new Set())}
        >
          <Button
            variant="secondary"
            size="sm"
            loading={bulkBusy}
            onClick={() => handleBulkStatus(true)}
          >
            Activate
          </Button>
          <Button
            variant="secondary"
            size="sm"
            loading={bulkBusy}
            onClick={() => handleBulkStatus(false)}
          >
            Deactivate
          </Button>
        </BulkActionBar>
      ) : (
        <FilterBar
          searchValue={search}
          onSearchChange={setSearch}
          searchLabel="Search organizations"
          searchPlaceholder="Search name, workspace, email or plan"
          filters={[
            {
              id: "subscription",
              label: "Subscription",
              value: subscription,
              onChange: setSubscription,
              defaultValue: "",
              options: SUBSCRIPTION_FILTERS,
            },
            {
              id: "active",
              label: "Workspace state",
              value: activeState,
              onChange: setActiveState,
              defaultValue: "",
              options: ACTIVE_FILTERS,
            },
          ]}
        />
      )}

      <div className="mt-4">
        <TableWrap>
          {loading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : error ? (
            <ErrorState description={error} onRetry={loadTenants} />
          ) : filtered.length === 0 ? (
            !filtersActive && tenants.length === 0 ? (
              <EmptyState
                icon="organizations"
                title="No organizations yet"
                description="Create the first academy to start onboarding learners."
                action={
                  <Button onClick={openCreatePanel}>
                    <Icon name="plus" size={16} />
                    New organization
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon="search"
                title="No organizations match those filters"
                description="Try a different search term, or clear the filters to see everything."
                action={
                  <Button variant="secondary" onClick={clearFilters}>
                    Clear filters
                  </Button>
                }
              />
            )
          ) : (
            <>
              <Table busy={loading}>
                <thead>
                  <tr>
                    <Th className="w-12">
                      <label className="flex items-center justify-center">
                        <span className="sr-only">Select all on this page</span>
                        <input
                          type="checkbox"
                          checked={allOnPageSelected}
                          onChange={toggleSelectAll}
                          className="h-4 w-4 rounded-chip border-line-strong accent-[var(--color-brand)]"
                        />
                      </label>
                    </Th>
                    <SortableTh sortKey="name" sort={sort} onSort={(key, direction) => setSort({ key, direction })}>
                      Organization
                    </SortableTh>
                    <SortableTh sortKey="workspace" sort={sort} onSort={(key, direction) => setSort({ key, direction })}>
                      Workspace
                    </SortableTh>
                    <SortableTh
                      sortKey="users"
                      sort={sort}
                      onSort={(key, direction) => setSort({ key, direction })}
                      className="text-right"
                    >
                      Users
                    </SortableTh>
                    <SortableTh sortKey="plan" sort={sort} onSort={(key, direction) => setSort({ key, direction })}>
                      Plan
                    </SortableTh>
                    <Th>Subscription</Th>
                    <Th>Active</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {pagedTenants.map((t) => {
                    const status = t.subscriptionStatus;
                    const isActive = t.status !== false;
                    return (
                      <Tr key={t._id} className={selected.has(t._id) ? "bg-brand-subtle" : ""}>
                        <Td className="text-center">
                          <label className="flex items-center justify-center">
                            <span className="sr-only">Select {t.tenant_name || t.sub_domain}</span>
                            <input
                              type="checkbox"
                              checked={selected.has(t._id)}
                              onChange={() => toggleRow(t._id)}
                              className="h-4 w-4 rounded-chip border-line-strong accent-[var(--color-brand)]"
                            />
                          </label>
                        </Td>
                        <Td className="font-medium text-ink">{t.tenant_name || "—"}</Td>
                        <Td className="break-token">
                          {t.sub_domain}.{root}
                        </Td>
                        <Td className="tabular text-right">{t.user_count || 0}</Td>
                        <Td>{t.plan || "FREE"}</Td>
                        <Td>
                          <StatusDot variant={STATUS_VARIANT[status] || "default"}>
                            {STATUS_LABEL[status] || status || "—"}
                          </StatusDot>
                        </Td>
                        <Td>
                          <div className="flex items-center gap-2">
                            <StatusToggle
                              active={isActive}
                              disabled={busyId === t._id}
                              onChange={() => handleStatusToggle(t)}
                              label={`${isActive ? "Deactivate" : "Activate"} ${t.tenant_name || t.sub_domain}`}
                            />
                            <span className="text-xs text-ink-subtle">
                              {isActive ? "Active" : "Inactive"}
                            </span>
                          </div>
                        </Td>
                        <Td className="text-right">
                          <TableActions>
                            <TableAction variant="edit" onClick={() => openEditPanel(t._id)}>
                              <Icon name="edit" size={13} />
                              Edit
                            </TableAction>
                            <TableAction
                              variant="warn"
                              disabled={busyId === t._id}
                              onClick={() => setResetTarget(t)}
                            >
                              <Icon name="refresh" size={13} />
                              Reset owner login
                            </TableAction>
                          </TableActions>
                        </Td>
                      </Tr>
                    );
                  })}
                </tbody>
              </Table>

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
        </TableWrap>
      </div>

      <ConfirmDialog
        open={Boolean(resetTarget)}
        danger
        title="Reset the owner login?"
        message={
          <>
            This replaces the current password for the owner of{" "}
            <strong className="font-semibold text-ink">
              {resetTarget?.tenant_name || resetTarget?.sub_domain}
            </strong>
            . They will not be able to sign in with their existing password.
          </>
        }
        confirmLabel="Reset login"
        loading={busyId === resetTarget?._id}
        onConfirm={handleResetOwnerLogin}
        onCancel={() => setResetTarget(null)}
      />

      {resetResult && (
        <ResetResultDialog result={resetResult} root={root} onClose={() => setResetResult(null)} />
      )}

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

/**
 * A temporary password is shown here rather than in a toast: a toast
 * auto-dismisses after 4.5s, which is not long enough to copy a credential
 * before it disappears.
 */
function ResetResultDialog({ result, root, onClose }) {
  const { toast } = useToast();
  const loginUrl = `http://${result.tenant.sub_domain}.${root}/login`;

  const copy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      toast(`${label} copied`, "success");
    } catch {
      toast("Could not copy to the clipboard", "error");
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-ink/50" aria-label="Close" onClick={onClose} />
      <Card className="animate-fade-rise relative w-full max-w-lg p-6 shadow-panel">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success-subtle text-success">
            <Icon name="success" size={20} />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-ink">Owner login reset</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Share these details with the owner of{" "}
              {result.tenant.tenant_name || result.tenant.sub_domain}.
            </p>
          </div>
        </div>

        <dl className="mt-5 space-y-3">
          {[
            { label: "Sign-in URL", value: loginUrl },
            { label: "Email", value: result.email },
            ...(result.temporaryPassword
              ? [{ label: "Temporary password", value: result.temporaryPassword }]
              : []),
          ].map((row) => (
            <div key={row.label} className="rounded-control border border-line bg-surface-sunken p-3">
              <dt className="text-xs font-medium text-ink-subtle">{row.label}</dt>
              <dd className="mt-1 flex items-start gap-2">
                <span className="break-token min-w-0 flex-1 font-mono text-sm text-ink">
                  {row.value}
                </span>
                <Button variant="ghost" size="sm" onClick={() => copy(row.label, row.value)}>
                  <Icon name="copy" size={14} />
                  Copy
                </Button>
              </dd>
            </div>
          ))}
        </dl>

        {!result.temporaryPassword && (
          <p className="mt-4 flex items-start gap-1.5 text-xs text-ink-subtle">
            <Icon name="info" size={13} className="mt-px" />A new temporary password was emailed to
            the owner directly.
          </p>
        )}

        <div className="mt-6 flex justify-end">
          <Button onClick={onClose}>Done</Button>
        </div>
      </Card>
    </div>
  );
}

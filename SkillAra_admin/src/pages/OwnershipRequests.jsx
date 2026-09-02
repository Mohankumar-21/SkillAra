import { useEffect, useMemo, useState } from "react";

import {

  approveOwnershipTransferRequest,

  fetchOwnershipTransferRequests,

  rejectOwnershipTransferRequest,

} from "../api/admin.js";

import { getErrorMessage } from "../api/client.js";

import Breadcrumb from "../components/ui/Breadcrumb.jsx";
import Tabs from "../components/ui/Tabs.jsx";
import Icon from "../components/ui/Icon.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import Drawer from "../components/ui/Drawer.jsx";
import { EmptyState, PageHeader, TableSkeleton } from "../components/ui/primitives.jsx";
import { useToast } from "../components/ui/Toast.jsx";
import { usePagination } from "../hooks/usePagination.js";
import { BTN_PRIMARY, BTN_SECONDARY, INPUT, TABLE_SHELL } from "../components/ui/styles.js";



const inputClass = INPUT;



const PREVIOUS_OWNER_ROLE_LABEL = "Organization Admin";



function formatDate(iso) {

  if (!iso) return "—";

  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

}



function RequestStatusBadge({ status }) {

  const styles = {

    PENDING: "bg-warning-subtle text-warning",

    APPROVED: "bg-success-subtle text-success",

    REJECTED: "bg-danger-subtle text-danger",

    CANCELLED: "bg-surface-sunken text-ink-muted",

  };

  return (

    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status] || "bg-surface-sunken text-ink-muted"}`}>

      {status}

    </span>

  );

}



export default function OwnershipRequests() {

  const { toast } = useToast();

  const [requests, setRequests] = useState([]);

  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("PENDING");

  const [selected, setSelected] = useState(null);

  const [reviewNote, setReviewNote] = useState("");

  const [rejectTarget, setRejectTarget] = useState(null);

  const [rejectNote, setRejectNote] = useState("");

  const [submitting, setSubmitting] = useState(false);



  const load = () => {

    setLoading(true);

    fetchOwnershipTransferRequests(statusFilter ? { status: statusFilter } : {})

      .then((data) => setRequests(data?.requests || []))

      .catch((err) => toast(getErrorMessage(err), "error"))

      .finally(() => setLoading(false));

  };



  useEffect(() => {

    load();

  }, [statusFilter]);



  const pendingCount = useMemo(
    () => requests.filter((r) => r.status === "PENDING").length,
    [requests]
  );

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalItems,
    pagedItems: pagedRequests,
  } = usePagination(requests, { resetDeps: [statusFilter] });

  const openReview = (request) => {

    setSelected(request);

    setReviewNote("");

  };



  const handleApprove = async () => {

    if (!selected) return;

    setSubmitting(true);

    try {

      await approveOwnershipTransferRequest(selected.id, {

        reviewNote: reviewNote.trim(),

      });

      toast("Ownership transfer approved", "success");

      setSelected(null);

      load();

    } catch (err) {

      toast(getErrorMessage(err), "error");

    } finally {

      setSubmitting(false);

    }

  };



  const handleReject = async () => {

    if (!rejectTarget || !rejectNote.trim()) {

      toast("Rejection reason is required", "error");

      return;

    }

    setSubmitting(true);

    try {

      await rejectOwnershipTransferRequest(rejectTarget.id, rejectNote.trim());

      toast("Request rejected", "success");

      setRejectTarget(null);

      setRejectNote("");

      load();

    } catch (err) {

      toast(getErrorMessage(err), "error");

    } finally {

      setSubmitting(false);

    }

  };



  return (

    <div>

      <Breadcrumb items={[{ label: "Platform", to: "/" }, { label: "Ownership transfers" }]} />

      <PageHeader
        title="Ownership transfer requests"
        description="Review and approve organization ownership changes submitted by tenant owners."
        actions={
          pendingCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-sm font-medium text-warning">
              <Icon name="clock" size={14} />
              {pendingCount} pending
            </span>
          ) : null
        }
      />

      <Tabs
        ariaLabel="Filter requests by status"
        panelId="ownership-requests-panel"
        value={statusFilter}
        onChange={setStatusFilter}
        tabs={[
          { value: "PENDING", label: "Pending", count: pendingCount },
          { value: "APPROVED", label: "Approved" },
          { value: "REJECTED", label: "Rejected" },
          { value: "CANCELLED", label: "Cancelled" },
          { value: "", label: "All" },
        ]}
      />

      <div id="ownership-requests-panel" role="tabpanel" className={`${TABLE_SHELL} mt-4`}>
        {loading ? (
          <TableSkeleton rows={5} columns={7} />
        ) : pagedRequests.length === 0 ? (
          <EmptyState
              icon="transfers"
              title={statusFilter ? `No ${statusFilter.toLowerCase()} requests` : "No transfer requests"}
              description="Ownership transfer requests raised by organization owners appear here."
            />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[1000px]">
              <thead>
                <tr>
                  <th scope="col">Organization</th>
                  <th scope="col">Current owner</th>
                  <th scope="col">New owner</th>
                  <th scope="col">Previous owner becomes</th>
                  <th scope="col">Requested</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedRequests.map((req) => (
                  <tr key={req.id}>

                    <td>

                      <p className="font-medium text-ink">{req.tenant?.tenant_name || "—"}</p>

                      <p className="text-xs text-ink-subtle">{req.tenant?.sub_domain}</p>

                    </td>

                    <td className="text-ink-muted">

                      <p>{req.currentOwner?.name}</p>

                      <p className="text-xs text-ink-subtle">{req.currentOwner?.email}</p>

                    </td>

                    <td className="text-ink-muted">

                      <p>{req.targetUser?.name}</p>

                      <p className="text-xs text-ink-subtle">{req.targetUser?.email}</p>

                    </td>

                    <td className="text-ink-subtle">{PREVIOUS_OWNER_ROLE_LABEL}</td>

                    <td className="text-ink-subtle">{formatDate(req.created_on)}</td>

                    <td><RequestStatusBadge status={req.status} /></td>

                    <td>

                      {req.status === "PENDING" ? (

                        <div className="flex gap-2">

                          <button type="button" onClick={() => openReview(req)} className="rounded px-2 py-1 text-xs text-brand hover:bg-brand-subtle">Review</button>

                          <button type="button" onClick={() => setRejectTarget(req)} className="rounded px-2 py-1 text-xs text-danger hover:bg-danger-subtle">Reject</button>

                        </div>

                      ) : (

                        <button type="button" onClick={() => openReview(req)} className="rounded px-2 py-1 text-xs text-ink-subtle hover:bg-surface-sunken">View</button>

                      )}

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
          itemLabel="request"
        />
      </div>



      <Drawer

        open={Boolean(selected)}

        onClose={() => setSelected(null)}

        title={selected?.status === "PENDING" ? "Review transfer request" : "Transfer request details"}

        width="max-w-xl"

        footer={
          selected?.status === "PENDING" ? (
            <>
              <button type="button" onClick={() => setSelected(null)} className={`${BTN_SECONDARY}`}>Cancel</button>
              <button type="button" disabled={submitting} onClick={handleApprove} className={`${BTN_PRIMARY} disabled:opacity-50`}>
                {submitting ? "Approving..." : "Approve transfer"}
              </button>
            </>
          ) : null
        }

      >

        {selected && (

          <div className="space-y-4 text-sm">

            <Info label="Organization" value={`${selected.tenant?.tenant_name} (${selected.tenant?.sub_domain})`} />

            <Info label="Current owner" value={`${selected.currentOwner?.name} · ${selected.currentOwner?.email}`} />

            <Info label="Proposed new owner" value={`${selected.targetUser?.name} · ${selected.targetUser?.email}`} />

            <Info label="Previous owner becomes" value={PREVIOUS_OWNER_ROLE_LABEL} />

            <Info label="Reason" value={selected.reason || "—"} />

            {selected.status === "PENDING" && (

              <div>

                <label className="mb-1 block text-ink-subtle">Approval note (optional)</label>

                <textarea value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} rows={2} className={inputClass} />

              </div>

            )}

            {selected.status !== "PENDING" && (

              <>

                <Info label="Applied previous owner role" value={PREVIOUS_OWNER_ROLE_LABEL} />

                <Info label="Review note" value={selected.reviewNote || "—"} />

                <Info label="Reviewed at" value={formatDate(selected.reviewedAt)} />

              </>

            )}

          </div>

        )}

      </Drawer>



      <ConfirmDialog

        open={Boolean(rejectTarget)}

        title="Reject ownership transfer?"

        message={

          <div className="space-y-3">

            <p>Reject transfer for <strong className="text-ink">{rejectTarget?.tenant?.tenant_name}</strong>?</p>

            <textarea

              value={rejectNote}

              onChange={(e) => setRejectNote(e.target.value)}

              placeholder="Reason for rejection (required)"

              rows={3}

              className={inputClass}

            />

          </div>

        }

        confirmLabel={submitting ? "Rejecting..." : "Reject request"}

        danger

        onConfirm={handleReject}

        onCancel={() => { setRejectTarget(null); setRejectNote(""); }}

      />

    </div>

  );

}



function Info({ label, value }) {

  return (

    <div>

      <p className="text-ink-subtle">{label}</p>

      <p className="text-ink">{value}</p>

    </div>

  );

}



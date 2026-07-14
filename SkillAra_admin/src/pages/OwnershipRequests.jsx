import { useEffect, useMemo, useState } from "react";

import {

  approveOwnershipTransferRequest,

  fetchOwnershipTransferRequests,

  rejectOwnershipTransferRequest,

} from "../api/admin.js";

import { getErrorMessage } from "../api/client.js";

import Breadcrumb from "../components/ui/Breadcrumb.jsx";
import FilterBar from "../components/ui/FilterBar.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import Drawer from "../components/ui/Drawer.jsx";
import { EmptyState, TableSkeleton } from "../components/ui/OrgBadges.jsx";
import { useToast } from "../components/ui/Toast.jsx";
import { usePagination } from "../hooks/usePagination.js";



const inputClass = "admin-input";



const PREVIOUS_OWNER_ROLE_LABEL = "Organization Admin";



function formatDate(iso) {

  if (!iso) return "—";

  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

}



function RequestStatusBadge({ status }) {

  const styles = {

    PENDING: "bg-amber-100 text-amber-600",

    APPROVED: "bg-emerald-100 text-emerald-600",

    REJECTED: "bg-red-100 text-red-600",

    CANCELLED: "bg-slate-100 text-slate-600",

  };

  return (

    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status] || "bg-slate-100 text-slate-600"}`}>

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



      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>

          <h1 className="text-2xl font-bold text-slate-900">Ownership transfer requests</h1>

          <p className="mt-1 text-slate-500">

            Review and approve organization ownership changes submitted by tenant owners.

          </p>

        </div>

        {statusFilter === "PENDING" && pendingCount > 0 && (

          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-600">

            {pendingCount} pending

          </span>

        )}

      </div>



      <FilterBar className="mt-6">
        {["PENDING", "APPROVED", "REJECTED", "CANCELLED", ""].map((s) => (
          <button
            key={s || "all"}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`admin-interactive rounded-lg px-3 py-1.5 text-sm ${
              statusFilter === s
                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/20"
                : "border border-slate-200 text-slate-500 hover:border-indigo-200 hover:bg-indigo-50/70 hover:text-indigo-700"
            }`}
          >
            {s || "All"}
          </button>
        ))}
      </FilterBar>

      <div className="admin-table mt-4">
        {loading ? (
          <TableSkeleton rows={5} cols={7} />
        ) : pagedRequests.length === 0 ? (
          <EmptyState title="No requests" description="No ownership transfer requests match this filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-5 py-3 font-medium">Organization</th>
                  <th className="px-5 py-3 font-medium">Current owner</th>
                  <th className="px-5 py-3 font-medium">New owner</th>
                  <th className="px-5 py-3 font-medium">Previous owner becomes</th>
                  <th className="px-5 py-3 font-medium">Requested</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedRequests.map((req) => (
                  <tr key={req.id} className="admin-table-row border-b border-slate-100 last:border-0">

                    <td className="px-5 py-4">

                      <p className="font-medium text-slate-900">{req.tenant?.tenant_name || "—"}</p>

                      <p className="text-xs text-slate-500">{req.tenant?.sub_domain}</p>

                    </td>

                    <td className="px-5 py-4 text-slate-700">

                      <p>{req.currentOwner?.name}</p>

                      <p className="text-xs text-slate-500">{req.currentOwner?.email}</p>

                    </td>

                    <td className="px-5 py-4 text-slate-700">

                      <p>{req.targetUser?.name}</p>

                      <p className="text-xs text-slate-500">{req.targetUser?.email}</p>

                    </td>

                    <td className="px-5 py-4 text-slate-500">{PREVIOUS_OWNER_ROLE_LABEL}</td>

                    <td className="px-5 py-4 text-slate-500">{formatDate(req.created_on)}</td>

                    <td className="px-5 py-4"><RequestStatusBadge status={req.status} /></td>

                    <td className="px-5 py-4">

                      {req.status === "PENDING" ? (

                        <div className="flex gap-2">

                          <button type="button" onClick={() => openReview(req)} className="rounded px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50">Review</button>

                          <button type="button" onClick={() => setRejectTarget(req)} className="rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50">Reject</button>

                        </div>

                      ) : (

                        <button type="button" onClick={() => openReview(req)} className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100">View</button>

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
              <button type="button" onClick={() => setSelected(null)} className="admin-btn-secondary">Cancel</button>
              <button type="button" disabled={submitting} onClick={handleApprove} className="admin-btn-primary disabled:opacity-50">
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

                <label className="mb-1 block text-slate-500">Approval note (optional)</label>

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

            <p>Reject transfer for <strong className="text-slate-800">{rejectTarget?.tenant?.tenant_name}</strong>?</p>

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

      <p className="text-slate-500">{label}</p>

      <p className="text-slate-800">{value}</p>

    </div>

  );

}



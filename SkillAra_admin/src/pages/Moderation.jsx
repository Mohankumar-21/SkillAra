import { useState } from "react";
import { useToast } from "../components/ui/Toast.jsx";
import SlidePanel from "../components/ui/SlidePanel.jsx";
import FilterBar from "../components/ui/FilterBar.jsx";
import { BTN_SECONDARY, TABLE_SHELL } from "../components/ui/styles.js";

export default function Moderation() {
  const { toast } = useToast();
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  // Initial mockup queue
  const [reports, setReports] = useState([
    {
      id: "R-102",
      type: "Course Content",
      title: "Introduction to Reverse Engineering & Cracking",
      reportedBy: "automated_guard@skillara.com",
      reason: "Potential violation of academic integrity and hacking guidelines.",
      reporterNote: "The second module details how to circumvent licensing on common software packages.",
      date: "Aug 14, 2026",
      severity: "HIGH",
      author: "alex_coder23@yahoo.com",
      status: "PENDING",
    },
    {
      id: "R-101",
      type: "Discussion Comment",
      title: "Hate Speech / Harassment",
      reportedBy: "tutor_sharma@school.edu",
      reason: "User posted explicit abuse and death threats in the Java forum.",
      reporterNote: "Comment: 'This tutorial is garbage, you should go jump off a bridge and die.'",
      date: "Aug 13, 2026",
      severity: "HIGH",
      author: "learner_jesse89@gmail.com",
      status: "PENDING",
    },
    {
      id: "R-099",
      type: "Review",
      title: "Spam Link Promotion",
      reportedBy: "system_detector",
      reason: "Review contains promotion of external channels, services, or cracked keys.",
      reporterNote: "Review content: 'Best instructor ever! Follow my Telegram @getFreeGifts for cracked tutorials.'",
      date: "Aug 11, 2026",
      severity: "MEDIUM",
      author: "bot_hunter00@outlook.com",
      status: "PENDING",
    },
    {
      id: "R-095",
      type: "Course Content",
      title: "Copyright Infringement",
      reportedBy: "legal_notices@pearson.org",
      reason: "Course slide decks contain verbatim PDF pages from standard copyright textbook.",
      reporterNote: "Chapter 4 and 5 graphics are direct copy-paste without licensing permissions.",
      date: "Aug 05, 2026",
      severity: "LOW",
      author: "prof_marcus@academy.in",
      status: "RESOLVED_TAKEN_DOWN",
    },
  ]);

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.author.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "ALL" || r.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleAction = (id, actionType) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: actionType === "APPROVE" ? "RESOLVED_APPROVED" : "RESOLVED_TAKEN_DOWN" } : r))
    );
    toast(
      actionType === "APPROVE"
        ? "Content approved and flags cleared."
        : "Content successfully taken down.",
      "success"
    );
    setPanelOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Moderation Queue</h1>
          <p className="mt-1 text-ink-subtle">Monitor and moderate reported content, copyright requests, and abuse flags</p>
        </div>
      </div>

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchLabel="Search reports"
        searchPlaceholder="Search reports or author"
        filters={[
          {
            id: "type",
            label: "Report type",
            value: typeFilter,
            onChange: setTypeFilter,
            defaultValue: "ALL",
            options: [
              { value: "ALL", label: "All types" },
              { value: "Course Content", label: "Course content" },
              { value: "Discussion Comment", label: "Comments" },
              { value: "Review", label: "Reviews" },
            ],
          },
        ]}
      />

      <div className={TABLE_SHELL}>
        <div className="overflow-x-auto">
          <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Flagged Item</th>
              <th>Category</th>
              <th>Author</th>
              <th>Severity</th>
              <th>Status</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.map((r) => (
              <tr key={r.id} className="border-b border-line last:border-0">
                <td className="font-mono text-xs font-semibold text-ink-muted">{r.id}</td>
                <td>
                  <div className="font-medium text-ink">{r.title}</div>
                  <div className="text-xs text-ink-subtle mt-0.5">Reported on {r.date}</div>
                </td>
                <td className="text-ink-muted text-sm">{r.type}</td>
                <td className="text-ink-muted text-sm">{r.author}</td>
                <td>
                  <span className={`inline-flex items-center rounded px-2.5 py-0.5 text-xs font-medium ${
                    r.severity === "HIGH" ? "bg-danger-subtle text-danger border border-red-100" :
                    r.severity === "MEDIUM" ? "bg-warning-subtle text-warning border border-amber-100" :
                    "bg-surface-sunken text-ink-muted"
                  }`}>
                    {r.severity}
                  </span>
                </td>
                <td>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                    r.status === "PENDING" ? "bg-warning-subtle text-warning border border-amber-100" :
                    r.status === "RESOLVED_APPROVED" ? "bg-success-subtle text-success border border-success-border" :
                    "bg-surface-sunken text-ink-muted border border-line"
                  }`}>
                    {r.status === "PENDING" ? "Pending Review" : r.status === "RESOLVED_APPROVED" ? "Approved / Active" : "Taken Down"}
                  </span>
                </td>
                <td className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedItem(r);
                      setPanelOpen(true);
                    }}
                    className={`${BTN_SECONDARY} px-3 py-1.5 text-xs`}
                  >
                    Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        {filteredReports.length === 0 && (
          <p className="p-8 text-center text-ink-subtle">No moderation tickets match filters.</p>
        )}
      </div>

      <SlidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        ariaLabel="Report details panel"
      >
        {selectedItem && (
          <div className="p-6 space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">{selectedItem.type}</span>
              <h2 className="text-xl font-bold text-ink mt-1">{selectedItem.title}</h2>
              <p className="text-sm text-ink-subtle mt-1">Ticket ID: {selectedItem.id} &middot; Created: {selectedItem.date}</p>
            </div>

            <div className="space-y-4 rounded-surface border border-line bg-surface-sunken/50 p-4.5">
              <div>
                <span className="text-xs font-semibold text-ink-subtle block">Flagged Content Author</span>
                <span className="text-sm font-mono text-ink mt-0.5 block">{selectedItem.author}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-ink-subtle block">Flag Reason</span>
                <span className="text-sm text-ink mt-0.5 block">{selectedItem.reason}</span>
              </div>
              {selectedItem.reporterNote && (
                <div className="border-t border-line/60 pt-3">
                  <span className="text-xs font-semibold text-ink-subtle block">Reporter Detailed Notes</span>
                  <blockquote className="text-sm italic text-ink-muted mt-1 bg-surface border-l-2 border-line-strong px-3 py-1.5">
                    {selectedItem.reporterNote}
                  </blockquote>
                </div>
              )}
            </div>

            {selectedItem.status === "PENDING" ? (
              <div className="pt-4 flex flex-col gap-2.5 border-t border-line">
                <button
                  type="button"
                  onClick={() => handleAction(selectedItem.id, "TAKE_DOWN")}
                  className="w-full rounded-surface bg-danger py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-danger-hover transition"
                >
                  Take Down Content
                </button>
                <button
                  type="button"
                  onClick={() => handleAction(selectedItem.id, "APPROVE")}
                  className="w-full rounded-surface border border-line bg-surface py-2.5 text-sm font-semibold text-ink-muted hover:bg-surface-sunken transition"
                >
                  Approve (Clear Report Flags)
                </button>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className="w-full text-xs font-semibold text-ink-subtle hover:text-ink-muted py-2"
                >
                  Close without action
                </button>
              </div>
            ) : (
              <div className="pt-4 border-t border-line text-center">
                <p className="text-sm text-ink-subtle">
                  This report has been resolved as <span className="font-semibold text-ink">{selectedItem.status}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className={`mt-4 ${BTN_SECONDARY} w-full`}
                >
                  Close Details
                </button>
              </div>
            )}
          </div>
        )}
      </SlidePanel>
    </div>
  );
}

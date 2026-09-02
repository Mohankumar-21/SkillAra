import Icon from "../components/ui/Icon.jsx";
import { useCallback, useEffect, useState } from "react";

import {
  blockPlatformCourse,
  fetchPlatformCourses,
  fetchPlatformCourseStats,
  unblockPlatformCourse,
  unpublishPlatformCourse,
} from "../api/admin.js";
import { getErrorMessage } from "../api/client.js";
import { useToast } from "../components/ui/Toast.jsx";
import FilterBar from "../components/ui/FilterBar.jsx";
import SlidePanel from "../components/ui/SlidePanel.jsx";
import { BTN_PRIMARY, BTN_SECONDARY, CARD, INPUT, TABLE_SHELL } from "../components/ui/styles.js";

const STATUS_BADGE = {
  DRAFT: "bg-surface-sunken text-ink-muted border border-line",
  PUBLISHED: "bg-success-subtle text-success border border-success-border",
  ARCHIVED: "bg-warning-subtle text-warning border border-amber-100",
};

function StatCard({ label, value, tone = "slate" }) {
  const tones = {
    slate: "text-ink",
    emerald: "text-success",
    rose: "text-danger",
    amber: "text-warning",
  };
  return (
    <div className={`${CARD} p-4`}>
      <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${tones[tone]}`}>{value}</p>
    </div>
  );
}

/**
 * Cross-tenant course catalog for platform staff.
 *
 * This is the only place in the product that reads courses without a tenant filter,
 * so it exists purely for oversight: see what every organization is publishing, and
 * take a course down platform-wide when it violates policy.
 */
export default function Courses() {
  const { toast } = useToast();

  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [blockedFilter, setBlockedFilter] = useState("ALL");

  const [panelOpen, setPanelOpen] = useState(false);
  const [blockTarget, setBlockTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { items } = await fetchPlatformCourses({
        search: search.trim() || undefined,
        status: statusFilter === "ALL" ? undefined : statusFilter,
        blocked: blockedFilter === "ALL" ? undefined : blockedFilter === "BLOCKED" ? "true" : "false",
        limit: 100,
      });
      setCourses(items);
    } catch (err) {
      toast(getErrorMessage(err), "error");
    } finally {
      setLoading(false);
    }
    // toast identity is stable enough for this dependency list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, blockedFilter]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    fetchPlatformCourseStats()
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  const replaceCourse = (updated) =>
    setCourses((list) => list.map((c) => (c.id === updated.id ? updated : c)));

  const handleUnpublish = async (course) => {
    try {
      replaceCourse(await unpublishPlatformCourse(course.id));
      toast(`"${course.title}" unpublished`, "success");
    } catch (err) {
      toast(getErrorMessage(err), "error");
    }
  };

  const handleUnblock = async (course) => {
    try {
      replaceCourse(await unblockPlatformCourse(course.id));
      toast(`"${course.title}" unblocked`, "success");
    } catch (err) {
      toast(getErrorMessage(err), "error");
    }
  };

  const openBlock = (course) => {
    setBlockTarget(course);
    setReason("");
    setPanelOpen(true);
  };

  const submitBlock = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      replaceCourse(await blockPlatformCourse(blockTarget.id, reason.trim()));
      toast(`"${blockTarget.title}" blocked`, "success");
      setPanelOpen(false);
    } catch (err) {
      toast(getErrorMessage(err), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Course Catalog</h1>
          <p className="mt-1 text-ink-subtle">
            Every course across all organizations, with platform-level takedown controls
          </p>
        </div>
      </div>

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard label="Total" value={stats.total} />
          <StatCard label="Published" value={stats.published} tone="emerald" />
          <StatCard label="Drafts" value={stats.draft} />
          <StatCard label="Archived" value={stats.archived} tone="amber" />
          <StatCard label="Blocked" value={stats.blocked} tone="rose" />
        </div>
      )}

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchLabel="Search courses"
        searchPlaceholder="Search by title or category"
        filters={[
          {
            id: "status",
            label: "Status",
            value: statusFilter,
            onChange: setStatusFilter,
            defaultValue: "ALL",
            options: [
              { value: "ALL", label: "All statuses" },
              { value: "PUBLISHED", label: "Published" },
              { value: "DRAFT", label: "Draft" },
              { value: "ARCHIVED", label: "Archived" },
            ],
          },
          {
            id: "blocked",
            label: "Moderation",
            value: blockedFilter,
            onChange: setBlockedFilter,
            defaultValue: "ALL",
            options: [
              { value: "ALL", label: "Blocked and allowed" },
              { value: "BLOCKED", label: "Blocked only" },
              { value: "ALLOWED", label: "Not blocked" },
            ],
          },
        ]}
      />

      {loading ? (
        <p className="text-ink-subtle">Loading course catalog...</p>
      ) : courses.length === 0 ? (
        <div className={`${CARD} p-10 text-center text-ink-subtle`}>
          No courses match these filters.
        </div>
      ) : (
        <div className={TABLE_SHELL}>
          <div className="overflow-x-auto">
            <table className="data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Organization</th>
                <th>Instructor</th>
                <th>Status</th>
                <th>Lessons</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id} className="border-b border-line last:border-0">
                  <td>
                    <p className="font-semibold text-ink">{course.title}</p>
                    <p className="text-xs text-ink-subtle">
                      {course.category || "Uncategorized"} · {course.level}
                    </p>
                    {course.moderation?.isBlocked && course.moderation.reason && (
                      <p className="mt-0.5 text-xs text-danger">
                        Blocked: {course.moderation.reason}
                      </p>
                    )}
                  </td>
                  <td className="text-ink-muted">
                    <p>{course.tenant?.name || "—"}</p>
                    {course.tenant?.subdomain && (
                      <p className="text-xs text-ink-subtle">{course.tenant.subdomain}</p>
                    )}
                  </td>
                  <td className="text-ink-muted">
                    {course.instructor?.name || course.instructor?.email || "—"}
                  </td>
                  <td>
                    <span
                      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${
                        STATUS_BADGE[course.status] || STATUS_BADGE.DRAFT
                      }`}
                    >
                      {course.status}
                    </span>
                    {course.moderation?.isBlocked && (
                      <span className="ml-1 inline-flex items-center rounded border border-danger-border bg-danger-subtle px-2 py-0.5 text-xs font-medium text-danger">
                        Blocked
                      </span>
                    )}
                  </td>
                  <td className="text-ink-muted">{course.stats?.lessonCount || 0}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {course.status === "PUBLISHED" && (
                        <button
                          type="button"
                          onClick={() => handleUnpublish(course)}
                          className=""
                        >
                          Unpublish
                        </button>
                      )}
                      {course.moderation?.isBlocked ? (
                        <button
                          type="button"
                          onClick={() => handleUnblock(course)}
                          className=""
                        >
                          Unblock
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openBlock(course)}
                          className=""
                        >
                          Block
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      <SlidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        width="w-full max-w-lg"
        ariaLabel="Block course"
      >
        <div className="flex items-start justify-between border-b border-line px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-ink">
              Block “{blockTarget?.title}”
            </h2>
            <p className="text-sm text-ink-subtle">{blockTarget?.tenant?.name}</p>
          </div>
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            className="shrink-0 rounded p-1 text-ink-subtle hover:bg-surface-sunken"
            aria-label="Close"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <form onSubmit={submitBlock} className="space-y-4 px-6 py-5">
          <p className="text-sm text-ink-subtle">
            Blocking removes the course from learners immediately across{" "}
            {blockTarget?.tenant?.name || "the organization"} and prevents the instructor
            from re-publishing it. The reason is shown to the instructor.
          </p>

          <label className="block text-sm font-medium text-ink-muted">
            Reason
            <textarea
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              minLength={3}
              maxLength={500}
              className={`${INPUT} mt-1 w-full`}
              placeholder="e.g. Violates platform content policy — module 3 covers license circumvention"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className={`${BTN_SECONDARY}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || reason.trim().length < 3}
              className={`${BTN_PRIMARY}`}
            >
              {submitting ? "Blocking..." : "Block course"}
            </button>
          </div>
        </form>
      </SlidePanel>
    </div>
  );
}

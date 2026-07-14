import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createUser, fetchRoles } from "../api/admin.js";
import { getErrorMessage } from "../api/client.js";
import { getRoleLabel } from "../utils/roles.js";

const inputClass = "admin-input mt-1";

export default function CreateUser() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    roleId: "",
  });

  useEffect(() => {
    fetchRoles()
      .then((list) => {
        const assignable = (Array.isArray(list) ? list : []).filter(
          (r) => r.status === "active" && !r.isOwnerRole && r.slug !== "organization-owner"
        );
        setRoles(assignable);
        if (assignable[0]?.id) {
          setForm((prev) => ({ ...prev, roleId: assignable[0].id }));
        }
      })
      .catch(() => setRoles([]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!form.roleId) {
      setError("Select a role");
      return;
    }
    setLoading(true);
    try {
      const data = await createUser({
        name: form.name,
        email: form.email,
        password: form.password,
        roleId: form.roleId,
      });
      const user = data?.user || data;
      const roleName = roles.find((r) => r.id === form.roleId)?.name || getRoleLabel(user?.role);
      setSuccess(`${user?.name || form.name} created as ${roleName}.`);
      setTimeout(() => navigate("/users"), 1200);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-bold text-slate-900">Create user</h1>
      <p className="mt-1 text-slate-500">Add a member to your organization</p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="admin-card mt-6 space-y-4 p-6"
      >
        <div>
          <label className="block text-sm font-medium text-slate-500">Full name</label>
          <input required value={form.name} onChange={set("name")} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-500">Email</label>
          <input type="email" required value={form.email} onChange={set("email")} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-500">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={set("password")}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-500">Role</label>
          <select
            required
            value={form.roleId}
            onChange={set("roleId")}
            className={inputClass}
            disabled={!roles.length}
          >
            {!roles.length && <option value="">No roles available</option>}
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
          {roles.find((r) => r.id === form.roleId)?.description && (
            <p className="mt-1 text-xs text-slate-500">
              {roles.find((r) => r.id === form.roleId).description}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={loading || !roles.length}
          className="w-full rounded-lg bg-indigo-600 py-2.5 font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create user"}
        </button>
      </form>
    </div>
  );
}

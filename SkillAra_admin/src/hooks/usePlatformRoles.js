import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createPlatformRole,
  deletePlatformRole,
  fetchPlatformPermissionModules,
  fetchPlatformRoles,
  updatePlatformRole,
} from "../api/admin.js";
import { countPermissions } from "../data/rolesPermissions.js";

export function usePlatformRoles() {
  const [roles, setRoles] = useState([]);
  const [permissionModules, setPermissionModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [roleList, moduleData] = await Promise.all([
        fetchPlatformRoles(),
        fetchPlatformPermissionModules(),
      ]);
      setRoles(Array.isArray(roleList) ? roleList : []);
      setPermissionModules(Array.isArray(moduleData) ? moduleData : []);
      setError(null);
    } catch (err) {
      setError(err);
      setRoles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const allRoles = useMemo(() => roles, [roles]);

  const activeRoles = useMemo(
    () => allRoles.filter((r) => r.status === "active"),
    [allRoles]
  );

  const createRole = useCallback(
    async (payload) => {
      const role = await createPlatformRole({
        name: payload.name,
        description: payload.description,
        status: payload.status || "active",
        permissions: payload.permissions || {},
      });
      await reload();
      return role;
    },
    [reload]
  );

  const updateRole = useCallback(
    async (id, payload) => {
      await updatePlatformRole(id, {
        name: payload.name,
        description: payload.description,
        status: payload.status,
        permissions: payload.permissions,
      });
      await reload();
    },
    [reload]
  );

  const deleteRole = useCallback(
    async (id) => {
      await deletePlatformRole(id);
      await reload();
    },
    [reload]
  );

  const toggleRoleStatus = useCallback(
    async (id) => {
      const role = allRoles.find((r) => r.id === id);
      if (!role) return;
      const nextStatus = role.status === "active" ? "inactive" : "active";
      await updatePlatformRole(id, { status: nextStatus });
      await reload();
    },
    [allRoles, reload]
  );

  return {
    allRoles,
    activeRoles,
    permissionModules,
    loading,
    error,
    reload,
    createRole,
    updateRole,
    deleteRole,
    toggleRoleStatus,
    countPermissions,
  };
}

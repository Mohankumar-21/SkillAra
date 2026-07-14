import { useCallback, useEffect, useState } from "react";
import {
  createOrganizationType,
  deleteOrganizationType,
  fetchOrganizationTypes,
  updateOrganizationType,
} from "../api/admin.js";

export function useOrganizationTypes() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchOrganizationTypes({ activeOnly: false });
      setItems(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const createItem = async (payload) => {
    const item = await createOrganizationType(payload);
    await reload();
    return item;
  };

  const updateItem = async (id, payload) => {
    const item = await updateOrganizationType(id, payload);
    await reload();
    return item;
  };

  const deleteItem = async (id) => {
    await deleteOrganizationType(id);
    await reload();
  };

  return { items, loading, reload, createItem, updateItem, deleteItem };
}

import { apiFetch } from "@/lib/api";

export const fetchInboundList = async ({ page, pageSize, warehouseId }) => {
  return apiFetch(`/inbound?page=${page}&pageSize=${pageSize}&warehouse_id=${warehouseId}`);
};

export const fetchInboundById = async (id) => {
  return apiFetch(`/inbound/${id}`);
};

export const createInbound = async (payload) => {
  return apiFetch("/inbound", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

export const updateInbound = async ({ id, payload }) => {
  return apiFetch(`/inbound/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
};

export const deleteInbound = async (id) => {
  return apiFetch(`/inbound/${id}`, {
    method: "DELETE",
  });
};

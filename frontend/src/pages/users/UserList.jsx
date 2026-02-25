import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import ConfirmModal from "@/components/ConfirmModal";
import { useAuth } from "@/contexts/AuthContext";

const API_BASE = "http://localhost:5000/api";

async function fetchUsers({ page, pageSize, getToken }) {
  const token = await getToken();
  const res = await fetch(`${API_BASE}/users?page=${page}&pageSize=${pageSize}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error("Failed to load users");
  }
  return res.json();
}

async function deleteUser({ id, getToken }) {
  const token = await getToken();
  const res = await fetch(`${API_BASE}/users/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error("Failed to delete user");
  }
  return res.json();
}

export default function UserList() {
  const { isAuthenticated, getToken } = useAuth();
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["users", page, pageSize, isAuthenticated],
    queryFn: () => fetchUsers({ page, pageSize, getToken }),
    enabled: isAuthenticated,
  });

  const items = useMemo(() => data?.items || [], [data]);
  const pagination = data?.pagination || { page: 1, pageSize, total: 0 };
  const totalPages = Math.max(1, Math.ceil((pagination.total || 0) / pagination.pageSize));

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteUser({ id: deleteTarget.user_id, getToken });
    setDeleteTarget(null);
    await refetch();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-md border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/60">
              <th className="text-left px-3 py-2">User ID</th>
              <th className="text-left px-3 py-2">Email</th>
              <th className="text-left px-3 py-2">Name</th>
              <th className="text-left px-3 py-2">Role</th>
              <th className="text-left px-3 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td className="px-3 py-2" colSpan={5}>Loading...</td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td className="px-3 py-2" colSpan={5}>No users found.</td>
              </tr>
            ) : (
              items.map((row) => (
                <tr key={row.user_id} className="border-t">
                  <td className="px-3 py-2">{row.user_id}</td>
                  <td className="px-3 py-2">{row.email}</td>
                  <td className="px-3 py-2">{`${row.first_name || ""} ${row.last_name || ""}`.trim()}</td>
                  <td className="px-3 py-2">{row.role}</td>
                  <td className="px-3 py-2">
                    <Button variant="destructive" size="sm" onClick={() => setDeleteTarget(row)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Page {pagination.page} / {totalPages}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
            Prev
          </Button>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>
            Next
          </Button>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete user?"
        description={deleteTarget ? `This will soft-delete user ${deleteTarget.user_id}.` : ""}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useDeleteExperience } from "@/lib/host";
import { ApiError } from "@/lib/api";

export function DeleteExperienceButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const del = useDeleteExperience(id);

  const handleDelete = () => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    del.mutate(undefined, { onSuccess: () => router.push("/host") });
  };

  const errorMessage =
    del.error instanceof ApiError && del.error.code === "HAS_BOOKINGS"
      ? "This experience has bookings, so it cannot be deleted. You can still remove dates that have no bookings."
      : "Could not delete the experience, try again.";

  return (
    <div className="space-y-2">
      <button
        onClick={handleDelete}
        disabled={del.isPending}
        className="rounded border border-red-600 px-4 py-2 text-red-600 disabled:opacity-50"
      >
        {del.isPending ? "Deleting..." : "Delete experience"}
      </button>
      {del.isError && <p className="text-sm text-red-600">{errorMessage}</p>}
    </div>
  );
}
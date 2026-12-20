"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { HoldButton } from "@/components/ui/HoldButton";
import { useDeleteExperience } from "@/lib/host";
import { ApiError } from "@/lib/api";

export function DeleteExperienceButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const del = useDeleteExperience(id);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    setError(null);
    try {
      await del.mutateAsync();
      toast(`${title} is deleted`);
      router.push("/host");
    } catch (err) {
      setError(
        err instanceof ApiError && err.code === "HAS_BOOKINGS"
          ? "This experience has bookings, so it cannot be deleted. You can still remove dates that nobody booked."
          : "Could not delete the experience. Check your connection and try again.",
      );
    }
  };

  return (
    <div className="mt-5">
      <HoldButton onConfirm={remove} pending={del.isPending} pendingText="Deleting">
        Delete experience
      </HoldButton>
      {error && (
        <p role="alert" className="mt-3 max-w-[56ch] rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

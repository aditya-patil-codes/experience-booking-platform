import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "./api";
import { useMe } from "./auth";
import type { ExperienceListItem } from "./types";
import { useApiQuery } from "./useApiQuery";

const KEY = ["bookmarks"];

export function useBookmarks() {
  const me = useMe();
  return useApiQuery({
    queryKey: KEY,
    queryFn: async () => (await api<{ items: ExperienceListItem[] }>("/bookmarks")).items,
    enabled: me.data?.role === "CUSTOMER",
  });
}

// Optimistic update: change the screen first, then tell the server, and undo it if that fails.
export function useToggleBookmark(experience: ExperienceListItem) {
  const qc = useQueryClient();

  const apply = (saved: boolean) =>
    qc.setQueryData<ExperienceListItem[]>(KEY, (old = []) => {
      const others = old.filter((e) => e.id !== experience.id);
      return saved ? [experience, ...others] : others;
    });

  return useMutation({
    mutationKey: ["bookmark"],
    // Quick clicks on the same heart run one after the other, so the last click always wins.
    scope: { id: `bookmark-${experience.id}` },
    mutationFn: (save: boolean) =>
      api(`/bookmarks/${experience.id}`, { method: save ? "PUT" : "DELETE" }),
    onMutate: async (save) => {
      // A list that is still loading would overwrite our change, so stop it.
      await qc.cancelQueries({ queryKey: KEY });
      apply(save);
    },
    onError: (error, save) => {
      apply(!save);
      if (error instanceof ApiError && error.status === 401) {
        qc.setQueryData(["me"], null);
        toast.error("Your session has ended. Log in again to save experiences.");
      } else {
        toast.error(save ? "Could not save it. Try again." : "Could not remove it. Try again.");
      }
    },
    onSettled: () => {
      // Only the last running change asks the server for the real list.
      if (qc.isMutating({ mutationKey: ["bookmark"] }) === 1) {
        qc.invalidateQueries({ queryKey: KEY });
      }
    },
  });
}

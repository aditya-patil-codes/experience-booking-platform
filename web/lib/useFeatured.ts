import { useExperiences } from "./experiences";
import { activityFor } from "./photos";
import type { ExperienceListItem } from "./types";

// The newest experiences, one per activity, so the row does not show three bike tours.
// Anything without a matching photo is left out here, but is still on the browse page.
export function useFeatured(count = 8) {
  const { data, isPending, isError } = useExperiences({ limit: "50" });

  const items: ExperienceListItem[] = [];
  const used = new Set<string>();
  for (const experience of data?.items ?? []) {
    const activity = activityFor(experience.title);
    if (!activity && !experience.imageKey) continue;
    if (activity && used.has(activity.name)) continue;
    if (activity) used.add(activity.name);
    items.push(experience);
    if (items.length === count) break;
  }
  return { items, isPending, isError };
}

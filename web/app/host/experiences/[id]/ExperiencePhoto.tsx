"use client";

import { toast } from "sonner";
import { PhotoField } from "@/components/ui/PhotoField";
import { photoErrorMessage, useRemoveImage, useUploadImage } from "@/lib/host";
import { imageUrl } from "@/lib/image";
import type { HostExperience } from "@/lib/types";

// The photo saves right away. The fields below it wait for "Save changes".
export function ExperiencePhoto({ experience }: { experience: HostExperience }) {
  const upload = useUploadImage();
  const remove = useRemoveImage(experience.id);

  return (
    <PhotoField
      photo={experience.imageKey ? imageUrl(experience.imageKey) : undefined}
      pending={upload.isPending || remove.isPending}
      error={upload.error ? photoErrorMessage(upload.error) : remove.error ? "Could not remove the photo. Try again." : null}
      onPick={(file) => {
        remove.reset();
        upload.mutate({ id: experience.id, file }, { onSuccess: () => toast.success("Photo saved") });
      }}
      onRemove={() => {
        upload.reset();
        remove.mutate(undefined, { onSuccess: () => toast("Photo removed") });
      }}
    />
  );
}

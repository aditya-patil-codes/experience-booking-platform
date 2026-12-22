const TYPES = ["image/jpeg", "image/png", "image/webp"];
// Bigger than the API's 8 MB on purpose: the browser shrinks the photo before sending it.
const MAX_BYTES = 30 * 1024 * 1024;

export const IMAGE_ACCEPT = TYPES.join(",");

// Quick checks before uploading, so people do not wait for an error. The API checks again.
export function imageProblem(file: File) {
  if (!TYPES.includes(file.type)) return "Use a JPG, PNG or WebP photo";
  if (file.size > MAX_BYTES) {
    return `This photo is ${(file.size / 1024 / 1024).toFixed(1)} MB. Use one of 30 MB or less`;
  }
  return null;
}

export const imageUrl = (key: string) => `/api/images/${key}`;

const MAX_SIDE = 2400; // a little above the 2000 the API keeps, so no detail is lost

// Hosting services limit how big one request may be, and phone photos are often 5 to 10 MB.
// So we draw a smaller copy in the browser first. The API still checks and redraws it.
export async function shrinkImage(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file); // also turns sideways phone photos upright
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 2 * 1024 * 1024) return file; // already small enough
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file; // an old browser: send the original, the API decides
  }
}

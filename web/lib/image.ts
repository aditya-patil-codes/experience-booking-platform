const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 8 * 1024 * 1024; // the same limit as the API

export const IMAGE_ACCEPT = TYPES.join(",");

// Quick checks before uploading, so people do not wait for an error. The API checks again.
export function imageProblem(file: File) {
  if (!TYPES.includes(file.type)) return "Use a JPG, PNG or WebP photo";
  if (file.size > MAX_BYTES) {
    return `This photo is ${(file.size / 1024 / 1024).toFixed(1)} MB. Use one of 8 MB or less`;
  }
  return null;
}

export const imageUrl = (key: string) => `/api/images/${key}`;

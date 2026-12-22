import { env } from "../config";
import { LocalStorage } from "./local";
import { MemoryStorage } from "./memory";
import { S3Storage } from "./s3";
import type { ImageStorage } from "./storage";

function pickStorage(): ImageStorage {
  if (env.NODE_ENV === "test") return new MemoryStorage();
  if (env.S3_BUCKET) {
    return new S3Storage({
      bucket: env.S3_BUCKET,
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION,
      accessKeyId: env.S3_ACCESS_KEY_ID!,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY!,
    });
  }
  return new LocalStorage(env.UPLOAD_DIR);
}

export const imageStorage = pickStorage();

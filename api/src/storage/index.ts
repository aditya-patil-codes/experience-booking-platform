import { env } from "../config";
import { LocalStorage } from "./local";
import { MemoryStorage } from "./memory";
import type { ImageStorage } from "./storage";

export const imageStorage: ImageStorage =
  env.NODE_ENV === "test" ? new MemoryStorage() : new LocalStorage(env.UPLOAD_DIR);

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ImageStorage } from "./storage";

// Keeps images in a folder on this computer. Good for development.
export class LocalStorage implements ImageStorage {
  constructor(private readonly folder: string) {}

  async save(key: string, data: Buffer) {
    await mkdir(this.folder, { recursive: true });
    await writeFile(path.join(this.folder, key), data);
  }

  async read(key: string) {
    try {
      return await readFile(path.join(this.folder, key));
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw err;
    }
  }

  async remove(key: string) {
    await rm(path.join(this.folder, key), { force: true });
  }
}

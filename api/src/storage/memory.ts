import type { ImageStorage } from "./storage";

// Used in tests, so a test run never writes files.
export class MemoryStorage implements ImageStorage {
  readonly files = new Map<string, Buffer>();

  async save(key: string, data: Buffer) {
    this.files.set(key, data);
  }
  async read(key: string) {
    return this.files.get(key) ?? null;
  }
  async remove(key: string) {
    this.files.delete(key);
  }
}

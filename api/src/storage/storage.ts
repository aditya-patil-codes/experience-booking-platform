// Where uploaded images live. Our code only knows this contract, so moving from the local
// disk to a cloud service like S3 means writing one new class, nothing else.
export interface ImageStorage {
  save(key: string, data: Buffer): Promise<void>;
  read(key: string): Promise<Buffer | null>; // null when there is no such image
  remove(key: string): Promise<void>; // fine when it is already gone
}

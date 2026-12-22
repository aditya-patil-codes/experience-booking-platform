import { DeleteObjectCommand, GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { ImageStorage } from "./storage";

type Options = { bucket: string; endpoint?: string; region: string; accessKeyId: string; secretAccessKey: string };

// Keeps images in an S3 bucket. Works with Amazon S3 itself and with services that speak the
// same language, like Cloudflare R2 (give its endpoint and region "auto").
export class S3Storage implements ImageStorage {
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor({ bucket, endpoint, region, accessKeyId, secretAccessKey }: Options) {
    this.bucket = bucket;
    this.client = new S3Client({ region, endpoint, credentials: { accessKeyId, secretAccessKey } });
  }

  async save(key: string, data: Buffer) {
    await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: data, ContentType: "image/webp" }));
  }

  async read(key: string) {
    try {
      const res = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
      return res.Body ? Buffer.from(await res.Body.transformToByteArray()) : null;
    } catch (err) {
      if (err instanceof NoSuchKey) return null;
      throw err;
    }
  }

  async remove(key: string) {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }
}

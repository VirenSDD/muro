import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client, NotFound } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { MediaStorage, UploadTarget } from "../application/MediaStorage";

export interface S3CompatibleStorageSettings {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  uploadUrlLifetimeInSeconds: number;
  downloadUrlLifetimeInSeconds: number;
}

export class S3CompatibleMediaStorage implements MediaStorage {
  private readonly client: S3Client;

  constructor(private readonly settings: S3CompatibleStorageSettings) {
    this.client = new S3Client({
      endpoint: settings.endpoint,
      region: settings.region,
      forcePathStyle: true,
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
      credentials: { accessKeyId: settings.accessKeyId, secretAccessKey: settings.secretAccessKey },
    });
  }

  async createUploadTarget(storageKey: string, contentType: string, sizeInBytes: number): Promise<UploadTarget> {
    const command = new PutObjectCommand({
      Bucket: this.settings.bucket,
      Key: storageKey,
      ContentType: contentType,
      ContentLength: sizeInBytes,
    });
    const url = await getSignedUrl(this.client, command, { expiresIn: this.settings.uploadUrlLifetimeInSeconds });
    return { url, method: "PUT", headers: { "Content-Type": contentType } };
  }

  async createDownloadUrl(storageKey: string, contentType: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.settings.bucket,
      Key: storageKey,
      ResponseContentType: contentType,
    });
    return getSignedUrl(this.client, command, { expiresIn: this.settings.downloadUrlLifetimeInSeconds });
  }

  async contains(storageKey: string): Promise<boolean> {
    try {
      await this.client.send(new HeadObjectCommand({ Bucket: this.settings.bucket, Key: storageKey }));
      return true;
    } catch (error) {
      if (error instanceof NotFound) {
        return false;
      }
      throw error;
    }
  }
}

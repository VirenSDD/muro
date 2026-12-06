import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Clock } from "@/modules/shared/domain/Clock";
import { HmacSignature } from "@/modules/shared/infrastructure/HmacSignature";
import type { MediaStorage, UploadTarget } from "../application/MediaStorage";

export type LocalMediaAction = "upload" | "download";

export interface LocalDiskStorageSettings {
  directory: string;
  routePath: string;
  signingSecret: string;
  linkLifetimeInSeconds: number;
}

export interface SignedLocalMediaRequest {
  storageKey: string;
  action: LocalMediaAction;
  expiresAt: number;
  signature: string;
}

export class LocalDiskMediaStorage implements MediaStorage {
  private static readonly validStorageKey = /^[a-z]+\/[A-Za-z0-9_-]+$/;
  private readonly signature: HmacSignature;

  constructor(
    private readonly settings: LocalDiskStorageSettings,
    private readonly clock: Clock,
  ) {
    this.signature = new HmacSignature(settings.signingSecret);
  }

  async createUploadTarget(storageKey: string, contentType: string): Promise<UploadTarget> {
    return { url: this.signedUrl(storageKey, "upload"), method: "PUT", headers: { "Content-Type": contentType } };
  }

  async createDownloadUrl(storageKey: string, contentType: string): Promise<string> {
    return `${this.signedUrl(storageKey, "download")}&type=${encodeURIComponent(contentType)}`;
  }

  async contains(storageKey: string): Promise<boolean> {
    try {
      return (await stat(this.pathOf(storageKey))).isFile();
    } catch {
      return false;
    }
  }

  authorizes(request: SignedLocalMediaRequest): boolean {
    return (
      LocalDiskMediaStorage.validStorageKey.test(request.storageKey) &&
      request.expiresAt > this.clock.now().getTime() &&
      this.signature.isValid(this.messageFor(request.storageKey, request.action, request.expiresAt), request.signature)
    );
  }

  async write(storageKey: string, bytes: Uint8Array): Promise<void> {
    const path = this.pathOf(storageKey);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
  }

  async read(storageKey: string): Promise<Uint8Array> {
    return readFile(this.pathOf(storageKey));
  }

  private signedUrl(storageKey: string, action: LocalMediaAction): string {
    const expiresAt = this.clock.now().getTime() + this.settings.linkLifetimeInSeconds * 1000;
    const signature = this.signature.sign(this.messageFor(storageKey, action, expiresAt));
    return `${this.settings.routePath}/${storageKey}?action=${action}&expires=${expiresAt}&signature=${signature}`;
  }

  private messageFor(storageKey: string, action: LocalMediaAction, expiresAt: number): string {
    return `${action}:${storageKey}:${expiresAt}`;
  }

  private pathOf(storageKey: string): string {
    if (!LocalDiskMediaStorage.validStorageKey.test(storageKey)) {
      throw new Error(`Refusing unsafe storage key "${storageKey}"`);
    }
    return join(this.settings.directory, storageKey);
  }
}

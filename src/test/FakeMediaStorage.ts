import type { MediaStorage, UploadTarget } from "@/modules/media/application/MediaStorage";

export class FakeMediaStorage implements MediaStorage {
  private readonly storedKeys = new Set<string>();

  receive(storageKey: string): void {
    this.storedKeys.add(storageKey);
  }

  async createUploadTarget(storageKey: string, contentType: string): Promise<UploadTarget> {
    return { url: `https://storage.test/${storageKey}`, method: "PUT", headers: { "Content-Type": contentType } };
  }

  async createDownloadUrl(storageKey: string): Promise<string> {
    return `https://storage.test/${storageKey}?signed`;
  }

  async contains(storageKey: string): Promise<boolean> {
    return this.storedKeys.has(storageKey);
  }
}

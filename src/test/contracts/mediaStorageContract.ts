import { beforeEach, describe, expect, it } from "vitest";
import type { MediaStorage } from "@/modules/media/application/MediaStorage";

export const mediaStorageContract = (createStorage: () => Promise<MediaStorage>) => {
  describe("MediaStorage contract", () => {
    let storage: MediaStorage;

    beforeEach(async () => {
      storage = await createStorage();
    });

    it("accepts an upload through the signed target and serves it back through a signed url", async () => {
      const storageKey = `image/contract-${Date.now()}`;
      const bytes = new TextEncoder().encode("a tiny picture");

      expect(await storage.contains(storageKey)).toBe(false);
      const target = await storage.createUploadTarget(storageKey, "image/png", bytes.byteLength);
      const upload = await fetch(target.url, { method: target.method, headers: target.headers, body: bytes });
      expect(upload.ok).toBe(true);
      expect(new URL(target.url).searchParams.has("x-amz-checksum-crc32")).toBe(false);

      expect(await storage.contains(storageKey)).toBe(true);
      const download = await fetch(await storage.createDownloadUrl(storageKey, "image/png"));
      expect(download.headers.get("content-type")).toBe("image/png");
      expect(new Uint8Array(await download.arrayBuffer())).toEqual(bytes);
    });

    it("does not serve objects without a signature", async () => {
      const storageKey = `image/unsigned-${Date.now()}`;
      const bytes = new TextEncoder().encode("private");
      const target = await storage.createUploadTarget(storageKey, "image/png", bytes.byteLength);
      await fetch(target.url, { method: target.method, headers: target.headers, body: bytes });

      const signedUrl = new URL(await storage.createDownloadUrl(storageKey, "image/png"));
      const unsignedUrl = `${signedUrl.origin}${signedUrl.pathname}`;

      expect((await fetch(unsignedUrl)).ok).toBe(false);
    });
  });
};

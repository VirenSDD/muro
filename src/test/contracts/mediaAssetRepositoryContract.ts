import { beforeEach, describe, expect, it } from "vitest";
import { MediaAsset } from "@/modules/media/domain/MediaAsset";
import type { MediaAssetRepository } from "@/modules/media/domain/MediaAssetRepository";
import { MediaId } from "@/modules/media/domain/MediaId";
import { MediaKind } from "@/modules/media/domain/MediaKind";

const requestedAt = new Date("2026-12-06T10:00:00Z");

export const mediaAssetRepositoryContract = (createRepository: () => Promise<MediaAssetRepository>) => {
  describe("MediaAssetRepository contract", () => {
    let repository: MediaAssetRepository;

    beforeEach(async () => {
      repository = await createRepository();
    });

    it("keeps the status changes of an asset", async () => {
      const asset = MediaAsset.requestUpload(MediaId.of("media-0001"), "video/mp4", 12_000_000, requestedAt);
      await repository.save(asset);

      asset.markAsUploaded();
      await repository.save(asset);

      expect((await repository.findById(asset.id))?.toPrimitives()).toEqual(asset.toPrimitives());
    });

    it("finds several assets at once and ignores unknown ids", async () => {
      const image = MediaAsset.requestUpload(MediaId.of("media-0001"), "image/jpeg", 2048, requestedAt);
      const audio = MediaAsset.requestUpload(MediaId.of("media-0002"), "audio/webm;codecs=opus", 4096, requestedAt);
      await repository.save(image);
      await repository.save(audio);

      const found = await repository.findManyByIds([image.id, MediaId.of("media-missing"), audio.id]);

      expect(found.map((asset) => asset.id.value).sort()).toEqual(["media-0001", "media-0002"]);
      expect(await repository.findManyByIds([])).toEqual([]);
    });

    it("measures only the assets that finished uploading, grouped by kind", async () => {
      const uploadedAsset = (id: string, contentType: string, sizeInBytes: number) => {
        const asset = MediaAsset.requestUpload(MediaId.of(id), contentType, sizeInBytes, requestedAt);
        asset.markAsUploaded();
        return asset;
      };
      await repository.save(uploadedAsset("media-0001", "image/jpeg", 2_000_000));
      await repository.save(uploadedAsset("media-0002", "image/png", 3_000_000));
      await repository.save(uploadedAsset("media-0003", "video/mp4", 250_000_000));
      await repository.save(MediaAsset.requestUpload(MediaId.of("media-0004"), "video/mp4", 90_000_000, requestedAt));

      const usage = await repository.measureUsageOfUploadedAssets();

      expect(usage.ofKind(MediaKind.image)).toEqual({
        kind: "image",
        fileCount: 2,
        sizeInBytes: 5_000_000,
      });
      expect(usage.ofKind(MediaKind.video)).toEqual({
        kind: "video",
        fileCount: 1,
        sizeInBytes: 250_000_000,
      });
      expect(usage.ofKind(MediaKind.audio)).toEqual({
        kind: "audio",
        fileCount: 0,
        sizeInBytes: 0,
      });
      expect(usage.totalSizeInBytes()).toBe(255_000_000);
      expect(usage.totalFileCount()).toBe(3);
    });

    it("adds up more bytes than a 32-bit counter can hold", async () => {
      for (const index of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
        const asset = MediaAsset.requestUpload(MediaId.of(`media-000${index}`), "video/mp4", 300_000_000, requestedAt);
        asset.markAsUploaded();
        await repository.save(asset);
      }

      expect((await repository.measureUsageOfUploadedAssets()).totalSizeInBytes()).toBe(2_700_000_000);
    });
  });
};

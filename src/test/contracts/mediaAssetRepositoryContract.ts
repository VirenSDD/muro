import { beforeEach, describe, expect, it } from "vitest";
import { MediaAsset } from "@/modules/media/domain/MediaAsset";
import type { MediaAssetRepository } from "@/modules/media/domain/MediaAssetRepository";
import { MediaId } from "@/modules/media/domain/MediaId";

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
  });
};

import { MediaNotFoundError, MediaNotUploadedError } from "../domain/MediaErrors";
import type { MediaAssetRepository } from "../domain/MediaAssetRepository";
import { MediaId } from "../domain/MediaId";
import type { MediaKindValue } from "../domain/MediaKind";
import type { MediaStorage } from "./MediaStorage";

export class ConfirmMediaUpload {
  constructor(
    private readonly assets: MediaAssetRepository,
    private readonly storage: MediaStorage,
  ) {}

  async execute(command: { mediaId: string }): Promise<{ mediaId: string; kind: MediaKindValue }> {
    const asset = await this.assets.findById(MediaId.of(command.mediaId));
    if (!asset) {
      throw new MediaNotFoundError(command.mediaId);
    }
    if (!(await this.storage.contains(asset.storageKey))) {
      throw new MediaNotUploadedError(command.mediaId);
    }
    asset.markAsUploaded();
    await this.assets.save(asset);
    return { mediaId: asset.id.value, kind: asset.kind.value };
  }
}

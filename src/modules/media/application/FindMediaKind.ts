import type { MediaAssetRepository } from "../domain/MediaAssetRepository";
import { MediaId } from "../domain/MediaId";
import type { MediaKindValue } from "../domain/MediaKind";

export class FindMediaKind {
  constructor(private readonly assets: MediaAssetRepository) {}

  async execute(command: { mediaId: string }): Promise<MediaKindValue | null> {
    const asset = await this.assets.findById(MediaId.of(command.mediaId));
    return asset?.isReady() ? asset.kind.value : null;
  }
}

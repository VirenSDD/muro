import type { MediaAssetRepository } from "../domain/MediaAssetRepository";
import { MediaId } from "../domain/MediaId";
import type { MediaStorage } from "./MediaStorage";

export class ResolveMediaUrls {
  constructor(
    private readonly assets: MediaAssetRepository,
    private readonly storage: MediaStorage,
  ) {}

  async execute(command: { mediaIds: string[] }): Promise<Map<string, string>> {
    const uniqueIds = [...new Set(command.mediaIds)].map((id) => MediaId.of(id));
    const assets = await this.assets.findManyByIds(uniqueIds);
    const readyAssets = assets.filter((asset) => asset.isReady());
    const entries = await Promise.all(
      readyAssets.map(
        async (asset) => [asset.id.value, await this.storage.createDownloadUrl(asset.storageKey, asset.contentType)] as const,
      ),
    );
    return new Map(entries);
  }
}

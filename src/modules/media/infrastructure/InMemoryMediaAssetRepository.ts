import { InMemoryStore } from "@/modules/shared/infrastructure/InMemoryStore";
import { MediaAsset, type MediaAssetPrimitives } from "../domain/MediaAsset";
import type { MediaAssetRepository } from "../domain/MediaAssetRepository";
import type { MediaId } from "../domain/MediaId";
import { MediaKind } from "../domain/MediaKind";
import { MediaUsage } from "../domain/MediaUsage";

export class InMemoryMediaAssetRepository implements MediaAssetRepository {
  private readonly store = new InMemoryStore<MediaAssetPrimitives>();

  async save(asset: MediaAsset): Promise<void> {
    this.store.put(asset.id.value, asset.toPrimitives());
  }

  async findById(id: MediaId): Promise<MediaAsset | null> {
    const primitives = this.store.get(id.value);
    return primitives ? MediaAsset.fromPrimitives(primitives) : null;
  }

  async findManyByIds(ids: MediaId[]): Promise<MediaAsset[]> {
    return ids
      .map((id) => this.store.get(id.value))
      .filter((primitives) => primitives !== null)
      .map((primitives) => MediaAsset.fromPrimitives(primitives));
  }

  async measureUsageOfUploadedAssets(): Promise<MediaUsage> {
    const uploaded = this.store.all().filter((primitives) => primitives.status === "ready");
    return MediaUsage.of(
      MediaKind.all().map((kind) => {
        const ofKind = uploaded.filter((primitives) => primitives.kind === kind.value);
        return {
          kind: kind.value,
          fileCount: ofKind.length,
          sizeInBytes: ofKind.reduce((total, primitives) => total + primitives.sizeInBytes, 0),
        };
      }),
    );
  }
}

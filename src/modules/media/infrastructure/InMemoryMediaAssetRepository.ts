import { InMemoryStore } from "@/modules/shared/infrastructure/InMemoryStore";
import { MediaAsset, type MediaAssetPrimitives } from "../domain/MediaAsset";
import type { MediaAssetRepository } from "../domain/MediaAssetRepository";
import type { MediaId } from "../domain/MediaId";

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
}

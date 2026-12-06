import type { MediaAsset } from "./MediaAsset";
import type { MediaId } from "./MediaId";

export interface MediaAssetRepository {
  save(asset: MediaAsset): Promise<void>;
  findById(id: MediaId): Promise<MediaAsset | null>;
  findManyByIds(ids: MediaId[]): Promise<MediaAsset[]>;
}

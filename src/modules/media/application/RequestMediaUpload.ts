import type { Clock } from "@/modules/shared/domain/Clock";
import type { IdentifierGenerator } from "@/modules/shared/domain/IdentifierGenerator";
import { MediaAsset } from "../domain/MediaAsset";
import type { MediaAssetRepository } from "../domain/MediaAssetRepository";
import { MediaId } from "../domain/MediaId";
import type { MediaStorage, UploadTarget } from "./MediaStorage";

export interface MediaUploadTicket {
  mediaId: string;
  upload: UploadTarget;
}

export class RequestMediaUpload {
  constructor(
    private readonly assets: MediaAssetRepository,
    private readonly storage: MediaStorage,
    private readonly identifiers: IdentifierGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(command: { contentType: string; sizeInBytes: number }): Promise<MediaUploadTicket> {
    const asset = MediaAsset.requestUpload(
      MediaId.of(this.identifiers.next()),
      command.contentType,
      command.sizeInBytes,
      this.clock.now(),
    );
    await this.assets.save(asset);
    const upload = await this.storage.createUploadTarget(asset.storageKey, asset.contentType, asset.sizeInBytes);
    return { mediaId: asset.id.value, upload };
  }
}

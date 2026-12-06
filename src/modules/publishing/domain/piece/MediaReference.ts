import { Identifier } from "@/modules/shared/domain/Identifier";

export type MediaKindValue = "image" | "video" | "audio";

export class MediaReference extends Identifier {
  static of(value: string): MediaReference {
    return new MediaReference(value);
  }
}

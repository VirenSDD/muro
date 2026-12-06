import { Identifier } from "@/modules/shared/domain/Identifier";

export class MediaId extends Identifier {
  static of(value: string): MediaId {
    return new MediaId(value);
  }
}

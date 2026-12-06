import { Identifier } from "@/modules/shared/domain/Identifier";

export class PostId extends Identifier {
  static of(value: string): PostId {
    return new PostId(value);
  }
}

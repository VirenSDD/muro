import { Identifier } from "@/modules/shared/domain/Identifier";

export class PieceId extends Identifier {
  static of(value: string): PieceId {
    return new PieceId(value);
  }
}

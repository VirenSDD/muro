import { DomainError } from "@/modules/shared/domain/DomainError";
import { AudioPiece } from "./AudioPiece";
import { ImagePiece } from "./ImagePiece";
import type { Piece } from "./Piece";
import { PieceId } from "./PieceId";
import type { PiecePrimitives, PieceType } from "./PiecePrimitives";
import { TextPiece } from "./TextPiece";
import { VideoPiece } from "./VideoPiece";

export class UnknownPieceTypeError extends DomainError {
  readonly code = "unknown_piece_type";

  constructor(type: string) {
    super(`"${type}" is not a supported piece type`);
  }
}

type PrimitivesOf<Type extends PieceType> = Extract<PiecePrimitives, { type: Type }>;

type PieceBlueprint<Type extends PieceType> = {
  blank(id: PieceId): Piece;
  fromPrimitives(primitives: PrimitivesOf<Type>): Piece;
};

export class PieceFactory {
  private static readonly blueprints: { [Type in PieceType]: PieceBlueprint<Type> } = {
    text: TextPiece,
    image: ImagePiece,
    video: VideoPiece,
    audio: AudioPiece,
  };

  static supportedTypes(): PieceType[] {
    return Object.keys(PieceFactory.blueprints) as PieceType[];
  }

  static isSupportedType(type: string): type is PieceType {
    return type in PieceFactory.blueprints;
  }

  static blank(type: string, id: PieceId): Piece {
    if (!PieceFactory.isSupportedType(type)) {
      throw new UnknownPieceTypeError(type);
    }
    return PieceFactory.blueprints[type].blank(id);
  }

  static fromPrimitives(primitives: PiecePrimitives): Piece {
    const blueprint = PieceFactory.blueprints[primitives.type] as PieceBlueprint<typeof primitives.type>;
    return blueprint.fromPrimitives(primitives);
  }
}

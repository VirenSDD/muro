import { DomainError } from "@/modules/shared/domain/DomainError";

export type PieceWidthValue = "third" | "half" | "two-thirds" | "full";

export class UnknownPieceWidthError extends DomainError {
  readonly code = "unknown_piece_width";

  constructor(value: string) {
    super(`"${value}" is not a supported piece width`);
  }
}

export class PieceWidth {
  private static readonly columnsInRow = 6;
  private static readonly columnsByWidth: Record<PieceWidthValue, number> = {
    third: 2,
    half: 3,
    "two-thirds": 4,
    full: 6,
  };

  static readonly third = new PieceWidth("third");
  static readonly half = new PieceWidth("half");
  static readonly twoThirds = new PieceWidth("two-thirds");
  static readonly full = new PieceWidth("full");

  private constructor(readonly value: PieceWidthValue) {}

  static from(value: string): PieceWidth {
    const width = PieceWidth.all().find((candidate) => candidate.value === value);
    if (!width) {
      throw new UnknownPieceWidthError(value);
    }
    return width;
  }

  static all(): PieceWidth[] {
    return [PieceWidth.third, PieceWidth.half, PieceWidth.twoThirds, PieceWidth.full];
  }

  columns(): number {
    return PieceWidth.columnsByWidth[this.value];
  }

  fractionOfRow(): number {
    return this.columns() / PieceWidth.columnsInRow;
  }

  equals(other: PieceWidth): boolean {
    return this.value === other.value;
  }
}

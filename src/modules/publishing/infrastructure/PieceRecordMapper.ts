import type { PiecePrimitives } from "../domain/piece/PiecePrimitives";
import type { pieces } from "@/modules/shared/infrastructure/postgres/schema";

export type PieceRecord = typeof pieces.$inferSelect;

export class PieceRecordMapper {
  static toRecord(postId: string, position: number, primitives: PiecePrimitives): PieceRecord {
    const { id, type, width, ...content } = primitives;
    return { id, postId, position, type, width, content };
  }

  static toPrimitives(record: PieceRecord): PiecePrimitives {
    return { ...record.content, id: record.id, type: record.type, width: record.width } as PiecePrimitives;
  }
}

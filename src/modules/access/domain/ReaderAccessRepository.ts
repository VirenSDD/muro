import type { ReaderAccess } from "./ReaderAccess";

export interface ReaderAccessRepository {
  current(): Promise<ReaderAccess | null>;
  save(access: ReaderAccess): Promise<void>;
}

import type { ReactNode } from "react";
import type { PostSummaryView } from "@/modules/publishing/application/views/PostViews";
import { pieceAppearance, pieceTypes, type PieceType } from "../pieces/pieceAppearance";
import { PostCard } from "./PostCard";
import styles from "./Posts.module.css";

export type WallFilter = PieceType | "all";

export function PostWall({ posts, hrefFor }: { posts: PostSummaryView[]; hrefFor: (post: PostSummaryView) => string }) {
  return (
    <section className={styles.wall}>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} href={hrefFor(post)} />
      ))}
    </section>
  );
}

export function WallFilters({ selected, onSelect }: { selected: WallFilter; onSelect: (filter: WallFilter) => void }) {
  const filters: { value: WallFilter; label: string }[] = [
    { value: "all", label: "Todo" },
    ...pieceTypes.map((type) => ({ value: type, label: pieceAppearance[type].pluralLabel })),
  ];
  return (
    <div role="group" aria-label="Filtrar por tipo de pieza" className={styles.filters}>
      {filters.map((filter) => (
        <button
          key={filter.value}
          type="button"
          aria-pressed={selected === filter.value}
          className={`${styles.chip} ${styles[`chip-${filter.value}`]}`}
          onClick={() => onSelect(filter.value)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

export function EmptyWall({ children }: { children: ReactNode }) {
  return <div className={styles.empty}>{children}</div>;
}

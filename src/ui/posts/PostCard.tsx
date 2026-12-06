import Link from "next/link";
import type { PostSummaryView } from "@/modules/publishing/application/views/PostViews";
import { formatDate } from "../format";
import { pieceAppearance } from "../pieces/pieceAppearance";
import { Brick, BrickSurface } from "../primitives/Brick";
import styles from "./Posts.module.css";

export function PieceStrip({ pieceTypes }: { pieceTypes: PostSummaryView["pieceTypes"] }) {
  return (
    <div className={styles.strip}>
      <span>Piezas</span>
      <span className={styles.studs} aria-label={pieceTypes.map((type) => pieceAppearance[type].label).join(", ")}>
        {pieceTypes.map((type, index) => (
          <span key={index} className={`${styles.stud} ${styles[`stud-${type}`]}`} />
        ))}
      </span>
    </div>
  );
}

export function PostCard({ post, href }: { post: PostSummaryView; href: string }) {
  const leadingType = post.leadingPieceType;
  return (
    <Link href={href} className={styles.cardLink}>
      <Brick
        as="article"
        tone={leadingType ? pieceAppearance[leadingType].tone : "ink"}
        label={leadingType ? pieceAppearance[leadingType].label : "Entrada"}
        meta={formatDate(post.publishedAt)}
      >
        <BrickSurface>
          {post.coverUrl && <img className={styles.cover} src={post.coverUrl} alt="" loading="lazy" />}
          <div className={styles.body}>
            <h2 className={styles.title}>{post.title}</h2>
            {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}
            <PieceStrip pieceTypes={post.pieceTypes} />
          </div>
        </BrickSurface>
      </Brick>
    </Link>
  );
}

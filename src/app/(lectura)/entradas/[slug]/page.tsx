import Link from "next/link";
import { notFound } from "next/navigation";
import { container } from "@/composition/serverContainer";
import { formatDate } from "@/ui/format";
import { PieceBlock, PieceGrid } from "@/ui/pieces/PieceGrid";
import { Baseplate } from "@/ui/primitives/Baseplate";
import { requireReader } from "../../../_server/session";
import styles from "../../Reading.module.css";

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireReader();
  const { slug } = await params;
  const post = await container().publishing.findPublishedPost.execute({ slug });
  if (!post) {
    notFound();
  }
  const pieceCount = post.pieces.length;
  return (
    <Baseplate width="reading">
      <article className={styles.page}>
        <Link href="/" className={styles.back}>
          ← Volver al muro
        </Link>
        <header className={styles.postHeader}>
          <span className={styles.postMeta}>
            {formatDate(post.publishedAt)} · {pieceCount} {pieceCount === 1 ? "pieza" : "piezas"}
          </span>
          <h1 className={styles.postTitle}>{post.title}</h1>
        </header>
        <PieceGrid>
          {post.pieces.map((piece, index) => (
            <PieceBlock key={piece.id} piece={piece} position={index + 1} />
          ))}
        </PieceGrid>
        <footer className={styles.completion}>
          <span>
            Construcción completa · {pieceCount} de {pieceCount} piezas
          </span>
        </footer>
      </article>
    </Baseplate>
  );
}

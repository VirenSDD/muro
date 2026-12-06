import Link from "next/link";
import { container } from "@/composition/serverContainer";
import { formatDate } from "@/ui/format";
import { PieceStrip } from "@/ui/posts/PostCard";
import { Baseplate } from "@/ui/primitives/Baseplate";
import { Brick, BrickSurface } from "@/ui/primitives/Brick";
import { Button, LinkButton } from "@/ui/primitives/Button";
import { Masthead } from "@/ui/primitives/Masthead";
import { StorageMeter } from "@/ui/workshop/StorageMeter";
import { requireAuthor } from "../_server/session";
import { NewPostForm, ReaderPasswordForm } from "./_components/WorkshopForms";
import { signOutAuthor } from "./actions";
import styles from "./Workshop.module.css";

export default async function WorkshopPage() {
  await requireAuthor();
  const { blog, publishing, media } = container();
  const [posts, storageUsage] = await Promise.all([
    publishing.listPostsForAuthor.execute(),
    media.measureStorageUsage.execute(),
  ]);
  return (
    <Baseplate width="wide">
      <div className={styles.page}>
        <Masthead
          name={`Taller · ${blog.name}`}
          tagline="Tus entradas, pieza a pieza"
          href="/taller"
          actions={
            <>
              <LinkButton href="/" variant="secondary" size="small">
                Ver el muro
              </LinkButton>
              <form action={signOutAuthor}>
                <Button type="submit" variant="ghost">
                  Salir
                </Button>
              </form>
            </>
          }
        />
        <div className={styles.columns}>
          <section className={styles.main}>
            <ul className={styles.postList}>
              {posts.map((post) => (
                <Brick key={post.id} as="li" tone={post.leadingPieceType ?? "ink"}>
                  <BrickSurface className={styles.postRow}>
                    <div>
                      <h2 className={styles.postRowTitle}>
                        <Link href={`/taller/entradas/${post.id}`}>{post.title}</Link>
                      </h2>
                      <PieceStrip pieceTypes={post.pieceTypes} />
                    </div>
                    <span className={`${styles.badge} ${styles[post.status]}`}>
                      {post.status === "published" ? `Publicada · ${formatDate(post.publishedAt)}` : "Borrador"}
                    </span>
                  </BrickSurface>
                </Brick>
              ))}
            </ul>
          </section>
          <aside className={styles.side}>
            <Brick tone="text">
              <BrickSurface className={styles.card}>
                <NewPostForm />
              </BrickSurface>
            </Brick>
            <Brick tone="ink" label="Espacio ocupado">
              <BrickSurface className={styles.card}>
                <StorageMeter usage={storageUsage} />
              </BrickSurface>
            </Brick>
            <Brick tone="ink" label="Acceso de lectores">
              <BrickSurface className={styles.card}>
                <p className={styles.lead}>
                  Una contraseña compartida para todas las personas que invites. Al cambiarla se cierran sus sesiones.
                </p>
                <ReaderPasswordForm />
              </BrickSurface>
            </Brick>
          </aside>
        </div>
      </div>
    </Baseplate>
  );
}

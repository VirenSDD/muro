import { container } from "@/composition/serverContainer";
import { Baseplate } from "@/ui/primitives/Baseplate";
import { Button } from "@/ui/primitives/Button";
import { Masthead } from "@/ui/primitives/Masthead";
import { requireReader } from "../_server/session";
import { signOut } from "../acceso/actions";
import { FilterableWall } from "./_components/FilterableWall";
import styles from "./Reading.module.css";

export default async function WallPage() {
  await requireReader();
  const { blog, publishing } = container();
  const posts = await publishing.listPublishedPosts.execute();
  return (
    <Baseplate width="wide">
      <div className={styles.page}>
        <Masthead
          name={blog.name}
          tagline={blog.tagline}
          href="/"
          actions={
            <form action={signOut}>
              <Button type="submit" variant="ghost">
                Salir
              </Button>
            </form>
          }
        />
        <section className={styles.hero}>
          <h1 className={styles.headline}>Cada historia se construye juntando piezas.</h1>
        </section>
        <FilterableWall posts={posts} />
      </div>
    </Baseplate>
  );
}

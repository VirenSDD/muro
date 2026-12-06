import Link from "next/link";
import { redirect } from "next/navigation";
import { container } from "@/composition/serverContainer";
import { Baseplate } from "@/ui/primitives/Baseplate";
import { Brick, BrickSurface } from "@/ui/primitives/Brick";
import { currentSession } from "../_server/session";
import styles from "./Gate.module.css";
import { ReaderGateForm } from "./ReaderGateForm";

export default async function ReaderGatePage() {
  if (await currentSession()) {
    redirect("/");
  }
  const { blog } = container();
  return (
    <Baseplate width="narrow" centered>
      <div className={styles.pieces} aria-hidden="true">
        <span className={`${styles.piece} ${styles.text}`} />
        <span className={`${styles.piece} ${styles.image}`} />
        <span className={`${styles.piece} ${styles.video}`} />
        <span className={`${styles.piece} ${styles.audio}`} />
      </div>
      <Brick tone="text">
        <BrickSurface className={styles.gate}>
          <h1 className={styles.title}>{blog.name}</h1>
          <p className={styles.lead}>Este espacio es privado. Si te han invitado, escribe la contraseña que te compartieron.</p>
          <ReaderGateForm />
          <p className={styles.footnote}>
            ¿Eres la autora? <Link href="/taller/acceso">Entra al taller</Link>
          </p>
        </BrickSurface>
      </Brick>
    </Baseplate>
  );
}

import { redirect } from "next/navigation";
import { container } from "@/composition/serverContainer";
import { Baseplate } from "@/ui/primitives/Baseplate";
import { Brick, BrickSurface } from "@/ui/primitives/Brick";
import { currentSession } from "../../_server/session";
import { AuthorSignInForm } from "../_components/WorkshopForms";
import styles from "../Workshop.module.css";

export default async function AuthorSignInPage() {
  if ((await currentSession())?.canWrite()) {
    redirect("/taller");
  }
  if (!(await container().access.hasAuthor())) {
    redirect("/taller/primeros-pasos");
  }
  return (
    <Baseplate width="narrow" centered>
      <Brick tone="image">
        <BrickSurface className={styles.card}>
          <h1 className={styles.title}>Taller</h1>
          <p className={styles.lead}>Entra para construir y publicar tus entradas.</p>
          <AuthorSignInForm />
        </BrickSurface>
      </Brick>
    </Baseplate>
  );
}

import { redirect } from "next/navigation";
import { container } from "@/composition/serverContainer";
import { Baseplate } from "@/ui/primitives/Baseplate";
import { Brick, BrickSurface } from "@/ui/primitives/Brick";
import { SetUpBlogForm } from "../_components/WorkshopForms";
import styles from "../Workshop.module.css";

export default async function SetUpPage() {
  const { access } = container();
  if (await access.hasAuthor()) {
    redirect("/taller/acceso");
  }
  return (
    <Baseplate width="narrow" centered>
      <Brick tone="audio">
        <BrickSurface className={styles.card}>
          <h1 className={styles.title}>Primeros pasos</h1>
          {access.setUpBlog.isAvailable() ? (
            <>
              <p className={styles.lead}>Crea tu cuenta de autora y la contraseña que usarán tus lectores.</p>
              <SetUpBlogForm />
            </>
          ) : (
            <p className={styles.lead}>Define la variable SETUP_TOKEN en el servidor para poder configurar el blog.</p>
          )}
        </BrickSurface>
      </Brick>
    </Baseplate>
  );
}

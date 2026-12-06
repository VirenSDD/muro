import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { container } from "@/composition/serverContainer";
import type { IssuedSession } from "@/modules/access/application/IssuedSession";
import type { Session } from "@/modules/access/domain/Session";

const sessionCookieName = "muro_session";

export async function currentSession(): Promise<Session | null> {
  const token = (await cookies()).get(sessionCookieName)?.value;
  return container().access.authenticateSession.execute({ token });
}

export async function requireReader(): Promise<Session> {
  const session = await currentSession();
  if (!session) {
    redirect("/acceso");
  }
  return session;
}

export async function requireAuthor(): Promise<Session> {
  const session = await currentSession();
  if (!session?.canWrite()) {
    redirect("/taller/acceso");
  }
  return session;
}

export async function startSession(issued: IssuedSession): Promise<void> {
  (await cookies()).set(sessionCookieName, issued.token, {
    httpOnly: true,
    secure: container().settings.isProduction,
    sameSite: "lax",
    path: "/",
    expires: issued.expiresAt,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(sessionCookieName);
}

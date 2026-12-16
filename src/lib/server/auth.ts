import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AuthUser } from "@/types/auth";
import { findUserBySessionToken } from "@/lib/server/auth-service";
import { SESSION_COOKIE } from "@/lib/server/session";

/** Reads the httpOnly session cookie and resolves the signed-in user, if any. */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  return findUserBySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

/** Use inside protected layouts and pages: unauthenticated visitors are sent to /login. */
export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

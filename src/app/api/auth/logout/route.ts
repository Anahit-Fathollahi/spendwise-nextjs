import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { logoutSessionToken } from "@/lib/server/auth-service";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST() {
  const cookieStore = await cookies();
  await logoutSessionToken(cookieStore.get(SESSION_COOKIE)?.value);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(new Date(0)), maxAge: 0 });
  return response;
}

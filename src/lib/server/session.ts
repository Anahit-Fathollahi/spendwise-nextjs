import { randomBytes } from "node:crypto";

export const SESSION_COOKIE = "spendwise_session";
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

/** Opaque random token. Only the server can map it to a user, so it cannot be forged. */
export function createSessionToken(): string {
  return randomBytes(32).toString("hex");
}

export function sessionExpiry(from: Date = new Date()): Date {
  return new Date(from.getTime() + SESSION_DURATION_MS);
}

export function sessionCookieOptions(expires: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  };
}

import { randomUUID } from "node:crypto";
import type { AuthUser } from "@/types/auth";
import { DEFAULT_BUDGETS, getDemoTransactions } from "@/lib/finance";
import { readDatabase, updateDatabase, type Database, type UserRecord } from "@/lib/server/db";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { createSessionToken, sessionExpiry } from "@/lib/server/session";

export class AuthError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export interface SessionResult {
  user: AuthUser;
  token: string;
  expiresAt: string;
}

function toAuthUser(user: UserRecord): AuthUser {
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function dropExpiredSessions(database: Database, now: number): void {
  database.sessions = database.sessions.filter((session) => Date.parse(session.expiresAt) > now);
}

function startSession(database: Database, userId: string, now: Date): { token: string; expiresAt: string } {
  const expiresAt = sessionExpiry(now);
  const token = createSessionToken();
  database.sessions.push({
    token,
    userId,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  });
  return { token, expiresAt: expiresAt.toISOString() };
}

export async function registerAccount(input: { name: string; email: string; password: string }): Promise<SessionResult> {
  const email = normalizeEmail(input.email);
  const name = input.name.trim().replace(/\s+/g, " ");
  // Hashing is intentionally slow, so it happens before the database lock is taken.
  const passwordHash = hashPassword(input.password);

  return updateDatabase((database) => {
    if (database.users.some((user) => user.email === email)) {
      throw new AuthError("An account with this email already exists.", 409);
    }

    const now = new Date();
    const user: UserRecord = {
      id: randomUUID(),
      name,
      email,
      passwordHash,
      createdAt: now.toISOString(),
    };
    database.users.push(user);

    dropExpiredSessions(database, now.getTime());
    const session = startSession(database, user.id, now);

    // New accounts start with the sample data set, so the dashboard is never empty.
    database.data[user.id] = {
      transactions: getDemoTransactions(now),
      budgets: { ...DEFAULT_BUDGETS },
      currency: "USD",
      updatedAt: now.toISOString(),
    };

    return { user: toAuthUser(user), ...session };
  });
}

export async function loginAccount(input: { email: string; password: string }): Promise<SessionResult> {
  const email = normalizeEmail(input.email);
  const snapshot = await readDatabase();
  const existing = snapshot.users.find((user) => user.email === email);
  const passwordMatches = existing ? verifyPassword(input.password, existing.passwordHash) : false;

  if (!existing || !passwordMatches) {
    throw new AuthError("Email or password is incorrect.", 401);
  }

  const userId = existing.id;

  return updateDatabase((database) => {
    const user = database.users.find((item) => item.id === userId);
    if (!user) throw new AuthError("Email or password is incorrect.", 401);

    const now = new Date();
    dropExpiredSessions(database, now.getTime());
    const session = startSession(database, user.id, now);
    return { user: toAuthUser(user), ...session };
  });
}

export async function findUserBySessionToken(token: string | null | undefined): Promise<AuthUser | null> {
  if (!token) return null;

  const database = await readDatabase();
  const session = database.sessions.find((item) => item.token === token);
  if (!session || Date.parse(session.expiresAt) <= Date.now()) return null;

  const user = database.users.find((item) => item.id === session.userId);
  return user ? toAuthUser(user) : null;
}

export async function logoutSessionToken(token: string | null | undefined): Promise<void> {
  if (!token) return;

  await updateDatabase((database) => {
    database.sessions = database.sessions.filter((session) => session.token !== token);
  });
}

import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AuthError, findUserBySessionToken, loginAccount, logoutSessionToken, registerAccount } from "@/lib/server/auth-service";
import { getUserFinanceData, saveUserFinanceData } from "@/lib/server/finance-service";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { DEFAULT_BUDGETS } from "@/lib/finance";

let directory = "";

beforeAll(async () => {
  directory = await mkdtemp(path.join(tmpdir(), "spendwise-test-"));
  process.env.SPENDWISE_DATA_DIR = directory;
});

afterAll(async () => {
  delete process.env.SPENDWISE_DATA_DIR;
  await rm(directory, { recursive: true, force: true });
});

describe("password hashing", () => {
  it("salts every hash and verifies the original password", () => {
    const first = hashPassword("correct horse battery");
    const second = hashPassword("correct horse battery");
    expect(first).not.toBe(second);
    expect(verifyPassword("correct horse battery", first)).toBe(true);
    expect(verifyPassword("wrong password", first)).toBe(false);
  });

  it("rejects malformed hashes instead of throwing", () => {
    expect(verifyPassword("anything", "not-a-hash")).toBe(false);
  });
});

describe("account service", () => {
  it("registers an account, seeds sample data and starts a session", async () => {
    const result = await registerAccount({ name: "  Alex   Morgan ", email: "Alex@Example.com ", password: "supersecret1" });
    expect(result.user).toMatchObject({ name: "Alex Morgan", email: "alex@example.com" });
    expect(result.user).not.toHaveProperty("passwordHash");
    expect(await findUserBySessionToken(result.token)).toMatchObject({ id: result.user.id });

    const data = await getUserFinanceData(result.user.id);
    expect(data.transactions.length).toBeGreaterThan(0);
    expect(data.budgets).toEqual(DEFAULT_BUDGETS);
  });

  it("rejects a duplicate email", async () => {
    await expect(
      registerAccount({ name: "Alex", email: "alex@example.com", password: "anotherpass1" }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("signs in with the right password and rejects a wrong one", async () => {
    const session = await loginAccount({ email: "ALEX@example.com", password: "supersecret1" });
    expect(session.user.email).toBe("alex@example.com");

    await expect(loginAccount({ email: "alex@example.com", password: "wrong-password" })).rejects.toBeInstanceOf(AuthError);
    await expect(loginAccount({ email: "missing@example.com", password: "supersecret1" })).rejects.toMatchObject({ status: 401 });
  });

  it("invalidates the session on logout", async () => {
    const session = await loginAccount({ email: "alex@example.com", password: "supersecret1" });
    await logoutSessionToken(session.token);
    expect(await findUserBySessionToken(session.token)).toBeNull();
  });

  it("keeps the finance data of each account separate", async () => {
    const first = await registerAccount({ name: "First User", email: "first@example.com", password: "firstpass1" });
    const second = await registerAccount({ name: "Second User", email: "second@example.com", password: "secondpass1" });

    const firstData = await getUserFinanceData(first.user.id);
    await saveUserFinanceData(first.user.id, {
      transactions: firstData.transactions.slice(0, 1),
      budgets: { ...firstData.budgets, Housing: 999 },
      currency: "EUR",
    });

    const savedFirst = await getUserFinanceData(first.user.id);
    const savedSecond = await getUserFinanceData(second.user.id);
    expect(savedFirst.transactions).toHaveLength(1);
    expect(savedFirst.budgets.Housing).toBe(999);
    expect(savedFirst.currency).toBe("EUR");
    expect(savedSecond.transactions.length).toBeGreaterThan(1);
    expect(savedSecond.currency).toBe("USD");
  });
});

import { promises as fs } from "node:fs";
import path from "node:path";
import type { BudgetMap, CurrencyCode, Transaction } from "@/types/finance";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface SessionRecord {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface UserDataRecord {
  transactions: Transaction[];
  budgets: BudgetMap;
  currency: CurrencyCode;
  updatedAt: string;
}

export interface Database {
  version: 1;
  users: UserRecord[];
  sessions: SessionRecord[];
  data: Record<string, UserDataRecord>;
}

const globalStore = globalThis as typeof globalThis & {
  __spendwiseDatabaseQueue?: Promise<unknown>;
};

function dataDirectory(): string {
  return process.env.SPENDWISE_DATA_DIR ?? path.join(process.cwd(), "data");
}

function databaseFile(): string {
  return path.join(dataDirectory(), "db.json");
}

function emptyDatabase(): Database {
  return { version: 1, users: [], sessions: [], data: {} };
}

async function readFromDisk(): Promise<Database> {
  try {
    const raw = await fs.readFile(databaseFile(), "utf8");
    const parsed = JSON.parse(raw) as Partial<Database>;
    return {
      version: 1,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      data: parsed.data && typeof parsed.data === "object" ? parsed.data : {},
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptyDatabase();
    throw error;
  }
}

async function writeToDisk(database: Database): Promise<void> {
  const directory = dataDirectory();
  await fs.mkdir(directory, { recursive: true });
  const temporaryFile = path.join(directory, `db.json.${process.pid}.tmp`);
  await fs.writeFile(temporaryFile, JSON.stringify(database, null, 2), "utf8");
  await fs.rename(temporaryFile, databaseFile());
}

/**
 * Every read and write goes through one promise queue, so two overlapping
 * requests can never overwrite each other's changes.
 */
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const previous = globalStore.__spendwiseDatabaseQueue ?? Promise.resolve();
  const next = previous.then(task, task);
  globalStore.__spendwiseDatabaseQueue = next.catch(() => undefined);
  return next;
}

export function readDatabase(): Promise<Database> {
  return enqueue(() => readFromDisk());
}

export function updateDatabase<T>(mutator: (database: Database) => T | Promise<T>): Promise<T> {
  return enqueue(async () => {
    const database = await readFromDisk();
    const result = await mutator(database);
    await writeToDisk(database);
    return result;
  });
}

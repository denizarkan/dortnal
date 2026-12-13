import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { normalizeEventRecord, type EventRecord, type LegacyEventRecord } from "../events/model";
import { adminMode } from "./mode";
import { normalizeMenuState, type MenuState } from "../menu/model";
import type { HeroMediaRecord } from "../hero/model";
import { adminEmailSchema, sendLocalRecoveryEmail } from "./email";
type LocalStore = {
  events: EventRecord[];
  menu?: MenuState;
  heroMedia?: HeroMediaRecord[];
  owner?: {
    email?: string;
    salt: string; hash: string; sessions: { hash: string; expires: number }[];
    recovery?: { hash: string; expires: number };
    resetRequests?: { count: number; resetAt: number; lastSent: number };
  };
  failedAttempts?: { count: number; resetAt: number };
};
type LegacyLocalStore = Omit<LocalStore, "events" | "menu"> & {
  events: LegacyEventRecord[];
  menu?: {
    mainCategories?: MenuState["mainCategories"];
    categories: (Omit<MenuState["categories"][number], "mainCategoryId"> & { mainCategoryId?: string | null })[];
    items: (MenuState["items"][number] & { imageUrl?: string })[];
  };
};
// Optional isolated namespace for automated local verification; never leaves .local/.
const namespace = process.env.DORTNAL_LOCAL_NAMESPACE ?? "";
if (namespace && !/^[a-z0-9-]+$/.test(namespace)) throw new Error("Invalid local store namespace");
const localDir = path.join(process.cwd(), ".local", namespace);
const localState = globalThis as typeof globalThis & { dortnalLocalQueue?: Promise<unknown> };
export function assertLocalMode() { if (adminMode() !== "local") throw new Error("Local storage is disabled"); }
export function localDirectory() { assertLocalMode(); return localDir; }
export async function readLocalStore(): Promise<LocalStore> {
  assertLocalMode();
  try {
    const store = JSON.parse(await readFile(path.join(localDir, "events.json"), "utf8")) as LegacyLocalStore;
    store.menu?.items.forEach(item => { delete item.imageUrl; });
    return { ...store, menu: store.menu ? normalizeMenuState(store.menu) : undefined, events: store.events.map(normalizeEventRecord) };
  }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return { events: [] }; throw error; }
}
export async function changeLocalStore<T>(change: (store: LocalStore) => T | Promise<T>): Promise<T> {
  assertLocalMode();
  const task = (localState.dortnalLocalQueue ?? Promise.resolve()).then(async () => {
    const store = await readLocalStore();
    const result = await change(store);
    await mkdir(localDir, { recursive: true });
    const temporary = path.join(localDir, `${randomBytes(12).toString("hex")}.tmp`);
    await writeFile(temporary, JSON.stringify(store, null, 2), { mode: 0o600 });
    await rename(temporary, path.join(localDir, "events.json"));
    return result;
  });
  localState.dortnalLocalQueue = task.catch(() => undefined);
  return task;
}
export function sessionHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
export async function localSignIn(password: string, setup = false, email?: string) {
  const parsed = adminEmailSchema.safeParse(email);
  if (!parsed.success) return null;
  const address = parsed.data;
  return changeLocalStore(store => {
    const now = Date.now();
    if (store.failedAttempts && store.failedAttempts.resetAt > now && store.failedAttempts.count >= 5) return null;
    if (setup) {
      if (store.owner) return null;
      const salt = randomBytes(16).toString("hex");
      store.owner = { email: address, salt, hash: scryptSync(password, salt, 64).toString("hex"), sessions: [] };
    }
    const owner = store.owner;
    const passwordMatches = owner && timingSafeEqual(Buffer.from(owner.hash, "hex"), scryptSync(password, owner.salt, 64));
    if (!owner || !passwordMatches || (owner.email && owner.email !== address)) {
      const attempts = store.failedAttempts && store.failedAttempts.resetAt > now ? store.failedAttempts.count : 0;
      store.failedAttempts = { count: attempts + 1, resetAt: store.failedAttempts && store.failedAttempts.resetAt > now ? store.failedAttempts.resetAt : now + 15 * 60_000 };
      return null;
    }
    // Upgrade password-only owners only after proving the existing password.
    owner.email ??= address;
    store.failedAttempts = undefined;
    const token = randomBytes(32).toString("hex");
    owner.sessions = [...owner.sessions.filter(session => session.expires > now).slice(-4), { hash: sessionHash(token), expires: now + 8 * 3600_000 }];
    return token;
  });
}

export const LOCAL_RECOVERY_COOKIE = "dortnal-local-recovery";
export async function requestLocalPasswordReset(email: string) {
  return changeLocalStore(async store => {
    const owner = store.owner;
    // The response is identical for unknown addresses and throttled requests.
    if (!owner?.email || owner.email !== email) return;
    const now = Date.now();
    const previous = owner.resetRequests;
    if (previous && (now - previous.lastSent < 60_000 || (previous.resetAt > now && previous.count >= 5))) return;
    const token = randomBytes(32).toString("hex");
    await sendLocalRecoveryEmail(owner.email, token);
    owner.recovery = { hash: sessionHash(token), expires: now + 15 * 60_000 };
    owner.resetRequests = {
      count: previous && previous.resetAt > now ? previous.count + 1 : 1,
      resetAt: previous && previous.resetAt > now ? previous.resetAt : now + 3600_000,
      lastSent: now,
    };
  });
}

function recoveryMatches(owner: LocalStore["owner"], token: string) {
  return /^[a-f0-9]{64}$/.test(token) && !!owner?.recovery && owner.recovery.expires > Date.now()
    && owner.recovery.hash === sessionHash(token);
}

export async function validLocalRecovery(token: string) {
  return recoveryMatches((await readLocalStore()).owner, token);
}

export async function resetLocalPassword(token: string, password: string) {
  if (password.length < 10 || password.length > 128) return false;
  return changeLocalStore(store => {
    if (!recoveryMatches(store.owner, token)) return false;
    const owner = store.owner!;
    owner.salt = randomBytes(16).toString("hex");
    owner.hash = scryptSync(password, owner.salt, 64).toString("hex");
    owner.sessions = [];
    delete owner.recovery;
    delete store.failedAttempts;
    return true;
  });
}

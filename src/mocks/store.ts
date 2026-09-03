import type { ModulesStatus, NotesObject } from "@/components/ProgramVideos/interfaces";

/**
 * Per-identity state for the mock API: what the original server kept in its
 * database. One JSON document per subject under `demo:user:<sub>`,
 * so a signed-in member and a guest never see each other's notes.
 *
 * Storage is injected rather than assumed. The browser gets localStorage; a browser that
 * blocks it, or the Node test runner, gets an in-memory map; tests swap in a fresh map per
 * case with `setStorage`.
 */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface DemoProfile {
  given_name: string;
  family_name: string;
  nickname: string;
  birthday: string;
  facebook: string;
  instagram: string;
  /** A Cloudinary URL from Auth0, or after an upload, a data URL held right here. */
  picture: string;
  confirmed: boolean;
  emailConsent: boolean;
}

export interface DemoUserRecord {
  v: 1;
  profile: DemoProfile;
  /** programId → module → notes */
  notes: Record<string, NotesObject>;
  /** programId → module → completed */
  modulesStatus: Record<string, ModulesStatus>;
}

export interface SignupEntry {
  email: string;
  tags: string[];
  receivedAt: string;
}

const RECORD_VERSION = 1;
const SIGNUPS_KEY = "demo:signups";
const userKey = (sub: string) => `demo:user:${sub}`;

export const memoryStorage = (): StorageLike => {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
};

const isStorageLike = (value: unknown): value is StorageLike =>
  typeof value === "object" &&
  value !== null &&
  "getItem" in value &&
  typeof value.getItem === "function" &&
  "setItem" in value &&
  typeof value.setItem === "function" &&
  "removeItem" in value &&
  typeof value.removeItem === "function";

const browserStorage = (): StorageLike | null => {
  try {
    // Node defines the global as `undefined` unless started with --localstorage-file, and
    // some browsers throw on access when site data is blocked; the DOM types say neither.
    const candidate: unknown = globalThis.localStorage;
    if (!isStorageLike(candidate)) return null;
    candidate.getItem("demo:probe");
    return candidate;
  } catch {
    return null;
  }
};

let override: StorageLike | null = null;
let resolved: StorageLike | null = null;

const storage = (): StorageLike => override ?? (resolved ??= browserStorage() ?? memoryStorage());

/** Tests pass a fresh `memoryStorage()`; `null` returns to auto-detection. */
export const setStorage = (next: StorageLike | null): void => {
  override = next;
};

const isRecordObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isUserRecord = (value: unknown): value is DemoUserRecord =>
  isRecordObject(value) &&
  value.v === RECORD_VERSION &&
  isRecordObject(value.profile) &&
  isRecordObject(value.notes) &&
  isRecordObject(value.modulesStatus);

const isSignupList = (value: unknown): value is SignupEntry[] => Array.isArray(value);

const read = <T>(key: string, guard: (value: unknown) => value is T): T | null => {
  const raw = storage().getItem(key);
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return guard(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

/** `null` for an unknown subject, and for a record written by an older shape of this store. */
export const readUser = (sub: string): DemoUserRecord | null => read(userKey(sub), isUserRecord);

export const writeUser = (sub: string, record: DemoUserRecord): void => {
  storage().setItem(userKey(sub), JSON.stringify(record));
};

export const deleteUser = (sub: string): void => {
  storage().removeItem(userKey(sub));
};

export const readSignups = (): SignupEntry[] => read(SIGNUPS_KEY, isSignupList) ?? [];

export const appendSignup = (entry: SignupEntry): void => {
  storage().setItem(SIGNUPS_KEY, JSON.stringify([...readSignups(), entry]));
};

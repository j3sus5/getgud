/* GetGud "backend" — runs in the browser and persists to localStorage.

   WHY IN THE BROWSER: the site is hosted on GitHub Pages, which only serves static files, and the
   project brief says no backend. This module is written like a server API (async calls, validation,
   errors returned as messages, nothing outside it touches storage), so it can be swapped for real
   HTTP calls later without changing the pages.

   LIMITS (fine for a class prototype, not for real patients):
   - Accounts live in THIS browser on THIS device. A different browser or phone has its own data.
   - Passwords are salted and hashed (SHA-256, 20k rounds) — never stored in plain text — but anyone
     with access to this browser's storage could still read answers and bookings. */
import { DEFAULT_ANSWERS, type Answers } from "./answers";
import { sha256, toHex, utf8 } from "./sha256";

export type Account = { name: string; email: string; handle: string };
export type Booking = {
  id: string;
  providerId: number;
  date: string; // YYYY-MM-DD, user's local calendar
  hour: number; // user's local hour
  format: "video" | "phone" | "chat";
  covered: boolean;
  price: number;
  note: string;
  createdAt: number;
};
type UserRow = Account & {
  id: string;
  salt: string;
  hash: string;
  createdAt: number;
  answers: Answers;
  bookings: Booking[];
};
type DB = { version: 1; users: UserRow[]; session: { userId: string } | null };

const KEY = "getgud.db.v1";
const LEGACY_KEY = "getgud.v2"; // pre-accounts demo state (no password) — discarded
const ROUNDS = 20000;

/* ---------------- storage ---------------- */
function read(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as DB;
      if (d && d.version === 1 && Array.isArray(d.users)) return d;
    }
  } catch { /* corrupted — start clean */ }
  return { version: 1, users: [], session: null };
}
function write(d: DB) {
  localStorage.setItem(KEY, JSON.stringify(d));
  localStorage.removeItem(LEGACY_KEY);
}

/* ---------------- helpers ---------------- */
export const normEmail = (e: string) => e.trim().toLowerCase();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function randomHex(bytes: number) {
  const b = new Uint8Array(bytes);
  crypto.getRandomValues(b);
  return toHex(b);
}
function hashPassword(pw: string, salt: string) {
  let h = sha256(utf8(salt + ":" + pw));
  const s = utf8(salt);
  for (let i = 1; i < ROUNDS; i++) {
    const m = new Uint8Array(h.length + s.length);
    m.set(h); m.set(s, h.length);
    h = sha256(m);
  }
  return toHex(h);
}
/** constant-time-ish compare so a wrong password doesn't return faster on the first wrong character */
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
const publicUser = (u: UserRow) => ({
  id: u.id,
  account: { name: u.name, email: u.email, handle: u.handle } as Account,
  answers: { ...DEFAULT_ANSWERS(), ...u.answers },
  bookings: u.bookings,
});
export type Session = ReturnType<typeof publicUser>;
type Result<T> = { ok: true; data: T } | { ok: false; error: string; field?: string };

/* ---------------- API ---------------- */
export const api = {
  /** Current signed-in user, or null. */
  me(): Session | null {
    const d = read();
    const u = d.session && d.users.find((x) => x.id === d.session!.userId);
    return u ? publicUser(u) : null;
  },

  emailTaken(email: string): boolean {
    const e = normEmail(email);
    return read().users.some((u) => u.email === e);
  },

  async register(input: { name: string; handle: string; email: string; password: string }): Promise<Result<Session>> {
    const name = input.name.trim();
    const handle = input.handle.trim();
    const email = normEmail(input.email);
    if (!name) return { ok: false, field: "name", error: "Add your first name." };
    if (!handle) return { ok: false, field: "handle", error: "Add your gamertag." };
    if (!EMAIL_RE.test(email)) return { ok: false, field: "email", error: "That email doesn't look right." };
    if (input.password.length < 8) return { ok: false, field: "pw", error: "Use at least 8 characters for your password." };
    const d = read();
    if (d.users.some((u) => u.email === email))
      return { ok: false, field: "email", error: "An account with this email already exists." };
    const salt = randomHex(16);
    const u: UserRow = {
      id: "u_" + randomHex(8), name, handle, email, salt, hash: hashPassword(input.password, salt),
      createdAt: Date.now(), answers: DEFAULT_ANSWERS(), bookings: [],
    };
    d.users.push(u);
    d.session = { userId: u.id };
    write(d);
    return { ok: true, data: publicUser(u) };
  },

  async login(emailIn: string, password: string): Promise<Result<Session>> {
    const email = normEmail(emailIn);
    if (!email || !password) return { ok: false, error: "Enter your email and password." };
    const d = read();
    const u = d.users.find((x) => x.email === email);
    // Hash even when the email is unknown so both failures take the same time and give the same message.
    const h = hashPassword(password, u?.salt ?? "0".repeat(32));
    if (!u || !same(h, u.hash)) return { ok: false, error: "That email and password don't match an account." };
    d.session = { userId: u.id };
    write(d);
    return { ok: true, data: publicUser(u) };
  },

  logout() {
    const d = read();
    d.session = null;
    write(d);
  },

  saveAnswers(patch: Partial<Answers>): Answers | null {
    const d = read();
    const u = d.session && d.users.find((x) => x.id === d.session!.userId);
    if (!u) return null;
    u.answers = { ...DEFAULT_ANSWERS(), ...u.answers, ...patch };
    write(d);
    return u.answers;
  },

  /** Books a slot. Fails if anyone (any account) already holds that provider + day + hour. */
  book(b: Omit<Booking, "id" | "createdAt">): Result<Booking> {
    const d = read();
    const u = d.session && d.users.find((x) => x.id === d.session!.userId);
    if (!u) return { ok: false, error: "Your session ended. Sign in again to book." };
    const clash = d.users.some((x) => x.bookings.some((y) => y.providerId === b.providerId && y.date === b.date && y.hour === b.hour));
    if (clash) return { ok: false, error: "Someone just took that time. Pick another one." };
    const nb: Booking = { ...b, id: "GG-" + randomHex(3).toUpperCase(), createdAt: Date.now() };
    u.bookings.push(nb);
    write(d);
    return { ok: true, data: nb };
  },

  /** Every booked slot across all accounts, as "providerId|date|hour" — so taken times show as taken for everyone. */
  takenSlots(): Set<string> {
    return new Set(read().users.flatMap((u) => u.bookings.map((b) => `${b.providerId}|${b.date}|${b.hour}`)));
  },
};

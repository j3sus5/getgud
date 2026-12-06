/* React state for the signed-in player. All reads/writes go through the backend module (./db).
   Everything is simulated: no real payments, emails, or video calls. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_ANSWERS, part1Done, part2Done, type Answers } from "./answers";
import { api, type Account, type Booking, type Session } from "./db";

export type { Account, Booking };

type Ctx = {
  account: Account | null;
  answers: Answers;
  bookings: Booking[];
  /** Taken slots across ALL accounts, so two players can't book the same time. */
  taken: Set<string>;
  signUp: (f: { name: string; handle: string; email: string; password: string }) => Promise<{ error?: string; field?: string }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => void;
  setAnswers: (patch: Partial<Answers>) => void;
  book: (b: Omit<Booking, "id" | "createdAt">) => { booking?: Booking; error?: string };
};
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Session | null>(() => api.me());
  const [taken, setTaken] = useState<Set<string>>(() => api.takenSlots());
  const refresh = useCallback(() => { setMe(api.me()); setTaken(api.takenSlots()); }, []);

  // Keep tabs in sync: signing in/out or booking in one tab updates the others.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === null || e.key.startsWith("getgud.")) refresh(); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refresh]);

  const signUp = useCallback<Ctx["signUp"]>(async (f) => {
    const r = await api.register(f);
    if (!r.ok) return { error: r.error, field: r.field };
    setMe(r.data);
    return {};
  }, []);
  const signIn = useCallback<Ctx["signIn"]>(async (email, password) => {
    const r = await api.login(email, password);
    if (!r.ok) return { error: r.error };
    setMe(r.data);
    return {};
  }, []);
  const signOut = useCallback(() => { api.logout(); setMe(null); }, []);
  const setAnswers = useCallback((patch: Partial<Answers>) => {
    const a = api.saveAnswers(patch);
    if (a) setMe((m) => (m ? { ...m, answers: a } : m));
  }, []);
  const book = useCallback<Ctx["book"]>((b) => {
    const r = api.book(b);
    refresh();
    return r.ok ? { booking: r.data } : { error: r.error };
  }, [refresh]);

  const v = useMemo<Ctx>(() => ({
    account: me?.account ?? null,
    answers: me?.answers ?? DEFAULT_ANSWERS(),
    bookings: me?.bookings ?? [],
    taken, signUp, signIn, signOut, setAnswers, book,
  }), [me, taken, signUp, signIn, signOut, setAnswers, book]);
  return <StoreCtx.Provider value={v}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside StoreProvider");
  return c;
}

/** Where a "Get matched" button should take this player: the first step they haven't finished. */
export function useNextStep(): string {
  const { account, answers } = useStore();
  if (!account) return "/signup";
  if (!part1Done(answers)) return "/q/personal";
  if (!part2Done(answers)) return "/q/career";
  return "/matches";
}

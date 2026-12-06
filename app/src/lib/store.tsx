/* App state, saved in this browser's localStorage. Everything is simulated:
   no server, no real accounts, payments, emails, or video calls. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_ANSWERS, part1Done, part2Done, type Answers } from "./answers";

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

type State = { account: Account | null; answers: Answers; bookings: Booking[] };
const KEY = "getgud.v2";
const empty = (): State => ({ account: null, answers: DEFAULT_ANSWERS(), bookings: [] });

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const s = JSON.parse(raw);
    return { ...empty(), ...s, answers: { ...DEFAULT_ANSWERS(), ...(s.answers || {}) } };
  } catch {
    return empty();
  }
}

type Ctx = State & {
  signUp: (a: Account) => void;
  setAnswers: (patch: Partial<Answers>) => void;
  book: (b: Omit<Booking, "id" | "createdAt">) => Booking;
  reset: () => void;
};
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(load);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(s)); }, [s]);

  const signUp = useCallback((account: Account) => setS((x) => ({ ...x, account })), []);
  const setAnswers = useCallback((patch: Partial<Answers>) => setS((x) => ({ ...x, answers: { ...x.answers, ...patch } })), []);
  const book = useCallback((b: Omit<Booking, "id" | "createdAt">) => {
    const nb: Booking = { ...b, id: "GG-" + Math.random().toString(36).slice(2, 7).toUpperCase(), createdAt: Date.now() };
    setS((x) => ({ ...x, bookings: [...x.bookings, nb] }));
    return nb;
  }, []);
  const reset = useCallback(() => setS(empty()), []);

  const v = useMemo(() => ({ ...s, signUp, setAnswers, book, reset }), [s, signUp, setAnswers, book, reset]);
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

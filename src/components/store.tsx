"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { bySlug, type Line } from "@/lib/catalog";

type Store = {
  lines: Line[];
  wish: string[];
  ready: boolean;
  add: (slug: string, opt?: string, qty?: number) => void;
  setQty: (slug: string, opt: string | undefined, qty: number) => void;
  clear: () => void;
  toggleWish: (slug: string) => void;
  toast: (msg: string) => void;
};
const Ctx = createContext<Store | null>(null);
const KEY = "jangle-store-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [wish, setWish] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      // Drop anything that no longer exists in the catalogue.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser-only state after mount
      if (Array.isArray(s.lines)) setLines(s.lines.filter((l: Line) => bySlug.has(l.slug) && l.qty > 0));
      if (Array.isArray(s.wish)) setWish(s.wish.filter((w: string) => bySlug.has(w)));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify({ lines, wish })); } catch {}
  }, [lines, wish, ready]);

  const toast = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), 2400);
  }, []);
  const add = useCallback((slug: string, opt?: string, qty = 1) => {
    setLines((ls) => {
      const i = ls.findIndex((l) => l.slug === slug && l.opt === opt);
      if (i < 0) return [...ls, { slug, opt, qty }];
      return ls.map((l, j) => (j === i ? { ...l, qty: l.qty + qty } : l));
    });
  }, []);
  const setQty = useCallback((slug: string, opt: string | undefined, qty: number) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => !(l.slug === slug && l.opt === opt)) : ls.map((l) => (l.slug === slug && l.opt === opt ? { ...l, qty } : l))));
  }, []);
  const clear = useCallback(() => setLines([]), []);
  const toggleWish = useCallback((slug: string) => setWish((w) => (w.includes(slug) ? w.filter((x) => x !== slug) : [...w, slug])), []);

  return (
    <Ctx.Provider value={{ lines, wish, ready, add, setQty, clear, toggleWish, toast }}>
      {children}
      <div role="status" aria-live="polite" className={`toast${msg ? " on" : ""}`}>{msg}</div>
    </Ctx.Provider>
  );
}

export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
};

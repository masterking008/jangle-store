"use client";
import { useState } from "react";

export default function Newsletter({ dark = false }: { dark?: boolean }) {
  const [state, setState] = useState<"idle" | "bad" | "done">("idle");
  return state === "done" ? (
    <p className={dark ? "text-white/80" : "text-mute"} role="status">
      Thanks. This is a sample store, so we didn&apos;t save your email and you won&apos;t get anything from us.
    </p>
  ) : (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const v = new FormData(e.currentTarget).get("email")?.toString().trim() ?? "";
        setState(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "done" : "bad");
      }}
    >
      <label htmlFor={dark ? "nl-f" : "nl"} className={`label ${dark ? "text-white/80" : ""}`}>New drops, every other Friday</label>
      <div className="flex gap-2">
        <input id={dark ? "nl-f" : "nl"} name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={state === "bad"}
          className={`field ${dark ? "bg-white/10 border-white/25 text-white placeholder:text-white/40" : ""}`} />
        <button className={`btn shrink-0 ${dark ? "bg-lime text-ink hover:bg-white" : ""}`}>Sign up</button>
      </div>
      {state === "bad" && <p className="err" style={dark ? { color: "#ff8fb1" } : undefined}>Enter an email address like name@example.com</p>}
    </form>
  );
}

"use client";
import { useState } from "react";
import PieceViewer from "@/components/PieceViewer";
import { WishButton } from "@/components/ProductCard";
import { useStore } from "@/components/store";
import { FREE_SHIP, rupees, type Product } from "@/lib/catalog";

// Rough metro list for the demo delivery estimate. A real store would ask its courier.
const METRO = /^(11|40|56|60|70|50|41|38)/;

function eta(pin: string) {
  const days = METRO.test(pin) ? [2, 4] : [4, 7];
  const d = (n: number) => new Date(Date.now() + n * 864e5).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  return `${d(days[0])} to ${d(days[1])}`;
}

export default function Buy({ p }: { p: Product }) {
  const { add, toast } = useStore();
  const [opt, setOpt] = useState(p.option ? "" : undefined);
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState("");
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState("");

  const clean = (v: string) => (p.option?.type === "letter" ? v.replace(/[^a-z]/gi, "").slice(-1).toUpperCase() : v.slice(0, p.option?.max));

  const addToBag = () => {
    if (p.option && !opt?.trim()) { setErr(`Enter your ${p.option.label.toLowerCase()} first`); return; }
    add(p.slug, opt?.trim(), qty);
    toast(`Added ${qty} × ${p.name}`);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] mt-6 items-start">
      <PieceViewer p={p} txt={p.option ? opt?.trim() || p.txt : undefined} />

      <div className="lg:sticky lg:top-24">
        <p className="text-mute">{p.kind === "Hardware" ? "Hardware" : "Charm"}, {p.material}</p>
        <h1 className="text-[clamp(30px,3.6vw,46px)] font-bold tracking-tight leading-[1.05] mt-1">{p.name}</h1>
        <p className="mono text-2xl mt-4">{rupees(p.price)}</p>
        <p className="text-sm text-mute">GST included. Free shipping above {rupees(FREE_SHIP)}.</p>
        <p className="mt-6 text-lg leading-relaxed">{p.blurb}</p>

        {p.option && (
          <div className="mt-6">
            <label htmlFor="opt" className="label">{p.option.label} <span className="text-mute font-normal">({p.option.hint})</span></label>
            <input id="opt" className="field" value={opt} maxLength={p.option.max} placeholder={p.txt}
              aria-invalid={!!err} aria-describedby={err ? "opt-err" : "opt-n"}
              autoCapitalize={p.option.type === "letter" ? "characters" : "off"}
              onChange={(e) => { setOpt(clean(e.target.value)); setErr(""); }} />
            {err ? <p id="opt-err" className="err">{err}</p> : <p id="opt-n" className="text-sm text-mute mt-1">{opt?.length ?? 0} of {p.option.max} characters. The 3D view updates as you type. Personalised pieces can&apos;t be returned.</p>}
          </div>
        )}

        <div className="flex gap-3 mt-6">
          <div className="flex items-center border border-line rounded-full" role="group" aria-label="Quantity">
            <button type="button" className="w-12 h-[52px] text-xl disabled:opacity-30" onClick={() => setQty((q) => q - 1)} disabled={qty <= 1} aria-label="One fewer">−</button>
            <output className="mono w-8 text-center" aria-live="polite">{qty}</output>
            <button type="button" className="w-12 h-[52px] text-xl disabled:opacity-30" onClick={() => setQty((q) => q + 1)} disabled={qty >= 10} aria-label="One more">+</button>
          </div>
          <button type="button" className="btn flex-1" onClick={addToBag}>Add to bag, {rupees(p.price * qty)}</button>
          <WishButton slug={p.slug} name={p.name} className="border border-line !w-[52px] !h-[52px] shrink-0" />
        </div>

        <form className="mt-8 p-5 rounded-2xl bg-tile" noValidate
          onSubmit={(e) => { e.preventDefault(); setPinMsg(/^[1-9]\d{5}$/.test(pin) ? `Estimated delivery to ${pin}: ${eta(pin)}` : "bad"); }}>
          <label htmlFor="pin" className="label">Check delivery</label>
          <div className="flex gap-2">
            <input id="pin" className="field" inputMode="numeric" autoComplete="postal-code" placeholder="6-digit PIN code" value={pin}
              aria-invalid={pinMsg === "bad"} onChange={(e) => { setPin(e.target.value.replace(/\D/g, "").slice(0, 6)); setPinMsg(""); }} />
            <button className="btn btn-ghost shrink-0">Check</button>
          </div>
          <p role="status" className={pinMsg === "bad" ? "err" : "text-sm mt-2"}>{pinMsg === "bad" ? "Enter a 6-digit PIN code that doesn't start with 0" : pinMsg}</p>
        </form>

        <dl className="mt-8 border-t border-line">
          {p.details.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 py-3 border-b border-line text-sm">
              <dt className="text-mute">{k}</dt>
              <dd className="text-right">{v}</dd>
            </div>
          ))}
        </dl>
        <h2 className="font-semibold mt-8">How it&apos;s made</h2>
        <p className="text-mute mt-2 leading-relaxed">{p.craft}</p>
      </div>
    </div>
  );
}

"use client";
import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/components/store";
import { bySlug, FREE_SHIP, rupees, totals } from "@/lib/catalog";

export function Summary({ extra = 0, extraLabel }: { extra?: number; extraLabel?: string }) {
  const { lines } = useStore();
  const t = totals(lines);
  const row = (k: string, v: string, cls = "") => (
    <div className={`flex justify-between py-2 ${cls}`}><dt>{k}</dt><dd className="mono">{v}</dd></div>
  );
  return (
    <dl className="text-sm">
      {row(`Items (${t.count})`, rupees(t.sub))}
      {t.save > 0 && row("Set savings, 10%", `−${rupees(t.save)}`, "text-rani")}
      {row("Shipping", t.ship ? rupees(t.ship) : "Free")}
      {extra > 0 && row(extraLabel ?? "", rupees(extra))}
      {row("Total", rupees(t.total + extra), "border-t border-line mt-2 pt-4 text-lg font-semibold")}
      <p className="text-mute text-xs mt-1">Includes GST.</p>
    </dl>
  );
}

export default function Cart() {
  const { lines, ready, setQty } = useStore();
  if (!ready) return <p className="mt-10 text-mute">Opening your bag…</p>;
  if (!lines.length)
    return (
      <div className="mt-10 py-16 text-center rounded-3xl bg-tile">
        <p className="text-xl">Your bag is empty.</p>
        <p className="text-mute mt-2">Start with a set: three pieces, 10% off together.</p>
        <div className="flex gap-3 justify-center mt-8">
          <Link href="/sets" className="btn">Browse sets</Link>
          <Link href="/shop" className="btn btn-ghost">Shop all</Link>
        </div>
      </div>
    );
  const t = totals(lines);
  const left = FREE_SHIP - (t.sub - t.save);
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px] mt-10 items-start">
      <ul className="border-t border-line">
        {lines.map((l) => {
          const p = bySlug.get(l.slug)!;
          return (
            <li key={l.slug + (l.opt ?? "")} className="grid grid-cols-[96px_1fr_auto] gap-4 sm:gap-6 py-5 border-b border-line items-start">
              <Link href={`/shop/${p.slug}`} className="relative aspect-square rounded-xl overflow-hidden bg-tile">
                <Image src={`/img/p-${p.slug}.jpg`} alt="" fill sizes="96px" className="object-cover" />
              </Link>
              <div>
                <Link href={`/shop/${p.slug}`} className="font-semibold hover:underline">{p.name}</Link>
                {l.opt && <p className="text-sm text-mute">{p.option?.label}: <span className="mono text-ink">{l.opt}</span></p>}
                <p className="mono text-sm mt-1">{rupees(p.price)}</p>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center border border-line rounded-full" role="group" aria-label={`Quantity of ${p.name}`}>
                    <button type="button" className="w-10 h-10 disabled:opacity-30" onClick={() => setQty(l.slug, l.opt, l.qty - 1)} disabled={l.qty <= 1} aria-label="One fewer">−</button>
                    <span className="mono w-6 text-center">{l.qty}</span>
                    <button type="button" className="w-10 h-10 disabled:opacity-30" onClick={() => setQty(l.slug, l.opt, l.qty + 1)} disabled={l.qty >= 10} aria-label="One more">+</button>
                  </div>
                  <button type="button" className="text-sm underline text-mute hover:text-ink min-h-10" onClick={() => setQty(l.slug, l.opt, 0)}>Remove</button>
                </div>
              </div>
              <p className="mono font-medium">{rupees(p.price * l.qty)}</p>
            </li>
          );
        })}
      </ul>
      <aside className="rounded-3xl bg-tile p-6 lg:sticky lg:top-24" aria-label="Order summary">
        <h2 className="text-xl font-semibold mb-4">Summary</h2>
        {left > 0 ? (
          <div className="mb-5">
            <p className="text-sm">Add <span className="mono">{rupees(left)}</span> more for free shipping.</p>
            <div className="h-1.5 rounded-full bg-white mt-2 overflow-hidden"><div className="h-full bg-ink" style={{ width: `${Math.min(100, ((FREE_SHIP - left) / FREE_SHIP) * 100)}%` }} /></div>
          </div>
        ) : (
          <p className="text-sm mb-5">You&apos;ve got free shipping.</p>
        )}
        <Summary />
        <Link href="/checkout" className="btn w-full mt-6">Checkout</Link>
        <p className="text-xs text-mute mt-3 text-center">UPI, cards and cash on delivery</p>
      </aside>
    </div>
  );
}

"use client";
import Image from "next/image";
import Link from "next/link";
import { rupees, setsWith, type Product } from "@/lib/catalog";
import { useStore } from "./store";

export function WishButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const { wish, toggleWish, toast } = useStore();
  const on = wish.includes(slug);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={() => { toggleWish(slug); toast(on ? `Removed ${name} from wishlist` : `Saved ${name} to wishlist`); }}
      className={`w-11 h-11 grid place-items-center rounded-full bg-white/90 hover:bg-white ${className}`}
    >
      <svg viewBox="0 0 24 24" className={`w-5 h-5 stroke-current ${on ? "fill-rani text-rani" : "fill-none"}`} strokeWidth="1.6"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
    </button>
  );
}

export default function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const { add, toast } = useStore();
  const inSet = setsWith(p.slug)[0];
  return (
    <article className="group relative">
      <Link href={`/shop/${p.slug}`} className="block relative aspect-square rounded-2xl bg-tile overflow-hidden">
        <Image src={`/img/p-${p.slug}.jpg`} alt={p.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" priority={priority}
          className="object-cover transition-transform duration-500 group-hover:scale-105" />
        {p.option && <span className="absolute left-3 bottom-3 text-[12px] bg-white rounded-full px-3 py-1">Personalise it</span>}
      </Link>
      <WishButton slug={p.slug} name={p.name} className="absolute top-2 right-2" />
      <div className="flex items-start justify-between gap-3 mt-3">
        <div>
          <p className="text-[13px] text-mute">{p.kind === "Hardware" ? "Hardware" : p.material}{inSet ? `, in ${inSet.name}` : ""}</p>
          <h3 className="font-semibold leading-snug"><Link href={`/shop/${p.slug}`} className="hover:underline">{p.name}</Link></h3>
          <p className="mono text-sm mt-1">{rupees(p.price)}</p>
        </div>
        {p.option ? (
          <Link href={`/shop/${p.slug}`} className="shrink-0 w-11 h-11 grid place-items-center rounded-full border border-line hover:border-ink" aria-label={`Personalise ${p.name}`}>
            <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-current fill-none" strokeWidth="1.6"><path d="M4 20h4L19 9l-4-4L4 16v4z" /></svg>
          </Link>
        ) : (
          <button type="button" onClick={() => { add(p.slug); toast(`Added ${p.name}`); }} aria-label={`Add ${p.name} to bag`}
            className="shrink-0 w-11 h-11 grid place-items-center rounded-full border border-line hover:border-ink hover:bg-ink hover:text-white text-xl cursor-pointer">+</button>
        )}
      </div>
    </article>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { sets, setPieces, setPrice, bundlePrice, rupees } from "@/lib/catalog";
import AddSet from "./AddSet";

export const metadata: Metadata = { title: "Sets", description: "Six keychain sets: one piece of hardware and two charms, 10% off when you buy all three." };

export default function Sets() {
  return (
    <div className="wrap pt-12">
      <p className="mono text-sm text-mute">Hardware + two charms, 10% off together</p>
      <h1 className="display text-[clamp(44px,7vw,96px)] mt-2">The sets</h1>
      <p className="mt-4 max-w-xl text-lg text-mute">We style every drop as a set of three. Buy them together and the bag takes 10% off automatically, or pull one piece out and mix it with something else.</p>
      <div className="mt-14 space-y-20">
        {sets.map((s, i) => {
          const ps = setPieces(s);
          return (
            <section key={s.slug} id={s.slug} className="scroll-mt-24 grid gap-8 lg:grid-cols-[1fr_1.1fr] items-center" aria-labelledby={`${s.slug}-h`}>
              <div className={`relative aspect-[3/4] rounded-3xl overflow-hidden bg-tile ${i % 2 ? "lg:order-2" : ""}`}>
                <Image src={`/img/s-${s.slug}.jpg`} alt={`${s.name}: ${ps.map((p) => p.name).join(", ")}`} fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" priority={i === 0} />
              </div>
              <div>
                <p className="mono text-sm text-mute">Set {String(i + 1).padStart(2, "0")}</p>
                <h2 id={`${s.slug}-h`} className="display text-[clamp(36px,5vw,64px)] mt-2">{s.name}</h2>
                <p className="text-lg text-mute mt-2">{s.mood}</p>
                <ul className="mt-8 border-t border-line">
                  {ps.map((p) => (
                    <li key={p.slug} className="flex gap-4 items-center py-3 border-b border-line">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-tile shrink-0">
                        <Image src={`/img/p-${p.slug}.jpg`} alt="" fill sizes="64px" className="object-cover" />
                      </div>
                      <Link href={`/shop/${p.slug}`} className="flex-1 font-medium hover:underline">{p.name}</Link>
                      <span className="mono text-sm">{rupees(p.price)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 mono">
                  <s className="text-mute">{rupees(setPrice(s))}</s> <span className="text-2xl ml-2">{rupees(bundlePrice(s))}</span>
                  <span className="ml-3 text-sm bg-lime rounded-full px-3 py-1">Save {rupees(setPrice(s) - bundlePrice(s))}</span>
                </p>
                <div className="flex flex-wrap gap-3 mt-6">
                  <AddSet slugs={s.pieces} name={s.name} opts={ps.map((p) => (p.option ? p.txt : undefined))} />
                  <Link href={`/#set-${i + 1}`} className="btn btn-ghost">See it in 3D</Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

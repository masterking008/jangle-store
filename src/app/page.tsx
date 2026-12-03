import Image from "next/image";
import Link from "next/link";
import Runway from "@/components/Runway";
import ProductCard from "@/components/ProductCard";
import Newsletter from "@/components/Newsletter";
import { products, sets, setPieces, bundlePrice, setPrice, rupees, FREE_SHIP, SHIP_FEE, COD_FEE } from "@/lib/catalog";

const charms = products.filter((p) => p.kind === "Charm");
const hardware = products.filter((p) => p.kind === "Hardware");
const words = ["Laser cut acrylic", "Poured resin", "Hard enamel", "Screw locks", "Your initial", "Gift wrapped", "Made in Bengaluru"];

const perks: [string, string][] = [
  [`Free shipping above ${rupees(FREE_SHIP)}`, `Anywhere in India. Below that it's a flat ${rupees(SHIP_FEE)}.`],
  ["Cash on delivery", `Pay at the door for ${rupees(COD_FEE)} extra, or pay by UPI or card.`],
  ["7-day returns", "Unused and in the pouch? Send it back. Personalised pieces can't be returned."],
  ["Gift wrap, free", "Every order comes in a printed pouch with a blank card."],
];

export default function Home() {
  return (
    <>
      <Runway />

      <div className="marquee bg-lime py-4 border-b border-ink/10" aria-hidden>
        {[0, 1].map((k) => (
          <div key={k}>{words.map((w) => <span key={w} className="display text-[22px] whitespace-nowrap">{w} <span className="text-rani">✳</span></span>)}</div>
        ))}
      </div>

      <section className="wrap pt-20" aria-labelledby="sets-h">
        <div className="flex items-end justify-between gap-6 mb-8">
          <div>
            <p className="mono text-sm text-mute">Three pieces, one ring</p>
            <h2 id="sets-h" className="display text-[clamp(36px,5vw,64px)] mt-2">Shop by set</h2>
          </div>
          <Link href="/sets" className="btn btn-ghost max-sm:hidden">All six sets</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sets.map((s) => (
            <Link key={s.slug} href={`/sets#${s.slug}`} className="group block">
              <div className="relative aspect-[3/4] rounded-2xl bg-tile overflow-hidden">
                <Image src={`/img/s-${s.slug}.jpg`} alt={`${s.name} set: ${setPieces(s).map((p) => p.name).join(", ")}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                <span className="absolute top-4 left-4 mono text-xs bg-white rounded-full px-3 py-1.5">Save {rupees(setPrice(s) - bundlePrice(s))}</span>
              </div>
              <div className="flex justify-between items-baseline mt-4 gap-4">
                <div>
                  <h3 className="text-xl font-semibold">{s.name}</h3>
                  <p className="text-mute text-sm">{s.mood}</p>
                </div>
                <p className="mono text-sm text-right"><s className="text-mute">{rupees(setPrice(s))}</s><br />{rupees(bundlePrice(s))}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap pt-24" aria-labelledby="charms-h">
        <div className="flex items-end justify-between gap-6 mb-8">
          <h2 id="charms-h" className="display text-[clamp(36px,5vw,64px)]">New charms</h2>
          <Link href="/shop?kind=Charm" className="underline underline-offset-4">See all {charms.length}</Link>
        </div>
        <div className="grid gap-x-5 gap-y-10 grid-cols-2 lg:grid-cols-4">
          {charms.slice(0, 8).map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>

      <section className="mt-24 bg-rani text-white" aria-labelledby="mine-h">
        <div className="wrap py-16 grid gap-10 md:grid-cols-2 items-center">
          <div>
            <p className="mono text-sm text-white/75">Personalised in 2 days</p>
            <h2 id="mine-h" className="display text-[clamp(44px,7vw,96px)] mt-3">Make it<br />yours.</h2>
            <p className="mt-6 max-w-md text-white/85 text-lg">Put your initial on a chunky letter or a cable ring, a band on the ticket stub, or your song on the player card. No extra charge.</p>
            <Link href="/shop/chunky-initial" className="btn mt-8 bg-white text-ink hover:bg-lime">Start with a letter</Link>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["chunky-initial", "ticket-stub", "now-playing"].map((s) => (
              <Link key={s} href={`/shop/${s}`} className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-white/10">
                <Image src={`/img/p-${s}.jpg`} alt={products.find((p) => p.slug === s)!.name} fill sizes="(max-width: 768px) 33vw, 17vw" className="object-cover" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap pt-24" aria-labelledby="hw-h">
        <div className="flex items-end justify-between gap-6 mb-8">
          <div>
            <h2 id="hw-h" className="display text-[clamp(36px,5vw,64px)]">The hardware</h2>
            <p className="text-mute mt-2 max-w-md">Every charm needs something to hang from. Clip it to a bag, a belt loop or your keys.</p>
          </div>
          <Link href="/shop?kind=Hardware" className="underline underline-offset-4 shrink-0">Shop hardware</Link>
        </div>
        <div className="grid gap-x-5 gap-y-10 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {hardware.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>

      <section className="wrap pt-24" aria-label="Why order from us">
        <ul className="grid gap-px bg-line border border-line rounded-2xl overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
          {perks.map(([h, t]) => (
            <li key={h} className="bg-white p-6">
              <h3 className="font-semibold">{h}</h3>
              <p className="text-mute text-sm mt-2">{t}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap pt-24 grid gap-8 md:grid-cols-2 items-end">
        <h2 className="display text-[clamp(36px,5vw,64px)]">First look at<br />every drop.</h2>
        <div className="max-w-md md:justify-self-end w-full"><Newsletter /></div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "About us", description: "jangle is a small keychain studio in Bengaluru. We cut acrylic, pour resin and fire enamel, then style everything as sets." };

const steps: [string, string, string][] = [
  ["01", "Draw", "Every charm starts as a pencil sketch, then a vector file. We print it at actual size and hang it off a real set of keys before it goes any further."],
  ["02", "Cut and pour", "Acrylic is laser cut in sheets of 40. Resin pieces are poured into silicone moulds we make ourselves and left to cure for two days."],
  ["03", "Finish", "Edges are flame polished, enamel is filled by hand, and every jump ring is closed with pliers so it doesn't open in your pocket."],
  ["04", "Pack", "Each order goes into a printed cotton pouch with a blank card, so it's ready to give if it isn't for you."],
];

const beliefs: [string, string][] = [
  ["Sets, not single pieces", "A keychain looks better as a little stack. We design hardware and charms together, then let you break the set up however you like."],
  ["Hardware that holds", "Screw locks and closed rings over cheap split clips. A charm is only as good as the thing it hangs from."],
  ["Prices that make sense", "Most pieces cost less than a coffee and a sandwich. GST is in the price you see, and shipping is free above ₹999."],
];

export default function About() {
  return (
    <>
      <section className="wrap pt-12 grid gap-10 lg:grid-cols-[1.2fr_1fr] items-end">
        <div>
          <p className="mono text-sm text-mute">About jangle</p>
          <h1 className="display text-[clamp(48px,8vw,124px)] mt-3">Small things<br />that <span className="text-rani">jangle</span>.</h1>
        </div>
        <p className="text-lg leading-relaxed text-mute max-w-md lg:justify-self-end">We&apos;re a small studio in Indiranagar, Bengaluru that makes keychains and bag charms. Acrylic, resin, enamel and a lot of jump rings.</p>
      </section>

      <section className="wrap mt-14 grid grid-cols-6 gap-4" aria-hidden>
        {["golden-hour", "good-memory", "chai-break"].map((s, i) => (
          <div key={s} className={`relative rounded-3xl overflow-hidden bg-tile ${i === 0 ? "col-span-6 md:col-span-3 aspect-[4/3] md:aspect-auto md:row-span-2" : "col-span-3 md:col-span-3 aspect-[4/3]"}`}>
            <Image src={`/img/s-${s}.jpg`} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" priority={i === 0} />
          </div>
        ))}
      </section>

      <section className="wrap mt-24 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <h2 className="display text-[clamp(36px,5vw,64px)]">How it started</h2>
        <div className="prose-j text-lg">
          <p>jangle began on a kitchen table with a second-hand laser cutter and a box of keyrings that kept breaking. We wanted charms that felt like a bit of personality, not a souvenir, and hardware that wouldn&apos;t open in a bag.</p>
          <p>The first drop was six acrylic asterisks in six colours. People kept asking which ring to pair them with, so the next drop came as a set: one piece of hardware, two charms, styled to hang together. That&apos;s still how we design every collection.</p>
          <p>Today we cut, pour, polish and pack everything in one room, and we still test every new design on our own keys first.</p>
        </div>
      </section>

      <section className="mt-24 bg-ink text-white">
        <div className="wrap py-20">
          <h2 className="display text-[clamp(36px,5vw,64px)]">From sketch to your keys</h2>
          <ol className="grid gap-px bg-white/15 mt-12 sm:grid-cols-2 lg:grid-cols-4 rounded-2xl overflow-hidden">
            {steps.map(([n, h, t]) => (
              <li key={n} className="bg-ink p-6">
                <span className="mono text-lime">{n}</span>
                <h3 className="text-2xl font-semibold mt-6">{h}</h3>
                <p className="text-white/70 mt-3 leading-relaxed">{t}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap mt-24">
        <h2 className="display text-[clamp(36px,5vw,64px)]">What we care about</h2>
        <div className="grid gap-8 md:grid-cols-3 mt-10">
          {beliefs.map(([h, t]) => (
            <div key={h} className="border-t-2 border-ink pt-5">
              <h3 className="text-xl font-semibold">{h}</h3>
              <p className="text-mute mt-3 leading-relaxed">{t}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap mt-24">
        <div className="rounded-3xl bg-lime p-10 md:p-14 grid gap-8 md:grid-cols-[1fr_auto] items-center">
          <div>
            <h2 className="display text-[clamp(32px,4.5vw,56px)]">Come say hello.</h2>
            <p className="mt-3 max-w-lg">The studio is open for pickups Monday to Saturday, 10 am to 7 pm. Message us first and we&apos;ll have your order ready.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn">Contact us</Link>
            <Link href="/sets" className="btn btn-ghost">Shop the sets</Link>
          </div>
        </div>
      </section>
    </>
  );
}

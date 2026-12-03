import type { Metadata } from "next";
import Link from "next/link";
import { COD_FEE, FREE_SHIP, SHIP_FEE, rupees } from "@/lib/catalog";

export const metadata: Metadata = { title: "Help and FAQs" };

const faqs: [string, [string, React.ReactNode][]][] = [
  ["Orders and delivery", [
    ["How long does delivery take?", "We pack orders within 1 working day (2 for personalised pieces). Metro cities usually get them in 2 to 4 days, the rest of India in 4 to 7. You can check your PIN code on any product page."],
    ["How much is shipping?", `Free on orders of ${rupees(FREE_SHIP)} or more after set savings. Below that it's a flat ${rupees(SHIP_FEE)} anywhere in India.`],
    ["Do you ship outside India?", "Not yet. We only deliver to Indian PIN codes for now."],
    ["How do I track my order?", "You'll get an SMS and an email with a tracking link as soon as the courier picks it up."],
  ]],
  ["Payment", [
    ["How can I pay?", "UPI (GPay, PhonePe, Paytm or any UPI app), debit and credit cards, or cash on delivery."],
    ["Is there a charge for cash on delivery?", `Yes, ${rupees(COD_FEE)} per order. It covers what the courier charges us to collect cash.`],
    ["Do prices include GST?", "Yes. The price on the tag is the price you pay, plus shipping if your order is under the free shipping amount."],
  ]],
  ["Sets and personalisation", [
    ["How does the set discount work?", <>Add all three pieces of any <Link href="/sets" className="underline">set</Link> and the bag takes 10% off those three automatically. Buy two full sets and both get the discount.</>],
    ["What can I personalise?", "Chunky letters and cable rings take one letter. The ticket stub and player card take a short line of text. The preview on the product page updates as you type."],
    ["Can I mix pieces from different sets?", "Of course. Every charm fits every piece of hardware. The discount only applies to complete sets."],
  ]],
  ["Returns and care", [
    ["Can I return something?", <>Yes, within 7 days of delivery if it&apos;s unused and in its pouch. Personalised pieces can&apos;t be returned unless they arrive damaged. See the <Link href="/policies/returns" className="underline">returns policy</Link>.</>],
    ["My piece arrived broken.", <>Sorry about that. <Link href="/contact" className="underline">Message us</Link> with a photo within 48 hours and we&apos;ll send a replacement at no cost.</>],
    ["How do I clean acrylic and resin?", "A soft dry cloth. Avoid alcohol and nail polish remover, they cloud the surface."],
  ]],
];

export default function Help() {
  return (
    <div className="wrap pt-12 grid gap-12 lg:grid-cols-[1fr_2fr]">
      <div className="lg:sticky lg:top-24 self-start">
        <h1 className="display text-[clamp(44px,7vw,96px)]">Help</h1>
        <nav className="mt-8 flex flex-col gap-2" aria-label="FAQ sections">
          {faqs.map(([h], i) => <a key={h} href={`#faq-${i}`} className="hover:underline">{h}</a>)}
        </nav>
        <div className="mt-10 rounded-2xl bg-tile p-5">
          <p className="font-semibold">Still stuck?</p>
          <p className="text-mute text-sm mt-1">We reply within a working day.</p>
          <Link href="/contact" className="btn mt-4">Contact us</Link>
        </div>
      </div>
      <div className="space-y-14">
        {faqs.map(([h, qs], i) => (
          <section key={h} id={`faq-${i}`} className="scroll-mt-24">
            <h2 className="text-2xl font-bold tracking-tight mb-4">{h}</h2>
            <div className="border-t border-line">
              {qs.map(([q, a]) => (
                <details key={q} className="group border-b border-line">
                  <summary className="list-none flex justify-between items-center gap-6 py-5 cursor-pointer font-medium text-lg">
                    {q}
                    <span className="text-2xl transition-transform group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="pb-5 -mt-1 text-mute leading-relaxed max-w-[68ch]">{a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

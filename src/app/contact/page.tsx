import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "./ContactForm";

export const metadata: Metadata = { title: "Contact us" };

export default function Contact() {
  return (
    <div className="wrap pt-12 grid gap-14 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <h1 className="display text-[clamp(44px,7vw,96px)]">Contact us</h1>
        <p className="text-lg text-mute mt-4 max-w-md">Questions about an order, a custom piece or a bulk gift for your team? Most answers are already in the <Link href="/help" className="underline text-ink">FAQs</Link>.</p>
        <dl className="mt-10 space-y-6">
          {[["Email", "hello@jangle.example"], ["Phone and WhatsApp", "+91 98765 43210"], ["Hours", "Monday to Saturday, 10 am to 7 pm IST"], ["Studio", "2nd floor, 14 Kiln Lane, Indiranagar, Bengaluru 560038"]].map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm text-mute">{k}</dt>
              <dd className="text-lg mt-1">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rounded-3xl bg-tile p-6 md:p-10">
        <ContactForm />
      </div>
    </div>
  );
}

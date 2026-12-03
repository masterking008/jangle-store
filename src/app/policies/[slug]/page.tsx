import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COD_FEE, FREE_SHIP, SHIP_FEE, rupees } from "@/lib/catalog";

const docs: Record<string, { title: string; body: React.ReactNode }> = {
  shipping: {
    title: "Shipping policy",
    body: (
      <>
        <p>We deliver to every serviceable PIN code in India through our courier partners.</p>
        <h2>Charges</h2>
        <ul>
          <li>Free shipping on orders of {rupees(FREE_SHIP)} or more, counted after set savings.</li>
          <li>A flat {rupees(SHIP_FEE)} on smaller orders.</li>
          <li>Cash on delivery costs {rupees(COD_FEE)} extra per order.</li>
        </ul>
        <h2>Timelines</h2>
        <p>Orders are packed within 1 working day, or 2 for personalised pieces. Delivery usually takes 2 to 4 working days to metro cities and 4 to 7 elsewhere. Remote areas can take longer.</p>
        <h2>Tracking</h2>
        <p>You&apos;ll get a tracking link by SMS and email when your parcel is picked up.</p>
      </>
    ),
  },
  returns: {
    title: "Returns and refunds",
    body: (
      <>
        <p>If you don&apos;t love it, you can send it back within 7 days of delivery.</p>
        <h2>What can be returned</h2>
        <ul>
          <li>Unused pieces in their original pouch.</li>
          <li>Personalised pieces only if they arrive damaged or with the wrong text.</li>
        </ul>
        <h2>How refunds work</h2>
        <p>Once the return reaches us we refund to your original payment method within 5 to 7 working days. Cash on delivery orders are refunded by UPI or bank transfer. Shipping and the cash on delivery fee aren&apos;t refundable unless the item was faulty.</p>
        <h2>Damaged items</h2>
        <p>Send a photo through the <Link href="/contact">contact form</Link> within 48 hours of delivery and we&apos;ll replace it for free.</p>
      </>
    ),
  },
  privacy: {
    title: "Privacy policy",
    body: (
      <>
        <p>This is a sample store. Your bag and wishlist are saved only in your own browser, and the forms on this site don&apos;t send your details anywhere.</p>
        <h2>What a live store would collect</h2>
        <ul>
          <li>Your name, phone number, email and address, to deliver your order.</li>
          <li>Payment confirmations from the payment gateway. Card numbers would never touch our servers.</li>
        </ul>
        <h2>Your choices</h2>
        <p>You can clear your bag and wishlist at any time by clearing this site&apos;s data in your browser.</p>
      </>
    ),
  },
  terms: {
    title: "Terms of use",
    body: (
      <>
        <p>jangle is a sample store built to show a design. The brand, products, prices, address and phone number are made up. No orders are taken and no payments are processed.</p>
        <h2>Prices</h2>
        <p>Prices are shown in Indian rupees and include GST.</p>
        <h2>Content</h2>
        <p>Product images are rendered from 3D models made for this site.</p>
      </>
    ),
  },
};

export const generateStaticParams = () => Object.keys(docs).map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const d = docs[(await params).slug];
  return d ? { title: d.title } : {};
}

export default async function Policy({ params }: PageProps<"/policies/[slug]">) {
  const { slug } = await params;
  const d = docs[slug];
  if (!d) notFound();
  return (
    <div className="wrap pt-12 grid gap-12 lg:grid-cols-[1fr_2fr]">
      <nav className="flex lg:flex-col gap-2 flex-wrap self-start lg:sticky lg:top-24" aria-label="Policies">
        {Object.entries(docs).map(([k, v]) => (
          <Link key={k} href={`/policies/${k}`} aria-current={k === slug ? "page" : undefined} className="chip aria-[current=page]:bg-ink aria-[current=page]:text-white aria-[current=page]:border-ink self-start">{v.title}</Link>
        ))}
      </nav>
      <article>
        <h1 className="display text-[clamp(40px,6vw,80px)] mb-8">{d.title}</h1>
        <div className="prose-j text-lg">{d.body}</div>
      </article>
    </div>
  );
}

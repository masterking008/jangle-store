import Link from "next/link";
import { Logo } from "./Header";
import Newsletter from "./Newsletter";

const cols: [string, [string, string][]][] = [
  ["Shop", [["All keychains", "/shop"], ["Sets", "/sets"], ["Charms", "/shop?kind=Charm"], ["Hardware", "/shop?kind=Hardware"], ["Wishlist", "/wishlist"]]],
  ["Help", [["FAQs", "/help"], ["Shipping", "/policies/shipping"], ["Returns", "/policies/returns"], ["Contact us", "/contact"]]],
  ["Company", [["About", "/about"], ["Privacy", "/policies/privacy"], ["Terms", "/policies/terms"]]],
];

export default function Footer() {
  return (
    <footer className="bg-ink text-white mt-24">
      <div className="wrap py-16 grid gap-12 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <Link href="/" className="text-[clamp(56px,9vw,120px)] leading-none block" aria-label="jangle home"><Logo /></Link>
          <p className="mt-6 text-white/70 max-w-sm">Keychains and charms, laser cut and poured in Bengaluru, built into sets you can mix.</p>
          <div className="mt-8 max-w-md"><Newsletter dark /></div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
          {cols.map(([h, links]) => (
            <div key={h}>
              <h2 className="text-sm text-white/50 mb-4">{h}</h2>
              <ul className="space-y-3">
                {links.map(([l, href]) => (
                  <li key={href}><Link href={href} className="hover:text-lime">{l}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-3 text-white/70 text-sm leading-relaxed border-t border-white/15 pt-6">
            <p>jangle studio, 2nd floor, 14 Kiln Lane, Indiranagar, Bengaluru 560038</p>
            <p>hello@jangle.example, +91 98765 43210, Monday to Saturday, 10 am to 7 pm IST</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap py-5 flex flex-wrap justify-between gap-3 text-sm text-white/55">
          <span>© 2026 jangle. Prices in Indian rupees, GST included.</span>
          <span>Sample store: the brand, products, prices and contact details are made up.</span>
        </div>
      </div>
    </footer>
  );
}

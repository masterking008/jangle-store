"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "./store";
import { FREE_SHIP, rupees } from "@/lib/catalog";

const nav = [
  { href: "/shop", label: "Shop" },
  { href: "/sets", label: "Sets" },
  { href: "/about", label: "About" },
  { href: "/help", label: "Help" },
];

export const Logo = ({ className = "" }: { className?: string }) => (
  <span className={`display ${className}`}>
    jan<span className="inline-block -rotate-12 translate-y-[-1px] text-rani">g</span>le
  </span>
);

export default function Header() {
  const path = usePathname();
  const { lines, wish, ready } = useStore();
  const count = lines.reduce((a, l) => a + l.qty, 0);
  const here = (h: string) => path === h || path.startsWith(h + "/");
  return (
    <>
      <p className="bg-ink text-white text-center text-[13px] py-2 px-4">
        Free shipping across India above <span className="mono text-lime">{rupees(FREE_SHIP)}</span>. Cash on delivery available.
      </p>
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-line">
        <div className="wrap h-16 grid grid-cols-[1fr_auto_1fr] items-center gap-4 max-md:grid-cols-[auto_1fr_auto]">
          <details className="md:hidden group">
            <summary className="list-none w-11 h-11 grid place-items-center -ml-2 cursor-pointer" aria-label="Menu">
              <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-current fill-none" strokeWidth="1.6"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </summary>
            <nav className="absolute left-0 right-0 top-16 bg-white border-b border-line px-4 py-3 flex flex-col" aria-label="Main">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="py-3 text-lg font-semibold border-b border-line last:border-0">{n.label}</Link>
              ))}
              <Link href="/contact" className="py-3 text-lg font-semibold">Contact</Link>
            </nav>
          </details>
          <Link href="/" className="text-[28px] justify-self-start max-md:justify-self-center" aria-label="jangle home"><Logo /></Link>
          <nav className="flex gap-8 max-md:hidden" aria-label="Main">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} aria-current={here(n.href) ? "page" : undefined} className="font-medium hover:underline underline-offset-[6px] aria-[current=page]:underline">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="justify-self-end flex items-center gap-1">
            <Link href="/wishlist" className="relative w-11 h-11 grid place-items-center rounded-full hover:bg-tile" aria-label={`Wishlist, ${wish.length} saved`}>
              <svg viewBox="0 0 24 24" className="w-[22px] h-[22px] stroke-current fill-none" strokeWidth="1.6"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
              {ready && wish.length > 0 && <span className="absolute top-1 right-1 min-w-[18px] h-[18px] rounded-full bg-rani text-white text-[11px] mono grid place-items-center px-1">{wish.length}</span>}
            </Link>
            <Link href="/cart" className="relative h-11 pl-3 pr-4 flex items-center gap-2 rounded-full border border-line hover:border-ink" aria-label={`Bag, ${count} items`}>
              <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-current fill-none" strokeWidth="1.6"><path d="M5 8h14l-1 12H6L5 8zm4 0V6a3 3 0 0 1 6 0v2" /></svg>
              <span className="mono text-sm">{ready ? count : 0}</span>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}

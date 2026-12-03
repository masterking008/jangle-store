import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { getProduct, products, rupees, setsWith, setPieces, bundlePrice } from "@/lib/catalog";
import Buy from "./Buy";

export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return p ? { title: p.name, description: `${p.blurb} ${rupees(p.price)}, GST included.` } : {};
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const inSets = setsWith(p.slug);
  const related = products.filter((x) => x.slug !== p.slug && x.kind === p.kind && x.material === p.material)
    .concat(products.filter((x) => x.slug !== p.slug && x.kind === p.kind && x.material !== p.material))
    .slice(0, 4);

  return (
    <div className="wrap pt-6">
      <nav aria-label="Breadcrumb" className="text-sm text-mute">
        <Link href="/shop" className="hover:underline">Shop</Link> <span aria-hidden>/</span>{" "}
        <Link href={`/shop?kind=${p.kind}`} className="hover:underline">{p.kind === "Charm" ? "Charms" : "Hardware"}</Link> <span aria-hidden>/</span>{" "}
        <span aria-current="page" className="text-ink">{p.name}</span>
      </nav>

      <Buy p={p} />

      {inSets.length > 0 && (
        <section className="mt-24" aria-labelledby="in-sets">
          <h2 id="in-sets" className="display text-[clamp(30px,4vw,48px)] mb-6">Comes in a set</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {inSets.map((s) => (
              <Link key={s.slug} href={`/sets#${s.slug}`} className="group flex gap-5 items-center p-4 rounded-2xl border border-line hover:border-ink">
                <div className="relative w-28 shrink-0 aspect-[3/4] rounded-xl overflow-hidden bg-tile">
                  <Image src={`/img/s-${s.slug}.jpg`} alt="" fill sizes="112px" className="object-cover" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold">{s.name}</h3>
                  <p className="text-mute text-sm mt-1">{setPieces(s).map((x) => x.name).join(" + ")}</p>
                  <p className="mono text-sm mt-3">All three for {rupees(bundlePrice(s))}, 10% off</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-24" aria-labelledby="rel">
        <h2 id="rel" className="display text-[clamp(30px,4vw,48px)] mb-6">You might also like</h2>
        <div className="grid gap-x-5 gap-y-10 grid-cols-2 lg:grid-cols-4">
          {related.map((x) => <ProductCard key={x.slug} p={x} />)}
        </div>
      </section>
    </div>
  );
}

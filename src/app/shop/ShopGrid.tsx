"use client";
import { useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { materials, products } from "@/lib/catalog";

const sorts = { featured: "Featured", low: "Price: low to high", high: "Price: high to low", name: "Name" } as const;
type Sort = keyof typeof sorts;

export default function ShopGrid() {
  const q = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const kind = q.get("kind") ?? "";
  const mat = q.get("material") ?? "";
  const sort = (q.get("sort") ?? "featured") as Sort;
  const text = q.get("q") ?? "";
  const box = useRef<HTMLInputElement>(null);

  // Filters live in the URL so they survive reloads and can be shared.
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(q);
    if (v) n.set(k, v); else n.delete(k);
    router.replace(`${path}${n.size ? `?${n}` : ""}`, { scroll: false });
  };

  const t = text.trim().toLowerCase();
  const list = products
    .filter((p) => (!kind || p.kind === kind) && (!mat || p.material === mat) && (!t || `${p.name} ${p.material} ${p.blurb}`.toLowerCase().includes(t)))
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : sort === "name" ? a.name.localeCompare(b.name) : 0));

  return (
    <>
      <div className="sticky top-16 z-30 bg-white/95 backdrop-blur border-b border-line -mx-[max(3vw,16px)] px-[max(3vw,16px)] py-4 mt-8 flex flex-wrap gap-3 items-center">
        <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Type">
          {[["", "All"], ["Charm", "Charms"], ["Hardware", "Hardware"]].map(([v, l]) => (
            <button key={l} type="button" className="chip" aria-pressed={kind === v} onClick={() => set("kind", v)}>{l}</button>
          ))}
        </div>
        <label className="sr-only" htmlFor="mat">Material</label>
        <select id="mat" className="chip pr-8" value={mat} onChange={(e) => set("material", e.target.value)}>
          <option value="">Any material</option>
          {materials.map((m) => <option key={m}>{m}</option>)}
        </select>
        <label className="sr-only" htmlFor="sort">Sort by</label>
        <select id="sort" className="chip pr-8" value={sort} onChange={(e) => set("sort", e.target.value === "featured" ? "" : e.target.value)}>
          {Object.entries(sorts).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <div className="ml-auto max-sm:ml-0 max-sm:w-full">
          <label className="sr-only" htmlFor="q">Search keychains</label>
          <input ref={box} id="q" type="search" placeholder="Search: heart, gold, resin…" defaultValue={text} onChange={(e) => set("q", e.target.value)} className="field min-h-10 rounded-full sm:w-64" />
        </div>
      </div>
      <p className="text-mute text-sm mt-5" role="status">{list.length} {list.length === 1 ? "piece" : "pieces"}</p>
      {list.length ? (
        <div className="grid gap-x-5 gap-y-10 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mt-6">
          {list.map((p, i) => <ProductCard key={p.slug} p={p} priority={i < 4} />)}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-lg">Nothing matches those filters.</p>
          <button type="button" className="btn btn-ghost mt-6" onClick={() => { if (box.current) box.current.value = ""; router.replace(path, { scroll: false }); }}>Clear filters</button>
        </div>
      )}
    </>
  );
}

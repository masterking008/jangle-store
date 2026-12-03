"use client";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/components/store";
import { bySlug } from "@/lib/catalog";

export default function Wishlist() {
  const { wish, ready } = useStore();
  return (
    <div className="wrap pt-12">
      <title>Wishlist | jangle</title>
      <h1 className="display text-[clamp(44px,7vw,96px)]">Wishlist</h1>
      <p className="text-mute mt-2">Saved on this device only.</p>
      {!ready ? null : wish.length ? (
        <div className="grid gap-x-5 gap-y-10 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mt-10">
          {wish.map((s) => <ProductCard key={s} p={bySlug.get(s)!} />)}
        </div>
      ) : (
        <div className="mt-10 py-16 text-center rounded-3xl bg-tile">
          <p className="text-xl">Nothing saved yet.</p>
          <p className="text-mute mt-2">Tap the heart on any piece to keep it here.</p>
          <Link href="/shop" className="btn mt-8">Shop all</Link>
        </div>
      )}
    </div>
  );
}

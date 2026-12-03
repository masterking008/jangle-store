import type { Metadata } from "next";
import { Suspense } from "react";
import ShopGrid from "./ShopGrid";

export const metadata: Metadata = { title: "Shop all keychains", description: "Acrylic, resin and enamel charms plus the hardware to hang them from. Prices in rupees, GST included." };

export default function Shop() {
  return (
    <div className="wrap pt-12">
      <p className="mono text-sm text-mute">Prices include GST</p>
      <h1 className="display text-[clamp(44px,7vw,96px)] mt-2">Shop all</h1>
      <Suspense fallback={<p className="mt-10 text-mute">Loading the shelf…</p>}>
        <ShopGrid />
      </Suspense>
    </div>
  );
}

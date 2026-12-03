import type { Metadata } from "next";
import Cart from "./Cart";

export const metadata: Metadata = { title: "Your bag" };

export default function CartPage() {
  return (
    <div className="wrap pt-12">
      <h1 className="display text-[clamp(44px,7vw,96px)]">Your bag</h1>
      <Cart />
    </div>
  );
}

import type { Metadata } from "next";
import Checkout from "./Checkout";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="wrap pt-12">
      <h1 className="display text-[clamp(40px,6vw,80px)]">Checkout</h1>
      <Checkout />
    </div>
  );
}

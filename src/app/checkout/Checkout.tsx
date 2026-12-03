"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/components/store";
import { COD_FEE, rupees, totals } from "@/lib/catalog";
import { Summary } from "../cart/Cart";

const STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

const rules: Record<string, [RegExp, string]> = {
  name: [/^.{2,}$/, "Enter the name of the person receiving the parcel"],
  phone: [/^[6-9]\d{9}$/, "Enter a 10-digit mobile number starting with 6, 7, 8 or 9"],
  email: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Enter an email address like name@example.com"],
  line1: [/^.{4,}$/, "Enter a house number and street"],
  city: [/^.{2,}$/, "Enter a town or city"],
  state: [/^.+$/, "Choose a state or union territory"],
  pin: [/^[1-9]\d{5}$/, "Enter a 6-digit PIN code that doesn't start with 0"],
};

type Pay = "upi" | "card" | "cod";

export default function Checkout() {
  const { lines, ready, clear } = useStore();
  const [pay, setPay] = useState<Pay>("upi");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [done, setDone] = useState<{ id: string; total: number; pay: Pay; name: string } | null>(null);

  if (done)
    return (
      <div className="mt-10 max-w-2xl rounded-3xl bg-tile p-8" role="status">
        <p className="mono text-sm text-mute">Order {done.id}</p>
        <h2 className="text-3xl font-bold mt-2">Thanks, {done.name.split(" ")[0]}.</h2>
        <p className="mt-4 text-lg">This is a sample store, so nothing was charged and nothing will ship. In a live store you&apos;d now pay <span className="mono">{rupees(done.total)}</span> {done.pay === "cod" ? "in cash at the door" : done.pay === "upi" ? "through your UPI app" : "on the card payment page"}, and get an SMS with tracking.</p>
        <p className="mt-3 text-mute">Your bag has been emptied.</p>
        <Link href="/shop" className="btn mt-8">Keep browsing</Link>
      </div>
    );
  if (!ready) return <p className="mt-10 text-mute">Loading your bag…</p>;
  if (!lines.length)
    return (
      <div className="mt-10">
        <p className="text-lg">Your bag is empty, so there&apos;s nothing to check out.</p>
        <Link href="/shop" className="btn mt-6">Shop all</Link>
      </div>
    );

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => f.get(k)?.toString().trim() ?? "";
    const bad: Record<string, string> = {};
    for (const [k, [re, msg]] of Object.entries(rules)) if (!re.test(k === "phone" ? v(k).replace(/\D/g, "").slice(-10) : v(k))) bad[k] = msg;
    setErrs(bad);
    const first = Object.keys(bad)[0];
    if (first) { document.getElementById(first)?.focus(); return; }
    setDone({ id: `JNG-${Math.floor(100000 + Math.random() * 900000)}`, total: totals(lines).total + (pay === "cod" ? COD_FEE : 0), pay, name: v("name") });
    clear();
    scrollTo({ top: 0 });
  };

  const field = (id: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} name={id} className="field" aria-invalid={!!errs[id]} aria-describedby={errs[id] ? `${id}-e` : undefined} {...props} />
      {errs[id] && <p id={`${id}-e`} className="err">{errs[id]}</p>}
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px] mt-10 items-start">
      <form noValidate onSubmit={submit} className="space-y-10">
        <p className="rounded-xl bg-lime/40 px-4 py-3 text-sm">Sample store: no payment is taken and nothing ships. Don&apos;t enter real details you wouldn&apos;t want typed into a demo.</p>
        <fieldset className="space-y-4">
          <legend className="text-xl font-semibold mb-4">Contact</legend>
          {field("name", "Full name", { autoComplete: "name" })}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className="label">Mobile number</label>
              <div className="flex">
                <span className="mono grid place-items-center px-3 border border-r-0 border-[#cfccc6] rounded-l-[10px] bg-tile">+91</span>
                <input id="phone" name="phone" className="field rounded-l-none" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210"
                  aria-invalid={!!errs.phone} aria-describedby={errs.phone ? "phone-e" : "phone-h"} />
              </div>
              {errs.phone ? <p id="phone-e" className="err">{errs.phone}</p> : <p id="phone-h" className="text-xs text-mute mt-1">For delivery updates by SMS</p>}
            </div>
            {field("email", "Email", { type: "email", autoComplete: "email" })}
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-xl font-semibold mb-4">Delivery address</legend>
          {field("line1", "Flat, house number, building, street", { autoComplete: "address-line1" })}
          {field("line2", "Area, landmark (optional)", { autoComplete: "address-line2" })}
          <div className="grid gap-4 sm:grid-cols-3">
            {field("city", "Town or city", { autoComplete: "address-level2" })}
            <div>
              <label htmlFor="state" className="label">State</label>
              <select id="state" name="state" className="field" defaultValue="" autoComplete="address-level1" aria-invalid={!!errs.state} aria-describedby={errs.state ? "state-e" : undefined}>
                <option value="" disabled>Choose</option>
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
              {errs.state && <p id="state-e" className="err">{errs.state}</p>}
            </div>
            {field("pin", "PIN code", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 6 })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-xl font-semibold mb-4">Payment</legend>
          <div className="space-y-3">
            {([["upi", "UPI", "GPay, PhonePe, Paytm or any UPI app"], ["card", "Debit or credit card", "Card details go on the bank's secure page"], ["cod", "Cash on delivery", `${rupees(COD_FEE)} extra, pay the courier`]] as [Pay, string, string][]).map(([v, l, h]) => (
              <label key={v} className="flex items-center gap-4 p-4 rounded-xl border border-line has-[:checked]:border-ink has-[:checked]:bg-tile cursor-pointer">
                <input type="radio" name="pay" value={v} checked={pay === v} onChange={() => setPay(v)} className="w-5 h-5 accent-ink" />
                <span><span className="font-medium block">{l}</span><span className="text-sm text-mute">{h}</span></span>
              </label>
            ))}
          </div>
        </fieldset>

        <button className="btn w-full text-lg">Place order, {rupees(totals(lines).total + (pay === "cod" ? COD_FEE : 0))}</button>
      </form>

      <aside className="rounded-3xl bg-tile p-6 lg:sticky lg:top-24" aria-label="Order summary">
        <div className="flex justify-between items-baseline mb-4">
          <h2 className="text-xl font-semibold">Summary</h2>
          <Link href="/cart" className="text-sm underline">Edit bag</Link>
        </div>
        <Summary extra={pay === "cod" ? COD_FEE : 0} extraLabel="Cash on delivery fee" />
      </aside>
    </div>
  );
}

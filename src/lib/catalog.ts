// Sample catalogue: the brand, products and prices are made up.

export type Kind = "Hardware" | "Charm";
export type Product = {
  slug: string;
  name: string;
  kind: Kind;
  material: string;
  price: number; // INR, GST inclusive
  blurb: string;
  craft: string;
  details: [string, string][];
  option?: { label: string; type: "letter" | "text"; max: number; hint: string };
  // 3D build data
  b: string;
  c: string;
  txt?: string;
};
export type KeySet = { slug: string; name: string; mood: string; pieces: [string, string, string] };

const acrylicCare: [string, string] = ["Care", "Wipe with a soft cloth; no alcohol"];

export const products: Product[] = [
  // Hardware
  { slug: "cobalt-screw-carabiner", name: "Cobalt screw-lock carabiner", kind: "Hardware", material: "Aluminium", price: 299, b: "carabiner", c: "#2f6bff",
    blurb: "A pear-shaped carabiner with a knurled screw sleeve, so it never opens in a bag.",
    craft: "Anodised aluminium body with a stainless steel sleeve.",
    details: [["Size", "60 × 30 mm"], ["Lock", "Screw sleeve"], ["Weight", "9 g"], ["Rated for", "Keys and bags, not climbing"]] },
  { slug: "yellow-cable-ring", name: "Yellow cable ring", kind: "Hardware", material: "Steel wire", price: 129, b: "cable", c: "#f2c200",
    blurb: "A coated steel cable loop with a screw lock. Threads through zips and tote straps.",
    craft: "Braided steel wire inside a soft coloured coat; the lock unscrews by hand.",
    details: [["Diameter", "35 mm"], ["Wire", "1.5 mm coated steel"], ["Lock", "Screw barrel"], ["Weight", "3 g"]] },
  { slug: "red-cable-ring", name: "Red cable ring", kind: "Hardware", material: "Steel wire", price: 129, b: "cable", c: "#e63a2e",
    blurb: "The cable loop in tomato red. Matches every ticket stub we make.",
    craft: "Braided steel wire inside a soft coloured coat; the lock unscrews by hand.",
    details: [["Diameter", "35 mm"], ["Wire", "1.5 mm coated steel"], ["Lock", "Screw barrel"], ["Weight", "3 g"]] },
  { slug: "butter-swivel-clip", name: "Butter swivel clip", kind: "Hardware", material: "Coated alloy", price: 149, b: "swivel", c: "#ffd84d",
    blurb: "A pastel dog clip with a swivel ring, so charms turn instead of tangling.",
    craft: "Zinc alloy with a glossy powder coat in butter yellow.",
    details: [["Length", "45 mm"], ["Swivel", "360°"], ["Weight", "8 g"], ["Finish", "Gloss powder coat"]] },
  { slug: "steel-split-ring", name: "Steel split ring", kind: "Hardware", material: "Stainless steel", price: 99, b: "ring", c: "#d4d6db",
    blurb: "A 30 mm double-coil ring that holds up to six keys without bending open.",
    craft: "Tempered stainless steel with a flattened edge that is easier on fingernails.",
    details: [["Diameter", "30 mm"], ["Holds", "Up to 6 keys"], ["Weight", "4 g"], ["Finish", "Brushed steel"]] },
  { slug: "gold-split-ring", name: "Gold split ring", kind: "Hardware", material: "Brass", price: 129, b: "ring", c: "#d9b25f",
    blurb: "A warm brass ring for enamel badges and anything that wants a bit of shine.",
    craft: "Solid brass, polished by hand. It darkens gently with use.",
    details: [["Diameter", "30 mm"], ["Holds", "Up to 5 keys"], ["Weight", "5 g"], ["Finish", "Polished brass"]] },

  // Charms
  { slug: "lime-asterisk", name: "Lime asterisk", kind: "Charm", material: "Resin", price: 249, b: "asterisk", c: "#c6f24e",
    blurb: "A chunky eight-arm asterisk in glossy lime resin. Loud on a green tote, louder on a black one.",
    craft: "Poured into silicone moulds in our Bengaluru studio and domed by hand for that wet-glass shine.",
    details: [["Size", "40 mm across"], ["Thickness", "6 mm"], ["Weight", "7 g"], ["Finish", "Domed gloss"]] },
  { slug: "frosted-starburst", name: "Frosted starburst", kind: "Charm", material: "Acrylic", price: 229, b: "star", c: "#dfe6ff",
    blurb: "An eight-point star in frosted acrylic that glows when light comes through it.",
    craft: "Laser cut from 4 mm acrylic and sandblasted for the frost.",
    details: [["Size", "42 mm across"], ["Thickness", "4 mm"], ["Weight", "4 g"], acrylicCare] },
  { slug: "ticket-stub", name: "Ticket stub", kind: "Charm", material: "Acrylic", price: 299, b: "ticket", c: "#e8322b", txt: "FRONT ROW",
    blurb: "A tinted acrylic ticket with row, seat and a line of your own. Printed, not stuck on.",
    craft: "Laser cut in Bengaluru and UV printed between layers, so the print never rubs off.",
    details: [["Size", "54 × 36 mm"], ["Thickness", "4 mm"], ["Your line", "Up to 12 letters"], acrylicCare],
    option: { label: "Your line", type: "text", max: 12, hint: "Up to 12 letters, e.g. FRONT ROW" } },
  { slug: "pixel-heart", name: "Pixel heart", kind: "Charm", material: "Acrylic", price: 249, b: "pixel", c: "#ff4f8b",
    blurb: "An 8-bit heart set on a clear tile. One full life, always.",
    craft: "Two layers of laser-cut acrylic: a clear tile and a pink pixel heart bonded on top.",
    details: [["Size", "34 × 30 mm"], ["Thickness", "6 mm, two layers"], ["Weight", "5 g"], acrylicCare] },
  { slug: "good-memory-card", name: "Good memory card", kind: "Charm", material: "Acrylic", price: 299, b: "sd", c: "#1c1c22",
    blurb: "A memory card that only stores good memories. 512 TB of them.",
    craft: "Black acrylic with a printed label, cut to the shape of a real card.",
    details: [["Size", "32 × 40 mm"], ["Capacity", "Unlimited, good ones only"], ["Weight", "5 g"], acrylicCare] },
  { slug: "now-playing", name: "Now playing", kind: "Charm", material: "Acrylic", price: 399, b: "player", c: "#ffffff", txt: "Chaiyya Chaiyya",
    blurb: "A tiny music player with the song of your choice printed on it.",
    craft: "UV printed on the inside of a clear acrylic slab, so the screen looks like glass.",
    details: [["Size", "34 × 54 mm"], ["Thickness", "5 mm"], ["Song title", "Up to 18 letters"], acrylicCare],
    option: { label: "Song title", type: "text", max: 18, hint: "Up to 18 letters" } },
  { slug: "chai-pill", name: "Chai > coffee pill", kind: "Charm", material: "Enamel", price: 279, b: "pill", c: "#2f6b45", txt: "CHAI > COFFEE",
    blurb: "A gold-rimmed enamel pill for people who have settled the debate.",
    craft: "Hard enamel filled by hand into a gold-plated frame, then polished flat.",
    details: [["Size", "48 × 16 mm"], ["Rim", "Gold plated"], ["Weight", "6 g"], ["Finish", "Hard enamel"]] },
  { slug: "jugaad-badge", name: "Jugaad certified badge", kind: "Charm", material: "Enamel", price: 329, b: "badge", c: "#1f4d33", txt: "JUGAAD|CERTIFIED",
    blurb: "A starburst badge for anyone who has fixed a fan with a hair clip.",
    craft: "Hard enamel in a gold-plated starburst frame.",
    details: [["Size", "38 mm across"], ["Rim", "Gold plated"], ["Weight", "8 g"], ["Finish", "Hard enamel"]] },
  { slug: "amber-crystal", name: "Amber crystal", kind: "Charm", material: "Resin", price: 329, b: "crystal", c: "#ffae3d",
    blurb: "A six-sided crystal in clear amber resin that lights up like a sunset in the sun.",
    craft: "Cast in a two-part mould and polished on every face.",
    details: [["Length", "40 mm"], ["Faces", "6 + point"], ["Weight", "6 g"], ["Finish", "Polished resin"]] },
  { slug: "sunset-waves", name: "Sunset waves", kind: "Charm", material: "Acrylic", price: 279, b: "sunset", c: "#ff7a1a",
    blurb: "A sun sinking into three waves, in mirror-glossy orange acrylic.",
    craft: "Four laser-cut pieces bonded to a clear back so the gaps stay open.",
    details: [["Size", "38 mm across"], ["Thickness", "5 mm"], ["Weight", "5 g"], acrylicCare] },
  { slug: "red-hoop", name: "Red acrylic hoop", kind: "Charm", material: "Acrylic", price: 199, b: "hoop", c: "#ff3b3b",
    blurb: "A chunky tinted hoop, thicker at the bottom so it hangs straight.",
    craft: "Cut from 6 mm tinted acrylic and flame polished on the edges.",
    details: [["Size", "44 mm across"], ["Thickness", "6 mm"], ["Weight", "6 g"], acrylicCare] },
  { slug: "chunky-initial", name: "Chunky initial", kind: "Charm", material: "Acrylic", price: 299, b: "letter", c: "#ff8a1f", txt: "M",
    blurb: "A soft-cornered tag with your initial cut deep into it. Any letter, A to Z.",
    craft: "Matte acrylic, engraved 2 mm deep on our laser in Bengaluru.",
    details: [["Size", "36 × 44 mm"], ["Thickness", "6 mm"], ["Letter", "Any, A to Z"], acrylicCare],
    option: { label: "Letter", type: "letter", max: 1, hint: "A to Z" } },
  { slug: "glitter-controller", name: "Glitter controller", kind: "Charm", material: "Resin", price: 349, b: "pad", c: "#2a2026",
    blurb: "A tiny game controller in black glitter resin with four coloured buttons.",
    craft: "Cast in glitter resin, then the buttons are dotted in by hand.",
    details: [["Size", "44 × 26 mm"], ["Weight", "7 g"], ["Material", "Glitter resin"], ["Buttons", "Hand painted"]] },
];

export const sets: KeySet[] = [
  { slug: "lime-light", name: "Lime Light", mood: "Glossy, bright, made for totes", pieces: ["yellow-cable-ring", "lime-asterisk", "frosted-starburst"] },
  { slug: "ticket-stub", name: "Ticket Stub", mood: "For the front row", pieces: ["red-cable-ring", "ticket-stub", "pixel-heart"] },
  { slug: "good-memory", name: "Good Memory", mood: "Pastel and a bit nerdy", pieces: ["butter-swivel-clip", "good-memory-card", "now-playing"] },
  { slug: "chai-break", name: "Chai Break", mood: "Gold, enamel and opinions", pieces: ["gold-split-ring", "chai-pill", "jugaad-badge"] },
  { slug: "golden-hour", name: "Golden Hour", mood: "Amber light on blue", pieces: ["cobalt-screw-carabiner", "amber-crystal", "sunset-waves"] },
  { slug: "pop-rings", name: "Pop Rings", mood: "Red, orange and yours", pieces: ["steel-split-ring", "red-hoop", "chunky-initial"] },
];

export const bySlug = new Map(products.map((p) => [p.slug, p]));
export const getProduct = (slug: string) => bySlug.get(slug);
export const setPieces = (s: KeySet) => s.pieces.map((p) => bySlug.get(p)!);
export const setPrice = (s: KeySet) => setPieces(s).reduce((a, p) => a + p.price, 0);
export const bundlePrice = (s: KeySet) => Math.round(setPrice(s) * 0.9);
export const setsWith = (slug: string) => sets.filter((s) => s.pieces.includes(slug));
export const materials = [...new Set(products.map((p) => p.material))];

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const rupees = (n: number) => inr.format(n);

export const FREE_SHIP = 999;
export const SHIP_FEE = 79;
export const COD_FEE = 49;

export type Line = { slug: string; qty: number; opt?: string };

// Shared by the cart page and checkout so the sums always agree.
export function totals(lines: Line[]) {
  const qty = new Map<string, number>();
  let sub = 0, count = 0;
  for (const l of lines) {
    const p = bySlug.get(l.slug);
    if (!p) continue;
    sub += p.price * l.qty;
    count += l.qty;
    qty.set(l.slug, (qty.get(l.slug) ?? 0) + l.qty);
  }
  let save = 0;
  for (const s of sets) {
    const full = Math.min(...s.pieces.map((p) => qty.get(p) ?? 0));
    save += full * (setPrice(s) - bundlePrice(s));
  }
  const afterSave = sub - save;
  const ship = count === 0 || afterSave >= FREE_SHIP ? 0 : SHIP_FEE;
  return { sub, save, ship, count, total: afterSave + ship };
}

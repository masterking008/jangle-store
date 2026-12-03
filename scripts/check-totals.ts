// Run: npm run check. Fails loudly if cart maths breaks.
import assert from "node:assert/strict";
import { totals, sets, setPrice, bundlePrice, FREE_SHIP, SHIP_FEE } from "../src/lib/catalog.ts";

assert.deepEqual(totals([]), { sub: 0, save: 0, ship: 0, count: 0, total: 0 });
// One cheap item pays shipping.
assert.equal(totals([{ slug: "steel-split-ring", qty: 1 }]).total, 99 + SHIP_FEE);
// A full set gets 10% off and the saving counts before the free-shipping check.
const s = sets[0], full = s.pieces.map((slug) => ({ slug, qty: 1 }));
const t = totals(full);
assert.equal(t.save, setPrice(s) - bundlePrice(s));
assert.equal(t.ship, setPrice(s) - t.save >= FREE_SHIP ? 0 : SHIP_FEE);
// Two of one piece but one of the others = still only one set discounted.
const extra = totals([...full, { slug: s.pieces[0], qty: 1 }]);
assert.equal(extra.save, t.save);
// Personalised lines of the same piece count together toward a set.
const split = totals([{ slug: s.pieces[0], qty: 1, opt: "A" }, { slug: s.pieces[0], qty: 1, opt: "B" }, { slug: s.pieces[1], qty: 2 }, { slug: s.pieces[2], qty: 2 }]);
assert.equal(split.save, 2 * t.save);
// Unknown slugs are ignored.
assert.equal(totals([{ slug: "nope", qty: 3 }]).count, 0);
console.log("totals: ok");

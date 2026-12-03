# jangle

A sample keychain store built with Next.js 16 (App Router), Tailwind v4 and three.js. The brand, products, prices and contact details are made up.

- **Home**: a 3D "Try the Set" runway. Drag or use the arrows to move through six keychain sets, and tap a pin to see each piece.
- **Shop**: you can filter by type and material, sort, and search. Filters are kept in the URL.
- **Product pages**: each one has a 3D view you can turn. Personalised text shows up on the model as you type. There is also a PIN-code delivery estimate.
- **Bag and checkout**: prices are in INR with GST included. Shipping is free from ₹999, otherwise ₹79. Cash on delivery costs ₹49. A complete set gets 10% off. Checkout is a demo: it takes no payment.
- **Other pages**: Sets, Wishlist, About, Contact, Help (FAQ) and the shipping, returns, privacy and terms policies.

Product photos in `public/img` are rendered from the same 3D models (`src/lib/pieces.ts`).

```bash
npm install
npm run dev     # http://localhost:3000
npm run check   # self-check for the bag totals
```

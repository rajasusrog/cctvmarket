# cctvmarket

Demonstration storefront for a specialist CCTV shop. The brand name is **cctvmarket**, lowercase. This milestone is something you can click through with a client. It is not a live shop.

Prices, specifications, quantities, cable lengths, tax, and shipping are **sample data**. The site does not show reviews, certifications, stock urgency, installation coverage, or manufacturer authorisation, because none of that has been supplied.

## What you can show

1. On the homepage, use **Show 3D camera** if the still image is up, then drag the camera or use **Rotate left / Rotate right**. Switch the illustrated view to **Shop entrance**.
2. Choose **Shop this illustrated setup**. The kit builder opens with a four-camera list.
3. Read the running total (demo GST included) and the recording-days estimate. **Change the assumptions** opens the calculator.
4. **Add this list to the cart**, open checkout, and use **Complete test payment**. No money is collected. **Simulate failed payment** leaves the cart in place.

Other paths:

- **Find my setup** asks property, viewing goal, camera count, cabling, and a budget band, then explains the list.
- **Compatibility** has presets, including an IP camera on a DVR and a 4 MP analog camera on a DVR that lists a 2 MP maximum. The conflict text names the models.
- **Compare** holds three products. Empty specifications stay **Unknown**.
- Search accepts model numbers (`CM-NVR-4P`) and phrases (`outdoor PoE camera`).

The whole purchase works with the 3D view turned off (**Use still image**, reduced motion, or no WebGL).

## Run locally

Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Production build (this is the command that must pass before a deploy):

```bash
npm run build
```

`npm run build` runs OpenNext (`opennextjs-cloudflare build`). That calls `npm run build:next`, which is `next build`. The split is there so the OpenNext build does not call itself.

Preview the Worker build locally after a successful build:

```bash
npm run preview
```

Deploy, once the Cloudflare account is logged in and the project is linked:

```bash
npx wrangler deploy
```

The Worker name in `wrangler.jsonc` is `cctvmarket`. The `WORKER_SELF_REFERENCE` service binding uses that same name.

## Environment

Copy `.env.example` to `.env.local` for local development. You do not need any of the values for the demo.

`npm run build` and `npm run build:next` run `scripts/write-env-production.mjs` first. It writes a gitignored `.env.production` containing every `NEXT_PUBLIC_*` value present in the build environment. If `SUPABASE_URL` or `SUPABASE_ANON_KEY` is set instead of the `NEXT_PUBLIC_` names, those are copied across. Cloudflare Workers Builds only expose variables at build time, so this is how public values get embedded.

| Name | When it matters |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical metadata. Set the real origin before any public deploy. |
| `NEXT_PUBLIC_ALLOW_INDEX` | Leave unset or `false`. The demo is `noindex` and `robots` disallows `/`. Set `true` only after the catalogue is real. |
| `NEXT_PUBLIC_SUPABASE_URL` or `SUPABASE_URL` | Not used for data yet. The footer notes when the public URL was present at build time. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `SUPABASE_ANON_KEY` | Same. Do not put the service-role key in a `NEXT_PUBLIC_` variable. |
| `SUPABASE_SERVICE_ROLE_KEY` | Not read in this milestone. Runtime secret only, never `NEXT_PUBLIC_`. |
| `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` | If both are present at **runtime**, checkout says so and still does not create a Razorpay order. |
| `RAZORPAY_WEBHOOK_SECRET` | Not used yet. |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Reserved for a later Checkout.js step. The build script will embed it. Do not put the secret in a public variable. |

Public values must exist in the Workers **build** environment. Razorpay and service-role secrets must exist as Worker **runtime** secrets. A value that exists only at runtime will not be inlined into pages that were prerendered.

## Catalogue and money

- Products live in `lib/catalog.ts`. Internal supplier cost and margin are not in the repository.
- Demo GST is 18%, rounded to the nearest rupee. Confirm HSN and the real rate before any invoice.
- Demo shipping is ₹149 for a valid 6-digit PIN, or ₹0 when the tax-inclusive goods total is ₹25,000 or more. It is not a courier contract or a service area.
- Checkout recalculates the total on the server from the slug and quantity. The browser preview is not the receipt.
- A test receipt is kept in `sessionStorage` only. Closing the browser profile can remove it. Stock figures are labels. A test order does not decrement them.
- Checkout is limited to 15 requests a minute **per server instance**. That counter resets when the process or Worker isolate restarts. It is not a Cloudflare-wide limit.
- Login and signup pages are not in this milestone, so there is no `cookies()` or `headers()` call on those routes.

There is no admin login in this milestone. Do not invent one for a demo; staff tools are a later step.

## Feature status

| # | Feature | This milestone |
| --- | --- | --- |
| 1 | Setup finder | Done, on the demo catalogue |
| 2 | Compatibility check | Done, using the demo rules in `lib/copy.ts` |
| 3 | Recording days calculator | Done. Assumptions are on the page and can be edited |
| 4 | Kit builder | Done, including the illustrated shop, parking, and gate starters |
| 5 | Compare | Done, up to three products. Missing specs stay unknown |
| 6 | Existing system upgrade | Not started |
| 7 | Evidence-based footage gallery | Not started |
| 8 | Installation cost preview | Not started. No rates or service areas are invented |
| 9 | Installer quote sheet | Not started |
| 10 | Privacy setup guide | Not started |

## Next steps

Do these before calling the shop live. They were left out of this milestone on purpose.

1. **Supabase.** Postgres schema, RLS, and Auth for products, prices, stock, orders, and enquiries. Staff roles belong in `app_metadata`, not in user-editable metadata. Map the public URL and anon key with the build script already in the repo. Keep the service-role key on the server.
2. **Merchant catalogue.** Replace `lib/catalog.ts` with published rows. Until then leave `NEXT_PUBLIC_ALLOW_INDEX` unset. Add a sitemap only when pages are allowed to be indexed. Keep filter combinations on the query string so they do not become thousands of thin URLs. Canonicals for categories already point at the unfiltered category path.
3. **Razorpay test mode.** Create an order with the test keys, verify the checkout signature, and verify the webhook HMAC. Treat duplicate webhooks as one payment and one stock change. Confirm the payment with Razorpay before marking an order paid. This milestone does none of that.
4. **Orders.** Store the order, show it only to the buyer who can prove the reference and the email, and do not put invoices in a public URL.
5. **Admin.** Products, prices, stock, specs, compatibility evidence, orders, and enquiries, without a code edit. MFA for staff when Supabase is on. An audit note when a price, a refund, or a role changes.
6. **Policies.** Draft privacy, terms of sale, shipping, cancellation, returns, warranty, installation scope, payment support, and grievance contact. Before publication, read the Consumer Protection (E-Commerce) Rules, 2020 and the amendments published by the Department of Consumer Affairs, plus the current GST invoice rules. The merchant or their adviser has to confirm the legal name, address, GSTIN, grievance officer, and timelines. This repository does not contain those drafts.
7. **Features 6–10** in the table above.
8. **Tests.** Unit tests for the compatibility rules, the storage sum, and checkout repricing. Then the five journeys from the original brief: mobile purchase with 3D off, a blocked incompatible recorder, a failed payment retried without a double charge, an installer enquiry the merchant can answer, and a product page a crawler can read while another buyer's invoice and supplier cost stay private.
9. **Lab performance and accessibility.** Not measured in this milestone. Do not treat any number as a result until it is measured. Check keyboard use, focus, the cart drawer, contrast, form errors, and reduced motion on the home, category, product, and checkout pages. Record the device, the network, and whether the 3D view was on.
10. **Cloudflare.** HTTPS and HSTS at the zone, a real rate limit or WAF in front of search and checkout (the in-app counter is per isolate), and backups once a database exists. Security headers set by the app today: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`. A strict Content-Security-Policy is not set yet, because the 3D view and any later payment script need an explicit policy rather than a guess.

## Assets

Illustrations and the 3D camera are original geometry drawn for this demo. They are not photographs of a product and not a manufacturer's model. Fraunces and Outfit are loaded through `next/font` from Google Fonts; both are published under the SIL Open Font License. Confirm that licence, and the licences of Next.js, Three.js, React Three Fiber, Motion, OpenNext, and Wrangler, before anyone treats this note as legal clearance.

## Three-minute client path

Homepage, turn on 3D if you see the still image, rotate the camera, choose **Shop entrance**, **Shop this illustrated setup**, read the total and the recording days, add the list to the cart, complete the test payment on a phone-width window. The thumb bar at the bottom is Shop, Find setup, and Cart.

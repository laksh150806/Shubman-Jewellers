# Automatic photo measurements

Jewellery uploads now read printed net/gross weights in the browser and fill empty fields for the selected size option. Existing photos can be scanned with **Read weights**; use the separate close-up input for tiny tags without adding the tag photo to the gallery. Check suggestions before saving. Manual values are preserved; unclear or conflicting text stays unfilled. OCR is local, using the pinned self-hosted assets documented in `public/vendor/ocr/README.md`.

# Current decision — 30 October 2026

The owner now requests customer-visible jewellery prices, superseding the weight-only rule below.
- Metal value = required net metal grams × published Hyderabad rate for the matching purity (22K/18K gold; listed silver reference for silver). Preserve source date, IST check time and outage states.
- Fixed wastage: 8% of metal value. Making: zero. Stones: ₹450/ct. GST: 3% of subtotal including wastage and stones. Round money components to paise before summing.
- Gross grams and stone carats remain optional. Explicit carats take precedence; otherwise derive (gross − net) × 5. Blank gross AND blank carats means unknown stone charges, not zero; show the known amount with pending wording. Explicit zero or equal gross/net means no stone charge.
- Catalogue, product details, shortlist and admin preview share the calculation. Delivery is separate; this release does not activate checkout or payment. Hyderabad pieces are in stock per owner; direct ordering is a subsequent integration.
- Existing necklace a284eae8-b25e-417d-b11f-40ae35c5acce had 20.730 grams entered in the carats field. Corrected to 103.650 ct using the supplied tag screenshot (gross 65.940 g, net 45.210 g); no other product measurements changed.

# Current customer flow

Shubham is now a weight-only WhatsApp enquiry catalogue. Product cards/detail pages and
public API contain no jewellery prices. Admins enter net/gross grams and stone carats;
size options retain their individual measurements. The shortlist opens per-design WhatsApp
drafts for price/availability discussions. Online checkout and payments are removed.
Live review: https://shubham-jewellers-tarnaka.onrender.com

The original build notes below describe earlier functionality; docs/REQUIREMENTS.md has
the latest agreed decisions. backend/whatsapp-catalogue.sql records the applied change.

# Shubham Jewellers & Pearls — interactive boutique demo

Original ivory, navy and antique-gold design with peacock-green campaign imagery for
**Shubham Jewellers & Pearls, Tarnaka** and the owner's supplied SJ badge.
Repository name is `Shubman-Jewellers`; the customer confirmed the shop's actual spelling
as **Shubham Jewellers & Pearls** from the supplied Instagram branding.

## Run

`npm start` builds and serves the Worker at http://localhost:4174. No dependencies are needed.
Edit `public/` for the frontend and `worker/` for the rate endpoint. `npm run build`
embeds assets and emits `dist/server/index.js` plus `dist/.openai/hosting.json`.
`npm run check` checks JavaScript syntax; `npm test` tests parsing and outage/cache behavior
after a build. In environments requiring HTTP_PROXY/HTTPS_PROXY, preview with
`node --use-env-proxy scripts/preview.mjs` (Node 24).

## Included

- Responsive editorial homepage, original campaign images, manually controlled hero.
- Editable category routes; collection routes; searchable catalogue with budget, purity and
  occasion filters and price/name sorting. Filters apply to published designs, or the illustrative catalogue before uploads.
- Product pages, image gallery and detail magnification, photo zoom, illustrative specs,
  pricing explanation and per-design delivery estimates.
- Browser-local favourites and unique-design bag, item removal and direct checkout preview.
- Gold, Silver, Diamonds, Lab-Grown Diamonds and Pearls browse routes, with no fabricated
  listings in empty sections; delivery-window filters alongside categories and occasions.
- Floating WhatsApp contact and a product-specific WhatsApp enquiry link.
- Address-entry and review flow, individual/combined delivery estimates, 10 g shipping
  threshold and a clearly disabled full-payment control until real commerce is connected.
- Gifting catalogue, budget discovery and personalised gift-card preview.
- Boutique information, Google Maps link and verified shop phone.
- Header rate strip and detail dialog for automatic Hyderabad 22K, 18K and silver references.
- Signed-in appointment requests, custom-design briefs and local reference-image preview.
- Indicative exchange calculator using a user-entered rate (never a claimed live rate).
- Care and size guides, privacy/data-clear control, responsive navigation and dialogs.

## Explicit demo boundaries

There is **no stock tracking or stock count**. The owner will provide actual jewellery.
Five illustrative, generated designs and prices demonstrate the layout and interactions;
none are represented as existing shop inventory or confirmed specifications.
Campaign/product images are original AI-generated design imagery, not shop stock photos.
The SJ badge comes from the owner's supplied screenshot and is framed using CSS.

The site now connects to Shubham's isolated Supabase project for verified admin access,
product/category management, public catalogue projection, photo storage, customer profiles,
appointments and order-history screens. Brevo SMTP and OTP email templates are still
awaiting shop setup, so real email delivery has not been verified. No fake login is used.

No actual orders or payments are accepted yet. Payment integration/webhooks, final shop
policies and real jewellery must be ready first. Gift cards remain non-redeemable previews.
Virtual try-on, savings-plan enrolment and automated email notifications are not built.
See backend/README.md for the exact activation checklist and security verification.

Confirmed contact: +91 99599 35547 (call and WhatsApp). Address: Opposite St. Ann’s
High School Bus Stop, Tarnaka Main Road, Tarnaka, Hyderabad 500017. Since 2001.
Call to confirm hours.

## Catalogue and delivery configuration

`data/catalogue.json` retains the five existing illustrative designs and their internal
`fulfilmentSource` assignments (`hyderabad` or `bombay`). They demonstrate delivery logic,
not actual stock availability. `worker/catalogue.js` produces the public catalogue without
source labels. The frontend consumes `GET /api/catalogue`; there is no public editing API.

Store pieces show 3–5 days within Hyderabad; sourced pieces show 10–15 days. A mixed bag
uses its longest estimate for one shipment. Store-piece estimates outside Hyderabad
remain unavailable. Address entry is a preview, not a live courier serviceability check.
Free shipping applies at a combined 10 g; a lower-weight shipping fee is intentionally
unset. Checkout address data stays in tab memory. Customers can explicitly save an address in their authenticated account.
See `docs/REQUIREMENTS.md` for the agreed buying flow and required live-commerce setup.

## Automatic market references

`GET /api/rates` checks Groww's public Hyderabad gold and silver pages:
https://groww.in/gold-rates/gold-rate-today-in-hyderabad and
https://groww.in/silver-rates/silver-rates-in-hyderabad.
The server validates Hyderabad page data, source dates, purity columns, one-gram units and larger-weight
cross-checks. It takes 22K and 18K directly from their tables; it does not derive purity
prices or use the shop's dated social post. Silver is not a 925-jewellery price.

Successful results are cached for five minutes in memory and, when available, the Worker
Cache API. Active browsers check every five minutes and when returning to an older tab.
There is no scheduled background task. Refresh frequency depends on the publisher's
updates; this is a market reference, not an instantaneous bullion feed or shop quotation.

The UI shows gold/silver publication dates and the last successful check in IST.
Older publication dates are marked. During source failure a previously checked result
may be shown with a delayed warning for at most 24 hours; otherwise the endpoint returns
503 and the UI says unavailable. Missing, invalid or changed source markup never falls
back to hardcoded rates. Source layout changes may require updating the parser.
Sample jewellery prices remain illustrative and are not recomputed using these rates.

## Assets and hosting

`public/assets/*.webp` are original generated assets compressed for web delivery.
Typography: Cormorant Garamond and Manrope from Google Fonts.
`.openai/hosting.json` identifies this demo's separate Sites preview shared with the owner and uncle reviewer.
The LKJ website and backend are independent and unchanged.
Deploy the contents of `dist/` as a Worker artifact; preserve the existing project ID.

## Verification

Browser flow checks exercised desktop/mobile navigation, search, filters and sorting,
product galleries, favourites/bag, gift personalisation, exchange arithmetic, appointment
preview, delivery-enquiry messaging and mobile overflow; console and HTTP errors checked.
Local QA scripts/screenshots are in the task workspace, not deployed assets.

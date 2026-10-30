# Photo weight autofill — 30 October 2026

- New jewellery photo uploads automatically run local browser OCR. Existing gallery photos have a Read weights action; a separate close-up input reads tags without publishing that image.
- Only labelled net/gross weights and explicit stone units are parsed. Stone grams convert to carats; missing stone units remain unknown, allowing gross/net derivation in pricing. Net stays required; gross and carats stay optional.
- The selected variant receives only empty-field suggestions. Existing values are preserved, conflicting photo readings are left for review, and no design is saved or published automatically. Review detected values before the existing save/publish flow.
- Tesseract assets are version-pinned and self-hosted, loaded only when scanning. Photos are not sent to an external OCR provider. Small, obscured or angled labels may require a clearer close-up or manual entry.
- Reading can be cancelled; navigation cancels the worker. Upload/reading must finish before saving. No database schema or authentication changes.

# Current decision — 30 October 2026

The owner now requests customer-visible jewellery prices, superseding the weight-only rule below.
- Metal value = required net metal grams × published Hyderabad rate for the matching purity (22K/18K gold; listed silver reference for silver). Preserve source date, IST check time and outage states.
- Fixed wastage: 8% of metal value. Making: zero. Stones: ₹450/ct. GST: 3% of subtotal including wastage and stones. Round money components to paise before summing.
- Gross grams and stone carats remain optional. Explicit carats take precedence; otherwise derive (gross − net) × 5. Blank gross AND blank carats means unknown stone charges, not zero; show the known amount with pending wording. Explicit zero or equal gross/net means no stone charge.
- Catalogue, product details, shortlist and admin preview share the calculation. Delivery is separate; this release does not activate checkout or payment. Hyderabad pieces are in stock per owner; direct ordering is a subsequent integration.
- Existing necklace a284eae8-b25e-417d-b11f-40ae35c5acce had 20.730 grams entered in the carats field. Corrected to 103.650 ct using the supplied tag screenshot (gross 65.940 g, net 45.210 g); no other product measurements changed.

# Latest decision — 28 October 2026, WhatsApp screenshots

This supersedes earlier direct-payment and priced-option requirements below.
- Catalogue shows measurements, not jewellery prices. Customers request price and availability on WhatsApp.
- Admin options accept net metal weight (g), gross weight including stones (g), and stone carats (ct).
- Net weight is required for a published option. Unknown gross weight/carats stay blank; zero carats means no stones. Net weight cannot exceed supplied gross weight.
- No metal-rate, making-charge, stone-cost or tax fields are required for uploading jewellery.
- Public database projection and sample API omit product prices/breakdowns. Older private data is not destroyed.
- WhatsApp draft includes design name/ID/link, chosen option and supplied measurements. Sending remains the customer's action.
- Bag is now an enquiry shortlist. Old checkout links show the shortlist without address forms or payment.
- Price filters/sorting and budget-shopping links are removed. Header market references remain clearly labelled, not product quotations.
- Uncle will supply real photos and measurements for the owner to upload; no real stock is added during this change.

## Earlier decisions (historical; overridden where conflicting)

# Agreed shop requirements

Confirmed through the owner's screenshots, voice note and subsequent corrections.
The user's later written clarification takes precedence over uncertain audio wording.

- Customer catalogue inspired by GRT's browsing layout, with Shubham's own identity.
- Direct order and full online payment; no shop accept/reject quotation stage or deposit.
- Persistent WhatsApp shortcut to +91 99599 35547; it opens WhatsApp and does not send
  messages automatically. Product links can prefill a design enquiry.
- Uncle provides the actual product photographs, descriptions and prices. Do not
  manufacture stock listings, ratings, bestseller claims or discount offers.
- Browse Gold, Silver, Diamonds, Lab-Grown Diamonds and Pearls. Empty sections remain
  empty until the shop provides listings. Product categories and occasions remain separate.
- Each uploaded jewel belongs to an internal Hyderabad or Bombay fulfilment group.
  The future admin uploader should present these as its two upload sections/options.
  These are not customer-facing categories. No inventory quantities or counters.
- Hyderabad store pieces: estimate 3–5 days for deliveries within Hyderabad.
- Bombay-sourced / made-to-order pieces: estimate 10–15 days.
- Show each product's estimate on catalogue cards, detail pages, bag and checkout.
  This preview treats a mixed bag as one shipment and uses its longest estimate.
  Outside Hyderabad, store-piece estimates remain unavailable until service areas are set.
- Free shipping for total jewellery weight of 10 g or more. Below 10 g a delivery charge
  applies; the shop has not supplied its fee schedule.
- Support one main photo and additional photos. Alternate-photo hover activates only
  when a second actual image is configured; detail pages provide selectable thumbnails.
  Existing illustrative photos are retained; no fake product angles or stock photos added.

## Deferred or required before live commerce

Admin login UI, protected category/occasion/product editing and photo uploads are built.
Both approved admins are in the private allowlist. Brevo delivery and token email templates
must be completed before real email sign-in can be verified. No fake login is exposed.
Published real designs are read from the sanitized Supabase storefront projection;
when no real designs exist, the five explicitly labelled sample designs remain for review.
Catalogue options now support shop-entered size/length labels, exact weights and individual
price components, with the selected option preserved in the bag. The personal design
studio is a separate bespoke enquiry flow. There are no inventory quantity counters.

The new checkout demonstrates address entry and review locally, with a disabled payment
control and no order submission. Actual catalogue, taxes/final prices, sub-10g shipping
fees, authenticated order storage and the shop's payment gateway are needed before launch.
Do not import LKJ's return policy or Supabase database. Shubham's terms are still needed.

## Personal jewellery design studio

The user clarified that customization means personal bespoke jewellery, not website
redesign or only product variants. The studio at #/customize collects piece type, metal,
style, stone preference, optional wording/engraving, measurements, preferred approximate
weight, budget, occasion, notes and up to three local reference photos. All choices are
requests, not guaranteed production specifications. Its original schematic preview only
reflects piece type, tone and limited engraving, not a final product render.

Review opens a user-controlled WhatsApp text draft to +91 99599 35547. No message is
automatically sent. Photos remain local and must be attached in WhatsApp separately.
The shop must confirm feasibility, price and timing. No custom order or payment is taken.
Design data is held in tab memory, not localStorage or a backend.

## Management and accounts

The account page stores preferred name and optional saved address in the user's own
profile. Favourites sync for signed-in users with a saved profile. Checkout addresses
remain in tab memory unless explicitly saved through the account page. Store/video
appointment requests are stored and admins can update their status and customer notes.
Order history/tracking screens are built, but orders can only be populated by the future
trusted payment integration. Browser clients cannot forge orders or paid status.
Shop policy text and sub-10g delivery fees are editable by admins. Unknown terms are
labelled as unconfirmed, not fabricated. Gift cards still provide visual previews only.

## Instagram and sizing help — 28 October 2026

The latest uncle voice note requests the shop Instagram page on the website. Home and
footer now link to https://www.instagram.com/shubhamjewellersandpearls/. This opens the
real profile; no copied feed, invented posts or automatic messaging is used.
Sizing help now covers ring diameter/circumference, traditional inch-and-anna bangle
labels, chain length conversions and the meaning of a standard option. Measurements
are guidance; actual product sizes remain shop supplied. Payments and stock are deferred.
Public customer review hosting is https://shubham-jewellers-tarnaka.onrender.com,
auto-deployed from GitHub main. The older Sites preview retains its existing audience.

## Admin jewellery editor — 28 October 2026

The editor explains category, occasion, collection and standard sizing with examples.
Photos can be promoted to main, moved earlier/later and removed from the listing.
Each option shows metal, making, stone/component, tax and total amounts using the same
price calculation as the existing editor. Listing preview includes selectable photos,
options and delivery estimates, without exposing internal source groups to customers.
Review & publish requires a final Confirm & publish action; opening a preview makes no
product write. Draft saving explicitly keeps/removes the design from public browsing.
Photo uploads must finish before preview/save. Existing Supabase authorization remains
unchanged. Drafts still require valid names, purity and complete priced options; they
can be saved without photos. No real products were added during development tests.

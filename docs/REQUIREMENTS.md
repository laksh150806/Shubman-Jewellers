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

Admin login, protected category/occasion/product editing and photo uploads are deferred
until the official admin identity and backend are connected. No fake admin mode is exposed.
`data/catalogue.json` currently demonstrates the internal schema; the Worker exposes only
an explicit public projection through GET /api/catalogue, without fulfilmentSource.

Catalogue size/finger/length/gram variants remain deferred. Personal bespoke jewellery
customisation is now a separate design studio, not a catalogue variant selector.
The old nonfunctional ring-size selector has been removed to avoid losing a selection
at checkout. The informational size guide remains.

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

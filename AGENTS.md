# Shubham Jewellers

- Work only on this new client project. Do not reuse LKJ's Supabase database, customer
  accounts, business terms, stock rules beyond the user's explicit no-stock instruction,
  or hosting identity.
- GitHub: https://github.com/laksh150806/Shubman-Jewellers, main. User authorized direct
  updates and wants iterative demos. Fetch before pushing, never force-push.
- Display name: Shubham Jewellers & Pearls, Tarnaka, Hyderabad. User confirmed the
  supplied SJ badge, +91 99599 35547 and the address opposite St. Ann’s High School
  Bus Stop, Tarnaka Main Road, Hyderabad 500017. Since 2001.
- Owner handles real jewellery listings/stock. Do not add stock counts or stock tracking.
- The first release is a frontend demo. Clearly distinguish sample designs and prices
  from actual shop inventory. Do not claim real bookings, payments or message delivery.
- Keep all demo personal information on-device. Never introduce fake login/admin roles.
- Retain the responsive ivory/gold design, navy SJ branding and original peacock-green
  imagery. GRT and Tanishq informed research; do not copy their brand assets or claims.
- Rates are automatic Hyderabad market references from Groww, not shop prices.
  Preserve source dates, IST checked time, outage labels and the five-minute cache.
- Edit public/ and worker/, then npm run build; dist/ is the generated Worker artifact.
- Latest agreed flow (30 October): customer-visible price breakdowns using published
  rates, fixed 8% wastage, zero making, ₹450/ct stones and 3% GST. Net weight required;
  gross grams and stone carats optional. Derive missing carats from (gross − net) × 5.
  Missing both optional weights means pending stone charges, never assumed zero.
  Checkout/payment integration remains a subsequent step. See current REQUIREMENTS.
- Internal per-jewel fulfilmentSource is hyderabad or bombay. Customers see only an
  estimate: 3–5 days for Hyderabad deliveries of store pieces, 10–15 for sourced pieces.
  Never expose the sourcing label as a customer category or introduce quantity counts.
- The two approved admin emails are lakshnagori1508@gmail.com and jinderkothari@gmail.com.
  Shubham's backend is dnhwtmhqqgnaxuaxwnux. Admin CRUD uses Supabase RLS, not client roles.
  Email OTP and Brevo SMTP have been configured and owner sign-in verified.
  Product options carry exact IDs and measurements into the enquiry shortlist.
  Bespoke design requests remain a separate WhatsApp consultation.
- Shipping is free from 10 g total order weight. Below 10 g a fee applies, but no fee
  has been supplied. Do not invent fees, tax treatment, payable totals or payment success.
- Read docs/REQUIREMENTS.md for the uncle's agreed requirements and pending setup.
- Preserve the current Sites audience: owner and uncle reviewer jinderkothari@gmail.com.
  Use save_site_version then deploy_site_version; do not reset this shared site to private.

- Photo uploads auto-read labelled measurements in-browser using self-hosted OCR. Fill only
  empty fields of the selected option, preserve manual values, and require the normal
  save/publish review. Never infer weights from jewellery appearance or bare item codes.

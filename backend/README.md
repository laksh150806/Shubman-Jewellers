# Shubham backend

Supabase project: dnhwtmhqqgnaxuaxwnux (Laksh Projects, Mumbai).
Created on the $0/month quoted project tier. Separate from LKJ.

Applied remote migration: shop_admin_allowlist. The SQL snapshot is in
admin-allowlist.sql. Only verified non-anonymous auth users whose current email
matches the private allowlist pass public.is_shop_admin(). Client roles cannot
change the allowlist. User-editable metadata is not used for authorization.

Approved admins: lakshnagori1508@gmail.com and jinderkothari@gmail.com.

Implemented by catalogue-platform.sql: protected products, sanitized public catalogue,
editable navigation taxonomy, shop policies and delivery fee, customer-owned profiles,
appointment requests, admin appointment/order updates, and admin-only photo uploads.
Product price components are recalculated by a database trigger. Clients cannot insert
orders or change paid amounts/payment state. A trusted payment-webhook integration must
be implemented before sales are enabled; no browser can create a paid order.

Front-end routes: #/admin, #/account, #/appointments, #/explore, #/policies.
No fake admin role or demo login is exposed. Admin pages require a verified Supabase
session and the real database permission check. Browser tests intercept requests only
in their isolated local test browser. verify-access.sql runs rollback-only database tests.

Still required before launch:
- Brevo SMTP in this project's Auth settings. Use the SMTP key only in Supabase.
- BOTH Confirm signup and Magic link email templates must include {{ .Token }}.
  The site uses email OTP verification, not a magic-link callback.
- Configure Auth Site URL and allowed redirect URLs for each actual deployment.
- Test real sign-in with both admin emails after SMTP activation.
- Shop-approved policy text, tax/price components and delivery fee configuration.
- Payment provider credentials and verified webhook integration, payment/refund tests.
- Gift voucher issuance/redemption and savings plans remain outside live commerce.

Admin uploads go to the public jewellery bucket. Do not upload private documents there.
Reference photographs in the bespoke design studio remain local; customers attach them
separately in WhatsApp. Uploaded product images removed from a design remain in Storage.
Current management lists cap at 500 products and 100 recent requests/orders. Catalogues
render 24 designs at a time; the public data fetch currently follows Supabase's default
maximum response size. Add server pagination before approaching that limit.

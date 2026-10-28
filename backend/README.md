# Shubham backend

Supabase project: dnhwtmhqqgnaxuaxwnux (Laksh Projects, Mumbai).
Created on the $0/month quoted project tier. Separate from LKJ.

Applied remote migration: shop_admin_allowlist. The SQL snapshot is in
admin-allowlist.sql. Only verified non-anonymous auth users whose current email
matches the private allowlist pass public.is_shop_admin(). Client roles cannot
change the allowlist. User-editable metadata is not used for authorization.

Approved admins: lakshnagori1508@gmail.com and jinderkothari@gmail.com.

Pending: configure Shubham's email sender or Google provider, connect frontend
sign-in, and implement protected catalogue/order/settings management. This
allowlist does not yet make the demo an operational admin dashboard.

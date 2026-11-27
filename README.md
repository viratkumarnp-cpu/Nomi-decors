# Steady Store

Custom storefront + admin dashboard for print-on-demand products fulfilled via Shopify + Qikink.

## Business Architecture

- E-commerce backend: Shopify
- Print-on-demand & fulfillment: Qikink (official Shopify app)
- Frontend: Custom storefront (Express/Vanilla JS in this repo; Next.js migration planned)
- Admin panel: Custom Steady Store admin dashboard

## How it works

1. Customer visits Steady Store.
2. Selects a POD product.
3. Adds product to cart.
4. Checks out through Shopify (redirect to Shopify official checkout).
5. Order is imported into Qikink.
6. Product mapping / order confirmation if required (Qikink dashboard).
7. Qikink prints and fulfills the order.
8. Tracking information syncs back to Shopify.
9. Customer can track their order.

## Environment

Set in `.env` (server-side only; never expose to frontend):

- `SESSION_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`
- `SHOPIFY_STORE_DOMAIN`
- `SHOPIFY_STOREFRONT_ACCESS_TOKEN`
- `SHOPIFY_ADMIN_ACCESS_TOKEN`
- `SHOPIFY_API_VERSION` (default 2024-10)
- `QIKINK_DASHBOARD_URL` (default https://www.qikink.com)
- Optional: `CLOUDINARY_*`, `TURSO_*`, `DB_PATH`

## Shopify Integration

- Storefront API is used for product display and cart/checkout.
- Admin GraphQL API is used server-side for product/order management.
- Checkout always redirects to Shopify's official checkout URL.

## Qikink Integration

Qikink is connected through its official Shopify application:
https://qikink.com/help/integrations/integrating-your-shopify-store/

Workflow:
1. Install official Qikink app on the Shopify store.
2. Connect Qikink seller account via official auth.
3. Create products in Qikink and push to Shopify.
4. Steady Store fetches resulting Shopify products.
5. Qikink SKUs and variant mappings are preserved.
6. Shopify orders sync into Qikink.
7. Fulfillment & tracking display from Shopify.
8. Tracking updates reflect on storefront where available.

Notes:
- Products are created in Qikink, not in Steady Store.
- Qikink orders may require product mapping and moving orders from On Hold to Live before production. Not every imported order automatically enters production.
- Use the Qikink dashboard for manual actions: https://www.qikink.com

## Admin Panel

Sections:
- Products: view Shopify products; edit descriptions, SEO, prices, visibility, featured, collections. SKU mappings must not be broken.
- Orders: Shopify order ID, customer, items/variants, payment status, order status, fulfillment status, tracking number/URL.
- POD & Fulfillment: Shopify connection status, Qikink instructions, product mapping status, fulfillment status, tracking, orders requiring attention, unmapped products.

## Security

- Shopify Admin tokens and Qikink credentials are server-side only.
- No undocumented Qikink endpoints are used.
- No fake Qikink connection is built.

## Run

```
npm install
npm start
```

Open http://localhost:3000 and admin at /adminpanel.
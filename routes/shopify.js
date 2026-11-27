const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const shopify = require('../config/shopify');

const router = express.Router();

// ---------- Public Storefront (Storefront API) ----------

router.get('/config', (_req, res) => {
  res.json({
    configured: shopify.isConfigured(),
    storeDomain: shopify.STORE_DOMAIN || null,
    apiVersion: shopify.API_VERSION
  });
});

const PRODUCTS_QUERY = `
  query Products($first: Int!) {
    products(first: $first) {
      edges {
        node {
          id
          title
          handle
          description
          descriptionHtml
          productType
          tags
          priceRange { minVariantPrice { amount currencyCode } }
          images(first: 6) { edges { node { url altText } } }
          variants(first: 20) { edges { node { id title price { amount currencyCode } availableForSale sku selectedOptions { name value } } } }
          collections(first: 5) { edges { node { id title handle } } }
        }
      }
    }
  }
`;

router.get('/products', async (req, res) => {
  try {
    const first = Math.min(parseInt(req.query.first || '50', 10) || 50, 100);
    const data = await shopify.storefrontQuery(PRODUCTS_QUERY, { first });
    const products = (data.products.edges || []).map(({ node }) => ({
      id: node.id,
      handle: node.handle,
      name: node.title,
      description: node.description,
      descriptionHtml: node.descriptionHtml,
      category: node.productType || (node.collections.edges[0] && node.collections.edges[0].node.title) || 'General',
      tags: node.tags || [],
      image: (node.images.edges[0] && node.images.edges[0].node.url) || '',
      images: node.images.edges.map(e => e.node.url),
      price: node.priceRange && node.priceRange.minVariantPrice ? Number(node.priceRange.minVariantPrice.amount) : 0,
      currency: node.priceRange && node.priceRange.minVariantPrice ? node.priceRange.minVariantPrice.currencyCode : 'INR',
      variants: node.variants.edges.map(v => ({
        id: v.node.id,
        title: v.node.title,
        price: v.node.price ? Number(v.node.price.amount) : 0,
        availableForSale: v.node.availableForSale,
        sku: v.node.sku,
        options: v.node.selectedOptions
      })),
      collections: node.collections.edges.map(c => ({ id: c.node.id, title: c.node.title, handle: c.node.handle }))
    }));
    res.json(products);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || 'Failed to load Shopify products' });
  }
});

router.get('/products/:handle', async (req, res) => {
  try {
    const query = `
      query Product($handle: String!) {
        productByHandle(handle: $handle) {
          id title handle description descriptionHtml productType tags
          priceRange { minVariantPrice { amount currencyCode } }
          images(first: 8) { edges { node { url altText } } }
          variants(first: 30) { edges { node { id title price { amount currencyCode } availableForSale sku selectedOptions { name value } } } }
          collections(first: 5) { edges { node { id title handle } } }
        }
      }
    `;
    const data = await shopify.storefrontQuery(query, { handle: req.params.handle });
    const node = data.productByHandle;
    if (!node) return res.status(404).json({ error: 'Not found' });
    res.json({
      id: node.id,
      handle: node.handle,
      name: node.title,
      description: node.description,
      descriptionHtml: node.descriptionHtml,
      category: node.productType || 'General',
      tags: node.tags || [],
      image: (node.images.edges[0] && node.images.edges[0].node.url) || '',
      images: node.images.edges.map(e => e.node.url),
      price: node.priceRange && node.priceRange.minVariantPrice ? Number(node.priceRange.minVariantPrice.amount) : 0,
      currency: node.priceRange && node.priceRange.minVariantPrice ? node.priceRange.minVariantPrice.currencyCode : 'INR',
      variants: node.variants.edges.map(v => ({
        id: v.node.id,
        title: v.node.title,
        price: v.node.price ? Number(v.node.price.amount) : 0,
        availableForSale: v.node.availableForSale,
        sku: v.node.sku,
        options: v.node.selectedOptions
      })),
      collections: node.collections.edges.map(c => ({ id: c.node.id, title: c.node.title, handle: c.node.handle }))
    });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to load product' });
  }
});

// Cart + checkout redirect to Shopify official checkout
router.post('/cart/checkout', async (req, res) => {
  try {
    const lines = Array.isArray(req.body.lines) ? req.body.lines : [];
    if (!lines.length) return res.status(400).json({ error: 'Cart is empty' });
    const mutation = `
      mutation CartCreate($input: CartInput!) {
        cartCreate(input: $input) {
          cart { id checkoutUrl }
          userErrors { field message }
        }
      }
    `;
    const input = {
      lines: lines.map(l => ({ merchandiseId: l.variantId, quantity: l.quantity || 1 }))
    };
    const data = await shopify.storefrontQuery(mutation, { input });
    const errors = data.cartCreate.userErrors || [];
    if (errors.length) return res.status(400).json({ error: errors.map(e => e.message).join(', ') });
    const cart = data.cartCreate.cart;
    res.json({ checkoutUrl: cart.checkoutUrl, cartId: cart.id });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Checkout failed' });
  }
});

// ---------- Admin (Admin GraphQL API, server-side only) ----------

router.get('/admin/products', requireAdmin, async (req, res) => {
  try {
    const first = Math.min(parseInt(req.query.first || '50', 10) || 50, 100);
    const query = `
      query Products($first: Int!) {
        products(first: $first) {
          edges {
            node {
              id
              title
              handle
              descriptionHtml
              status
              tags
              seo { title description }
              priceRangeV2 { minVariantPrice { amount currencyCode } }
              images(first: 4) { edges { node { url altText } } }
              variants(first: 20) { edges { node { id title sku price inventoryQuantity selectedOptions { name value } } } }
              collections(first: 10) { edges { node { id title handle } } }
            }
          }
        }
      }
    `;
    const data = await shopify.adminQuery(query, { first });
    const products = (data.products.edges || []).map(({ node }) => ({
      id: node.id,
      handle: node.handle,
      name: node.title,
      description: node.descriptionHtml || '',
      status: node.status,
      visible: node.status === 'ACTIVE',
      tags: node.tags || [],
      featured: (node.tags || []).includes('featured'),
      seoTitle: node.seo && node.seo.title,
      seoDescription: node.seo && node.seo.description,
      image: (node.images.edges[0] && node.images.edges[0].node.url) || '',
      images: node.images.edges.map(e => e.node.url),
      price: node.priceRangeV2 && node.priceRangeV2.minVariantPrice ? Number(node.priceRangeV2.minVariantPrice.amount) : 0,
      currency: node.priceRangeV2 && node.priceRangeV2.minVariantPrice ? node.priceRangeV2.minVariantPrice.currencyCode : 'INR',
      variants: node.variants.edges.map(v => ({
        id: v.node.id,
        title: v.node.title,
        sku: v.node.sku,
        price: v.node.price ? Number(v.node.price) : 0,
        inventoryQuantity: v.node.inventoryQuantity,
        options: v.node.selectedOptions
      })),
      collections: node.collections.edges.map(c => ({ id: c.node.id, title: c.node.title, handle: c.node.handle })),
      hasSkuMapping: (node.variants.edges || []).some(v => v.node.sku && String(v.node.sku).trim() !== '')
    }));
    res.json(products);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to load admin products' });
  }
});

router.put('/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const { name, description, price, seoTitle, seoDescription, visible, featured, collectionIds } = req.body || {};

    // Update product fields (title, descriptionHtml, seo, status, tags)
    const existingTags = Array.isArray(req.body.tags) ? req.body.tags : null;
    let tags = existingTags;
    if (tags === null) {
      // preserve featured tag based on featured flag when provided
      tags = undefined;
    }

    const mutation = `
      mutation ProductUpdate($input: ProductInput!) {
        productUpdate(input: $input) {
          product { id title handle status tags seo { title description } }
          userErrors { field message }
        }
      }
    `;
    const input = { id };
    if (name !== undefined) input.title = String(name).trim();
    if (description !== undefined) input.descriptionHtml = String(description);
    if (seoTitle !== undefined || seoDescription !== undefined) {
      input.seo = {};
      if (seoTitle !== undefined) input.seo.title = String(seoTitle);
      if (seoDescription !== undefined) input.seo.description = String(seoDescription);
    }
    if (visible !== undefined) input.status = (visible === true || visible === 'true' || visible === '1') ? 'ACTIVE' : 'DRAFT';
    if (featured !== undefined) {
      // fetch current tags to preserve others
      const q = `query P($id: ID!) { product(id: $id) { tags } }`;
      const d = await shopify.adminQuery(q, { id });
      const current = (d.product && d.product.tags) || [];
      const set = new Set(current);
      if (featured === true || featured === 'true' || featured === '1') set.add('featured');
      else set.delete('featured');
      input.tags = Array.from(set);
    }
    // collection handling not via productUpdate; done separately below if provided

    const data = await shopify.adminQuery(mutation, { input });
    const errors = data.productUpdate.userErrors || [];
    if (errors.length) return res.status(400).json({ error: errors.map(e => e.message).join(', ') });

    // Update price on first variant if provided (warn: price changes do not affect SKU mapping)
    if (price !== undefined && req.body.variantId) {
      const vm = `
        mutation VariantUpdate($input: ProductVariantInput!) {
          productVariantUpdate(input: $input) {
            productVariant { id price }
            userErrors { field message }
          }
        }
      `;
      const vdata = await shopify.adminQuery(vm, { input: { id: req.body.variantId, price: String(price) } });
      const verrs = vdata.productVariantUpdate.userErrors || [];
      if (verrs.length) return res.status(400).json({ error: verrs.map(e => e.message).join(', ') });
    }

    // Collection membership
    if (Array.isArray(collectionIds)) {
      // Add to specified collections
      for (const cid of collectionIds) {
        const cm = `
          mutation CollectionAddProducts($id: ID!, $productIds: [ID!]!) {
            collectionAddProductsV2(id: $id, productIds: $productIds) {
              product { id }
              userErrors { field message }
            }
          }
        `;
        await shopify.adminQuery(cm, { id: cid, productIds: [id] });
      }
    }

    res.json({ success: true, product: data.productUpdate.product });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to update product' });
  }
});

// Collections list
router.get('/admin/collections', requireAdmin, async (_req, res) => {
  try {
    const query = `
      query Collections($first: Int!) {
        collections(first: $first) {
          edges { node { id title handle productsCount { count } } }
        }
      }
    `;
    const data = await shopify.adminQuery(query, { first: 50 });
    res.json((data.collections.edges || []).map(e => ({
      id: e.node.id,
      title: e.node.title,
      handle: e.node.handle,
      productsCount: e.node.productsCount ? e.node.productsCount.count : 0
    })));
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to load collections' });
  }
});

// Orders
router.get('/admin/orders', requireAdmin, async (req, res) => {
  try {
    const first = Math.min(parseInt(req.query.first || '50', 10) || 50, 100);
    const query = `
      query Orders($first: Int!) {
        orders(first: $first, sortKey: CREATED_AT, reverse: true) {
          edges {
            node {
              id
              name
              createdAt
              displayFinancialStatus
              displayFulfillmentStatus
              totalPriceSet { shopMoney { amount currencyCode } }
              customer { firstName lastName email phone }
              shippingAddress { address1 city province zip country }
              lineItems(first: 20) {
                edges { node { title quantity sku variant { id title sku } originalUnitPriceSet { shopMoney { amount } } } }
              }
              fulfillments(first: 5) {
                trackingInfo { number url company }
                status
              }
            }
          }
        }
      }
    `;
    const data = await shopify.adminQuery(query, { first });
    const orders = (data.orders.edges || []).map(({ node }) => ({
      id: node.id,
      name: node.name,
      createdAt: node.createdAt,
      financialStatus: node.displayFinancialStatus,
      fulfillmentStatus: node.displayFulfillmentStatus,
      total: node.totalPriceSet && node.totalPriceSet.shopMoney ? Number(node.totalPriceSet.shopMoney.amount) : 0,
      currency: node.totalPriceSet && node.totalPriceSet.shopMoney ? node.totalPriceSet.shopMoney.currencyCode : 'INR',
      customer: node.customer ? {
        name: [node.customer.firstName, node.customer.lastName].filter(Boolean).join(' '),
        email: node.customer.email,
        phone: node.customer.phone
      } : null,
      shippingAddress: node.shippingAddress,
      lineItems: (node.lineItems.edges || []).map(l => ({
        title: l.node.title,
        quantity: l.node.quantity,
        sku: l.node.sku || (l.node.variant && l.node.variant.sku),
        variantId: l.node.variant && l.node.variant.id,
        variantTitle: l.node.variant && l.node.variant.title,
        price: l.node.originalUnitPriceSet && l.node.originalUnitPriceSet.shopMoney ? Number(l.node.originalUnitPriceSet.shopMoney.amount) : 0
      })),
      fulfillments: (node.fulfillments || []).map(f => ({
        status: f.status,
        tracking: (f.trackingInfo || []).map(t => ({ number: t.number, url: t.url, company: t.company }))
      })),
      trackingNumbers: (node.fulfillments || []).flatMap(f => (f.trackingInfo || []).map(t => t.number)).filter(Boolean),
      trackingUrls: (node.fulfillments || []).flatMap(f => (f.trackingInfo || []).map(t => t.url)).filter(Boolean)
    }));
    res.json(orders);
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to load orders' });
  }
});

// Qikink / POD status helpers (no fake Qikink API; Shopify is source of truth)
router.get('/admin/pod-status', requireAdmin, async (_req, res) => {
  try {
    let shopifyStatus = 'not_configured';
    let products = [];
    let orders = [];
    try {
      const pdata = await shopify.adminQuery(`{ products(first: 100) { edges { node { id title variants(first: 10) { edges { node { sku } } } } } } }`, {});
      products = (pdata.products.edges || []).map(e => e.node);
      shopifyStatus = 'connected';
    } catch (e) {
      shopifyStatus = 'error: ' + e.message;
    }
    try {
      const odata = await shopify.adminQuery(`{ orders(first: 50) { edges { node { id displayFulfillmentStatus displayFinancialStatus } } } }`, {});
      orders = (odata.orders.edges || []).map(e => e.node);
    } catch (e) {}

    const unmappedProducts = products.filter(p => !(p.variants.edges || []).some(v => v.node.sku && String(v.node.sku).trim() !== ''));
    const ordersRequiringAttention = orders.filter(o => o.displayFulfillmentStatus !== 'FULFILLED');

    res.json({
      shopify: {
        configured: shopify.isConfigured(),
        status: shopifyStatus,
        storeDomain: shopify.STORE_DOMAIN || null
      },
      qikink: {
        provider: 'Qikink',
        integration: 'Official Qikink Shopify app',
        dashboardUrl: process.env.QIKINK_DASHBOARD_URL || 'https://www.qikink.com',
        instructionsUrl: 'https://qikink.com/help/integrations/integrating-your-shopify-store/',
        note: 'Qikink is connected through the official Shopify app. Direct Qikink API access is not used. Check the Qikink dashboard for product mapping, order status (On Hold to Live), and production updates.'
      },
      summary: {
        totalProducts: products.length,
        unmappedProducts: unmappedProducts.length,
        totalOrders: orders.length,
        ordersRequiringAttention: ordersRequiringAttention.length
      },
      unmappedProducts: unmappedProducts.map(p => ({ id: p.id, title: p.title })),
      ordersRequiringAttention: ordersRequiringAttention.map(o => ({ id: o.id, fulfillmentStatus: o.displayFulfillmentStatus, financialStatus: o.displayFinancialStatus }))
    });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to load POD status' });
  }
});

module.exports = router;
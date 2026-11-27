// Server-side Shopify integration helpers.
// Secrets are read from environment variables only and never sent to the client.

const STORE_DOMAIN = (process.env.SHOPIFY_STORE_DOMAIN || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
const STOREFRONT_TOKEN = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN || '';
const ADMIN_TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN || '';
const API_VERSION = process.env.SHOPIFY_API_VERSION || '2024-10';

function isConfigured() {
  return Boolean(STORE_DOMAIN && (STOREFRONT_TOKEN || ADMIN_TOKEN));
}

function storefrontEndpoint() {
  return `https://${STORE_DOMAIN}/api/${API_VERSION}/graphql.json`;
}

function adminEndpoint() {
  return `https://${STORE_DOMAIN}/admin/api/${API_VERSION}/graphql.json`;
}

async function storefrontQuery(query, variables = {}) {
  if (!STORE_DOMAIN || !STOREFRONT_TOKEN) {
    throw new Error('Shopify Storefront API is not configured. Set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN.');
  }
  const res = await fetch(storefrontEndpoint(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': STOREFRONT_TOKEN
    },
    body: JSON.stringify({ query, variables })
  });
  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error('Shopify Storefront error: ' + JSON.stringify(json.errors || json));
  }
  return json.data;
}

async function adminQuery(query, variables = {}) {
  if (!STORE_DOMAIN || !ADMIN_TOKEN) {
    throw new Error('Shopify Admin API is not configured. Set SHOPIFY_STORE_DOMAIN and SHOPIFY_ADMIN_ACCESS_TOKEN.');
  }
  const res = await fetch(adminEndpoint(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': ADMIN_TOKEN
    },
    body: JSON.stringify({ query, variables })
  });
  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error('Shopify Admin error: ' + JSON.stringify(json.errors || json));
  }
  return json.data;
}

module.exports = {
  STORE_DOMAIN,
  API_VERSION,
  isConfigured,
  storefrontQuery,
  adminQuery
};
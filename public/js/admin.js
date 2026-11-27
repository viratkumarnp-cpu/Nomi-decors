const API = '/api/admin';
const SHOPIFY_API = '/api/shopify';
let products = [];
let orders = [];
let collections = [];
let editingId = null;

const el = (id) => document.getElementById(id);

async function checkAuth() {
  try {
    const r = await fetch(API + '/me', { credentials: 'include' });
    const d = await r.json();
    if (d.authenticated) {
      showAdmin(d.username);
      await new Promise(r => setTimeout(r, 300));
      await loadAll();
    } else {
      showLogin();
    }
  } catch {
    showLogin();
  }
}

function showLogin() {
  el('loginWrap').style.display = 'grid';
  el('adminWrap').classList.remove('show');
}
function showAdmin(username) {
  el('loginWrap').style.display = 'none';
  el('adminWrap').classList.add('show');
  el('adminUser').textContent = 'Signed in as ' + username;
}

el('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    const r = await fetch(API + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username: fd.get('username'), password: fd.get('password') })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'Login failed');
    showAdmin(d.username);
    await new Promise(r => setTimeout(r, 300));
    await loadAll();
  } catch (err) {
    el('loginErr').textContent = err.message;
  }
});

el('logoutBtn').addEventListener('click', async () => {
  await fetch(API + '/logout', { method: 'POST', credentials: 'include' });
  showLogin();
});

el('refreshBtn').addEventListener('click', loadAll);

async function loadAll() {
  try {
    await Promise.all([loadStats(), loadProducts(), loadOrders(), loadCollections(), loadPodStatus()]);
  } catch (e) {
    console.error('loadAll error', e);
  }
}

async function loadStats() {
  try {
    const r = await fetch(SHOPIFY_API + '/admin/products', { credentials: 'include' });
    if (!r.ok) throw new Error();
    const d = await r.json();
    el('stTotal').textContent = d.length;
    el('stVisible').textContent = d.filter(p => p.visible).length;
    el('stHidden').textContent = d.filter(p => !p.visible).length;
  } catch {}
}

async function loadProducts() {
  try {
    const r = await fetch(SHOPIFY_API + '/admin/products', { credentials: 'include' });
    if (!r.ok) throw new Error();
    products = await r.json();
    renderTable();
  } catch {
    products = [];
    renderTable();
  }
}

function renderTable() {
  const q = (el('adminSearch').value || '').toLowerCase();
  const list = products.filter(p => p.name.toLowerCase().includes(q));
  const tbody = el('productTableBody');
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#6b6b6b;padding:30px;">No products found.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(p => `
    <tr>
      <td><img class="thumb" src="${p.image || ''}" alt="" onerror="this.style.display='none'" /></td>
      <td>${escapeHtml(p.name)}</td>
      <td>${p.hasSkuMapping ? '<span class="badge on">Mapped</span>' : '<span class="badge off">Unmapped</span>'}</td>
      <td>₹${Number(p.price).toLocaleString('en-IN')}</td>
      <td>${p.visible ? '<span class="badge on">Visible</span>' : '<span class="badge off">Hidden</span>'}</td>
      <td>${p.featured ? '★' : ''}</td>
      <td class="actions">
        <button class="btn btn-outline btn-sm" data-edit="${escapeAttr(p.id)}">Edit</button>
      </td>
    </tr>
  `).join('');
  tbody.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => openEdit(b.dataset.edit)));
}

el('adminSearch').addEventListener('input', renderTable);

// Tabs
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.tab;
    ['products','orders','pod'].forEach(t => {
      const sec = document.getElementById('tab-' + t);
      if (sec) sec.style.display = (t === tab) ? '' : 'none';
    });
  });
});

// Modal
function openModal(title) {
  el('modalTitle').textContent = title;
  el('productModal').classList.add('open');
}
function closeModal() {
  el('productModal').classList.remove('open');
  editingId = null;
  el('productForm').reset();
}
el('closeModal').addEventListener('click', closeModal);
el('cancelModal').addEventListener('click', closeModal);

function openEdit(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  editingId = p.id;
  const f = el('productForm');
  f.querySelector('[name="id"]').value = p.id;
  f.querySelector('[name="variantId"]').value = (p.variants && p.variants[0]) ? p.variants[0].id : '';
  f.querySelector('[name="name"]').value = p.name;
  f.querySelector('[name="description"]').value = p.description || '';
  f.querySelector('[name="seoTitle"]').value = p.seoTitle || '';
  f.querySelector('[name="seoDescription"]').value = p.seoDescription || '';
  f.querySelector('[name="price"]').value = p.price;
  f.querySelector('[name="visible"]').checked = !!p.visible;
  f.querySelector('[name="featured"]').checked = !!p.featured;

  // variant select
  const vs = f.querySelector('[name="variantSelect"]');
  if (vs) {
    vs.innerHTML = (p.variants || []).map(v => `<option value="${escapeAttr(v.id)}" data-price="${v.price}" data-sku="${escapeAttr(v.sku || '')}">${escapeHtml(v.title)} — ₹${Number(v.price).toLocaleString('en-IN')} ${v.sku ? '(SKU: ' + escapeHtml(v.sku) + ')' : '(no SKU)'}</option>`).join('');
    vs.addEventListener('change', () => {
      const opt = vs.options[vs.selectedIndex];
      f.querySelector('[name="price"]').value = opt.dataset.price;
      f.querySelector('[name="variantId"]').value = vs.value;
    });
    if (p.variants && p.variants[0]) {
      f.querySelector('[name="variantId"]').value = p.variants[0].id;
    }
  }

  // collections
  const cw = el('collectionsWrap');
  if (cw) {
    const selected = new Set((p.collections || []).map(c => c.id));
    cw.innerHTML = collections.map(c => `
      <label style="font-size:13px;"><input type="checkbox" name="collectionIds" value="${escapeAttr(c.id)}" ${selected.has(c.id) ? 'checked' : ''} /> ${escapeHtml(c.title)}</label>
    `).join(' ');
  }

  // SKU warning
  const warn = el('skuWarning');
  if (warn) {
    if (!p.hasSkuMapping) {
      warn.textContent = 'Warning: This product has no Qikink SKU mapping. Editing is allowed, but do not change variants. Check Qikink dashboard.';
    } else {
      warn.textContent = 'Note: Keep variants/SKUs unchanged to avoid breaking Qikink fulfillment mapping.';
    }
  }

  openModal('Edit Product');
}

// Disable add product (created in Qikink)
const addBtn = el('addProductBtn');
if (addBtn) {
  addBtn.textContent = 'Products come from Qikink/Shopify';
  addBtn.disabled = true;
}

el('saveProductBtn').addEventListener('click', async () => {
  if (!editingId) {
    alert('Products are created in Qikink and synced to Shopify. Editing existing products only.');
    return;
  }
  const f = el('productForm');
  const fd = new FormData(f);
  const variantId = fd.get('variantId') || f.querySelector('[name="variantId"]').value;
  const collectionIds = Array.from(f.querySelectorAll('input[name="collectionIds"]:checked')).map(x => x.value);
  const payload = {
    name: fd.get('name'),
    description: fd.get('description') || '',
    seoTitle: fd.get('seoTitle') || '',
    seoDescription: fd.get('seoDescription') || '',
    price: fd.get('price'),
    variantId: variantId || undefined,
    visible: f.querySelector('[name="visible"]').checked,
    featured: f.querySelector('[name="featured"]').checked,
    collectionIds: collectionIds
  };

  // Confirm if editing a product with no SKU mapping
  const p = products.find(x => x.id === editingId);
  if (p && !p.hasSkuMapping) {
    if (!confirm('This product has no Qikink SKU mapping. Continue editing?')) return;
  }
  // Warn about variant/SKU
  if (!confirm('Saving will update Shopify product fields and price. Variants/SKUs will not be changed. Continue?')) return;

  try {
    const r = await fetch(SHOPIFY_API + '/admin/products/' + encodeURIComponent(editingId), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload)
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'Save failed');
    closeModal();
    await loadAll();
  } catch (err) {
    alert(err.message);
  }
});

async function deleteProduct(id) {
  alert('Deleting products must be done in Shopify/Qikink to preserve fulfillment mappings.');
}

// Orders
async function loadOrders() {
  try {
    const r = await fetch(SHOPIFY_API + '/admin/orders', { credentials: 'include' });
    if (!r.ok) throw new Error();
    orders = await r.json();
    renderOrders();
  } catch {
    orders = [];
    renderOrders();
  }
}

function renderOrders() {
  const tbody = el('orderTableBody');
  if (!tbody) return;
  if (!orders.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#6b6b6b;padding:30px;">No orders found.</td></tr>';
    return;
  }
  tbody.innerHTML = orders.map(o => `
    <tr>
      <td>${escapeHtml(o.name || o.id)}</td>
      <td>${escapeHtml((o.customer && o.customer.name) || '')}<br/><small>${escapeHtml((o.customer && o.customer.email) || '')}</small></td>
      <td>${(o.lineItems || []).map(l => escapeHtml(l.title) + ' x' + l.quantity + (l.sku ? ' (SKU: ' + escapeHtml(l.sku) + ')' : '')).join('<br/>')}</td>
      <td>${escapeHtml(o.financialStatus || '')}</td>
      <td>${escapeHtml(o.fulfillmentStatus || '')}</td>
      <td>${(o.trackingUrls || []).map(u => `<a href="${escapeAttr(u)}" target="_blank" rel="noopener">Track</a>`).join(' ') || (o.trackingNumbers || []).join(', ') || '-'}</td>
    </tr>
  `).join('');
}

// Collections
async function loadCollections() {
  try {
    const r = await fetch(SHOPIFY_API + '/admin/collections', { credentials: 'include' });
    if (!r.ok) throw new Error();
    collections = await r.json();
  } catch {
    collections = [];
  }
}

// POD status
async function loadPodStatus() {
  try {
    const r = await fetch(SHOPIFY_API + '/admin/pod-status', { credentials: 'include' });
    if (!r.ok) throw new Error();
    const d = await r.json();
    const container = el('podStatus');
    if (!container) return;
    container.innerHTML = `
      <div class="stats">
        <div class="stat"><div class="stat-label">Shopify Status</div><div class="stat-value" style="font-size:16px;">${escapeHtml(d.shopify.status)}</div></div>
        <div class="stat"><div class="stat-label">Store Domain</div><div class="stat-value" style="font-size:14px;">${escapeHtml(d.shopify.storeDomain || 'Not set')}</div></div>
        <div class="stat"><div class="stat-label">Products</div><div class="stat-value">${d.summary.totalProducts}</div></div>
        <div class="stat"><div class="stat-label">Unmapped Products</div><div class="stat-value">${d.summary.unmappedProducts}</div></div>
        <div class="stat"><div class="stat-label">Orders</div><div class="stat-value">${d.summary.totalOrders}</div></div>
        <div class="stat"><div class="stat-label">Orders Requiring Attention</div><div class="stat-value">${d.summary.ordersRequiringAttention}</div></div>
      </div>
      <h3>Qikink Integration</h3>
      <p>Provider: ${escapeHtml(d.qikink.provider)} — ${escapeHtml(d.qikink.integration)}</p>
      <p>${escapeHtml(d.qikink.note)}</p>
      <p><a href="${escapeAttr(d.qikink.instructionsUrl)}" target="_blank" rel="noopener">Qikink Shopify integration guide</a></p>
      <p><a href="${escapeAttr(d.qikink.dashboardUrl)}" target="_blank" rel="noopener">Open Qikink Dashboard</a></p>
      <h3>Unmapped Products (no SKU)</h3>
      <ul>${(d.unmappedProducts || []).map(p => `<li>${escapeHtml(p.title)} (${escapeHtml(p.id)})</li>`).join('') || '<li>None detected</li>'}</ul>
      <h3>Orders Requiring Attention</h3>
      <ul>${(d.ordersRequiringAttention || []).map(o => `<li>${escapeHtml(o.id)} — ${escapeHtml(o.fulfillmentStatus || '')} / ${escapeHtml(o.financialStatus || '')}</li>`).join('') || '<li>None</li>'}</ul>
      <p style="font-size:12px;color:#6b6b6b;">Direct Qikink status beyond Shopify is not available through this app. Check the Qikink dashboard for On Hold to Live transitions, production and tracking updates.</p>
    `;
  } catch (e) {
    const container = el('podStatus');
    if (container) container.textContent = 'Failed to load POD status';
  }
}

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function escapeAttr(s) {
  return escapeHtml(s);
}

checkAuth();
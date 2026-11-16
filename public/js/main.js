const API = '';
let products = [];
let categories = [];
let cart = loadCart();
let instagramUsername = 'nomidecors';

const el = (id) => document.getElementById(id);

function loadCart() {
  try { return JSON.parse(localStorage.getItem('nomi_cart') || '[]'); }
  catch { return []; }
}
function saveCart() { localStorage.setItem('nomi_cart', JSON.stringify(cart)); }

function money(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

async function init() {
  try {
    const [pRes, cRes, cfgRes] = await Promise.all([
      fetch(API + '/api/products'),
      fetch(API + '/api/products/categories'),
      fetch(API + '/api/config')
    ]);
    products = await pRes.json();
    categories = await cRes.json();
    const cfg = await cfgRes.json();
    instagramUsername = cfg.instagramUsername || instagramUsername;
  } catch (e) {
    console.error(e);
  }
  renderChips();
  renderProducts();
  updateCartUI();
  observeReveals();
  el('year').textContent = new Date().getFullYear();
}

function renderChips() {
  const wrap = el('categoryChips');
  const all = ['All', ...categories];
  wrap.innerHTML = all.map(c =>
    `<button class="chip ${c === 'All' ? 'active' : ''}" data-cat="${c}">${c}</button>`
  ).join('');
  wrap.querySelectorAll('.chip').forEach(b => {
    b.addEventListener('click', () => {
      wrap.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      renderProducts(b.dataset.cat, el('searchInput').value.trim());
    });
  });
}

function filterProducts(cat, q) {
  let list = products.slice();
  if (cat && cat !== 'All') list = list.filter(p => p.category === cat);
  if (q) {
    const lq = q.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(lq) || (p.description||'').toLowerCase().includes(lq));
  }
  return list;
}

function renderProducts(cat, q) {
  const activeChip = document.querySelector('.chip.active');
  const category = cat || (activeChip ? activeChip.dataset.cat : 'All');
  const query = q !== undefined ? q : el('searchInput').value.trim();
  const list = filterProducts(category, query);
  const grid = el('productGrid');
  grid.innerHTML = list.map(cardHtml).join('');
  attachCardEvents(grid);
  el('emptyState').style.display = list.length ? 'none' : 'block';
  observeCards(grid);
}

function cardHtml(p) {
  const img = p.image || '/placeholder.svg';
  return `
    <article class="product-card" data-id="${p.id}">
      <div class="product-media">
        <img src="${img}" alt="${escapeHtml(p.name)}" loading="lazy" />
      </div>
      <div class="product-body">
        <div class="product-cat">${escapeHtml(p.category)}</div>
        <h3 class="product-name">${escapeHtml(p.name)}</h3>
        <div class="product-row">
          <span class="product-price">${money(p.price)}</span>
          <button class="add-btn" data-add="${p.id}">Add to Cart</button>
        </div>
      </div>
    </article>`;
}

function attachCardEvents(root) {
  root.querySelectorAll('[data-add]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(Number(btn.dataset.add));
    });
  });
  root.querySelectorAll('.product-card').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-add]')) return;
      openDetail(Number(card.dataset.id));
    });
  });
}

let currentDetailId = null;
function openDetail(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  currentDetailId = id;
  el('detailName').textContent = p.name;
  el('detailCat').textContent = p.category;
  el('detailPrice').textContent = money(p.price);
  el('detailDesc').textContent = p.description || '';
  const imgs = (p.images && p.images.length) ? p.images : (p.image ? [p.image] : []);
  const gal = el('detailGallery');
  gal.innerHTML = imgs.map(src => `<img src="${src}" alt="${escapeHtml(p.name)}" />`).join('');
  el('detailModal').classList.add('open');
}
function closeDetail() { el('detailModal').classList.remove('open'); currentDetailId = null; }

const revealObserver = ('IntersectionObserver' in window) ? new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;

function observeCards(root) {
  if (!revealObserver) return;
  root.querySelectorAll('.product-card').forEach((card, i) => {
    card.classList.add('reveal');
    card.style.setProperty('--d', (i % 4) * 80 + 'ms');
    revealObserver.observe(card);
  });
}

function observeReveals() {
  if (!revealObserver) return;
  ['.hero-copy', '.section-head', '.brand-inner', '.site-footer .footer-inner'].forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function addToCart(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(x => x.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id: p.id, name: p.name, price: p.price, image: p.image, qty: 1 });
  saveCart();
  updateCartUI();
  openCart();
}

function updateCartUI() {
  const count = cart.reduce((a, b) => a + b.qty, 0);
  const badge = el('cartCount');
  badge.textContent = count;
  badge.classList.toggle('hidden', count === 0);
  renderCartItems();
}

function renderCartItems() {
  const wrap = el('cartItems');
  if (!cart.length) {
    wrap.innerHTML = '<div class="cart-empty">Your cart is empty.</div>';
    el('cartFoot').style.display = 'none';
    return;
  }
  el('cartFoot').style.display = 'block';
  wrap.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${escapeHtml(item.name)}" />
      <div>
        <h4 class="cart-item-name">${escapeHtml(item.name)}</h4>
        <div class="cart-item-price">${money(item.price)}</div>
        <div class="qty">
          <button data-dec="${item.id}">−</button>
          <span>${item.qty}</span>
          <button data-inc="${item.id}">+</button>
        </div>
        <button class="remove-btn" data-rem="${item.id}">Remove</button>
      </div>
    </div>
  `).join('');
  wrap.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => changeQty(Number(b.dataset.inc), 1)));
  wrap.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => changeQty(Number(b.dataset.dec), -1)));
  wrap.querySelectorAll('[data-rem]').forEach(b => b.addEventListener('click', () => removeItem(Number(b.dataset.rem))));
  const subtotal = cart.reduce((a, b) => a + b.price * b.qty, 0);
  const method = (el('paymentMethod') && el('paymentMethod').value) || 'cod';
  const codCharge = method === 'cod' ? 30 : 0;
  const total = subtotal + codCharge;
  el('subtotal').textContent = money(subtotal);
  el('codCharge').textContent = money(codCharge);
  el('total').textContent = money(total);
  const codRow = el('codRow');
  if (codRow) codRow.style.display = codCharge ? '' : 'none';
}

function changeQty(id, delta) {
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(x => x.id !== id);
  saveCart();
  updateCartUI();
}

function removeItem(id) {
  cart = cart.filter(x => x.id !== id);
  saveCart();
  updateCartUI();
}

function openCart() { el('cartDrawer').classList.add('open'); el('overlay').classList.add('open'); }
function closeCart() { el('cartDrawer').classList.remove('open'); el('overlay').classList.remove('open'); }

// Checkout
function openCheckout() {
  if (!cart.length) return;
  el('checkoutModal').classList.add('open');
  el('orderResult').style.display = 'none';
  el('checkoutForm').style.display = 'block';
  el('checkoutForm').reset();
}
function closeCheckout() { el('checkoutModal').classList.remove('open'); }

function generateMessage({ name, mobile, house, street, district, pincode, state }) {
  const lines = [];
  lines.push('Nomi Decors — Order Enquiry');
  lines.push('');
  lines.push('Items:');
  cart.forEach(item => {
    lines.push(`- ${item.name} x ${item.qty} — ${money(item.price)} each = ${money(item.price * item.qty)}`);
  });
  const subtotal = cart.reduce((a, b) => a + b.price * b.qty, 0);
  const method = (el('paymentMethod') && el('paymentMethod').value) || 'cod';
  const codCharge = method === 'cod' ? 30 : 0;
  const total = subtotal + codCharge;
  lines.push('');
  lines.push(`Payment Method: ${method === 'cod' ? 'Cash on Delivery (COD)' : 'Prepaid'}`);
  lines.push(`Subtotal: ${money(subtotal)}`);
  if (codCharge) lines.push(`COD Charge: ${money(codCharge)} (extra for Cash on Delivery)`);
  lines.push(`Total Amount: ${money(total)}`);
  lines.push('');
  lines.push('Customer Details:');
  lines.push(`Name: ${name}`);
  lines.push(`Mobile: ${mobile}`);
  lines.push('Address:');
  lines.push(`House No: ${house}`);
  lines.push(`Street: ${street}`);
  lines.push(`District: ${district}`);
  lines.push(`Pin Code: ${pincode}`);
  lines.push(`State: ${state}`);
  lines.push('');
  lines.push('Please confirm availability and delivery. Thank you!');
  return lines.join('\n');
}

// Events
function runInit() { setTimeout(init, 0); }
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runInit);
} else {
  runInit();
}

el('cartBtn').addEventListener('click', openCart);
el('closeCart').addEventListener('click', closeCart);
el('overlay').addEventListener('click', closeCart);
el('checkoutBtn').addEventListener('click', openCheckout);
el('closeCheckout').addEventListener('click', closeCheckout);
el('closeDetail').addEventListener('click', closeDetail);
el('howToOrderBtn').addEventListener('click', () => el('howToOrderModal').classList.add('open'));
el('closeHowToOrder').addEventListener('click', () => el('howToOrderModal').classList.remove('open'));
el('detailAddBtn').addEventListener('click', () => {
  if (currentDetailId) { addToCart(currentDetailId); closeDetail(); }
});

el('searchInput').addEventListener('input', (e) => {
  const active = document.querySelector('.chip.active');
  renderProducts(active ? active.dataset.cat : 'All', e.target.value.trim());
});

el('checkoutForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = {
    name: fd.get('name').trim(),
    mobile: fd.get('mobile').trim(),
    house: fd.get('house').trim(),
    street: fd.get('street').trim(),
    district: fd.get('district').trim(),
    pincode: fd.get('pincode').trim(),
    state: fd.get('state').trim()
  };
  if (!data.name || !data.mobile || !data.house || !data.street || !data.district || !data.pincode || !data.state) return;
  const msg = generateMessage(data);
  el('orderMsg').value = msg;
  el('checkoutForm').style.display = 'none';
  el('orderResult').style.display = 'block';
});

el('copyBtn').addEventListener('click', async () => {
  const ta = el('orderMsg');
  try {
    await navigator.clipboard.writeText(ta.value);
    el('copyBtn').textContent = 'Copied!';
    setTimeout(() => el('copyBtn').textContent = 'Copy Order Message', 1800);
  } catch {
    ta.select();
    document.execCommand('copy');
  }
});

el('igBtn').addEventListener('click', () => {
  const url = `https://ig.me/m/${instagramUsername}`;
  window.open(url, '_blank', 'noopener');
});

// Cursor glow
(function() {
  const glow = document.getElementById('cursorGlow');
  if (!glow) return;
  let active = false;
  window.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
    if (!active) { glow.classList.add('active'); active = true; }
  });
  window.addEventListener('mouseleave', () => { glow.classList.remove('active'); active = false; });
})();

// Payment method change recalculates totals
const pmSel = el('paymentMethod');
if (pmSel) pmSel.addEventListener('change', renderCartItems);

// Copy phone number
document.querySelectorAll('.copy-phone').forEach(btn => {
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); }
    catch {
      const ta = document.createElement('textarea');
      ta.value = btn.dataset.copy; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    const original = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = original; }, 1500);
  });
});

// smooth scroll for nav
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    const t = document.getElementById(id);
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); }
  });
});
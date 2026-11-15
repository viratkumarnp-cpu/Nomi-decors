const API = '/api/admin';
let products = [];
let editingId = null;

const el = (id) => document.getElementById(id);

async function checkAuth() {
  try {
    const r = await fetch(API + '/me', { credentials: 'include' });
    const d = await r.json();
    if (d.authenticated) {
      showAdmin(d.username);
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

// Login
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
  await Promise.all([loadStats(), loadProducts()]);
}

async function loadStats() {
  try {
    const r = await fetch(API + '/stats', { credentials: 'include' });
    if (!r.ok) throw new Error();
    const d = await r.json();
    el('stTotal').textContent = d.total;
    el('stVisible').textContent = d.visible;
    el('stHidden').textContent = d.hidden;
  } catch {}
}

async function loadProducts() {
  try {
    const r = await fetch(API + '/products', { credentials: 'include' });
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
  const list = products.filter(p => p.name.toLowerCase().includes(q) || (p.category||'').toLowerCase().includes(q));
  const tbody = el('productTableBody');
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#6b6b6b;padding:30px;">No products found.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(p => `
    <tr>
      <td><img class="thumb" src="${p.image || ''}" alt="" onerror="this.style.display='none'" /></td>
      <td>${escapeHtml(p.name)}</td>
      <td>${escapeHtml(p.category)}</td>
      <td>₹${Number(p.price).toLocaleString('en-IN')}</td>
      <td>${p.stock}</td>
      <td>${p.visible ? '<span class="badge on">Visible</span>' : '<span class="badge off">Hidden</span>'}</td>
      <td class="actions">
        <button class="btn btn-outline btn-sm" data-edit="${p.id}">Edit</button>
        <button class="btn btn-danger btn-sm" data-del="${p.id}">Delete</button>
      </td>
    </tr>
  `).join('');
  tbody.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => openEdit(Number(b.dataset.edit))));
  tbody.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => deleteProduct(Number(b.dataset.del))));
}

el('adminSearch').addEventListener('input', renderTable);

// Modal
function openModal(title) {
  el('modalTitle').textContent = title;
  el('productModal').classList.add('open');
}
function closeModal() {
  el('productModal').classList.remove('open');
  editingId = null;
  el('productForm').reset();
  el('imgPreviewWrap').innerHTML = '';
}
el('closeModal').addEventListener('click', closeModal);
el('cancelModal').addEventListener('click', closeModal);

el('addProductBtn').addEventListener('click', () => {
  editingId = null;
  el('productForm').reset();
  el('productForm').querySelector('[name="visible"]').checked = true;
  el('productForm').querySelector('[name="stock"]').value = 0;
  openModal('Add Product');
});

function openEdit(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  editingId = id;
  const f = el('productForm');
  f.querySelector('[name="id"]').value = p.id;
  f.querySelector('[name="name"]').value = p.name;
  f.querySelector('[name="description"]').value = p.description || '';
  f.querySelector('[name="price"]').value = p.price;
  f.querySelector('[name="category"]').value = p.category || '';
  f.querySelector('[name="stock"]').value = p.stock;
  f.querySelector('[name="image"]').value = p.image || '';
  f.querySelector('[name="visible"]').checked = !!p.visible;
  const wrap = el('imgPreviewWrap');
  wrap.innerHTML = '';
  (p.images || (p.image ? [p.image] : [])).forEach(src => {
    const img = document.createElement('img');
    img.className = 'preview-img';
    img.style.width = '80px';
    img.style.height = '80px';
    img.src = src;
    wrap.appendChild(img);
  });
  openModal('Edit Product');
}

// Image preview
el('productForm').querySelector('[name="imageFile"]').addEventListener('change', (e) => {
  const wrap = el('imgPreviewWrap');
  wrap.innerHTML = '';
  for (const file of e.target.files) {
    const img = document.createElement('img');
    img.className = 'preview-img';
    img.style.width = '80px';
    img.style.height = '80px';
    img.src = URL.createObjectURL(file);
    wrap.appendChild(img);
  }
});

el('saveProductBtn').addEventListener('click', async () => {
  const f = el('productForm');
  const fd = new FormData(f);
  // build payload
  const body = new FormData();
  body.append('name', fd.get('name'));
  body.append('description', fd.get('description') || '');
  body.append('price', fd.get('price'));
  body.append('category', fd.get('category') || 'General');
  body.append('stock', fd.get('stock') || 0);
  body.append('image', fd.get('image') || '');
  body.append('featured', 'false');
  body.append('visible', f.querySelector('[name="visible"]').checked ? 'true' : 'false');
  const fileInput = f.querySelector('[name="imageFile"]');
  if (fileInput.files.length) body.append('image', fileInput.files[0]);

  // Note: multer expects field name 'image' for file; but we also pass image url in 'image'. Conflict.
  // Resolve: if file chosen, send file under 'image' and don't send url. We already appended url under 'image' (text).
  // Need separate handling. Rebuild cleanly:
  const clean = new FormData();
  clean.append('name', fd.get('name'));
  clean.append('description', fd.get('description') || '');
  clean.append('price', fd.get('price'));
  clean.append('category', fd.get('category') || 'General');
  clean.append('stock', fd.get('stock') || 0);
  clean.append('featured', 'false');
  clean.append('visible', f.querySelector('[name="visible"]').checked ? 'true' : 'false');
  if (fileInput.files.length) {
    for (const f of fileInput.files) clean.append('images', f);
  } else {
    clean.append('image', fd.get('image') || '');
  }

  try {
    let url = API + '/products';
    let method = 'POST';
    if (editingId) { url = API + '/products/' + editingId; method = 'PUT'; }
    const r = await fetch(url, { method, body: clean, credentials: 'include' });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'Save failed');
    closeModal();
    await loadAll();
  } catch (err) {
    alert(err.message);
  }
});

async function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  try {
    const r = await fetch(API + '/products/' + id, { method: 'DELETE', credentials: 'include' });
    if (!r.ok) throw new Error();
    await loadAll();
  } catch {
    alert('Delete failed');
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

checkAuth();
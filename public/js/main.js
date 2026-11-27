const API = '';

// India states and districts
const INDIA = {
  "Andhra Pradesh": ["Anantapur","Chittoor","East Godavari","Guntur","Kadapa","Krishna","Kurnool","Prakasam","Nellore","Srikakulam","Visakhapatnam","Vizianagaram","West Godavari","Alluri Sitharama Raju","Annamayya","Bapatla","Eluru","Kakinada","Konaseema","Nandyal","NTR","Palnadu","Parvathipuram Manyam","Sri Sathya Sai","Tirupati"],
  "Arunachal Pradesh": ["Anjaw","Changlang","Dibang Valley","East Kameng","East Siang","Kamle","Kra Daadi","Kurung Kumey","Lepa Rada","Lohit","Longding","Lower Dibang Valley","Lower Siang","Lower Subansiri","Namsai","Pakke Kessang","Papum Pare","Shi Yomi","Siang","Tawang","Tirap","Upper Siang","Upper Subansiri","West Kameng","West Siang"],
  "Assam": ["Baksa","Barpeta","Biswanath","Bongaigaon","Cachar","Charaideo","Chirang","Darrang","Dhemaji","Dhubri","Dibrugarh","Dima Hasao","Goalpara","Golaghat","Hailakandi","Hojai","Jorhat","Kamrup","Kamrup Metropolitan","Karbi Anglong","Karimganj","Kokrajhar","Lakhimpur","Majuli","Morigaon","Nagaon","Nalbari","Sivasagar","Sonitpur","South Salmara-Mankachar","Tamulpur","Tinsukia","Udalguri","West Karbi Anglong"],
  "Bihar": ["Araria","Arwal","Aurangabad","Banka","Begusarai","Bhagalpur","Bhojpur","Buxar","Darbhanga","East Champaran","Gaya","Gopalganj","Jamui","Jehanabad","Kaimur","Katihar","Khagaria","Kishanganj","Lakhisarai","Madhepura","Madhubani","Munger","Muzaffarpur","Nalanda","Nawada","Patna","Purnia","Rohtas","Saharsa","Samastipur","Saran","Sheikhpura","Sheohar","Sitamarhi","Siwan","Supaul","Vaishali","West Champaran"],
  "Chhattisgarh": ["Balod","Baloda Bazar","Balrampur","Bastar","Bemetara","Bijapur","Bilaspur","Dantewada","Dhamtari","Durg","Gariaband","Gaurela-Pendra-Marwahi","Janjgir-Champa","Jashpur","Kabirdham","Kanker","Kondagaon","Korba","Koriya","Mahasamund","Mungeli","Narayanpur","Raigarh","Raipur","Rajnandgaon","Sukma","Surajpur","Surguja"],
  "Goa": ["North Goa","South Goa"],
  "Gujarat": ["Ahmedabad","Amreli","Anand","Aravalli","Banaskantha","Bharuch","Bhavnagar","Botad","Chhota Udaipur","Dahod","Dang","Devbhoomi Dwarka","Gandhinagar","Gir Somnath","Jamnagar","Junagadh","Kheda","Kutch","Mahisagar","Mehsana","Morbi","Narmada","Navsari","Panchmahal","Patan","Porbandar","Rajkot","Sabarkantha","Surat","Surendranagar","Tapi","Vadodara","Valsad"],
  "Haryana": ["Ambala","Bhiwani","Charkhi Dadri","Faridabad","Fatehabad","Gurugram","Hisar","Jhajjar","Jind","Kaithal","Karnal","Kurukshetra","Mahendragarh","Nuh","Palwal","Panchkula","Panipat","Rewari","Rohtak","Sirsa","Sonipat","Yamunanagar"],
  "Himachal Pradesh": ["Bilaspur","Chamba","Hamirpur","Kangra","Kinnaur","Kullu","Lahaul and Spiti","Mandi","Shimla","Sirmaur","Solan","Una"],
  "Jharkhand": ["Bokaro","Chatra","Deoghar","Dhanbad","Dumka","East Singhbhum","Garhwa","Giridih","Godda","Gumla","Hazaribagh","Jamtara","Khunti","Koderma","Latehar","Lohardaga","Pakur","Palamu","Ramgarh","Ranchi","Sahebganj","Seraikela Kharsawan","Simdega","West Singhbhum"],
  "Karnataka": ["Bagalkot","Ballari","Belagavi","Bengaluru Rural","Bengaluru Urban","Bidar","Chamarajanagar","Chikballapur","Chikkamagaluru","Chitradurga","Dakshina Kannada","Davanagere","Dharwad","Gadag","Hassan","Haveri","Kalaburagi","Kodagu","Kolar","Koppal","Mandya","Mysuru","Raichur","Ramanagara","Shivamogga","Tumakuru","Udupi","Uttara Kannada","Vijayanagara","Vijayapura","Yadgir"],
  "Kerala": ["Alappuzha","Ernakulam","Idukki","Kannur","Kasaragod","Kollam","Kottayam","Kozhikode","Malappuram","Palakkad","Pathanamthitta","Thiruvananthapuram","Thrissur","Wayanad"],
  "Madhya Pradesh": ["Agar Malwa","Alirajpur","Anuppur","Ashoknagar","Balaghat","Barwani","Betul","Bhind","Bhopal","Burhanpur","Chhatarpur","Chhindwara","Damoh","Datia","Dewas","Dhar","Dindori","Guna","Gwalior","Harda","Hoshangabad","Indore","Jabalpur","Jhabua","Katni","Khandwa","Khargone","Mandla","Mandsaur","Morena","Narsinghpur","Neemuch","Niwari","Panna","Raisen","Rajgarh","Ratlam","Rewa","Sagar","Satna","Sehore","Seoni","Shahdol","Shajapur","Sheopur","Shivpuri","Sidhi","Singrauli","Tikamgarh","Ujjain","Umaria","Vidisha"],
  "Maharashtra": ["Ahmednagar","Akola","Amravati","Aurangabad","Beed","Bhandara","Buldhana","Chandrapur","Dhule","Gadchiroli","Gondia","Hingoli","Jalgaon","Jalna","Kolhapur","Latur","Mumbai City","Mumbai Suburban","Nagpur","Nanded","Nandurbar","Nashik","Osmanabad","Palghar","Parbhani","Pune","Raigad","Ratnagiri","Sangli","Satara","Sindhudurg","Solapur","Thane","Wardha","Washim","Yavatmal"],
  "Manipur": ["Bishnupur","Chandel","Churachandpur","Imphal East","Imphal West","Jiribam","Kakching","Kamjong","Kangpokpi","Noney","Pherzawl","Senapati","Tamenglong","Tengnoupal","Thoubal","Ukhrul"],
  "Meghalaya": ["East Garo Hills","East Jaintia Hills","East Khasi Hills","North Garo Hills","Ri Bhoi","South Garo Hills","South West Garo Hills","South West Khasi Hills","West Garo Hills","West Jaintia Hills","West Khasi Hills"],
  "Mizoram": ["Aizawl","Champhai","Hnahthial","Khawzawl","Kolasib","Lawngtlai","Lunglei","Mamit","Saitual","Serchhip","Siaha"],
  "Nagaland": ["Chumoukedima","Dimapur","Kiphire","Kohima","Longleng","Mokokchung","Mon","Niuland","Noklak","Peren","Phek","Shamator","Tseminyu","Tuensang","Wokha","Zunheboto"],
  "Odisha": ["Angul","Balangir","Balasore","Bargarh","Bhadrak","Boudh","Cuttack","Deogarh","Dhenkanal","Gajapati","Ganjam","Jagatsinghpur","Jajpur","Jharsuguda","Kalahandi","Kandhamal","Kendrapara","Kendujhar","Khordha","Koraput","Malkangiri","Mayurbhanj","Nabarangpur","Nayagarh","Nuapada","Puri","Rayagada","Sambalpur","Subarnapur","Sundargarh"],
  "Punjab": ["Amritsar","Barnala","Bathinda","Faridkot","Fatehgarh Sahib","Fazilka","Ferozepur","Gurdaspur","Hoshiarpur","Jalandhar","Kapurthala","Ludhiana","Mansa","Moga","Mohali","Muktsar","Nawanshahr","Pathankot","Patiala","Rupnagar","Sangrur","Shaheed Bhagat Singh Nagar","Tarn Taran"],
  "Rajasthan": ["Ajmer","Alwar","Banswara","Baran","Barmer","Bharatpur","Bhilwara","Bikaner","Bundi","Chittorgarh","Churu","Dausa","Dholpur","Dungarpur","Hanumangarh","Jaipur","Jaisalmer","Jalore","Jhalawar","Jhunjhunu","Jodhpur","Karauli","Kota","Nagaur","Pali","Pratapgarh","Rajsamand","Sawai Madhopur","Sikar","Sirohi","Sri Ganganagar","Tonk","Udaipur"],
  "Sikkim": ["East Sikkim","North Sikkim","South Sikkim","West Sikkim"],
  "Tamil Nadu": ["Ariyalur","Chengalpattu","Chennai","Coimbatore","Cuddalore","Dharmapuri","Dindigul","Erode","Kallakurichi","Kanchipuram","Kanyakumari","Karur","Krishnagiri","Madurai","Mayiladuthurai","Nagapattinam","Namakkal","Nilgiris","Perambalur","Pudukkottai","Ramanathapuram","Ranipet","Salem","Sivaganga","Tenkasi","Thanjavur","Theni","Thoothukudi","Tiruchirappalli","Tirunelveli","Tirupathur","Tiruppur","Tiruvallur","Tiruvannamalai","Tiruvarur","Vellore","Viluppuram","Virudhunagar"],
  "Telangana": ["Adilabad","Bhadradri Kothagudem","Hanamkonda","Hyderabad","Jagtial","Jangaon","Jayashankar Bhupalpally","Jogulamba Gadwal","Kamareddy","Karimnagar","Khammam","Komaram Bheem","Mahabubabad","Mahabubnagar","Mancherial","Medak","Medchal-Malkajgiri","Mulugu","Nagarkurnool","Nalgonda","Narayanpet","Nirmal","Nizamabad","Peddapalli","Rajanna Sircilla","Rangareddy","Sangareddy","Siddipet","Suryapet","Vikarabad","Wanaparthy","Warangal","Yadadri Bhuvanagiri"],
  "Tripura": ["Dhalai","Gomati","Khowai","North Tripura","Sepahijala","South Tripura","Unakoti","West Tripura"],
  "Uttar Pradesh": ["Agra","Aligarh","Ambedkar Nagar","Amethi","Amroha","Auraiya","Ayodhya","Azamgarh","Baghpat","Bahraich","Ballia","Balrampur","Banda","Barabanki","Bareilly","Basti","Bhadohi","Bijnor","Budaun","Bulandshahr","Chandauli","Chitrakoot","Deoria","Etah","Etawah","Farrukhabad","Fatehpur","Firozabad","Gautam Buddha Nagar","Ghaziabad","Ghazipur","Gonda","Gorakhpur","Hamirpur","Hapur","Hardoi","Hathras","Jalaun","Jaunpur","Jhansi","Kannauj","Kanpur Dehat","Kanpur Nagar","Kasganj","Kaushambi","Kheri","Kushinagar","Lalitpur","Lucknow","Maharajganj","Mahoba","Mainpuri","Mathura","Mau","Meerut","Mirzapur","Moradabad","Muzaffarnagar","Pilibhit","Pratapgarh","Prayagraj","Raebareli","Rampur","Saharanpur","Sambhal","Sant Kabir Nagar","Shahjahanpur","Shamli","Shravasti","Siddharthnagar","Sitapur","Sonbhadra","Sultanpur","Unnao","Varanasi"],
  "Uttarakhand": ["Almora","Bageshwar","Chamoli","Champawat","Dehradun","Haridwar","Nainital","Pauri Garhwal","Pithoragarh","Rudraprayag","Tehri Garhwal","Udham Singh Nagar","Uttarkashi"],
  "West Bengal": ["Alipurduar","Bankura","Birbhum","Cooch Behar","Dakshin Dinajpur","Darjeeling","Hooghly","Howrah","Jalpaiguri","Jhargram","Kalimpong","Kolkata","Malda","Murshidabad","Nadia","North 24 Parganas","Paschim Bardhaman","Paschim Medinipur","Purba Bardhaman","Purba Medinipur","Purulia","South 24 Parganas","Uttar Dinajpur"],
  "Delhi": ["Central Delhi","East Delhi","New Delhi","North Delhi","North East Delhi","North West Delhi","Shahdara","South Delhi","South East Delhi","South West Delhi","West Delhi"],
  "Jammu and Kashmir": ["Anantnag","Bandipora","Baramulla","Budgam","Doda","Ganderbal","Jammu","Kathua","Kishtwar","Kulgam","Kupwara","Poonch","Pulwama","Rajouri","Ramban","Reasi","Samba","Shopian","Srinagar","Udhampur"],
  "Ladakh": ["Kargil","Leh"],
  "Chandigarh": ["Chandigarh"],
  "Puducherry": ["Karaikal","Mahe","Puducherry","Yanam"],
  "Andaman and Nicobar Islands": ["Nicobar","North and Middle Andaman","South Andaman"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli","Daman","Diu"],
  "Lakshadweep": ["Lakshadweep"]
};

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
// Upscale/optimize Cloudinary images for display
function imgUrl(src) {
  if (!src) return src;
  if (src.includes('res.cloudinary.com') && src.includes('/upload/')) {
    return src.replace('/upload/', '/upload/w_1400,c_scale,q_auto,f_auto/');
  }
  return src;
}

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
    console.error('init error:', e);
  }
  renderChips();
  renderProducts();

  // Handle direct product link: /product/ID
  const pathParts = window.location.pathname.split('/');
  if (pathParts.includes('product') && pathParts.length > 2) {
    const id = parseInt(pathParts[pathParts.indexOf('product') + 1]);
    if (id) {
        const product = products.find(x => x.id === id);
        if (product) {
          setTimeout(() => openDetail(String(id)), 0);
        }
    }
  }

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
  // Re-trigger Google Translate for dynamically loaded content
  const combo = document.querySelector('.goog-te-combo');
  if (combo && combo.value && combo.value !== 'en') {
    const v = combo.value;
    combo.value = '';
    combo.dispatchEvent(new Event('change'));
    setTimeout(() => { combo.value = v; combo.dispatchEvent(new Event('change')); }, 50);
  }
}

function cardHtml(p) {
  const img = imgUrl(p.image || '/placeholder.svg');
  return `
    <article class="product-card" data-id="${p.id}">
      <div class="product-media">
        <button class="share-btn" data-share="${p.id}" aria-label="Share product" title="Share">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>
        </button>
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

async function shareProduct(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const url = window.location.origin + '/product/' + id;
  const text = `Check out: ${p.name} - ${money(p.price)} on Nomi Decors`;
  if (navigator.share) {
    try { await navigator.share({ title: p.name, text, url }); showToast('Shared!'); return; } catch (e) {}
  }
  let ok = false;
  try { await navigator.clipboard.writeText(url); ok = true; }
  catch {
    const tmp = document.createElement('textarea');
    tmp.value = url; tmp.style.position = 'fixed'; tmp.style.top = '-9999px';
    document.body.appendChild(tmp); tmp.select();
    try { document.execCommand('copy'); ok = true; } catch (e) {}
    tmp.remove();
  }
  if (ok) showToast('Link Copied!');
  else showToast('Share not supported');
}

function attachCardEvents(root) {
  root.querySelectorAll('[data-add]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(Number(btn.dataset.add));
    });
  });
  root.querySelectorAll('[data-share]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      shareProduct(Number(btn.dataset.share));
    });
  });
  root.querySelectorAll('.product-card').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-add]'), e.target.closest('[data-share]')) return;
      openDetail(card.dataset.id);
    });
  });
}

let currentDetailId = null;
function openDetail(id, skipPush = false) {
  const p = products.find(x => String(x.id) === String(id));
  if (!p) return;
  currentDetailId = id;
  if (!skipPush) history.pushState({ productId: id }, '', `/product/${id}`);
  el('detailName').textContent = p.name;
  el('detailCat').textContent = p.category;
  el('detailPrice').textContent = money(p.price);
  el('detailDesc').textContent = p.description || '';
  const imgs = (p.images && p.images.length) ? p.images : (p.image ? [p.image] : []);
  const gal = el('detailGallery');
  gal.innerHTML = imgs.map(src => `<img src="${imgUrl(src)}" alt="${escapeHtml(p.name)}" />`).join('');
  el('detailModal').classList.add('open');
}
function closeDetail(skipPush = false) {
  el('detailModal').classList.remove('open');
  currentDetailId = null;
  if (!skipPush && window.location.pathname !== '/') history.pushState({}, '', '/');
}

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
  const variantId = (p.variants && p.variants[0]) ? p.variants[0].id : null;
  const existing = cart.find(x => x.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id: p.id, variantId, name: p.name, price: p.price, image: p.image, qty: 1 });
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
      <img src="${imgUrl(item.image)}" alt="${escapeHtml(item.name)}" />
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
  wrap.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => changeQty(b.dataset.inc, 1)));
  wrap.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => changeQty(b.dataset.dec, -1)));
  wrap.querySelectorAll('[data-rem]').forEach(b => b.addEventListener('click', () => removeItem(b.dataset.rem)));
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
// Run init immediately since script is at end of body
init();

el('cartBtn').addEventListener('click', openCart);
el('closeCart').addEventListener('click', closeCart);
el('overlay').addEventListener('click', closeCart);
el('checkoutBtn').addEventListener('click', openCheckout);
const clearCartBtn = el('clearCartBtn');
if (clearCartBtn) clearCartBtn.addEventListener('click', () => {
  if (!confirm('Clear all items from cart?')) return;
  cart = [];
  saveCart();
  updateCartUI();
});
el('closeCheckout').addEventListener('click', closeCheckout);
el('closeDetail').addEventListener('click', () => closeDetail(true));
el('howToOrderBtn').addEventListener('click', () => el('howToOrderModal').classList.add('open'));
el('closeHowToOrder').addEventListener('click', () => el('howToOrderModal').classList.remove('open'));
// Close modals on outside click
['checkoutModal', 'detailModal', 'howToOrderModal'].forEach(id => {
  const m = el(id);
  if (!m) return;
  m.addEventListener('click', (e) => {
    if (e.target === m) m.classList.remove('open');
  });
});
el('detailAddBtn').addEventListener('click', () => {
  if (currentDetailId) { addToCart(currentDetailId); closeDetail(false); }
});
el('detailShareBtn').addEventListener('click', async () => {
  const p = products.find(x => x.id === currentDetailId);
  if (!p) return;
  const url = window.location.origin + '/product/' + p.id;
  const text = `Check out: ${p.name} - ${money(p.price)} on Nomi Decors`;
  if (navigator.share) {
    try { await navigator.share({ title: p.name, text, url }); showToast('Shared!'); return; } catch (e) {}
  }
  // fallback: copy link
  try { await navigator.clipboard.writeText(url); showToast('Link Copied!'); }
  catch { showToast('Share not supported'); }
});
el('detailCopyLinkBtn').addEventListener('click', async () => {
  const p = products.find(x => x.id === currentDetailId);
  if (!p) return;
  const url = window.location.origin + '/product/' + p.id;
  let ok = false;
  try { await navigator.clipboard.writeText(url); ok = true; }
  catch {
    const tmp = document.createElement('textarea');
    tmp.value = url; tmp.style.position = 'fixed'; tmp.style.top = '-9999px';
    document.body.appendChild(tmp); tmp.select();
    try { document.execCommand('copy'); ok = true; } catch (e) {}
    tmp.remove();
  }
  if (ok) showToast('Link Copied!');
  else showToast('Copy failed');
});

el('searchInput').addEventListener('input', (e) => {
  const active = document.querySelector('.chip.active');
  renderProducts(active ? active.dataset.cat : 'All', e.target.value.trim());
});

el('checkoutForm').addEventListener('submit', async (e) => {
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
  const lines = cart.filter(i => i.variantId).map(i => ({ variantId: i.variantId, quantity: i.qty }));
  if (!lines.length) { alert('No purchasable items in cart.'); return; }
  try {
    const r = await fetch(API + '/api/shopify/cart/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lines })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'Checkout failed');
    window.location.href = d.checkoutUrl;
  } catch (err) {
    alert(err.message || 'Checkout failed');
  }
});

function showToast(msg) {
  const t = el('toast');
  if (!t) return;
  t.textContent = msg || 'Copied!';
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 1800);
}

el('copyBtn').addEventListener('click', async () => {
  const ta = el('orderMsg');
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(ta.value);
      ok = true;
    }
  } catch (e) { ok = false; }
  if (!ok) {
    // Fallback without selecting visible text
    const tmp = document.createElement('textarea');
    tmp.value = ta.value;
    tmp.style.position = 'fixed';
    tmp.style.top = '-9999px';
    tmp.style.opacity = '0';
    document.body.appendChild(tmp);
    tmp.focus();
    tmp.select();
    try { document.execCommand('copy'); ok = true; } catch (e) { ok = false; }
    tmp.remove();
  }
  if (ok) {
    showToast('Copied!');
    el('copyBtn').textContent = 'Copied!';
    setTimeout(() => el('copyBtn').textContent = 'Copy Order Message', 1800);
  } else {
    showToast('Copy failed');
  }
});

el('igBtn').addEventListener('click', () => {
  const url = `https://ig.me/m/${instagramUsername}`;
  window.open(url, '_blank', 'noopener');
});

el('waBtn').addEventListener('click', () => {
  const msg = el('orderMsg').value || '';
  const url = `https://wa.me/917041709631?text=${encodeURIComponent(msg)}`;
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

// Populate India states & districts
function populateStates() {
  const sel = el('stateSelect');
  if (!sel) return;
  const states = Object.keys(INDIA).sort();
  sel.innerHTML = '<option value="">Select State</option>' + states.map(s => `<option value="${s}">${s}</option>`).join('');
}
function populateDistricts(state) {
  const sel = el('districtSelect');
  if (!sel) return;
  const districts = (INDIA[state] || []).slice().sort();
  sel.innerHTML = '<option value="">Select District</option>' + districts.map(d => `<option value="${d}">${d}</option>`).join('');
}
const stateSel = el('stateSelect');
if (stateSel) {
  populateStates();
  stateSel.addEventListener('change', (e) => populateDistricts(e.target.value));
}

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
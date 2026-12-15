// Cinema Prime — app.js (interação da página)
// Dados vêm de window.CinemaDB (api.js/config.js). Veja INTEGRACAO-BANCO.md.
'use strict';
const $ = id => document.getElementById(id);
const money = value => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Fallback mínimo caso api.js não carregue: a página nunca quebra em branco.
const DB = window.CinemaDB || {
  getMovies: async () => [], getSnacks: async () => [],
  getSessionMeta: () => ({ room: 'Sala 1', format: '2D' }),
  sessionTimes: () => ['14:00', '16:30', '19:00', '21:30'],
  createOrder: async () => ({ code: 'CP-DEMO' }),
  coupons: { PRIME10: 10 }, statusLabel: () => 'DEMO LOCAL',
  demoMovies: () => [], demoSnacks: () => []
};

let movies = [], highlights = [], snacks = [];
let slide = 0, limit = 10, activeMovie = null, selected = new Set(), cart = [];
let coupon = null, favOnly = false;
let snackQty = {};
let favorites = new Set();
try { favorites = new Set(JSON.parse(localStorage.getItem('cinema-favs-v2') || '[]')); } catch (e) {}
function saveFavorites() { try { localStorage.setItem('cinema-favs-v2', JSON.stringify([...favorites])); } catch (e) {} }
function saveCart() {
  try { localStorage.setItem('cinema-cart-v2', JSON.stringify({ cart, coupon })); } catch (e) {}
}
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('cinema-cart-v2') || 'null');
    if (saved && Array.isArray(saved.cart)) {
      cart = saved.cart.filter(i => i && i.name && Number.isFinite(Number(i.price)) && Number(i.qty) > 0);
      coupon = saved.coupon && DB.coupons[saved.coupon] ? saved.coupon : null;
    }
  } catch (e) {}
}

// Cartazes gráficos para títulos sem fotografia (arte original, por gênero).
const looks = { 'Ficção científica': ['#1b2356', '#26c7d6', 'planet'], 'Aventura': ['#244739', '#edb765', 'mountain'], 'Suspense': ['#24152a', '#c54c64', 'door'], 'Animação': ['#305b8d', '#f0a950', 'stars'], 'Romance': ['#74334f', '#f6adad', 'heart'], 'Ação': ['#282e38', '#ed703b', 'bolt'], 'Fantasia': ['#40245d', '#c59df8', 'stars'], 'Comédia': ['#80501d', '#ffdb70', 'sun'], 'Drama': ['#273d4b', '#9dc8c6', 'mountain'] };
function poster(m) {
  if (m.photo) {
    return `<div class="poster" aria-hidden="true"><img src="imagens/${esc(m.photo)}.webp" alt="" loading="lazy" decoding="async" onerror="this.closest('.poster').style.display='none'"><span>Foto ilustrativa</span></div>`;
  }
  const [bg, accent, kind] = looks[m.genre] || looks['Drama'];
  const shapes = { planet: `<circle cx="100" cy="108" r="65" fill="${accent}" opacity=".8"/><ellipse cx="100" cy="108" rx="97" ry="24" fill="none" stroke="#fff" stroke-width="3" transform="rotate(-24 100 108)"/>`, mountain: `<path d="M0 240L72 65 118 155 158 95 200 240Z" fill="${accent}"/><path d="M0 240L58 135 100 195 145 130 200 240Z" fill="#17232d"/>`, door: `<rect x="58" y="55" width="84" height="177" fill="${accent}"/><rect x="70" y="68" width="60" height="155" fill="${bg}"/><circle cx="119" cy="145" r="4" fill="white"/>`, stars: `<path d="M100 35L119 91 177 110 119 129 100 185 81 129 23 110 81 91Z" fill="${accent}"/><circle cx="100" cy="110" r="70" fill="none" stroke="white" opacity=".5"/>`, heart: `<path d="M100 175L40 110C-5 54 72 32 100 83 128 32 205 54 160 110Z" fill="${accent}"/>`, bolt: `<path d="M116 25L35 145H88L74 225 169 101H112Z" fill="${accent}"/>`, sun: `<circle cx="100" cy="108" r="58" fill="${accent}"/><path d="M0 210Q100 120 200 210V300H0Z" fill="#a6603b"/>` };
  const dots = Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 47 + Number(m.id || 0) * 13) % 200}" cy="${(i * 71 + Number(m.id || 0) * 7) % 240}" r="${i % 3 + 1}" fill="white" opacity=".35"/>`).join('');
  return `<div class="poster" aria-hidden="true"><svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice"><rect width="200" height="300" fill="${bg}"/>${dots}${shapes[kind] || shapes.sun}</svg><span>Arte original</span></div>`;
}

// Tema claro/escuro (preferência salva localmente, como antes).
try { document.documentElement.dataset.theme = localStorage.getItem('cinema-theme') === 'light' ? 'light' : 'dark'; } catch (e) {}
$('theme').onclick = () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('cinema-theme', next); } catch (e) {}
};

// ---------- Destaque (hero) com rotação automática ----------
const heroPicker = $('hero-picker');
const BANNERS = ['orion_banner', 'aurora_banner', 'meia_noite_banner'];
const POSTER_TO_BANNER = { orion: 'orion_banner', aurora: 'aurora_banner', meia_noite: 'meia_noite_banner' };
let heroTimer = null, heroProgressTimer = null, heroPaused = false;
function showSlide(index) {
  if (!highlights.length) return;
  slide = ((index % highlights.length) + highlights.length) % highlights.length;
  const { movie, photo } = highlights[slide];
  $('hero-title').textContent = movie.name;
  $('hero-meta').textContent = `${movie.genre} · ${movie.duration} min · ${movie.rating === 'Livre' ? 'Livre' : movie.rating + ' anos'} · ★ ${Number(movie.score || 0).toFixed(1).replace('.', ',')}`;
  $('hero-desc').textContent = movie.synopsis;
  const art = $('hero-art');
  art.style.opacity = '0.1';
  const swap = () => { art.style.opacity = '1'; };
  art.onload = swap;
  art.src = `imagens/${photo}.webp`;
  setTimeout(swap, 700); // garantia caso o evento onload já tenha passado (cache)
  for (const button of heroPicker.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.slide) === slide));
  }
}
function stopHeroAuto() {
  clearInterval(heroTimer); clearInterval(heroProgressTimer);
  heroTimer = null; heroProgressTimer = null;
  const bar = $('hero-progress-bar'); if (bar) bar.style.width = '0%';
}
function startHeroAuto() {
  stopHeroAuto();
  if (!highlights.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let pct = 0;
  const bar = $('hero-progress-bar');
  heroProgressTimer = setInterval(() => {
    if (heroPaused) return;
    pct += 100 / 60; // ~6 segundos por destaque
    if (bar) bar.style.width = Math.min(100, pct) + '%';
    if (pct >= 100) { pct = 0; showSlide(slide + 1); }
  }, 100);
}
heroPicker.onclick = e => {
  const button = e.target.closest('[data-slide]');
  if (button) { showSlide(Number(button.dataset.slide)); startHeroAuto(); }
};
$('hero-prev').onclick = () => { showSlide(slide - 1); startHeroAuto(); };
$('hero-next').onclick = () => { showSlide(slide + 1); startHeroAuto(); };
$('hero-book').onclick = () => { if (highlights[slide]) openBooking(highlights[slide].movie); };
document.querySelector('.hero').addEventListener('mouseenter', () => { heroPaused = true; });
document.querySelector('.hero').addEventListener('mouseleave', () => { heroPaused = false; });
document.querySelector('.hero').addEventListener('focusin', () => { heroPaused = true; });
document.querySelector('.hero').addEventListener('focusout', () => { heroPaused = false; });

// ---------- Catálogo: busca, filtros, ordenação e favoritos ----------
const normalize = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function nextSessionText(m) {
  const times = DB.sessionTimes();
  const t = times[Number(m.id || 0) % times.length] || times[0];
  const meta = DB.getSessionMeta(t);
  return `<strong>Hoje às ${esc(t)}</strong> · ${esc(meta.room)} · ${esc(meta.format)}`;
}
function renderMovies() {
  const q = normalize($('search').value.trim()), g = $('genre').value, r = $('rating').value, sort = $('sort') ? $('sort').value : 'catalog';
  let list = movies.filter(m =>
    (!q || normalize(m.name + ' ' + m.genre + ' ' + m.synopsis).includes(q)) &&
    (!g || m.genre === g) && (!r || String(m.rating) === r) &&
    (!favOnly || favorites.has(m.id)));
  list = list.slice();
  if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  else if (sort === 'duration-asc') list.sort((a, b) => a.duration - b.duration);
  else if (sort === 'duration-desc') list.sort((a, b) => b.duration - a.duration);
  else if (sort === 'score') list.sort((a, b) => (b.score || 0) - (a.score || 0));
  $('results').textContent = `${list.length} ${list.length === 1 ? 'filme' : 'filmes'}${favOnly ? ' nos favoritos' : ''}`;
  $('movies').setAttribute('aria-busy', 'false');
  $('movies').innerHTML = list.slice(0, limit).map(m => {
    const fav = favorites.has(m.id);
    return `
    <article class="movie">
     ${poster(m)}
     <div class="movie-info">
      <div class="movie-top">
        <span class="rating" aria-label="Classificação indicativa ${esc(m.rating)}">${esc(m.rating)}</span>
        <button class="fav-btn" type="button" data-fav="${esc(m.id)}" aria-pressed="${fav}" aria-label="${fav ? 'Remover dos favoritos' : 'Favoritar'}: ${esc(m.name)}" title="Favoritar">${fav ? '♥' : '♡'}</button>
      </div>
      <h3>${esc(m.name)}</h3>
      <p class="meta">${esc(m.genre)} · ${m.duration} min · <span class="score">★ ${Number(m.score || 0).toFixed(1).replace('.', ',')}</span></p>
      <p class="synopsis">${esc(m.synopsis)}</p>
      <p class="next-session">${nextSessionText(m)}</p>
      <button class="outline" data-book="${esc(m.id)}" aria-label="Escolher sessão: ${esc(m.name)}">Ver sessões</button>
     </div>
    </article>`;
  }).join('') || '<p>Nenhum filme encontrado. Ajuste a busca ou limpe os filtros.</p>';
  $('more').hidden = list.length <= limit;
}
for (const id of ['search', 'genre', 'rating', 'sort']) {
  const el = $(id);
  if (el) el.addEventListener(id === 'search' ? 'input' : 'change', () => { limit = 10; renderMovies(); });
}
$('fav-toggle').onclick = () => {
  favOnly = !favOnly;
  $('fav-toggle').setAttribute('aria-pressed', String(favOnly));
  $('fav-toggle').textContent = favOnly ? '♥ Só favoritos' : '♡ Só favoritos';
  limit = 10; renderMovies();
  if (favOnly && !favorites.size) toast('Toque no ♡ de um filme para favoritar.');
};
$('more').onclick = () => {
  const firstNew = limit;
  limit += 10;
  renderMovies();
  const btns = $('movies').querySelectorAll('[data-book]');
  if (btns[firstNew]) btns[firstNew].focus();
};
$('movies').onclick = e => {
  const favBtn = e.target.closest('[data-fav]');
  if (favBtn) {
    const raw = favBtn.dataset.fav;
    const movie = movies.find(m => String(m.id) === String(raw));
    const key = movie ? movie.id : raw;
    if (favorites.has(key)) { favorites.delete(key); toast('Removido dos favoritos.'); }
    else { favorites.add(key); toast('Adicionado aos favoritos!'); }
    saveFavorites(); renderMovies();
    const again = $('movies').querySelector(`[data-fav="${CSS.escape(String(raw))}"]`);
    if (again) again.focus();
    return;
  }
  const b = e.target.closest('[data-book]');
  if (b) {
    const movie = movies.find(m => String(m.id) === String(b.dataset.book));
    if (movie) openBooking(movie);
  }
};

// ---------- Sessões e mapa de poltronas ----------
// Datas locais (7 dias), sem conversão UTC que mudaria o dia.
for (let i = 0; i < 7; i++) {
  const d = new Date(); d.setDate(d.getDate() + i);
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  $('date').add(new Option(d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }), key));
}
$('time').innerHTML = DB.sessionTimes().map(t => `<option>${esc(t)}</option>`).join('');
function sessionKey() { return `${activeMovie.id}|${$('date').value}|${$('time').value}`; }
function updateBookingSession() {
  if (!activeMovie) return;
  const meta = DB.getSessionMeta($('time').value);
  const dateText = $('date').selectedOptions[0] ? $('date').selectedOptions[0].text : $('date').value;
  $('booking-session').textContent = `${meta.room} · ${meta.format} · ${dateText} às ${$('time').value} (horários demonstrativos)`;
}
function occupiedSeats() {
  // DEMO: ocupações simuladas por sessão. Com banco ligado, esta
  // lista deve vir do servidor (tabela sessions/seats) — ver o guia.
  const key = sessionKey(), seed = [...key].reduce((a, c) => a + c.charCodeAt(0), 0);
  const unavailable = new Set(Array.from({ length: 8 }, (_, i) => (seed + i * 17) % 60));
  for (const item of cart) if (item.session === key) for (const seat of (item.seats || [])) unavailable.add(seat);
  return unavailable;
}
const seatLabel = n => `${String.fromCharCode(65 + Math.floor(n / 10))}${n % 10 + 1}`;
const isPrefSeat = n => n >= 3 && n <= 6; // primeira fileira, lugares centrais
function renderSeats() {
  const blocked = occupiedSeats();
  $('seats').innerHTML = Array.from({ length: 60 }, (_, n) => {
    const pref = isPrefSeat(n);
    const label = `Poltrona ${seatLabel(n)}${pref ? ', preferencial' : ''}${blocked.has(n) ? ', ocupada' : ''}`;
    return `<button class="seat${pref ? ' pref' : ''}" data-seat="${n}" aria-label="${label}" aria-pressed="${selected.has(n)}" ${blocked.has(n) ? 'disabled' : ''}>${seatLabel(n)}</button>`;
  }).join('');
  $('seat-total').textContent = `${selected.size} lugar(es) · ${money(selected.size * Number($('ticket').value))}`;
  $('book-add').disabled = !selected.size;
  updateBookingSession();
}
function openBooking(m) {
  activeMovie = m; selected.clear();
  $('booking-title').textContent = m.name;
  $('booking-info').textContent = `${m.genre} · ${m.duration} min · Classificação ${m.rating}. ${m.synopsis}`;
  renderSeats();
  $('booking').showModal();
}
for (const id of ['date', 'time']) $(id).onchange = () => { selected.clear(); renderSeats(); };
$('ticket').onchange = renderSeats;
$('seats').onclick = e => {
  const b = e.target.closest('[data-seat]');
  if (!b || b.disabled) return;
  const n = Number(b.dataset.seat);
  if (selected.has(n)) selected.delete(n); else selected.add(n);
  renderSeats();
  const again = $('seats').querySelector(`[data-seat="${n}"]`);
  if (again) again.focus();
};

// ---------- Toast ----------
let timer;
function toast(message) {
  $('toast').textContent = message; $('toast').hidden = false;
  clearTimeout(timer); timer = setTimeout(() => { $('toast').hidden = true; }, 2600);
}
async function copyText(text, okMessage) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); toast(okMessage); return; }
    throw new Error('clipboard indisponível');
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(okMessage); }
    catch (err) { toast('Código: ' + text); }
    ta.remove();
  }
}
$('copy-coupon').onclick = () => copyText('PRIME10', 'Cupom PRIME10 copiado!');

// ---------- Sacola ----------
function upsertTicketItem(item) {
  // Mesma sessão + mesmo tipo de ingresso: junta as poltronas num item só.
  const existing = cart.find(x => x.session && x.session === item.session &&
    x.detail.split(' • ')[2] === item.detail.split(' • ')[2]);
  if (existing) {
    existing.seats = [...new Set([...existing.seats, ...item.seats])].sort((a, b) => a - b);
    existing.qty = existing.seats.length;
    existing.detail = existing.detail.replace(/• .*$/, '• ' + existing.seats.map(seatLabel).join(', '));
  } else cart.push(item);
}
$('book-add').onclick = () => {
  if (!selected.size || !activeMovie) return;
  const seats = [...selected].sort((a, b) => a - b);
  const ticket = $('ticket').selectedOptions[0];
  const price = Number(ticket.value);
  const meta = DB.getSessionMeta($('time').value);
  upsertTicketItem({
    name: activeMovie.name,
    detail: `${$('date').selectedOptions[0].text} • ${$('time').value} • ${ticket.dataset.type} • ${meta.room} • ${seats.map(seatLabel).join(', ')}`,
    qty: seats.length, price, session: sessionKey(), seats,
    movieId: activeMovie.id, date: $('date').value, time: $('time').value,
    room: meta.room, format: meta.format, ticketType: ticket.dataset.type
  });
  $('booking').close(); selected.clear();
  saveCart(); renderCart();
  toast('Ingressos adicionados à sacola!');
};

function renderSnacks() {
  $('snacks').innerHTML = snacks.map((s, i) => `
    <article class="snack">
      <h3>${esc(s.name)}</h3>
      <p class="muted">${esc(s.desc)} · <strong>${money(s.price)}</strong></p>
      <div class="snack-actions">
        <span class="qty" aria-label="Quantidade de ${esc(s.name)}">
          <button type="button" data-snackminus="${i}" aria-label="Diminuir quantidade">−</button>
          <output id="snack-qty-${i}">${snackQty[i] || 1}</output>
          <button type="button" data-snackplus="${i}" aria-label="Aumentar quantidade">+</button>
        </span>
        <button class="outline" data-snack="${i}" aria-label="Adicionar: ${esc(s.name)}">Adicionar</button>
      </div>
    </article>`).join('') || '<p class="muted">Bomboniere indisponível no momento.</p>';
}
$('snacks').onclick = e => {
  const minus = e.target.closest('[data-snackminus]');
  const plus = e.target.closest('[data-snackplus]');
  const add = e.target.closest('[data-snack]');
  if (minus) { const i = Number(minus.dataset.snackminus); snackQty[i] = Math.max(1, (snackQty[i] || 1) - 1); renderSnacks(); return; }
  if (plus) { const i = Number(plus.dataset.snackplus); snackQty[i] = Math.min(20, (snackQty[i] || 1) + 1); renderSnacks(); return; }
  if (!add) return;
  const i = Number(add.dataset.snack);
  const s = snacks[i]; const qty = snackQty[i] || 1;
  const existing = cart.find(x => !x.session && x.name === s.name);
  if (existing) existing.qty += qty;
  else cart.push({ name: s.name, detail: s.desc, price: s.price, qty });
  snackQty[i] = 1; renderSnacks();
  saveCart(); renderCart(); toast('Item adicionado à sacola!');
};

const subtotal = () => cart.reduce((sum, item) => sum + item.qty * item.price, 0);
const discountPct = () => (coupon && DB.coupons[coupon]) ? Number(DB.coupons[coupon]) : 0;
const discountValue = () => subtotal() * discountPct() / 100;
const total = () => subtotal() - discountValue();

function renderCart() {
  $('count').textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  $('cart-items').innerHTML = cart.map((item, i) => {
    const controls = item.session
      ? `<span class="muted">${item.qty} lugar(es)</span>`
      : `<span class="qty"><button type="button" data-cartminus="${i}" aria-label="Diminuir ${esc(item.name)}">−</button><output>${item.qty}</output><button type="button" data-cartplus="${i}" aria-label="Aumentar ${esc(item.name)}">+</button></span>`;
    return `<div class="cart-row"><div><strong>${item.qty} × ${esc(item.name)}</strong><small>${esc(item.detail)}</small><span>${money(item.qty * item.price)}</span></div><div style="display:grid;gap:8px;justify-items:end">${controls}<button class="outline" data-remove="${i}" aria-label="Remover ${esc(item.name)}">Remover</button></div></div>`;
  }).join('') || '<p class="muted">Sua sacola está vazia.</p>';
  if ($('coupon-input')) $('coupon-input').value = coupon || '';
  if ($('coupon-msg')) $('coupon-msg').textContent = coupon ? `Cupom ${coupon} aplicado: ${discountPct()}% de desconto (demonstração).` : '';
  if ($('cart-subtotal')) $('cart-subtotal').textContent = money(subtotal());
  if ($('cart-discount')) $('cart-discount').textContent = '− ' + money(discountValue());
  if ($('cart-discount-label')) $('cart-discount-label').textContent = coupon ? `(${coupon})` : '';
  $('cart-total').textContent = money(total());
  $('checkout').disabled = !cart.length;
  const copyBtn = $('copy-summary'); if (copyBtn) copyBtn.disabled = !cart.length;
  saveCart();
}
$('cart-open').onclick = () => { $('cart').showModal(); renderCart(); };
$('coupon-apply').onclick = () => {
  const code = ($('coupon-input').value || '').trim().toUpperCase();
  if (!code) { coupon = null; renderCart(); return; }
  if (DB.coupons[code]) { coupon = code; toast('Cupom aplicado!'); }
  else { coupon = null; $('coupon-msg').textContent = 'Cupom não reconhecido nesta demonstração.'; toast('Cupom inválido.'); }
  renderCart();
};
$('cart-items').onclick = e => {
  const minus = e.target.closest('[data-cartminus]');
  const plus = e.target.closest('[data-cartplus]');
  const button = e.target.closest('[data-remove]');
  if (minus) {
    const item = cart[Number(minus.dataset.cartminus)];
    if (item) { item.qty--; if (item.qty <= 0) cart.splice(cart.indexOf(item), 1); renderCart(); }
    return;
  }
  if (plus) {
    const item = cart[Number(plus.dataset.cartplus)];
    if (item) { item.qty++; renderCart(); }
    return;
  }
  if (!button) return;
  const index = Number(button.dataset.remove);
  cart.splice(index, 1);
  renderCart();
  const remaining = $('cart-items').querySelectorAll('[data-remove]');
  const next = remaining[index] || remaining[index - 1] || $('cart').querySelector('[data-close]');
  if (next) next.focus();
};
function summaryText() {
  const lines = cart.map(i => `${i.qty} × ${i.name} — ${i.detail} (${money(i.qty * i.price)})`);
  if (coupon) lines.push(`Desconto ${coupon}: − ${money(discountValue())}`);
  lines.push(`Total ilustrativo: ${money(total())}`);
  return ['Cinema Prime — resumo da simulação (sem validade comercial):', ...lines].join('\n');
}
$('copy-summary').onclick = () => { if (cart.length) copyText(summaryText(), 'Resumo copiado!'); };

// ---------- Finalizar: grava o pedido (demo local, API ou Supabase) ----------
$('checkout').onclick = async () => {
  if (!cart.length) return;
  const itemsSnapshot = JSON.parse(JSON.stringify(cart));
  const totalSnapshot = total(), subtotalSnapshot = subtotal(), discountSnapshot = discountValue(), couponSnapshot = coupon;
  const payload = {
    coupon: couponSnapshot,
    discount_cents: Math.round(discountSnapshot * 100),
    total_cents: Math.round(totalSnapshot * 100),
    items: itemsSnapshot,
    // Linha pronta para a tabela `orders` do Supabase (ver banco-de-dados.sql).
    // Na API própria, o servidor deve recalcular valores — nunca confiar no cliente.
    orderRow: {
      items: itemsSnapshot,
      coupon: couponSnapshot,
      subtotal_cents: Math.round(subtotalSnapshot * 100),
      discount_cents: Math.round(discountSnapshot * 100),
      total_cents: Math.round(totalSnapshot * 100),
      status: 'simulacao'
    }
  };
  $('checkout').disabled = true;
  $('checkout').textContent = 'Salvando…';
  try {
    const res = await DB.createOrder(payload);
    const code = (res && res.code) ? String(res.code) : 'CP-DEMO';
    $('receipt-body').innerHTML =
      `<div class="order-code">Pedido ${esc(code)}</div>` +
      `<p>Simulação ${new Date().toLocaleString('pt-BR')}</p>` +
      itemsSnapshot.map(i => `<p>${i.qty} × ${esc(i.name)}<br><small>${esc(i.detail)}</small></p>`).join('') +
      (couponSnapshot ? `<p>Desconto ${esc(couponSnapshot)}: − ${money(discountSnapshot)}</p>` : '') +
      `<h3>Total ilustrativo: ${money(totalSnapshot)}</h3>`;
    cart = []; coupon = null;
    saveCart(); renderCart();
    $('cart').close(); $('receipt').showModal();
  } catch (err) {
    console.error('[Cinema Prime] Falha ao salvar o pedido:', err);
    toast('Não foi possível salvar o pedido agora. Seus itens foram mantidos na sacola.');
  } finally {
    $('checkout').disabled = !cart.length;
    $('checkout').textContent = 'Simular compra';
  }
};
for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => $(b.dataset.close).close();

// ---------- Carrossel de cartazes (faixa rolando no topo) ----------
// Conjunto duplicado = loop contínuo da animação CSS (translateX -50%).
// Pausa ao passar o mouse/tocar num item; clique abre a sessão do filme.
function renderBannerStrip() {
  const track = $('banner-track');
  if (!track || !movies.length) return;
  const item = m => `
    <button type="button" class="banner-item" data-banner-book="${esc(m.id)}" aria-label="Ver sessões: ${esc(m.name)}">
      ${poster(m)}<span>${esc(m.name)}</span>
    </button>`;
  const once = movies.map(item).join('');
  track.innerHTML = `<div inert style="display:flex;gap:14px;padding-right:14px">${once}</div><div style="display:flex;gap:14px;padding-right:14px">${once}</div>`;
  track.querySelectorAll('[data-banner-book]').forEach(btn => {
    btn.addEventListener('click', () => {
      const movie = movies.find(m => String(m.id) === String(btn.dataset.bannerBook));
      if (movie) openBooking(movie);
    });
  });
}

// ---------- Inicialização (carrega filmes/bomboniere do banco ou do demo) ----------
async function init() {
  const statusEl = $('db-status');
  if (statusEl) statusEl.textContent = DB.statusLabel();
  renderCart();
  try {
    const [loadedMovies, loadedSnacks] = await Promise.all([DB.getMovies(), DB.getSnacks()]);
    movies = Array.isArray(loadedMovies) ? loadedMovies : [];
    snacks = Array.isArray(loadedSnacks) ? loadedSnacks : [];
  } catch (err) {
    console.error('[Cinema Prime] Erro ao carregar dados; usando demonstração local.', err);
    movies = DB.demoMovies(); snacks = DB.demoSnacks();
  }
  if (!movies.length) { movies = DB.demoMovies(); }
  if (!snacks.length) { snacks = DB.demoSnacks(); }

  highlights = movies.slice(0, 3).map((movie, i) => ({
    movie,
    photo: POSTER_TO_BANNER[movie.photo] || BANNERS[i] || 'orion_banner'
  }));
  heroPicker.innerHTML = highlights.map(({ movie, photo }, index) => `
    <button type="button" data-slide="${index}" aria-pressed="false">
      <img class="hero-thumb" src="imagens/${esc(photo)}.webp" alt="" loading="lazy" decoding="async"><span aria-hidden="true">0${index + 1}</span>${esc(movie.name)}
    </button>`).join('');
  renderBannerStrip();
  $('genre').innerHTML = '<option value="">Todos</option>' + [...new Set(movies.map(m => m.genre))].sort().map(g => `<option>${esc(g)}</option>`).join('');

  showSlide(0);
  startHeroAuto();
  loadCart();
  renderMovies();
  renderSnacks();
  renderCart();
}
init();

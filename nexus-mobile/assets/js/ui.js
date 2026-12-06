import { DEMO, LOGO, PLACEHOLDER, state, catalog, findProduct, productUrl, normalize, money, defaultVariant,
  available, installment, priceFor, change, report, statusText, dateTime, addToCart, marketQuote, purchasable, capacityLabel } from './store.js';

export const main = document.getElementById('conteudo');
export const query = new URLSearchParams(location.search);
const entities = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' };
// Todos os valores de formulário, consulta e catálogo passam pelo contexto correto.
export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => entities[char]);
export const checked = condition => condition ? ' checked' : '';
export const selected = condition => condition ? ' selected' : '';
export const disabled = condition => condition ? ' disabled' : '';
export const options = (values, current, label = value => value) => values.map(value => `<option value="${esc(value)}"${selected(String(value) === String(current))}>${esc(label(value))}</option>`).join('');
export const field = (label, name, value = '', attributes = '', css = '') =>
  `<label class="${css}">${esc(label)}<input name="${esc(name)}" value="${esc(value)}" ${attributes}></label>`;
export const info = text => `<p class="notice">${esc(text)}</p>`;
export const empty = (heading, description, href = 'catalogo.html', link = 'Explorar celulares') =>
  `<div class="empty"><h2>${esc(heading)}</h2><p>${esc(description)}</p><a class="btn primary" href="${esc(href)}">${esc(link)}</a></div>`;
export const heading = (title, sub = '', kicker = 'NEXUS MOBILE') =>
  `<div><div class="eyebrow">${esc(kicker)}</div><h1>${esc(title)}</h1>${sub ? `<p class="muted">${esc(sub)}</p>` : ''}</div>`;
export const readForm = form => Object.fromEntries(new FormData(form));
export const pending = 'Pendente de verificação';
export const moneyInput = 'type="number" min="0" max="1000000" step="0.01" inputmode="decimal"';
export const toCents = value => Math.round(Number(value) * 100);
export function external(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}
export function imageUrl(value) {
  if (/^assets\/(?:images|icons)\/[a-z0-9._/-]+\.(?:svg|png|jpe?g|webp|avif)$/i.test(value || '') && !value.includes('..')) return value;
  return external(value);
}
export const photo = product => imageUrl(product.images[0]?.url) || PLACEHOLDER;
export const marketDate = date => date?.split('-').reverse().join('/') || '';
export const displayPrice = price => price === null ? 'Sem cotação atual' : money(price);
export function image(product) {
  return `<img src="${esc(photo(product))}" alt="${esc(product.images.length ? `${product.name} — ${product.images[0].label}` : `Fotografia de ${product.name} indisponível`)}" width="280" height="200" loading="lazy" decoding="async" data-fallback>`;
}

const symbols = {
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  user:'<circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v2"/>',
  heart:'<path d="M20.6 4.6a5 5 0 0 0-7.1 0L12 6.1l-1.5-1.5a5 5 0 0 0-7.1 7.1l1.5 1.5L12 20.3l7.1-7.1 1.5-1.5a5 5 0 0 0 0-7.1Z"/>',
  bag:'<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 10V6a3 3 0 1 1 6 0v4"/>',
  compare:'<path d="M12 3v17m-5 1h10M3 7h18M6 7l-3 7h6L6 7Zm12 0-3 7h6l-3-7Z"/>',
  moon:'<path d="M20 15A8 8 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  left:'<path d="m15 5-7 7 7 7"/>', right:'<path d="m9 5 7 7-7 7"/>', up:'<path d="m5 15 7-7 7 7"/>',
  truck:'<path d="M2 5h13v12H2zM15 9h4l3 4v4h-7M5 18a2 2 0 1 0 4 0m8 0a2 2 0 1 0 4 0"/>',
  shield:'<path d="M12 22s8-3 8-11V5l-8-3-8 3v6c0 8 8 11 8 11Z"/><path d="m8.5 11.5 2.5 2.5 4.5-5"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20m-15 5h4"/>',
  chat:'<path d="M4 18l-1 4 5-2a9 9 0 1 0-4-2Z"/><path d="M8 11h.1m3.9 0h.1m3.9 0h.1"/>',
  bell:'<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
  zoom:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4M8 10.5h5m-2.5-2.5v5"/>',
  share:'<circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="m7 11 10-5M7 13l10 5"/>'
};
export const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name] || ''}</svg>`;
export const btnIcon = (name, label, attrs = '', css = '') => `<button type="button" class="icon-button ${css}" aria-label="${esc(label)}" title="${esc(label)}" ${attrs}>${icon(name)}</button>`;
export const linkIcon = (name, label, href, body = '') => `<a class="icon-button" href="${href}" aria-label="${esc(label)}" title="${esc(label)}">${icon(name)}${body}</a>`;
export const favoriteButton = product => btnIcon('heart', `Favoritos: ${product.name}`, `data-action="favorite" data-id="${esc(product.id)}" aria-pressed="${state.favorites.includes(product.id)}"`, 'favorite');
export const compareButton = product => btnIcon('compare', `Comparar ${product.name}`, `data-action="compare" data-id="${esc(product.id)}" aria-pressed="${state.compare.includes(product.id)}"`);

export function productCard(product) {
  const variant = defaultVariant(product);
  const price = priceFor(product, variant);
  const reference = marketQuote(product,variant);
  const part = price === null ? null : installment(price, Math.max(1, state.settings.freeInstallments));
  const list = priceFor(product,variant,true);
  const savings = list && price !== null ? Math.round(100 * (list - price) / list) : 0;
  return `<article class="card">
    <a class="card-media" href="${productUrl(product)}" tabindex="-1" aria-hidden="true">${image(product)}</a>
    ${savings ? `<span class="badge sale tag">−${savings}%</span>` : ''}${favoriteButton(product)}
    <div class="card-body"><small>${esc(product.brand)} · ${esc(product.network)} · ${esc(product.category)}</small>
    <h3><a href="${productUrl(product)}">${esc(product.name)}</a></h3>
    <small>${esc(variant?.storage ? capacityLabel(variant.storage) : 'Capacidade não informada')}${product.ram ? ` · ${product.ram} GB RAM` : ''}</small>
    <small>${available(product) ? 'Estoque demonstrativo disponível' : 'Sem estoque demonstrativo'}</small>
    ${savings ? `<del class="old">${money(list)}</del>` : ''}
    <div class="price${price === null ? ' compact' : ''}">${displayPrice(price)}</div>
    <small>${reference ? `Ref. de mercado · ${esc(marketDate(reference.date))}${reference.condition ? `<br>${esc(reference.condition)}` : ''}` : price === null ? 'Sem anúncio correspondente verificado' : 'Preço local de simulação'}</small>
    ${part ? `<small>Cartão simulado · ${installmentText(part)}</small>` : ''}
    <div class="row"><a class="btn primary" href="${productUrl(product)}">Ver opções</a>${btnIcon('bag', `Adicionar ${product.name} ao carrinho`, `data-action="add" data-id="${esc(product.id)}" data-variant="${esc(variant?.id)}"${disabled(!purchasable(product,variant))}`)}${compareButton(product)}</div></div>
  </article>`;
}
export const cardGrid = (products, css = '') => `<div class="grid ${css}">${products.map(productCard).join('')}</div>`;
export function installmentText(plan) {
  const regular = money(plan.regular);
  if (plan.months === 1) return `1× de ${regular}${plan.rate ? ' com juros' : ' sem juros'}`;
  const values = plan.extra ? `${plan.months - 1}× de ${regular} + última de ${money(plan.regular + plan.extra)}` : `${plan.months}× de ${regular}`;
  return `${values}${plan.rate ? ' com juros' : ' sem juros'}`;
}
export const countOptions = count => options(Array.from({length:12}, (_, i) => i + 1), count, value => `${value}×`);
export const results = text => {
  const words = normalize(text).trim().split(/\s+/).filter(Boolean);
  return catalog.filter(product => words.every(word => normalize(`${product.name} ${product.brand} ${product.network} ${product.category}`).includes(word)));
};

const nav = [
  ['index.html','Início'], ['catalogo.html','Todos os celulares'], ['index.html#marcas','Marcas'],
  ['catalogo.html?colecao=lancamentos','Lançamentos'], ['catalogo.html?colecao=ofertas','Ofertas'],
  ['comparador.html','Comparar celulares'], ['rastreamento.html','Rastrear pedido'],
  ['sobre.html','Sobre nós'], ['contato.html','Atendimento']
];
const brand = () => `<a class="brand" href="index.html"><img src="${esc(imageUrl(state.settings.logo) || LOGO)}" width="43" height="43" alt="" data-fallback="logo"><span>${state.settings.name === 'NEXUS MOBILE' ? 'NEXUS<span>MOBILE</span>' : esc(state.settings.name)}</span></a>`;

export function shell() {
  const page = location.pathname.split('/').pop() || 'index.html';
  const current = `${page}${location.search}`;
  const whatsapp = /^\d{11,15}$/.test(state.settings.whatsapp) ? `https://wa.me/${state.settings.whatsapp}` : '';
  const networks = [['Instagram', state.settings.instagram], ['Facebook',state.settings.facebook]].filter(([, url]) => external(url));
  document.getElementById('header').innerHTML = `<div class="demo">${DEMO}</div>
    <header class="header"><div class="top wrap">${brand()}
      <form class="search" id="search" action="catalogo.html" role="search" autocomplete="off">
        <span class="lens">${icon('search')}</span><input type="search" name="q" id="site-query" maxlength="70" aria-label="Pesquisar celulares" aria-controls="suggestions" value="${esc(query.get('q'))}" placeholder="Busque por modelo, marca ou 5G…">
        <button class="btn" type="submit">Buscar</button><ul class="suggestions" id="suggestions" aria-label="Sugestões de pesquisa" hidden></ul>
      </form>
      <div class="actions">${linkIcon('user','Minha conta','minha-conta.html')}${linkIcon('heart','Favoritos','favoritos.html')}
        ${linkIcon('bag','Carrinho','carrinho.html','<span class="badge count" id="cart-count">0</span>')}
        ${btnIcon('bell','Notificações','data-action="notices"')}${btnIcon('moon','Alternar tema','id="theme" data-action="theme" aria-pressed="false"')}
        ${btnIcon('menu','Menu','id="mobile-toggle" data-action="menu" aria-expanded="false" aria-controls="nav"','mobile-toggle')}
      </div></div>
      <nav class="nav" id="nav" aria-label="Menu principal"><div class="wrap">${nav.map(([href,label]) =>
        `<a href="${href}"${href === current ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
        <a href="minha-conta.html">Minha conta</a><a href="favoritos.html">Favoritos</a><a href="carrinho.html">Carrinho</a></div></nav>
    </header>`;
  document.getElementById('footer').innerHTML = `<footer class="footer"><div class="wrap"><div class="footer-grid">
    <section>${brand()}<p>${esc(state.settings.slogan)}</p><small>Especialistas em celulares e smartphones.</small></section>
    <section><h2>Institucional</h2><a href="sobre.html">Sobre nós</a><a href="contato.html#privacidade">Privacidade</a><a href="contato.html#termos">Termos de uso</a><a href="admin.html">Painel administrativo demo</a></section>
    <section><h2>Atendimento</h2><a href="contato.html">Central de ajuda</a><a href="rastreamento.html">Rastrear pedido</a><a href="contato.html#entregas">Entregas</a><a href="contato.html#trocas">Trocas e devoluções</a><small>${esc(state.settings.hours)}</small></section>
    <section><h2>Pagamento e redes</h2><p>Pix e cartão simulados.</p>${networks.map(([label,url]) => `<a href="${esc(external(url))}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('')}<a href="docs/MANUAL-CLIENTE.html">Manual da loja</a><button class="btn" id="install" type="button" data-action="install" hidden>Instalar aplicativo</button></section>
  </div><hr><div class="row end"><small>© ${new Date().getFullYear()} ${esc(state.settings.name)}. Direitos reservados.</small><small>Desenvolvido por <a href="https://mossdigital.com.br" target="_blank" rel="noopener noreferrer">MOSS Digital</a></small></div></div></footer>
  <div class="floating">${btnIcon('up','Voltar ao topo','data-action="top" id="top" hidden')}${whatsapp ?
    `<a class="icon-button chat" href="${esc(whatsapp)}" target="_blank" rel="noopener noreferrer" aria-label="Atendimento via WhatsApp">${icon('chat')}</a>` :
    `<a class="icon-button chat" href="contato.html#formulario" aria-label="Atendimento">${icon('chat')}</a>`}</div>
  <dialog id="shared-dialog" aria-labelledby="shared-dialog-title"><form method="dialog"><button class="btn">Fechar</button></form><div id="dialog-body"></div></dialog>`;
  searchEvents();
  syncUI();
}

function searchEvents() {
  const form = document.getElementById('search');
  const input = form.elements.q;
  const list = document.getElementById('suggestions');
  function refresh() {
    const text = input.value.trim();
    const matches = text.length >= 2 ? results(text).slice(0, 6) : [];
    list.innerHTML = matches.map(product => `<li><a href="${productUrl(product)}">${esc(product.name)}</a></li>`).join('');
    list.hidden = !matches.length;
  }
  input.addEventListener('input', refresh);
  input.addEventListener('focus', refresh);
  form.addEventListener('focusout', event => { if (!form.contains(event.relatedTarget)) list.hidden = true; });
  document.addEventListener('pointerdown', event => { if (!form.contains(event.target)) list.hidden = true; });
  form.addEventListener('keydown', event => {
    if (list.hidden) return;
    const links = [...list.querySelectorAll('a')];
    const index = links.indexOf(document.activeElement);
    if (event.key === 'Escape') { input.focus(); list.hidden = true; }
    if (event.key === 'ArrowDown') { event.preventDefault(); links[(index + 1) % links.length]?.focus(); }
    if (event.key === 'ArrowUp') { event.preventDefault(); (links[index - 1] || input).focus(); }
  });
}

let theme = 'light';
try { theme = localStorage.getItem('nexus-theme') === 'dark' ? 'dark' : 'light'; } catch { /* Padrão claro. */ }
document.documentElement.dataset.theme = theme;
let installPrompt;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  syncUI();
});
window.addEventListener('appinstalled', () => { installPrompt = null; syncUI(); });
window.addEventListener('scroll', () => {
  const top = document.getElementById('top');
  if (top) top.hidden = scrollY < 450;
}, {passive:true});
window.addEventListener('offline', () => report('Sem conexão. Os dados locais continuam disponíveis neste navegador.'));
window.addEventListener('online', () => report('Conexão restabelecida.'));

export function syncUI() {
  const count = document.getElementById('cart-count');
  if (count) {
    count.textContent = state.cart.reduce((total, line) => total + line.quantity, 0);
    count.parentElement.setAttribute('aria-label', `Carrinho: ${count.textContent} item(ns)`);
  }
  const themeButton = document.getElementById('theme');
  if (themeButton) {
    themeButton.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
    themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
  }
  const installer = document.getElementById('install');
  if (installer) installer.hidden = !installPrompt;
  for (const button of document.querySelectorAll('[data-action="favorite"],[data-action="compare"]')) {
    const list = button.dataset.action === 'compare' ? state.compare : state.favorites;
    button.setAttribute('aria-pressed', String(list.includes(button.dataset.id)));
  }
}
document.addEventListener('nexus:state', syncUI);
let toastTimer;
document.addEventListener('nexus:message', event => {
  const host = document.getElementById('avisos');
  if (!host) return;
  clearTimeout(toastTimer);
  const message = document.createElement('div');
  message.textContent = event.detail;
  host.replaceChildren(message);
  toastTimer = setTimeout(() => host.replaceChildren(), 4600);
});
document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement && event.target.hasAttribute('data-fallback')) {
    const logo = event.target.dataset.fallback === 'logo';
    event.target.removeAttribute('data-fallback');
    event.target.src = logo ? LOGO : PLACEHOLDER;
    if (!logo) event.target.alt = 'Fotografia indisponível';
  }
}, true);

export function modal(content) {
  document.getElementById('dialog-body').innerHTML = content;
  const dialog = document.getElementById('shared-dialog');
  if (!dialog.open) dialog.showModal();
  return dialog;
}
export function uiAction(action) {
  return async event => {
    event.preventDefault();
    try { await action(event); }
    catch (error) { report(error.message); }
  };
}
export function bind(root, name, callback) {
  root.querySelector(name)?.addEventListener('submit', uiAction(event => callback(readForm(event.currentTarget), event.currentTarget, event)));
}

document.addEventListener('click', async event => {
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  const {action, id} = button.dataset;
  if (action === 'menu') {
    const open = document.getElementById('nav').classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
  }
  if (action === 'theme') {
    theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('nexus-theme', theme); } catch { /* Tema disponível nesta página. */ }
    syncUI();
  }
  if (action === 'top') {
    window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    (document.body.dataset.page === 'admin' ? document.querySelector('.header .brand') : document.getElementById('site-query'))?.focus({preventScroll:true});
  }
  if (action === 'install' && installPrompt) {
    try { await installPrompt.prompt(); }
    catch { report('O navegador não iniciou a instalação. Tente pelo menu do navegador.'); }
    installPrompt = null;
    syncUI();
  }
  if (action === 'notices') {
    const alerts = state.notices.filter(item => !item.owner || item.owner === state.session || (!state.session && state.orders.some(order => order.owner === item.owner)));
    modal(`<h2 id="shared-dialog-title">Notificações</h2>${alerts.length ? `<ul>${alerts.map(item => `<li>${esc(item.text)} <small>${dateTime(item.time)}</small></li>`).join('')}</ul>` : '<p>Nenhuma notificação no momento.</p>'}`);
  }
  if (action === 'add') {
    button.disabled = true;
    try {
      await addToCart(id, button.dataset.variant);
      report('Celular adicionado. Você pode alterar a opção no carrinho.');
    } catch (error) { report(error.message); }
    finally { button.disabled = false; }
  }
  if (!['favorite','compare'].includes(action)) return;
  button.disabled = true;
  try {
    const found = findProduct(id);
    if (!found) throw new Error('Este modelo não está mais disponível.');
    const added = await change(data => {
      const list = action === 'favorite' ? data.favorites : data.compare;
      const index = list.indexOf(id);
      if (index >= 0) { list.splice(index, 1); return false; }
      if (action === 'compare' && list.length >= 3) throw new Error('O comparador aceita até três celulares. Remova um para adicionar outro.');
      list.push(id);
      return true;
    });
    report(`${added ? 'Adicionado a' : 'Removido de'} ${action === 'favorite' ? 'favoritos' : 'comparação'}.`);
    document.dispatchEvent(new CustomEvent(`nexus:${action}`, {detail:id}));
  } catch (error) { report(error.message); }
  finally { button.disabled = false; }
});
document.addEventListener('keydown', event => {
  const navPanel = document.getElementById('nav');
  if (event.key === 'Escape' && navPanel?.classList.contains('open')) {
    navPanel.classList.remove('open');
    const button = document.getElementById('mobile-toggle');
    button.setAttribute('aria-expanded','false');
    button.focus();
  }
});

export function orderLinks(order) {
  return `<span class="badge">${esc(statusText(order))}</span>`;
}

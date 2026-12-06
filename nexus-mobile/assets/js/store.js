// Domínio da demonstração: valores monetários em centavos e nenhuma credencial.
const KEY = 'nexus-mobile-v1';
export const PLACEHOLDER = 'assets/images/placeholder.svg';
export const LOGO = 'assets/icons/logo.svg';
export const DEMO = 'AMBIENTE DEMONSTRATIVO — NENHUM VALOR SERÁ COBRADO.';
export const CATEGORIES = ['Entrada', 'Intermediário', 'Premium', 'Gamer', 'Dobrável', 'Resistente', 'Teclado físico'];
export const STAGES = ['Pedido realizado', 'Pagamento aprovado', 'Pedido em separação', 'Pedido embalado', 'Pedido enviado', 'Em transporte', 'Saiu para entrega', 'Entregue'];
export const SPEC_FIELDS = {
  resolution: 'Resolução', front: 'Câmera frontal', rear: 'Câmeras traseiras', charging: 'Carregamento',
  nfc: 'NFC', dimensions: 'Dimensões', weight: 'Peso', connectivity: 'Conectividade detalhada'
};
export const SAMPLE_PERSON = { name:'Cliente Nexus', email:'cliente@example.com', phone:'00000000000' };
export const SAMPLE_ADDRESS = { cep:'00000000', street:'Rua Exemplo', number:'10', extra:'', district:'Bairro Exemplo', city:'São Paulo', uf:'SP' };
export const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
export const initialSettings = {
  name: 'NEXUS MOBILE', slogan: 'Tecnologia que conecta você ao futuro.', logo: LOGO,
  hours: 'Segunda a sexta, 9h–18h (demonstrativo)', whatsapp: '', instagram: '', facebook: '', taxId: '', storeAddress: '', phone: '',
  mission: 'Conectar pessoas ao futuro por meio da tecnologia, oferecendo produtos para diferentes necessidades e estilos de vida.',
  vision: 'Ser uma referência em compra de celulares pela clareza das informações e pela qualidade do atendimento.',
  values: 'Transparência, respeito à privacidade, atendimento humano e acesso à tecnologia.',
  timeline: '2018: nasce a ideia da loja especializada em telefonia móvel.\nAtendimento: a proposta se desenvolve com variedade de marcas e orientação ao cliente.\nExpansão digital: compra, pagamento e acompanhamento passam à vitrine online.',
  differences: 'Catálogo exclusivamente de celulares.\nComparação por ficha técnica.\nPreços e condições demonstrativos identificados.\nAcompanhamento das etapas do pedido.',
  story: 'A NEXUS MOBILE nasceu em 2018, a partir da paixão pela tecnologia e da vontade de aproximar as pessoas das grandes inovações do mundo dos smartphones.\n\nInicialmente idealizada como uma pequena loja especializada em telefonia móvel, a empresa desenvolveu uma proposta de atendimento personalizado, variedade de marcas e transparência nas compras.\n\nCom o crescimento do comércio eletrônico, a NEXUS MOBILE expandiu sua proposta para o ambiente digital, oferecendo uma experiência moderna de compra, pagamento e acompanhamento de pedidos.',
  freeInstallments: 6, interest: 1.49, pixPercent: 3, lowStock: 3
};
const initial = {
  cart: [], coupon: '', cartCep: '', cartShip: '', favorites: [], compare: [], recent: [], history: [],
  orders: [], overrides: {}, deleted: [], stockDelta: {}, brands: [], profiles: {}, session: '',
  notices: [], newsletter: false, settings: initialSettings,
  coupons: [{ code:'NEXUS10', percent:10, minimum:0, active:true }],
  shipping: [
    {id:'eco', name:'Econômica', price:1990, days:7, active:true},
    {id:'exp', name:'Expressa', price:3490, days:3, active:true},
    {id:'day', name:'Mesmo dia', price:4990, days:0, active:true},
    {id:'pickup', name:'Retirada na loja', price:0, days:1, active:true}
  ]
};
const copy = value => JSON.parse(JSON.stringify(value));
let memoryOnly = false;
function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    return { ...copy(initial), ...saved, settings:{ ...initialSettings, ...saved?.settings } };
  } catch {
    return copy(initial);
  }
}
export let state = readState();
export let rawCatalog = [];
export let catalog = [];
export const catalogError = { message:'' };
export const findProduct = id => catalog.find(product => product.id === id);
export const variantKey = (product, variant) => `${product.id}:${variant.id}`;
export const stock = (product, variant, data = state) => Math.max(0, variant.stock + (data.stockDelta[variantKey(product, variant)] || 0));
export const available = product => product.variants.some(option => stock(product, option) > 0);
export const capacityLabel = storage => storage && storage % 1024 === 0 ? `${storage / 1024} TB` : `${storage} GB`;
export const variantLabel = option => `${option.color} · ${option.storage ? capacityLabel(option.storage) : 'Capacidade não informada'}`;
export const marketQuote = (product, variant) => product.marketQuotes?.find(item => item.storage === variant?.storage);
export function priceFor(product, variant, list = false) {
  if (Array.isArray(product.marketQuotes)) return variant ? marketQuote(product,variant)?.price ?? null : product.price;
  const price = list ? product.price : product.sale ?? product.price;
  return price === null ? null : price + (variant?.adjustment || 0);
}
export const purchasable = (product,variant) => Boolean(variant && stock(product,variant) > 0 && priceFor(product,variant) !== null);
export const defaultVariant = product => product.variants.find(option => purchasable(product,option)) ||
  product.variants.find(option => priceFor(product,option) !== null) || product.variants.find(option => stock(product,option)) || product.variants[0];
export const money = cents => new Intl.NumberFormat('pt-BR', { style:'currency', currency:'BRL' }).format(cents / 100);
export const date = value => new Intl.DateTimeFormat('pt-BR', { dateStyle:'short' }).format(new Date(value));
export const dateTime = value => new Intl.DateTimeFormat('pt-BR', { dateStyle:'short', timeStyle:'short' }).format(new Date(value));
export const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
export const slug = value => normalize(value).replace(/\+/g, ' plus ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const digits = value => String(value ?? '').replace(/\D/g, '');
export const newId = () => [...crypto.getRandomValues(new Uint8Array(8))].map(value => value.toString(16).padStart(2, '0')).join('').toUpperCase();
export const productUrl = product => `produto.html?id=${encodeURIComponent(product.id)}`;
export const orderUrl = order => `rastreamento.html?codigo=${encodeURIComponent(order.code)}`;
export const report = message => document.dispatchEvent(new CustomEvent('nexus:message', {detail:message}));

function refreshCatalog() {
  const products = new Map(rawCatalog.map(product => [product.id, product]));
  for (const product of Object.values(state.overrides)) products.set(product.id, product);
  catalog = [...products.values()].filter(product => !state.deleted.includes(product.id));
}

export async function loadCatalog() {
  try {
    const response = await fetch('data/products.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    rawCatalog = await response.json();
    if (!Array.isArray(rawCatalog)) throw new Error('Formato do catálogo inválido');
  } catch {
    rawCatalog = [];
    catalogError.message = 'Não foi possível carregar o catálogo. Verifique a conexão e tente recarregar.';
  }
  refreshCatalog();
}

// Uma gravação para carrinho, pedido e estoque; usa Web Locks quando disponível.
export async function change(operation) {
  const run = () => {
    state = memoryOnly ? state : readState();
    refreshCatalog();
    const next = copy(state);
    const result = operation(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch (error) {
      if (error.name !== 'SecurityError') throw new Error('Não foi possível salvar. Verifique o espaço do navegador e tente novamente.');
      if (!memoryOnly) report('Armazenamento bloqueado: os dados serão mantidos somente nesta página.');
      memoryOnly = true;
    }
    state = next;
    refreshCatalog();
    document.dispatchEvent(new Event('nexus:state'));
    return result;
  };
  return navigator.locks?.request ? navigator.locks.request(KEY, run) : run();
}
window.addEventListener('storage', event => {
  if ((event.key === KEY || event.key === null) && !memoryOnly) {
    state = readState();
    refreshCatalog();
    document.dispatchEvent(new Event('nexus:state'));
  }
});

export function addToCart(productId, variantId, quantity = 1) {
  return change(data => {
    const product = findProduct(productId);
    const variant = product?.variants.find(option => option.id === variantId);
    if (!variant || priceFor(product,variant) === null) throw new Error('Escolha uma opção com cotação disponível.');
    const key = variantKey(product, variant);
    const line = data.cart.find(item => item.key === key);
    const total = (line?.quantity || 0) + quantity;
    if (!Number.isSafeInteger(quantity) || quantity < 1 || total > stock(product, variant, data)) throw new Error('Quantidade acima do estoque demonstrativo.');
    if (line) line.quantity = total;
    else data.cart.push({key, productId, variantId, quantity});
  });
}

export function cartLines(data = state) {
  return data.cart.map(item => {
    const product = findProduct(item.productId);
    const variant = product?.variants.find(option => option.id === item.variantId);
    return { ...item, product, variant, unit:variant ? priceFor(product, variant) : null,
      listUnit:variant ? priceFor(product,variant,true) : null, stock:variant ? stock(product, variant, data) : 0 };
  });
}

export function quote(data = state, shipping = null) {
  const lines = cartLines(data);
  const subtotal = lines.reduce((sum, line) => sum + (line.listUnit ?? 0) * line.quantity, 0);
  const merchandise = lines.reduce((sum, line) => sum + (line.unit ?? 0) * line.quantity, 0);
  const coupon = data.coupons.find(item => item.active && item.code === data.coupon && merchandise >= item.minimum);
  const discount = coupon ? Math.round(merchandise * coupon.percent / 100) : 0;
  const freight = shipping?.price || 0;
  return { lines, subtotal, merchandise, promotion:subtotal - merchandise, coupon, discount, freight,
    total:merchandise - discount + freight, valid:lines.length > 0 && lines.every(line => line.variant && line.unit !== null && line.quantity <= line.stock) };
}

export const pixTotal = (value, settings = state.settings) => value.total - Math.round((value.merchandise - value.discount) * settings.pixPercent / 100);
export function installment(amount, count, settings = state.settings) {
  const months = Math.min(12, Math.max(1, Number(count) || 1));
  const rate = months <= settings.freeInstallments ? 0 : settings.interest / 100;
  // Tabela Price: parcelas fixas com juros mensais, última ajustada aos centavos.
  const exact = rate ? amount * rate / -Math.expm1(-months * Math.log1p(rate)) : amount / months;
  const total = Math.round(exact * months);
  const regular = Math.floor(total / months);
  const extra = total % months;
  return { months, regular, extra, total, interest:total - amount, rate };
}

export function shippingOptions(cep, data = state) {
  if (!validCep(cep)) return [];
  return data.shipping.filter(option => option.active && (option.id !== 'day' || digits(cep) === '00000000'));
}
export const validCep = cep => /^00000-?00[01]$/.test(String(cep).trim());
export const validEmail = email => /^[a-z0-9._+-]+@example\.(com|org|net)$/i.test(String(email).trim());
export const validPerson = person => /^Cliente (Nexus|Teste|Demo)( [A-Za-z0-9 ]{1,20})?$/i.test(person.name.trim()) && validEmail(person.email) && /^0{10,11}$/.test(digits(person.phone));
export const validAddress = address => validCep(address.cep) && /^(Rua|Avenida) (Exemplo|Teste|Demo)( [0-9]{1,3})?$/i.test(address.street.trim()) &&
  /^[0-9]{1,5}$/.test(address.number.trim()) && (!address.extra.trim() || /^(Apto|Bloco|Casa) [0-9A-Z]{1,5}$/i.test(address.extra.trim())) &&
  /^(Bairro )?(Exemplo|Teste|Demo)$/i.test(address.district.trim()) &&
  /^(São Paulo|Curitiba|Rio de Janeiro|Belo Horizonte|Cidade Demo|Cidade Teste)$/i.test(address.city.trim()) && UFS.includes(address.uf);

// Ponto de extensão para a consulta real via servidor. Nenhum CEP sai do navegador.
export async function lookupCep(cep) {
  return digits(cep) === SAMPLE_ADDRESS.cep ? { ...SAMPLE_ADDRESS } : null;
}
export const formatAddress = address => `${address.street}, ${address.number}${address.extra ? ` (${address.extra})` : ''} · ${address.district} · ${address.city}/${address.uf} · CEP ${address.cep}`;
export function eta(order) {
  const delivery = new Date(order.paidAt || order.createdAt);
  delivery.setDate(delivery.getDate() + order.shipping.days);
  return date(delivery);
}
export const statusOf = order => order.status === 'waiting' && Date.now() >= order.expiresAt ? 'expired' : order.status;
export const statusText = order => ({waiting:'Aguardando pagamento', expired:'Pagamento expirado', canceled:'Cancelado', paid:STAGES[order.stage]})[statusOf(order)];
export function notify(data, text) {
  data.notices = [{ id:newId(), text, time:Date.now(), owner:data.session }, ...data.notices].slice(0, 30);
}
export function paidSales(data = state) {
  const totals = new Map();
  for (const order of data.orders.filter(item => item.status === 'paid')) {
    for (const line of order.items) totals.set(line.productId, (totals.get(line.productId) || 0) + line.quantity);
  }
  return totals;
}

export function makeOrder(data, {person, address, shippingId, method, count}) {
  const shipping = shippingOptions(address.cep, data).find(item => item.id === shippingId);
  const value = quote(data, shipping);
  if (!shipping || !value.valid || !validPerson(person) || !validAddress(address)) throw new Error('O pedido mudou ou contém dados inválidos. Confira o carrinho e refaça a revisão.');
  if (!['pix','card'].includes(method)) throw new Error('Forma de pagamento inválida.');
  const card = installment(value.total, count, data.settings);
  const code = `NX-${newId()}`;
  const now = Date.now();
  return {
    code, owner:person.email.toLowerCase(), name:person.name, address:{...address}, shipping:{ ...shipping },
    tracking:`NXSIM-${code.slice(3)}`, carrier:shipping.id === 'pickup' ? 'Retirada demonstrativa' : 'Nexus Entregas (fictícia)',
    method, installments:method === 'card' ? card : null, total:method === 'pix' ? pixTotal(value, data.settings) : card.total,
    subtotal:value.subtotal, promo:value.promotion, discount:value.discount, coupon:value.coupon?.code || '',
    items:value.lines.map(({key, productId, variantId, quantity, product, variant, unit}) => ({key, productId, variantId, quantity, name:product.name, variant:variantLabel(variant), unit})),
    createdAt:now, expiresAt:now + 5 * 60 * 1000, status:'waiting', stage:0, events:[{stage:0, time:now}]
  };
}

export function paymentSignature(order) {
  return JSON.stringify([order.items.map(item => [item.key, item.quantity, item.unit]), order.total, order.coupon,
    order.shipping.id, order.shipping.days, order.shipping.price, order.installments]);
}

export function approveOrder(data, order) {
  if (statusOf(order) !== 'waiting') throw new Error('Este pagamento não está aguardando aprovação.');
  // Recalcula antes de debitar; uma alteração de carrinho ou preço invalida esta tentativa.
  const current = makeOrder(data, {person:{ name:order.name, email:order.owner, phone:SAMPLE_PERSON.phone },
    address:order.address, shippingId:order.shipping.id, method:order.method, count:order.installments?.months || 1});
  if (paymentSignature(current) !== paymentSignature(order)) throw new Error('Carrinho, estoque ou valores mudaram. Expire a tentativa e inicie um novo checkout.');
  for (const item of order.items) data.stockDelta[item.key] = (data.stockDelta[item.key] || 0) - item.quantity;
  order.status = 'paid';
  order.stage = 1;
  order.paidAt = Date.now();
  order.events.push({ stage:1, time:order.paidAt });
  data.cart = [];
  data.coupon = '';
  const profile = data.profiles[order.owner];
  if (profile && !profile.addresses.some(address => formatAddress(address) === formatAddress(order.address))) profile.addresses.push(order.address);
  data.notices = [{id:newId(), text:`Pagamento simulado aprovado: ${order.code}.`, time:Date.now(), owner:order.owner}, ...data.notices].slice(0, 30);
}

export function progressOrder(data, order, value) {
  if (value === 'cancel') {
    if (statusOf(order) === 'waiting') { order.status = 'canceled'; return; }
    if (order.status !== 'paid' || order.stage >= 4) throw new Error('O pedido já saiu para envio ou não pode ser cancelado.');
    for (const item of order.items) data.stockDelta[item.key] = (data.stockDelta[item.key] || 0) + item.quantity;
    order.status = 'canceled';
    order.events.push({stage:order.stage, time:Date.now(), canceled:true});
    return;
  }
  const stage = Number(value);
  if (order.status !== 'paid' || !Number.isInteger(stage) || stage <= order.stage || stage >= STAGES.length) throw new Error('Etapa indisponível.');
  for (let next = order.stage + 1; next <= stage; next += 1) order.events.push({stage:next, time:Date.now()});
  order.stage = stage;
}

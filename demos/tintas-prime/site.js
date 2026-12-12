const page = document.documentElement;
const menuToggle = document.querySelector('#menuToggle');
const nav = document.querySelector('#siteNav');
const mobile = matchMedia('(max-width: 760px)');

function setMenu(open) {
  menuToggle.hidden = !mobile.matches;
  menuToggle.setAttribute('aria-expanded', String(open));
  nav.hidden = mobile.matches && !open;
}

setMenu(false);
mobile.addEventListener('change', () => setMenu(false));
menuToggle.addEventListener('click', () => setMenu(nav.hidden));
nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    if (mobile.matches) {
      const section = document.querySelector(link.hash);
      section.setAttribute('tabindex', '-1');
      section.focus({ preventScroll: true });
      setMenu(false);
    }
  });
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});

const themeToggle = document.querySelector('#themeToggle');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let themePreference;
try {
  themePreference = localStorage.getItem('tintas-prime-theme');
} catch {
  // Theme controls still work if the browser blocks local storage.
}

function setTheme(dark) {
  page.dataset.theme = dark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(dark));
}

setTheme(themePreference ? themePreference === 'dark' : systemTheme.matches);
systemTheme.addEventListener('change', (event) => {
  if (!themePreference) setTheme(event.matches);
});
themeToggle.addEventListener('click', () => {
  const dark = page.dataset.theme !== 'dark';
  setTheme(dark);
  themePreference = page.dataset.theme;
  try {
    localStorage.setItem('tintas-prime-theme', themePreference);
  } catch {
    // The current page still keeps the selected theme.
  }
});

const filters = document.querySelectorAll('[data-filter]');
const products = document.querySelectorAll('[data-category]');
const filterStatus = document.querySelector('#filterStatus');
filters.forEach((filter) => {
  filter.addEventListener('click', () => {
    filters.forEach((button) => button.setAttribute('aria-pressed', String(button === filter)));
    let count = 0;
    products.forEach((product) => {
      product.hidden = filter.dataset.filter !== 'todos' && product.dataset.category !== filter.dataset.filter;
      if (!product.hidden) count += 1;
    });
    filterStatus.textContent = count === 1 ? '1 produto exibido.' : `${count} produtos exibidos.`;
  });
});

const room = document.querySelector('#roomPreview');
const simStatus = document.querySelector('#simStatus');
const swatches = document.querySelectorAll('[data-color]');
function showColor(swatch) {
  const color = swatch.dataset.color;
  room.style.setProperty('--wall', color);
  swatches.forEach((button) => button.setAttribute('aria-pressed', String(button === swatch)));
  simStatus.textContent = `Cor ativa: ${swatch.textContent} · ${color.toUpperCase()}`;
}

swatches.forEach((swatch) => swatch.addEventListener('click', () => showColor(swatch)));
document.querySelectorAll('[data-preview]').forEach((link) => {
  link.addEventListener('click', () => {
    const swatch = Array.from(swatches).find((button) => button.dataset.color === link.dataset.preview);
    if (swatch) showColor(swatch);
  });
});

const paintForm = document.querySelector('#paintForm');
const calcResult = document.querySelector('#calcResult');
const measurement = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
paintForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const width = document.querySelector('#largura').valueAsNumber;
  const height = document.querySelector('#altura').valueAsNumber;
  const coats = Number(document.querySelector('#demaos').value);
  const coverage = document.querySelector('#rendimento').valueAsNumber;
  const area = width * height;
  const liters = area * coats / coverage;

  if (!Number.isFinite(area) || !Number.isFinite(liters) || area <= 0 || liters <= 0) {
    calcResult.textContent = 'Confira as medidas e o rendimento informados.';
    return;
  }

  const areaText = area < 0.01 ? 'menos de 0,01 m²' : `${measurement.format(area)} m²`;
  const litersText = liters < 0.01 ? 'menos de 0,01 L' : `${measurement.format(liters)} L`;
  const coatsText = coats === 1 ? '1 demão' : `${coats} demãos`;
  calcResult.textContent = `Área: ${areaText}. Estimativa para ${coatsText}: ${litersText}.`;
});

const contactForm = document.querySelector('#contactForm');
const nameField = document.querySelector('#nome');
const formStatus = document.querySelector('#formStatus');
const messageActions = document.querySelector('#messageActions');
const messagePreview = document.querySelector('#messagePreview');
const whatsappLink = document.querySelector('#whatsappLink');

contactForm.addEventListener('input', (event) => {
  if (event.target === messagePreview) return;
  nameField.setCustomValidity('');
  if (!messageActions.hidden) {
    messageActions.hidden = true;
    formStatus.textContent = 'Dados alterados. Prepare a mensagem novamente para atualizar o texto.';
  }
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = nameField.value.trim();
  if (!name) {
    nameField.setCustomValidity('Digite um nome para preparar a mensagem.');
    nameField.reportValidity();
    return;
  }

  const project = document.querySelector('#tipoProjeto').value;
  const location = document.querySelector('#local').value.trim() || 'Não informado';
  const details = document.querySelector('#detalhes').value.trim() || 'Sem detalhes adicionais';
  const message = [
    'Olá! Testei o formulário de orçamento da demo Tintas Prime.',
    `Nome: ${name}`,
    `Tipo de projeto: ${project}`,
    `Cidade / bairro: ${location}`,
    `Detalhes: ${details}`,
  ].join('\n');

  messagePreview.value = message;
  whatsappLink.href = `https://wa.me/5511942038103?text=${encodeURIComponent(message)}`;
  messageActions.hidden = false;
  formStatus.textContent = 'Mensagem preparada. Nenhum orçamento foi enviado.';
});

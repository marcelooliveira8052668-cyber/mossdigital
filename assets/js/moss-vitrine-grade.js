/* Grade estilo galeria: categorias em botões (sincronizadas com o <select>
   existente) e "mostrar mais" sobre o filtro já feito por moss-carrossel.js.
   Sem este JS, a grade mostra todos os cards e o <select> continua visível. */
(() => {
  'use strict';
  const root = document.querySelector('#modelos'), rail = document.querySelector('#cards');
  const input = document.querySelector('#busca-modelo'), select = document.querySelector('#categoria-modelo');
  if (!root || !rail || !select) return;
  const cards = [...rail.querySelectorAll(':scope > article')];
  const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const texts = new Map(cards.map(c => [c, norm(c.textContent)]));

  /* ---- Categorias como botões (linha superior, como na referência) ---- */
  const nav = document.querySelector('[data-vitrine-categorias]');
  if (nav) {
    const counts = {};
    cards.forEach(c => { const k = c.dataset.category || ''; counts[k] = (counts[k] || 0) + 1; });
    // Categoria presente nos cards mas ausente no <select> entra nas duas listas.
    Object.keys(counts).forEach(k => {
      if (k && ![...select.options].some(o => o.value === k)) {
        const o = document.createElement('option'); o.value = k; o.textContent = k; select.appendChild(o);
      }
    });
    const valores = [...select.options].map(o => o.value);
    valores.forEach(valor => {
      const total = valor === 'Todos' ? cards.length : (counts[valor] || 0);
      if (valor !== 'Todos' && total === 0) return; // sem sites: não anuncia botão vazio
      const rotulo = valor === 'Todos' ? 'Todos os sites' : valor;
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.categoria = valor; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '';
      b.append(document.createTextNode(rotulo + ' '));
      const s = document.createElement('span'); s.className = 'vitrine-conta'; s.textContent = total;
      b.appendChild(s);
      nav.appendChild(b);
    });
    const syncPills = () => {
      const atual = select.value || 'Todos';
      nav.querySelectorAll('button[data-categoria]').forEach(b =>
        b.setAttribute('aria-pressed', String(b.dataset.categoria === atual)));
    };
    nav.addEventListener('click', event => {
      const b = event.target.closest('button[data-categoria]');
      if (!b) return;
      select.value = b.dataset.categoria;
      syncPills();
      select.dispatchEvent(new Event('change', { bubbles: true })); // moss-carrossel.js filtra
    });
    select.addEventListener('change', syncPills);
    const reset = document.querySelector('[data-reset]');
    if (reset) reset.addEventListener('click', syncPills);
    root.classList.add('grade-pills-ativa'); // esconde o <select> só quando há botões
    syncPills();
  } else if (root.querySelector('[data-moss-category]')) {
    // Versão publicada: os botões .moss-quick já existem no HTML; só escondemos o <select>.
    root.classList.add('grade-pills-ativa');
  }

  /* ---- Mostrar mais (24 por vez), respeitando busca + categoria ---- */
  const PAGE = 24;
  let limit = PAGE, matches = cards;
  const mais = document.createElement('div');
  mais.className = 'vitrine-mais';
  const botao = document.createElement('button');
  botao.type = 'button'; botao.className = 'vitrine-mais-botao';
  botao.setAttribute('aria-controls', 'cards');
  mais.appendChild(botao); rail.after(mais);

  function recompute() {
    const q = norm((input ? input.value : '').trim());
    matches = cards.filter(c =>
      (select.value === 'Todos' || !select.value || c.dataset.category === select.value) &&
      texts.get(c).includes(q));
  }
  function applyLimit() {
    recompute();
    const set = new Set(matches);
    let shown = 0;
    cards.forEach(c => {
      const visivel = set.has(c) && shown < limit;
      if (visivel) shown++;
      c.hidden = !visivel;
    });
    const restantes = matches.length - shown;
    mais.hidden = matches.length === 0 || restantes <= 0;
    if (restantes > 0) {
      botao.textContent = `Mostrar mais sites (${restantes} restantes de ${matches.length})`;
    }
    rail.hidden = matches.length === 0;
  }
  function resetLimit() { limit = PAGE; applyLimit(); }

  botao.addEventListener('click', () => { limit += PAGE; applyLimit(); });
  // Os listeners do carrossel foram registrados antes (script anterior na ordem):
  // quando estes rodam, o filtro já aplicou e só ajustamos o limite visível.
  if (input) {
    input.addEventListener('input', resetLimit);
    input.addEventListener('search', resetLimit);
    input.addEventListener('keydown', event => { if (event.key === 'Escape') resetLimit(); });
  }
  select.addEventListener('change', resetLimit);
  const clear = document.querySelector('[data-clear]');
  if (clear) clear.addEventListener('click', resetLimit);
  const reset2 = document.querySelector('[data-reset]');
  if (reset2) reset2.addEventListener('click', resetLimit);

  applyLimit();
})();

import { state, catalog, findProduct, change, report, money, productUrl, defaultVariant, marketQuote,
  stock, priceFor, variantLabel, capacityLabel, paidSales, CATEGORIES, SPEC_FIELDS, PLACEHOLDER,
  addToCart, installment, pixTotal, validEmail, notify } from './store.js';
import { main, query, esc, options, checked, disabled, field, countOptions, pending, info, empty, heading, icon,
  btnIcon, cardGrid, compareButton, favoriteButton, imageUrl, external, bind, modal, uiAction, syncUI,
  installmentText, results, moneyInput, toCents, readForm, displayPrice, marketDate } from './ui.js';

function section(title, kicker, products, href = '', subtitle = '') {
  return `<section class="section"><div class="head"><div><div class="eyebrow">${kicker}</div><h2>${title}</h2>
    ${subtitle ? `<p class="muted">${subtitle}</p>` : ''}</div>${href ? `<a class="btn flat" href="${href}">Ver mais ${icon('arrow')}</a>` : ''}</div>
    ${products.length ? cardGrid(products) : info('Sem produtos nesta seleção no momento.')}</section>`;
}

export function home() {
  const slides = [
    ['LOJA ESPECIALIZADA EM SMARTPHONES','Tecnologia que conecta você ao <em>futuro.</em>','Do básico ao dobrável: encontre o celular que combina com a sua rotina.','Explorar celulares','catalogo.html'],
    ['SELEÇÃO DA VITRINE','Conheça os <em>destaques.</em>','Explore modelos selecionados do catálogo e veja as diferenças entre marcas e configurações.','Ver lançamentos','catalogo.html?colecao=lancamentos'],
    ['REFERÊNCIAS DO MERCADO BRASILEIRO','Mais possibilidades para <em>escolher.</em>','Veja as cotações datadas e simule o pagamento antes de decidir.','Ver ofertas consultadas','catalogo.html?colecao=ofertas']
  ];
  const benefits = [['truck','Entrega simulada','Escolha entre quatro modalidades'],['shield','Garantia demo','Consulte as condições na ficha'],
    ['card','Pix e cartão','Simule pagamentos e parcelas'],['chat','Central de ajuda','Informações em todas as etapas']];
  const totals = paidSales();
  const selling = catalog.filter(product => totals.has(product.id)).sort((a,b) => totals.get(b.id) - totals.get(a.id)).slice(0,4);
  const brands = [...new Set([...catalog.map(product => product.brand), ...state.brands])].sort((a,b) => a.localeCompare(b,'pt-BR'));
  const featured = catalog.filter(product => product.featured).slice(0,4);
  const recent = state.recent.map(findProduct).filter(Boolean).slice(0,4);
  const recommended = catalog.filter(product => product.category === (recent[0]?.category || 'Intermediário') && !recent.includes(product)).slice(0,4);
  main.innerHTML = `<section class="hero" aria-roledescription="carrossel" aria-label="Destaques">
    <img src="assets/images/hero.svg" width="760" height="480" alt="Ilustração de smartphones conceituais sem marca">
    <div class="hero-copy" id="slide" aria-live="polite"></div>
    <div class="hero-controls">${btnIcon('left','Destaque anterior','id="prev-slide"')}<span class="badge" id="slide-count"></span>${btnIcon('right','Próximo destaque','id="next-slide"')}</div>
  </section>
  <div class="benefits">${benefits.map(([glyph,title,sub]) => `<div class="benefit">${icon(glyph)}<div><b>${title}</b><small>${sub}</small></div></div>`).join('')}</div>
  ${section('Escolhas em destaque','Vitrine',featured,'catalogo.html')}
  ${section('Lançamentos da seleção','Descubra',catalog.filter(product => product.launch).slice(0,4),'catalogo.html?colecao=lancamentos','Destaques de gerações selecionadas; confira o ano de cada modelo.')}
  ${section('Ofertas consultadas','Referências de mercado',catalog.filter(product => product.marketQuotes?.length && !featured.includes(product)).slice(0,4),'catalogo.html?colecao=ofertas','Anúncios observados em varejistas brasileiros. A loja não vende ou garante esses preços.')}
  ${section('Mais vendidos','Atividade deste navegador',selling,'',selling.length ? 'Ranking de compras simuladas.' : 'O ranking aparece depois das primeiras compras simuladas.')}
  ${section('Recomendados para você','Para explorar',recommended,'catalogo.html')}
  ${recent.length ? section('Visualizados recentemente','Seu histórico local',recent) : ''}
  <section class="section" id="marcas"><div class="eyebrow">Escolha pelo fabricante</div><h2>Explore por marca</h2><div class="brands">
    <a href="catalogo.html?colecao=xiaomi">Xiaomi, Redmi e POCO</a>
    ${brands.map(brand => `<a href="catalogo.html?marca=${encodeURIComponent(brand)}">${esc(brand)}</a>`).join('')}</div></section>
  <section class="section"><div class="eyebrow">Exemplos fictícios</div><h2>Como é a experiência</h2>
    <div class="grid three">${[['“Comparei câmeras e telas antes de escolher.”','Cliente fictícia A'],['“Testei o Pix e acompanhei todas as etapas.”','Cliente fictício B'],['“Encontrei um modelo simples com teclado físico.”','Cliente fictícia C']].map(([quote,person]) =>
      `<article class="panel"><p>${quote}</p><small>${person} · Depoimento demonstrativo</small></article>`).join('')}</div></section>
  <section class="panel section"><div class="eyebrow">Newsletter demonstrativa</div><h2>Receba novidades na simulação</h2>
    <p>Use um e-mail de exemplo. Registramos apenas a confirmação local; nenhum e-mail será enviado.</p>
    <form class="form-grid" id="newsletter">${field('E-mail de exemplo','email','', 'type="email" required maxlength="65" placeholder="cliente@example.com" autocomplete="off"')}<div class="row"><button class="btn primary">Simular inscrição</button></div></form>
    <p id="newsletter-status" role="status" class="muted">${state.newsletter ? 'Inscrição demonstrativa registrada neste navegador.' : ''}</p>
  </section>`;
  let index = 0;
  function showSlide() {
    const [label,title,text,button,href] = slides[index];
    document.getElementById('slide').innerHTML = `<div class="badge">${label}</div><h1>${title}</h1><p>${text}</p><div class="row">
      <a class="btn primary" href="${href}">${button} ${icon('arrow')}</a><a class="btn flat hero-compare" href="comparador.html">Comparar modelos</a></div>`;
    document.getElementById('slide-count').textContent = `${index + 1} / ${slides.length}`;
  }
  const shift = amount => { index = (index + amount + slides.length) % slides.length; showSlide(); };
  main.querySelector('#prev-slide').addEventListener('click', () => shift(-1));
  main.querySelector('#next-slide').addEventListener('click', () => shift(1));
  showSlide();
  bind(main, '#newsletter', async ({email}, form) => {
    if (!validEmail(email)) throw new Error('Use um e-mail de teste, como cliente@example.com.');
    await change(data => { data.newsletter = true; notify(data, 'Inscrição demonstrativa na newsletter registrada.'); });
    form.reset();
    main.querySelector('#newsletter-status').textContent = 'Inscrição demonstrativa registrada neste navegador.';
  });
}

const unique = values => [...new Set(values.filter(value => value !== null && value !== ''))].sort((a,b) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b),'pt-BR'));
const select = (label, name, values, current = '', formatter = value => value) =>
  `<label>${label}<select name="${name}"><option value="">Todas as opções</option>${options(values,current,formatter)}</select></label>`;

export function catalogPage() {
  const collection = query.get('colecao');
  const title = ({ofertas:'Ofertas consultadas', lancamentos:'Lançamentos da seleção', xiaomi:'Xiaomi, Redmi e POCO'})[collection] || 'Todos os celulares';
  const variants = catalog.flatMap(product => product.variants);
  main.classList.add('page');
  main.innerHTML = `${heading(title, 'Combine filtros para encontrar seu próximo celular. As referências de preço são datadas; estoque e checkout são simulados.')}
  <div class="catalog-layout"><aside class="panel"><h2>Filtros</h2><form class="stack" id="filters">
    ${field('Buscar no catálogo','text',query.get('q'), 'type="search" maxlength="70"')}
    ${select('Marca','brand',unique([...catalog.map(product => product.brand), ...state.brands]),query.get('marca'))}
    <div class="form-grid">${field('Mínimo (R$)','min','',moneyInput)}${field('Máximo (R$)','max','',moneyInput)}</div>
    ${select('Cor','color',unique(variants.map(option => option.color)))}
    ${select('RAM','ram',unique(catalog.map(product => product.ram)),'',value => `${value} GB`)}
    ${select('Armazenamento','storage',unique(variants.map(option => option.storage)),'',capacityLabel)}
    ${select('Bateria mínima','battery',[3000,4000,5000,5500,6000,6500],'',value => `${value} mAh`)}
    ${select('Rede','network',unique(catalog.map(product => product.network)))}
    ${select('Sistema operacional','os',unique(catalog.map(product => product.os)))}
    ${select('Categoria','category',CATEGORIES)}
    ${select('Disponibilidade','availability',['Em estoque','Sem estoque'])}
    ${select('Cotação de mercado','reference',['Com cotação','Sem cotação'])}
    <label>Ordenar<select name="sort"><option value="">Relevância</option><option value="asc">Menor preço</option><option value="desc">Maior preço</option></select></label>
    <button class="btn" type="button" id="clear">Limpar todos os filtros</button>
  </form></aside><section aria-label="Resultados do catálogo"><p role="status" id="results-count"></p><div id="results"></div>
  <button class="btn section" type="button" id="more">Mostrar mais celulares</button></section></div>`;
  const form = main.querySelector('#filters');
  let limit = 18;
  function render(preserveFocus = false) {
    const filters = readForm(form);
    // Cor, capacidade, disponibilidade e faixa de preço testam a mesma variante.
    const matches = results(filters.text).map(product => {
      const matching = product.variants.filter(option => {
        const price = priceFor(product,option);
        return (!filters.color || option.color === filters.color) && (!filters.storage || option.storage === Number(filters.storage)) &&
          (!filters.reference || (filters.reference === 'Com cotação') === Boolean(marketQuote(product,option))) &&
          (!filters.min || price !== null && price >= toCents(filters.min)) &&
          (!filters.max || price !== null && price <= toCents(filters.max));
      });
      const inStock = matching.filter(option => stock(product, option) > 0);
      const eligible = filters.availability === 'Em estoque' ? inStock : matching;
      return {product, eligible, inStock, price:priceFor(product,defaultVariant({...product,variants:inStock.length ? inStock : matching}))};
    }).filter(({product,eligible,inStock}) => eligible.length &&
      (filters.availability !== 'Sem estoque' || !inStock.length) &&
      (!filters.brand || product.brand === filters.brand) && (!filters.ram || product.ram === Number(filters.ram)) &&
      (!filters.battery || product.battery >= Number(filters.battery)) &&
      (!filters.network || product.network === filters.network) && (!filters.os || product.os === filters.os) &&
      (!filters.category || product.category === filters.category) &&
      (collection !== 'ofertas' || product.marketQuotes?.length || product.sale !== null) &&
      (collection !== 'lancamentos' || product.launch) &&
      (collection !== 'xiaomi' || ['Xiaomi','Redmi','POCO'].includes(product.brand)));
    if (filters.sort) matches.sort((a,b) => {
      if (a.price === null) return b.price === null ? 0 : 1;
      if (b.price === null) return -1;
      return filters.sort === 'asc' ? a.price - b.price : b.price - a.price;
    });
    main.querySelector('#results-count').textContent = `${matches.length} ${matches.length === 1 ? 'celular encontrado' : 'celulares encontrados'}`;
    const list = main.querySelector('#results');
    list.innerHTML = matches.length ? cardGrid(matches.slice(0,limit).map(({product,eligible,inStock}) =>
      ({...product, variants:inStock.length ? inStock : eligible}))) : empty('Nenhum celular encontrado','Experimente alterar os filtros ou a pesquisa.');
    const more = main.querySelector('#more');
    more.hidden = matches.length <= limit;
    if (preserveFocus) list.querySelectorAll('h3 a')[Math.max(0, limit - 18)]?.focus();
  }
  form.addEventListener('input', () => { limit = 18; render(); });
  form.addEventListener('submit', event => event.preventDefault());
  main.querySelector('#clear').addEventListener('click', () => {
    if (collection) { location.href = 'catalogo.html'; return; }
    for (const control of form.elements) if (['INPUT','SELECT'].includes(control.tagName)) control.value = '';
    history.replaceState(null, '', 'catalogo.html');
    limit = 18;
    render();
  });
  main.querySelector('#more').addEventListener('click', () => { limit += 18; render(true); });
  render();
}

const specRows = product => [
  ['Marca',product.brand],['Modelo',product.model],['Ano da geração',product.year],['Categoria',product.category],
  ['Cores',unique(product.variants.map(option => option.color)).join(', ')],
  ['Armazenamento',unique(product.variants.map(option => option.storage)).map(capacityLabel).join(', ')],
  ['Memória RAM',product.ram ? `${product.ram} GB` : null],['Processador',product.cpu],['Tela',product.screen],
  ['Bateria',product.battery ? `${product.battery} mAh` : null],['Sistema operacional',product.os],['Rede móvel',product.network],
  ...Object.entries(SPEC_FIELDS).map(([key,label]) => [label, product.specs[key]]),['Garantia',product.guarantee]
];
const descriptions = {
  Entrada:'Uma opção para tarefas do dia a dia, como ligações, mensagens e navegação.',
  Intermediário:'Uma opção para equilibrar recursos, capacidade e preço na rotina.',
  Premium:'Um modelo para quem procura os recursos avançados da sua geração.',
  Gamer:'Modelo selecionado para quem quer comparar processamento, tela e bateria para jogos.',
  Dobrável:'O design articulado oferece um formato alternativo. Confira qual tela é indicada na ficha.',
  Resistente:'Modelo incluído na seleção de resistência. Confirme os testes, certificações e limites com o fabricante.',
  'Teclado físico':'Celular com botões físicos, indicado para quem prefere um aparelho tradicional.'
};

export async function productPage() {
  const product = findProduct(query.get('id'));
  main.classList.add('page');
  if (!product) { main.innerHTML = empty('Celular não encontrado','O endereço é inválido ou o modelo foi removido.'); return; }
  document.title = `${product.name} | NEXUS MOBILE`;
  document.querySelector('[property="og:title"]').content = document.title;
  document.querySelector('[name=description]').content = `${product.name}: confira as especificações e simule uma compra na NEXUS MOBILE.`;
  try {
    await change(data => {
      data.recent = [product.id, ...data.recent.filter(id => id !== product.id)].slice(0,12);
      data.history = [{id:product.id,time:Date.now()}, ...data.history].slice(0,30);
    });
  } catch (error) { report(error.message); }
  const photos = product.images.filter(item => imageUrl(item.url)).slice(0,3);
  if (!photos.length) photos.push({url:PLACEHOLDER, label:'Fotografia não disponível'});
  const similar = catalog.filter(item => item.id !== product.id && (item.brand === product.brand || item.category === product.category)).slice(0,4);
  main.innerHTML = `<p><a href="catalogo.html">Catálogo</a> / <a href="catalogo.html?marca=${encodeURIComponent(product.brand)}">${esc(product.brand)}</a></p>
    <div class="split equal"><section class="panel" aria-label="Galeria de imagens">
      <button type="button" class="media-button" id="zoom" aria-label="Ampliar imagem"><img id="main-photo" class="media-main" src="${esc(imageUrl(photos[0].url))}" width="440" height="405" alt="${esc(`${product.name} — ${photos[0].label}`)}" decoding="async" data-fallback></button>
      <div class="row section">${btnIcon('left','Imagem anterior','id="previous-photo"'+disabled(photos.length < 2))}<span id="photo-count" role="status"></span>${btnIcon('right','Próxima imagem','id="next-photo"'+disabled(photos.length < 2))}${btnIcon('zoom','Ampliar fotografia','id="zoom-button"')}</div>
      ${photos.length > 1 ? `<div class="row">${photos.map((item,index) =>
        `<button type="button" class="btn" data-photo="${index}" aria-label="${esc(item.label)}"><img class="thumb" src="${esc(imageUrl(item.url))}" alt="" width="76" height="64" loading="lazy" data-fallback></button>`).join('')}</div>` : ''}
      <p class="muted" id="photo-credit" hidden></p>
    </section><section class="panel">
      ${heading(product.name, `${product.brand} · ${product.category} · ${product.network}`, 'Ficha do produto')}
      ${info('Cotação de referência, sem frete, sujeita a alteração no vendedor. Estoque, garantia e checkout desta loja são demonstrativos.')}
      <form class="stack" id="buy">
        <label>Cor e armazenamento<select name="variant">${product.variants.map(item =>
          `<option value="${esc(item.id)}"${item.id === defaultVariant(product).id ? ' selected' : ''}>${esc(variantLabel(item))}${priceFor(product,item) === null ? ' — sem cotação' : stock(product,item) ? '' : ' — sem estoque'}</option>`).join('')}</select></label>
        <div id="product-price" role="status"></div>
        ${field('Quantidade','quantity',1,'type="number" min="1" required class="quantity"')}
        <div class="row"><button class="btn primary" name="buy" value="now">Comprar agora</button>
          <button class="btn" name="buy" value="add">Adicionar ao carrinho</button>${favoriteButton(product)}${compareButton(product)}
          ${btnIcon('share','Compartilhar produto','id="share"')}</div>
      </form>
      <hr><label>Simular parcelas<select id="product-installments">${countOptions(Math.max(1,state.settings.freeInstallments))}</select></label>
      <div id="product-plan" role="status"></div>
    </section></div>
    <section class="panel section"><h2>Sobre o celular</h2><p>${esc(product.description || `${product.name} é um celular ${product.network} da seleção ${product.category.toLowerCase()} da NEXUS MOBILE. ${descriptions[product.category] || ''}`)}</p>
    <p class="muted">${product.source ? `Ficha consultada: <a href="${esc(external(product.source))}" target="_blank" rel="noopener noreferrer">ver fonte técnica</a>. Campos sem confirmação estão indicados.` : 'Ficha preliminar: os dados informados são referências a conferir na documentação oficial da variante regional. Campos vazios aparecem como pendentes.'}</p>
    <div class="table-scroll"><table><caption class="eyebrow">Ficha técnica</caption><tbody>${specRows(product).map(([label,value]) =>
      `<tr><th scope="row">${label}</th><td>${esc(value || pending)}</td></tr>`).join('')}</tbody></table></div></section>
    ${similar.length ? section('Produtos semelhantes','Veja também',similar) : ''}`;
  const form = main.querySelector('#buy');
  const selection = () => product.variants.find(option => option.id === form.elements.variant.value);
  const installments = main.querySelector('#product-installments');
  function updatePrice() {
    const option = selection();
    const amount = priceFor(product,option);
    const reference = marketQuote(product,option);
    const list = priceFor(product,option,true);
    const availableStock = stock(product,option);
    form.elements.quantity.max = Math.max(availableStock, 1);
    form.elements.quantity.value = Math.min(Number(form.elements.quantity.value) || 1, Math.max(availableStock, 1));
    for (const button of form.querySelectorAll('button[name=buy]')) button.disabled = !availableStock || amount === null;
    main.querySelector('#product-price').innerHTML = `${amount !== null && list > amount ?
      `<del class="old">${money(list)}</del>` : ''}<div class="price">${displayPrice(amount)}${amount === null ? '' : ' à vista'}</div>
      ${reference ? `<p><a href="${esc(external(reference.url))}" target="_blank" rel="noopener noreferrer">Ver fonte da cotação</a> · ${esc(reference.store)} · ${esc(marketDate(reference.date))}<br><small>${esc(reference.condition || 'Cotação para aparelho novo')}. A cor pode variar conforme o anúncio.</small></p>` :
        `<p class="muted">${amount === null ? 'Não foi encontrado anúncio correspondente verificável para esta variante.' : 'Preço local configurado para simulação.'}</p>`}
      <small>${availableStock ? `${availableStock} em estoque demonstrativo` : 'Sem estoque nesta opção'}</small>`;
    installments.disabled = amount === null;
    if (amount === null) { main.querySelector('#product-plan').innerHTML = info('A simulação fica disponível quando houver uma cotação para a variante.'); return; }
    const plan = installment(amount, installments.value);
    main.querySelector('#product-plan').innerHTML = `<p class="muted">Cartão: ${installmentText(plan)} · Total ${money(plan.total)}<br>À vista: ${money(amount)} · Pix simulado: ${money(pixTotal({total:amount,merchandise:amount,discount:0}))}</p>`;
  }
  form.elements.variant.addEventListener('change', updatePrice);
  installments.addEventListener('change', updatePrice);
  bind(main, '#buy', async ({variant,quantity}, formNode, event) => {
    const button = event.submitter;
    if (button) button.disabled = true;
    try {
      await addToCart(product.id, variant, Number(quantity));
      if (button?.value === 'now') location.href = 'checkout.html';
      else report('Celular adicionado ao carrinho.');
    } finally { updatePrice(); }
  });
  updatePrice();

  let photoIndex = 0;
  const mainPhoto = main.querySelector('#main-photo');
  function showPhoto(index) {
    photoIndex = (index + photos.length) % photos.length;
    const item = photos[photoIndex];
    mainPhoto.setAttribute('data-fallback','');
    mainPhoto.src = imageUrl(item.url);
    mainPhoto.alt = `${product.name} — ${item.label}`;
    main.querySelector('#photo-count').textContent = `${photoIndex + 1} / ${photos.length} · ${item.label}`;
    const credit = main.querySelector('#photo-credit');
    credit.hidden = !item.author;
    credit.innerHTML = item.author ? `<small>Foto: ${esc(item.author)} · <a href="${esc(external(item.source))}" target="_blank" rel="noopener noreferrer">Original: ${esc(item.title)}</a> · <a href="${esc(external(item.licenseUrl))}" target="_blank" rel="noopener noreferrer">${esc(item.license)}</a> · redimensionada. A cor e a versão regional podem variar.</small>` : '';
    for (const button of main.querySelectorAll('[data-photo]')) button.setAttribute('aria-pressed', String(Number(button.dataset.photo) === photoIndex));
  }
  main.querySelector('#previous-photo').addEventListener('click', () => showPhoto(photoIndex - 1));
  main.querySelector('#next-photo').addEventListener('click', () => showPhoto(photoIndex + 1));
  for (const button of main.querySelectorAll('[data-photo]')) button.addEventListener('click', () => showPhoto(Number(button.dataset.photo)));
  function zoom() {
    const dialog = modal(`<h2 id="shared-dialog-title">${esc(product.name)} — imagem ampliada</h2>
      <img src="${esc(mainPhoto.src)}" alt="${esc(mainPhoto.alt)}" data-fallback>
      <div class="row">${btnIcon('left','Imagem anterior','data-zoom-change="-1"'+disabled(photos.length < 2))}
      <span role="status">${photoIndex + 1} / ${photos.length}</span>
      ${btnIcon('right','Próxima imagem','data-zoom-change="1"'+disabled(photos.length < 2))}</div>`);
    for (const button of dialog.querySelectorAll('[data-zoom-change]')) button.addEventListener('click', () => {
      const direction = button.dataset.zoomChange;
      showPhoto(photoIndex + Number(direction));
      zoom();
      dialog.querySelector(`[data-zoom-change="${direction}"]`).focus();
    });
  }
  main.querySelector('#zoom').addEventListener('click', zoom);
  main.querySelector('#zoom-button').addEventListener('click', zoom);
  showPhoto(0);
  main.querySelector('#share').addEventListener('click', uiAction(async () => {
    const url = new URL(productUrl(product), location.href).href;
    try {
      if (navigator.share) await navigator.share({title:product.name,url});
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); report('Link copiado.'); }
      else throw new Error('Clipboard indisponível');
    } catch (error) {
      if (error.name === 'AbortError') return;
      modal(`<h2 id="shared-dialog-title">Compartilhar celular</h2>${field('Copie o link','url',url,'readonly')}`);
    }
  }));
}

export function comparePage() {
  main.classList.add('page');
  function render() {
    const products = state.compare.map(findProduct).filter(Boolean);
    const labels = ['Preço de referência à vista',...specRows(catalog[0] || {variants:[],specs:{}}).map(([label]) => label)];
    const values = products.map(product => [priceFor(product,defaultVariant(product)),...specRows(product).map(([,value]) => value)]);
    main.innerHTML = `${heading('Comparar celulares','Compare até três modelos. As linhas em azul têm diferenças entre dados preenchidos.')}
      <form class="panel row" id="add-compare"><label>Celular<select name="id" required><option value="">Escolher modelo</option>${options(catalog.filter(item => !state.compare.includes(item.id)).map(item => item.id),'', id => findProduct(id).name)}</select></label>
      <button class="btn primary"${disabled(products.length >= 3)}>Adicionar à comparação</button></form>
      ${products.length ? `<div class="panel section table-scroll" tabindex="0" role="region" aria-label="Tabela comparativa"><table><caption>Especificações lado a lado</caption>
      <thead><tr><th scope="col">Característica</th>${products.map(product => `<th scope="col"><a href="${productUrl(product)}">${esc(product.name)}</a><br>${compareButton(product)}</th>`).join('')}</tr></thead>
      <tbody>${labels.map((label,index) => {
        const compared = values.map(item => item[index]);
        const differs = new Set(compared.filter(Boolean)).size > 1;
        return `<tr${differs ? ' class="different"' : ''}><th scope="row">${label}${differs ? '<br><small>Diferença</small>' : ''}</th>${compared.map((value,productIndex) => {
          if (index) return `<td>${esc(value || pending)}</td>`;
          const product = products[productIndex];
          const variant = defaultVariant(product);
          const reference = marketQuote(product,variant);
          return `<td>${displayPrice(value)}${reference ? `<br><small>${reference.storage ? `${capacityLabel(reference.storage)} · ` : ''}${esc(marketDate(reference.date))}</small>` : ''}</td>`;
        }).join('')}</tr>`;
      }).join('')}</tbody></table></div>` : empty('Lista de comparação vazia','Adicione aparelhos acima ou pelo catálogo.')}`;
    bind(main, '#add-compare', async ({id}) => {
      await change(data => {
        if (!findProduct(id) || data.compare.includes(id) || data.compare.length >= 3) throw new Error('Escolha um novo modelo. Limite de três.');
        data.compare.push(id);
      });
      render();
      main.querySelector('select').focus();
    });
  }
  render();
  document.addEventListener('nexus:compare', () => { render(); main.querySelector('select').focus(); });
}

export function favoritesPage() {
  main.classList.add('page');
  function render() {
    const products = state.favorites.map(findProduct).filter(Boolean);
    main.innerHTML = `${heading('Favoritos','Sua lista de desejos fica neste navegador.')}${products.length ?
      cardGrid(products) : empty('Ainda não há favoritos','Marque o coração nos produtos para encontrá-los aqui.')}`;
    syncUI();
  }
  render();
  document.addEventListener('nexus:favorite', () => {
    render();
    (main.querySelector('.favorite') || main.querySelector('.empty a'))?.focus();
  });
}

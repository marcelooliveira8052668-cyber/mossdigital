import { state, catalog, rawCatalog, catalogError, findProduct, change, report, newId, normalize, slug, digits, CATEGORIES, STAGES,
  SPEC_FIELDS, stock, variantKey, variantLabel, money, date, dateTime, paidSales, orderUrl, statusOf, statusText,
  progressOrder, LOGO } from './store.js';
import { main, esc, selected, checked, disabled, field, options, info, heading, imageUrl, external,
  moneyInput, toCents, bind, readForm, uiAction, shell, displayPrice } from './ui.js';

const panels = [['overview','Dashboard'],['products','Produtos e marcas'],['orders','Pedidos'],['coupons','Cupons'],['shipping','Fretes'],['settings','Configurações']];
const textarea = (label,name,value,max = 350) => `<label class="wide">${esc(label)}<textarea name="${name}" rows="3" maxlength="${max}">${esc(value)}</textarea></label>`;
const integer = (min,max) => `type="number" step="1" min="${min}" max="${max}" inputmode="numeric"`;
const lowStock = product => product.variants.reduce((sum, option) => sum + stock(product,option),0);
const cents = value => value === null || value === undefined ? '' : (value / 100).toFixed(2);
const rows = items => items.length ? items.map(item => `<li>${item}</li>`).join('') : '<li>Nenhum resultado.</li>';
const cell = text => `<td>${esc(text)}</td>`;

function dashboard() {
  const paid = state.orders.filter(order => order.status === 'paid');
  const today = new Date();
  today.setHours(0,0,0,0);
  const week = new Date(today);
  week.setDate(week.getDate() - (week.getDay() + 6) % 7);
  const month = new Date(today.getFullYear(),today.getMonth(),1);
  const year = new Date(today.getFullYear(),0,1);
  const sum = (from,to = Date.now()) => paid.filter(order => order.paidAt >= from && order.paidAt <= to)
    .reduce((total,order) => total + order.total,0);
  const periods = [['Hoje',today],['Semana atual',week],['Mês atual',month],['Ano atual',year]];
  const days = Array.from({length:7},(_, index) => {
    const from = new Date(today);
    from.setDate(from.getDate() - (6 - index));
    const to = new Date(from);
    to.setDate(to.getDate() + 1);
    return {label:date(from), amount:sum(from,to.getTime() - 1)};
  });
  const max = Math.max(1,...days.map(day => day.amount));
  const sells = [...paidSales()].sort((a,b) => b[1] - a[1]).slice(0,8);
  const low = catalog.filter(product => lowStock(product) <= state.settings.lowStock)
    .sort((a,b) => lowStock(a) - lowStock(b)).slice(0,15);
  return `<div class="grid">${periods.map(([label,from]) =>
    `<section class="panel"><h2 class="compact">${label}</h2><p class="price">${money(sum(from))}</p><small>Faturamento simulado</small></section>`).join('')}</div>
    <section class="panel section"><h2>Vendas dos últimos 7 dias</h2><p class="muted">Total de pedidos simulados pagos, incluindo frete. Cancelados não entram.</p>
    <div class="bar-chart">${days.map(day => `<div><span>${day.label}</span><meter min="0" max="${max}" value="${day.amount}" aria-label="${day.label}: ${money(day.amount)}"></meter><strong>${money(day.amount)}</strong></div>`).join('')}</div></section>
    <div class="split equal"><section class="panel"><h2>Mais vendidos</h2><ul>${rows(sells.map(([id,count]) =>
      `${esc(findProduct(id)?.name || state.orders.flatMap(order => order.items).find(item => item.productId === id)?.name || id)}: ${count} unidade(s)`))}</ul></section>
    <section class="panel"><h2>Estoque baixo</h2><p class="muted">Até ${state.settings.lowStock} unidades somando as variantes.</p><ul>${rows(low.map(product => `${esc(product.name)}: ${lowStock(product)}`))}</ul></section></div>
    <div class="row section"><button type="button" class="btn" id="export-orders">Exportar pedidos em CSV</button><button type="button" class="btn" id="export-stock">Exportar estoque em CSV</button></div>`;
}

function exportCsv(file, content) {
  // Evita que textos controlados sejam interpretados como fórmulas em planilhas.
  const safe = value => {
    const text = String(value ?? '');
    const neutral = /^[\s]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text) ? `'${text}` : text;
    return `"${neutral.replace(/"/g,'""')}"`;
  };
  const url = URL.createObjectURL(new Blob(['\ufeff',content.map(row => row.map(safe).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${file}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}

function productTable(search = '') {
  const matches = catalog.filter(product => normalize(`${product.name} ${product.brand}`).includes(normalize(search))).slice(0,150);
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="Lista de produtos"><table><caption>${matches.length} celular(es)</caption>
    <thead><tr><th scope="col">Celular</th><th scope="col">Preço base</th><th scope="col">Estoque</th><th scope="col">Ações</th></tr></thead>
    <tbody>${matches.map(product => `<tr><th scope="row">${esc(product.name)}</th>${cell(displayPrice(product.price))}${cell(lowStock(product))}
      <td><div class="row"><button type="button" class="btn" data-edit="${esc(product.id)}">Editar</button>
      <button type="button" class="btn danger" data-delete="${esc(product.id)}">Excluir</button></div></td></tr>`).join('')}</tbody></table></div>`;
}

function variantEditor(option,id) {
  return `<fieldset class="variant-editor" data-variant="${esc(option.id)}"><legend>Opção ${id}</legend><div class="form-grid">
    ${field('Cor (ou cor demo)','color',option.color,'required maxlength="45"')}
    ${field('Armazenamento em GB','storage',option.storage,integer(1,8192))}
    ${field('Estoque desta opção','stock',option.stock,`${integer(0,100000)} required`)}
    ${field('Acréscimo desta opção (R$)','adjustment',cents(option.adjustment),`${moneyInput} required`)}
  </div><button type="button" class="btn danger" data-remove-variant>Remover opção</button></fieldset>`;
}

function editor(product) {
  const variants = product?.variants.map(option => ({...option, stock:stock(product, option)})) ||
    [{id:newId(),color:'Cor A (demo)',storage:null,stock:0,adjustment:0}];
  const brands = [...new Set([...catalog.map(item => item.brand),...state.brands])].sort((a,b) => a.localeCompare(b,'pt-BR'));
  return `<section class="panel" id="product-editor"><h2>${product ? `Editar ${esc(product.name)}` : 'Cadastrar celular'}</h2>
    <p class="muted">Campos técnicos vazios aparecem como “Pendente de verificação”. Cadastre fotos somente com autorização.</p>
    <form id="edit-product" class="stack"><div class="form-grid">
      ${field('Nome de vitrine','name',product?.name,'required maxlength="95"')}
      ${field('Identificação do modelo','model',product?.model,'required maxlength="80"')}
      <label>Marca<select name="brand" required><option value="">Selecione</option>${options(brands,product?.brand)}</select></label>
      <label>Categoria<select name="category" required>${options(CATEGORIES,product?.category)}</select></label>
      <label>Rede<select name="network">${options(['4G','5G'],product?.network)}</select></label>
      ${field('Ano','year',product?.year,integer(1990,2100))}${field('RAM em GB','ram',product?.ram,integer(1,128))}
      ${field('Bateria em mAh','battery',product?.battery,integer(100,50000))}
      ${field('Processador','cpu',product?.cpu,'maxlength="100"')}${field('Tela','screen',product?.screen,'maxlength="100"')}
      ${field('Sistema operacional','os',product?.os,'maxlength="70"')}${field('Garantia demonstrativa','guarantee',product?.guarantee || '12 meses (simulação)','maxlength="70"')}
      ${field('Preço base em R$','price',cents(product?.price),moneyInput)}
      ${field('Preço promocional em R$','sale',cents(product?.sale),moneyInput)}
      ${Object.entries(SPEC_FIELDS).map(([key,label]) => field(label,key,product?.specs[key],'maxlength="160"')).join('')}
      ${field('Link HTTPS da fonte consultada','source',product?.source,'type="url" maxlength="350"','wide')}
      ${textarea('Descrição do celular','description',product?.description,1200)}
      <div class="row wide"><label class="inline"><input type="checkbox" name="featured"${checked(product?.featured)}> Destaque</label>
      <label class="inline"><input type="checkbox" name="launch"${checked(product?.launch)}> Seleção de lançamentos</label></div>
    </div><p class="muted">Alterar o preço, a promoção ou o acréscimo substitui as cotações deste modelo por valores locais de simulação.</p>
    <h3>Fotografias autorizadas (até 3)</h3>
    <p class="muted">Use URLs HTTPS ou arquivos em <code>assets/images/</code>. Cadastre os créditos e a licença para publicação.</p>
    <div class="form-grid">
      ${['Vista frontal','Vista traseira','Lateral ou perspectiva'].map((label,index) =>
        field(`${label} — URL ou caminho`,`image${index}`,product?.images.find(item => item.slot === index)?.url,'maxlength="500"','wide')).join('')}
    </div><h3>Opções e estoque</h3><div class="stack" id="variant-editors">${variants.map((option,index) => variantEditor(option,index + 1)).join('')}</div>
    <div class="row"><button type="button" class="btn" id="add-option">Adicionar opção</button>
      <button class="btn primary">Salvar celular</button><button type="button" class="btn" id="close-editor">Fechar edição</button></div>
    </form></section>`;
}

function orderTable() {
  if (!state.orders.length) return info('Faça uma compra demonstrativa para popular o painel.');
  return `<div class="stack">${state.orders.map(order => `<article class="panel"><div class="head"><div><h3>${esc(order.code)}</h3>
    <p>${esc(order.name)} · ${esc(statusText(order))} · ${money(order.total)} · ${dateTime(order.createdAt)}</p></div>
    <a class="btn" href="${orderUrl(order)}">Ver rastreamento</a></div>
    <ul>${order.items.map(item => `<li>${item.quantity}× ${esc(item.name)} · ${esc(item.variant)}</li>`).join('')}</ul>
    ${order.status === 'paid' && order.stage < 7 || statusOf(order) === 'waiting' ? `<form class="row" data-order="${esc(order.code)}">
      <label>Alterar etapa<select name="stage" required><option value="">Escolher ação</option>
      ${order.status === 'paid' ? options(STAGES.map((_,index) => index).filter(index => index > order.stage),'',index => STAGES[index]) : ''}
      ${order.status === 'waiting' || order.stage < 4 ? '<option value="cancel">Cancelar pedido</option>' : ''}</select></label>
      <button class="btn">Atualizar status</button></form>` : ''}</article>`).join('')}</div>`;
}

function couponForm(coupon) {
  return `<form class="panel form-grid" data-coupon="${esc(coupon?.code || '')}">
    ${field('Código','code',coupon?.code,'required maxlength="24" pattern="[A-Za-z0-9_\\-]{2,24}" placeholder="NEXUS10"')}
    ${field('Desconto (%)','percent',coupon?.percent,`${integer(1,100)} required`)}
    ${field('Subtotal mínimo (R$)','minimum',cents(coupon?.minimum ?? 0),`${moneyInput} required`)}
    <label class="inline"><input type="checkbox" name="active"${checked(coupon?.active ?? true)}> Ativo</label>
    <div class="row wide"><button class="btn primary">${coupon ? 'Salvar cupom' : 'Criar cupom'}</button>
    ${coupon ? '<button class="btn danger" name="op" value="remove" formnovalidate>Excluir cupom</button>' : ''}</div></form>`;
}

function shippingForms() {
  return `<p class="muted">Mesmo dia fica disponível para o CEP 00000-000. Os prazos são dias corridos.</p>
    <div class="grid">${state.shipping.map(shipping => `<form class="panel stack" data-shipping="${esc(shipping.id)}"><h3>${esc(shipping.name)}</h3>
      ${field('Nome','name',shipping.name,'required maxlength="38"')}
      ${field('Preço (R$)','price',cents(shipping.price),`${moneyInput} required`)}
      ${field('Prazo (dias)','days',shipping.days,`${integer(0,365)} required`)}
      <label class="inline"><input type="checkbox" name="active"${checked(shipping.active)}> Disponível</label>
      <button class="btn primary">Salvar modalidade</button></form>`).join('')}</div>`;
}

function settingsForm() {
  const s = state.settings;
  return `<form class="panel form-grid" id="store-settings">
    ${field('Nome da empresa','name',s.name,'required maxlength="48"')}${field('Slogan','slogan',s.slogan,'required maxlength="100"')}
    ${field('Caminho ou URL HTTPS do logotipo','logo',s.logo,'maxlength="500"','wide')}
    ${field('Horário de atendimento','hours',s.hours,'maxlength="120"')}
    ${field('WhatsApp com país e DDD','whatsapp',s.whatsapp,'type="tel" maxlength="23" placeholder="Deixe em branco até configurar"')}
    ${field('Instagram (HTTPS)','instagram',s.instagram,'type="url" maxlength="250"')}
    ${field('Facebook (HTTPS)','facebook',s.facebook,'type="url" maxlength="250"')}
    ${field('CNPJ (opcional)','taxId',s.taxId,'maxlength="20"')}${field('Telefone (opcional)','phone',s.phone,'type="tel" maxlength="25"')}
    ${field('Endereço comercial (opcional)','storeAddress',s.storeAddress,'maxlength="240"','wide')}
    ${textarea('História institucional','story',s.story,4000)}${textarea('Missão','mission',s.mission)}${textarea('Visão','vision',s.vision)}
    ${textarea('Valores','values',s.values)}${textarea('Linha do tempo — uma etapa por linha','timeline',s.timeline,1800)}
    ${textarea('Diferenciais — um por linha','differences',s.differences,1800)}
    ${field('Número máximo de parcelas sem juros','freeInstallments',s.freeInstallments,`${integer(0,12)} required`)}
    ${field('Juros mensais do cartão (%)','interest',s.interest,'type="number" min="0" max="20" step="0.01" required')}
    ${field('Desconto no Pix (%)','pixPercent',s.pixPercent,'type="number" min="0" max="100" step="0.01" required')}
    ${field('Limite de estoque baixo','lowStock',s.lowStock,`${integer(0,100000)} required`)}
    <div class="row wide"><button class="btn primary">Salvar configurações</button></div></form>`;
}

export function adminPage() {
  main.classList.add('page');
  let active = 'overview';
  let search = '';
  function openEditor(id) {
    if (catalogError.message) { report('Recarregue o catálogo antes de alterar produtos.'); return; }
    const product = id ? findProduct(id) : null;
    const host = main.querySelector('#editor-host');
    const baseline = product ? JSON.stringify([product,product.variants.map(option => stock(product,option))]) : '';
    host.innerHTML = editor(product);
    host.querySelector('input').focus();
    const form = host.querySelector('form');
    const variants = host.querySelector('#variant-editors');
    const addOption = host.querySelector('#add-option');
    variants.addEventListener('click', event => {
      if (!event.target.closest('[data-remove-variant]')) return;
      if (variants.children.length < 2) { report('O celular deve ter pelo menos uma opção.'); return; }
      event.target.closest('fieldset').remove();
      addOption.focus();
    });
    addOption.addEventListener('click', () => {
      if (variants.children.length >= 24) { report('Limite de 24 opções por celular.'); return; }
      variants.insertAdjacentHTML('beforeend',variantEditor({id:newId(),color:'',storage:null,stock:0,adjustment:0},variants.children.length + 1));
      variants.lastElementChild.querySelector('input').focus();
    });
    host.querySelector('#close-editor').addEventListener('click', () => { host.replaceChildren(); main.querySelector('#new-product').focus(); });
    bind(host,'form', async fields => {
      const name = fields.name.trim();
      const model = fields.model.trim();
      const price = fields.price === '' ? null : toCents(fields.price);
      const sale = fields.sale === '' ? null : toCents(fields.sale);
      if (!name || !model || !slug(name) || soloNonPhone(name,model)) throw new Error('Cadastre apenas modelos de celulares.');
      if (sale !== null && (price === null || sale >= price)) throw new Error('O preço promocional deve ser menor que o preço base.');
      const source = external(fields.source);
      if (fields.source && !source) throw new Error('Informe um link HTTPS para a fonte.');
      const images = ['Vista frontal','Vista traseira','Lateral ou perspectiva'].flatMap((label,slot) => {
        const entered = fields[`image${slot}`].trim();
        if (!entered) return [];
        const url = imageUrl(entered);
        if (!url) throw new Error('Use uma foto HTTPS ou um arquivo de mídia em assets/images/.');
        const original = product?.images.find(photo => photo.url === url);
        return [{...original,url,label:original?.label || label,slot}];
      });
      const optionsList = [...variants.children].map(row => {
        const val = key => row.querySelector(`[name="${key}"]`).value.trim();
        if (!val('color')) throw new Error('Preencha a cor de cada variante.');
        return {id:row.dataset.variant,color:val('color'),storage:Number(val('storage')) || null,
          stock:Number(val('stock')),adjustment:toCents(val('adjustment'))};
      });
      if (new Set(optionsList.map(option => `${normalize(option.color)}:${option.storage}`)).size !== optionsList.length) throw new Error('Há duas variantes com a mesma cor e capacidade.');
      const item = {
        id:product?.id || slug(name), name, model, brand:fields.brand, category:fields.category, network:fields.network,
        year:Number(fields.year) || null, ram:Number(fields.ram) || null, battery:Number(fields.battery) || null,
        cpu:fields.cpu.trim(), screen:fields.screen.trim(), os:fields.os.trim(), guarantee:fields.guarantee.trim(),
        price,sale,source,images,variants:optionsList, specs:Object.fromEntries(Object.keys(SPEC_FIELDS).map(key => [key,fields[key].trim()])),
        description:fields.description.trim(),featured:Boolean(fields.featured),launch:Boolean(fields.launch)
      };
      if (product?.marketQuotes && price === product.price && sale === product.sale && optionsList.every(option => option.adjustment === 0)) {
        item.marketQuotes = product.marketQuotes;
      }
      await change(data => {
        const current = findProduct(item.id);
        if (product && (!current || baseline !== JSON.stringify([current,current.variants.map(option => stock(current,option,data))]))) {
          throw new Error('O produto ou seu estoque mudou. Abra a edição novamente antes de salvar.');
        }
        if (!product && catalog.some(existing => normalize(existing.name) === normalize(item.name))) throw new Error('Já existe um celular com este nome.');
        if (!product && (rawCatalog.some(entry => entry.id === item.id) || Object.hasOwn(data.overrides,item.id) || data.deleted.includes(item.id))) item.id = `${item.id}-${newId().slice(0,8).toLowerCase()}`;
        for (const option of item.variants) delete data.stockDelta[variantKey(item,option)];
        data.overrides[item.id] = item;
      });
      form.reset();
      render();
      main.querySelector('#new-product').focus();
      report('Celular salvo no catálogo deste navegador.');
    });
  }

  function render(focus = false) {
    const views = {
      overview:dashboard,
      products:() => `<div class="split equal"><section class="panel stack">${field('Encontrar produto','admin-search',search,'type="search" maxlength="95" id="admin-search"')}
        <button type="button" class="btn primary" id="new-product">Cadastrar celular</button></section>
        <form class="panel stack" id="add-brand">${field('Nova marca','brand','','required maxlength="36"')}<button class="btn">Cadastrar marca</button></form></div>
        <div class="section" id="editor-host"></div><div class="panel" id="product-list">${productTable(search)}</div>`,
      orders:orderTable,
      coupons:() => `<div class="stack">${state.coupons.map(couponForm).join('')}<h3>Novo cupom</h3>${couponForm(null)}</div>`,
      shipping:shippingForms,
      settings:settingsForm
    };
    main.innerHTML = `${heading('Painel administrativo','Loja local sem autenticação real. Alterações afetam somente este navegador.','GESTÃO NEXUS MOBILE')}
      <div class="row no-print" aria-label="Seções administrativas">${panels.map(([id,label]) =>
        `<button type="button" class="btn" data-panel="${id}" aria-pressed="${id === active}">${label}</button>`).join('')}</div>
      <section class="section" aria-labelledby="admin-section"><h2 id="admin-section" tabindex="-1">${panels.find(([id]) => id === active)[1]}</h2>${views[active]()}</section>`;
    if (focus) main.querySelector('#admin-section').focus();
    for (const button of main.querySelectorAll('[data-panel]')) button.addEventListener('click', () => { active = button.dataset.panel; render(true); });
    main.querySelector('#new-product')?.addEventListener('click', () => openEditor());
    main.querySelector('#admin-search')?.addEventListener('input', event => {
      search = event.target.value;
      main.querySelector('#product-list').innerHTML = productTable(search);
    });
    main.querySelector('#product-list')?.addEventListener('click',uiAction(async event => {
      const button = event.target.closest('[data-edit],[data-delete]');
      if (!button) return;
      if (button.dataset.edit) { openEditor(button.dataset.edit); return; }
      const id = button.dataset.delete;
      if (!window.confirm('Excluir este celular do catálogo local? Pedidos existentes serão preservados.')) return;
      await change(data => {
        if (!findProduct(id)) throw new Error('Este modelo já foi removido.');
        delete data.overrides[id];
        data.deleted.push(id);
        for (const key of ['favorites','compare','recent']) data[key] = data[key].filter(item => item !== id);
      });
      render(true);
      report('Celular excluído.');
    }));
    bind(main,'#add-brand',async ({brand}) => {
      const value = brand.trim();
      if (!value) throw new Error('Informe o nome da marca.');
      await change(data => {
        if ([...data.brands,...catalog.map(product => product.brand)].some(item => normalize(item) === normalize(value))) throw new Error('Esta marca já existe.');
        data.brands.push(value);
      });
      render();
      main.querySelector('#add-brand input').focus();
      report('Marca cadastrada.');
    });
    main.querySelector('#export-orders')?.addEventListener('click', () => exportCsv('nexus-pedidos-demo',[
      ['Pedido','Criação','Status','Método','Frete (R$)','Total (R$)'],
      ...state.orders.map(order => [order.code,dateTime(order.createdAt),statusText(order),order.method,cents(order.shipping.price),cents(order.total)])
    ]));
    main.querySelector('#export-stock')?.addEventListener('click', () => exportCsv('nexus-estoque-demo',[
      ['Produto','Marca','Opção','Quantidade','Preço base (R$)'],
      ...catalog.flatMap(product => product.variants.map(option => [product.name,product.brand,variantLabel(option),stock(product,option),cents(product.price)]))
    ]));
    for (const form of main.querySelectorAll('[data-order]')) form.addEventListener('submit',uiAction(async () => {
      const {stage} = readForm(form);
      await change(data => {
        const order = data.orders.find(item => item.code === form.dataset.order);
        if (!order) throw new Error('Pedido indisponível.');
        progressOrder(data,order,stage);
      });
      render(true);
      report('Status demonstrativo atualizado.');
    }));
    for (const form of main.querySelectorAll('[data-coupon]')) form.addEventListener('submit',uiAction(async event => {
      const previous = form.dataset.coupon;
      const fields = readForm(form);
      const code = fields.code.trim().toUpperCase();
      await change(data => {
        if (event.submitter?.value === 'remove') { data.coupons = data.coupons.filter(coupon => coupon.code !== previous); return; }
        if (!/^[A-Z0-9_-]{2,24}$/.test(code) || data.coupons.some(coupon => coupon.code === code && coupon.code !== previous)) throw new Error('Código inválido ou já cadastrado.');
        data.coupons = [...data.coupons.filter(coupon => coupon.code !== previous),
          {code,percent:Number(fields.percent),minimum:toCents(fields.minimum),active:Boolean(fields.active)}];
      });
      render(true);
      report(event.submitter?.value === 'remove' ? 'Cupom excluído.' : 'Cupom salvo.');
    }));
    for (const form of main.querySelectorAll('[data-shipping]')) form.addEventListener('submit',uiAction(async () => {
      const fields = readForm(form);
      if (!fields.name.trim()) throw new Error('Informe um nome de modalidade.');
      await change(data => {
        const shipping = data.shipping.find(item => item.id === form.dataset.shipping);
        Object.assign(shipping,{name:fields.name.trim(),price:toCents(fields.price),days:Number(fields.days),active:Boolean(fields.active)});
      });
      render(true);
      report('Modalidade salva.');
    }));
    bind(main,'#store-settings',async fields => {
      if (!fields.name.trim() || !fields.slogan.trim() || fields.logo && !imageUrl(fields.logo)) throw new Error('Confira o nome, slogan e o caminho ou URL do logotipo.');
      if (['instagram','facebook'].some(platform => fields[platform] && !external(fields[platform]))) throw new Error('Use URLs HTTPS para as redes sociais.');
      if (fields.whatsapp && !/^\d{11,15}$/.test(digits(fields.whatsapp))) throw new Error('Informe WhatsApp com código do país e DDD, ou deixe em branco.');
      await change(data => {
        data.settings = {...data.settings,...Object.fromEntries(Object.entries(fields).map(([key,val]) => [key,val.trim()])),
          logo:imageUrl(fields.logo) || LOGO, whatsapp:digits(fields.whatsapp), freeInstallments:Number(fields.freeInstallments),
          interest:Number(fields.interest), pixPercent:Number(fields.pixPercent), lowStock:Number(fields.lowStock)};
      });
      shell();
      render(true);
      report('Configurações salvas neste navegador.');
    });
  }
  render();
}

function soloNonPhone(name, model) {
  return /\b(tablet|notebook|laptop|headset|fone|capa|carregador|smartwatch|ipad)\b/i.test(`${name} ${model}`);
}

import { state, change, report, newId, notify, SAMPLE_PERSON, SAMPLE_ADDRESS, validPerson, validEmail,
  validAddress, formatAddress, findProduct, productUrl, orderUrl, money, dateTime, eta, statusOf, statusText,
  STAGES, progressOrder } from './store.js';
import { main, query, esc, field, options, heading, info, empty, bind, modal, cardGrid,
  uiAction, disabled } from './ui.js';
import { personFields, addressFields } from './commerce.js';

const sampleOrder = {
  code:'NX-EXEMPLO', tracking:'NXSIM-EXEMPLO', carrier:'Nexus Entregas (fictícia)',
  address:SAMPLE_ADDRESS, shipping:{id:'exp',name:'Expressa',price:3490,days:3},
  createdAt:Date.now(), paidAt:Date.now(), status:'paid', stage:1, total:3490, items:[],
  events:[{stage:0,time:Date.now() - 60000},{stage:1,time:Date.now()}]
};
const route = [[-23.556,-46.657],[-23.552,-46.653],[-23.551,-46.645],[-23.547,-46.64],[-23.543,-46.635]];

export function trackingPage() {
  main.classList.add('page');
  main.innerHTML = `${heading('Rastrear pedido','Acompanhe um pedido deste navegador ou experimente a entrega de exemplo.')}
    <form class="panel stack" id="tracking-search">${field('Número do pedido ou código de rastreamento','code',query.get('codigo'), 'maxlength="34" required placeholder="NX-EXEMPLO"')}
    <div class="row"><button class="btn primary">Rastrear</button><button type="button" class="btn" id="tracking-demo">Ver pedido de exemplo</button></div></form>
    <section class="section" id="tracking-result" aria-label="Resultado do rastreamento"></section>`;
  const result = main.querySelector('#tracking-result');
  const input = main.querySelector('#tracking-search input');
  let code = input.value.trim().toUpperCase();
  let map;
  let vehicle;
  let tile;
  let showTiles = false;
  let auto;
  let advancing = false;
  const current = () => code === sampleOrder.code || code === sampleOrder.tracking ? sampleOrder :
    state.orders.find(item => item.code === code || item.tracking === code);

  const position = order => order.shipping.id === 'pickup' ? 0 : Math.max(0,order.stage - 3);
  function fallback(order) {
    const nodes = [[56,158],[147,134],[242,110],[324,69],[422,54]];
    const [x,y] = nodes[position(order)];
    return `<svg class="map-fallback" viewBox="0 0 480 215" role="img" aria-label="Esquema da rota fictícia: origem, veículo e destino">
      <rect width="480" height="215" fill="#e5edfa"/><path d="M0 50h480M0 110h480M0 170h480M110 0v215m104-215v215m104-215v215m104-215v215" stroke="#cdd9ee" stroke-width="3"/>
      <polyline points="${nodes.map(point => point.join(',')).join(' ')}" fill="none" stroke="#234ad0" stroke-width="6" stroke-dasharray="7 5"/>
      <circle cx="56" cy="158" r="9" fill="#16764a"/><circle cx="422" cy="54" r="9" fill="#773ecb"/><circle cx="${x}" cy="${y}" r="7" fill="#1735b9" stroke="white" stroke-width="2"/>
      <g font-family="system-ui" font-size="14" fill="#11284c"><text x="36" y="190">Origem</text><text x="395" y="32">Destino</text><text x="${Math.min(x + 10,402)}" y="${y + 25}">Veículo</text></g>
    </svg>`;
  }
  function enableTiles() {
    if (!map || tile) return;
    const note = result.querySelector('#map-note');
    tile = window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      minZoom:10, maxZoom:17
    }).on('tileerror', () => { note.textContent = 'Mapa-base indisponível. A rota demonstrativa continua visível.'; });
    tile.addTo(map);
    showTiles = true;
    result.querySelector('#show-tiles').hidden = true;
  }
  function mountMap(order) {
    const host = result.querySelector('#tracking-map');
    host.innerHTML = fallback(order);
    if (!window.L) return;
    const L = window.L;
    try {
      host.replaceChildren();
      map = L.map(host,{scrollWheelZoom:false, minZoom:10,maxZoom:17}).fitBounds(route,{padding:[35,35],maxZoom:15});
      L.polyline(route,{color:'#3155e2',weight:5,dashArray:'7 5', interactive:false}).addTo(map);
      L.circleMarker(route[0],{color:'#146a46',radius:9}).bindTooltip('Origem ilustrativa').addTo(map);
      L.circleMarker(route.at(-1),{color:'#7846cc',radius:9}).bindTooltip('Destino ilustrativo').addTo(map);
      vehicle = L.circleMarker(route[position(order)],{color:'#244de2', fillColor:'#3155e2', fillOpacity:.9, radius:8, weight:3}).bindTooltip('Veículo simulado').addTo(map);
      if (showTiles) enableTiles();
    } catch {
      map?.remove();
      map = null;
      host.innerHTML = fallback(order);
      result.querySelector('#show-tiles').hidden = true;
    }
  }
  function updateStatus(order) {
    const status = statusOf(order);
    result.querySelector('#tracking-status').innerHTML = `<strong>${esc(statusText(order))}</strong>
      <label>Etapa ${order.stage + 1} de ${STAGES.length}<progress value="${order.stage + 1}" max="${STAGES.length}"></progress></label>
      <ol class="timeline">${STAGES.map((name,index) => `<li${order.stage === index ? ' aria-current="step"' : ''}>${index < order.stage ? '✓ ' : ''}${name}</li>`).join('')}</ol>`;
    result.querySelector('#tracking-events').innerHTML = [...order.events].reverse().map(event =>
      `<li>${esc(event.canceled ? 'Cancelado' : STAGES[event.stage])} · ${dateTime(event.time)}</li>`).join('');
    const canAdvance = status === 'paid' && order.stage < STAGES.length - 1;
    for (const button of result.querySelectorAll('#advance,#auto-advance')) button.disabled = !canAdvance;
    if (!canAdvance && auto) { clearInterval(auto); auto = null; }
    result.querySelector('#auto-advance').textContent = auto ? 'Pausar atualização automática demo' : 'Iniciar atualização automática demo';
    result.querySelector('#auto-advance').setAttribute('aria-pressed',String(Boolean(auto)));
    if (map) vehicle?.setLatLng(route[position(order)]);
    else result.querySelector('#tracking-map').innerHTML = fallback(order);
  }
  async function advance() {
    if (advancing) return;
    const order = current();
    if (!order || order.status !== 'paid' || order.stage >= STAGES.length - 1) return;
    advancing = true;
    try {
      if (order === sampleOrder) {
        order.stage += 1;
        order.events.push({stage:order.stage,time:Date.now()});
      } else await change(data => {
        const saved = data.orders.find(item => item.code === order.code);
        if (saved.stage < STAGES.length - 1) progressOrder(data,saved,saved.stage + 1);
      });
      updateStatus(current());
    } finally { advancing = false; }
  }
  function show(focus = false) {
    clearInterval(auto);
    auto = null;
    map?.remove();
    map = tile = vehicle = null;
    const order = current();
    if (!order) {
      result.innerHTML = code ? info('Pedido não encontrado neste navegador. Confira o código ou use o pedido de exemplo.') : '';
      return;
    }
    result.innerHTML = `<div class="split"><section class="panel"><h2 tabindex="-1">Pedido ${esc(order.code)}</h2>
      ${info('Rastreamento simulado. Os pontos no mapa são ilustrativos e não representam o endereço informado.')}
      <p><strong>${esc(order.tracking)}</strong> · ${esc(order.carrier)}<br>${esc(order.shipping.name)} · ${money(order.shipping.price)}
      <br>Destino: ${esc(formatAddress(order.address))}<br>Previsão: ${eta(order)}</p>
      <div id="tracking-map" class="map" role="region" aria-label="Mapa demonstrativo"></div>
      <p class="muted" id="map-note">Origem verde · destino roxo · veículo azul. ${order.shipping.id === 'pickup' ? 'Retirada: o veículo permanece na origem. ' : ''}O mapa-base online carrega a partir do OpenStreetMap.</p>
      <div class="row"><button type="button" class="btn" id="show-tiles"${window.L ? '' : ' hidden'}>Carregar mapa OpenStreetMap</button>
      <button type="button" class="btn primary" id="advance">Avançar simulação</button><button type="button" class="btn" id="auto-advance" aria-pressed="false"></button></div>
      <h3 class="section">Histórico de movimentação</h3><ol id="tracking-events"></ol></section>
      <aside class="panel"><h2>Progresso</h2><div id="tracking-status" role="status"></div></aside></div>`;
    mountMap(order);
    updateStatus(order);
    result.querySelector('#show-tiles').addEventListener('click',enableTiles);
    result.querySelector('#advance').addEventListener('click',uiAction(advance));
    result.querySelector('#auto-advance').addEventListener('click', () => {
      if (auto) { clearInterval(auto); auto = null; }
      else auto = setInterval(() => advance().catch(error => { clearInterval(auto); auto = null; updateStatus(current()); report(error.message); }),3500);
      updateStatus(current());
    });
    if (focus) result.querySelector('h2').focus();
  }
  function search(value) {
    code = value.trim().toUpperCase();
    input.value = code;
    history.replaceState(null,'',`rastreamento.html?codigo=${encodeURIComponent(code)}`);
    show(true);
  }
  bind(main,'#tracking-search',({code: value}) => search(value));
  main.querySelector('#tracking-demo').addEventListener('click', () => search(sampleOrder.code));
  window.addEventListener('pagehide', () => clearInterval(auto));
  show();
}

function orderReceipt(order) {
  modal(`<h2 id="shared-dialog-title">Comprovante demonstrativo</h2>${info('Sem valor fiscal. Nenhuma cobrança foi realizada.')}
    <p>Pedido ${esc(order.code)} · ${esc(statusText(order))} · ${dateTime(order.createdAt)}</p>
    <p>${esc(order.name)} · ${esc(formatAddress(order.address))}</p><ul>${order.items.map(item =>
      `<li>${item.quantity}× ${esc(item.name)} · ${esc(item.variant)} · ${money(item.unit * item.quantity)}</li>`).join('')}</ul>
    <p>Frete: ${money(order.shipping.price)} (${esc(order.shipping.name)}) · Total: <strong>${money(order.total)}</strong></p>`)
    .querySelector('#dialog-body').insertAdjacentHTML('beforeend','<button type="button" class="btn no-print" id="print-receipt">Imprimir comprovante</button>');
  document.getElementById('print-receipt').addEventListener('click', () => window.print());
}

export function accountPage() {
  main.classList.add('page');
  let mode = 'login';
  let filter = '';
  const visibleOrders = () => state.orders.filter(order => state.session ? order.owner === state.session : true);
  function render() {
    const profile = state.profiles[state.session];
    const orders = visibleOrders().filter(order => {
      const status = statusOf(order);
      if (filter === 'open') return status === 'waiting' || status === 'paid' && order.stage < 7;
      if (filter === 'done') return status === 'paid' && order.stage === 7;
      if (filter === 'cancel') return status === 'canceled' || status === 'expired';
      return true;
    });
    const recent = state.recent.map(findProduct).filter(Boolean).slice(0,4);
    main.innerHTML = `${heading('Minha conta','Perfis, pedidos e histórico são fictícios e locais. Não use senhas ou dados reais.')}
      <div class="split equal"><section class="panel">
      ${profile ? `<h2>Perfil demonstrativo</h2><p>${esc(profile.person.name)} · ${esc(profile.person.email)}</p>
        <div class="row"><button type="button" class="btn" id="logout">Sair do perfil</button><a class="btn" href="favoritos.html">Abrir favoritos</a><a class="btn" href="contato.html#formulario">Solicitar suporte</a></div>` :
        `<h2>${mode === 'login' ? 'Login de demonstração' : 'Cadastro demonstrativo'}</h2>
        <form class="stack" id="account-form">
        ${mode === 'login' ? field('E-mail de exemplo','email','', 'required type="email" maxlength="65" placeholder="cliente@example.com"') : personFields({})}
        <div class="row"><button class="btn primary">${mode === 'login' ? 'Entrar' : 'Cadastrar'}</button>
        <button type="button" class="btn" id="samples-profile">Preencher exemplo</button>
        <button type="button" class="btn" id="mode">${mode === 'login' ? 'Criar perfil' : 'Já tenho perfil'}</button></div></form>`}
      </section><section class="panel"><h2>Endereços cadastrados</h2>
      ${profile ? `<ul>${profile.addresses.map((address,index) => `<li>${esc(formatAddress(address))}
        <button type="button" class="btn danger" data-address-remove="${index}">Remover endereço ${index + 1}</button></li>`).join('')}</ul>
        <details><summary>Adicionar endereço fictício</summary><form class="form-grid section" id="address-form">${addressFields(SAMPLE_ADDRESS)}
        <button class="btn primary">Salvar endereço</button></form></details>` : info('Entre no perfil para cadastrar endereços de exemplo.')}</section></div>
      <section class="panel section"><h2>Histórico de compras</h2><p class="muted">${profile ? 'Exibindo os pedidos do perfil local.' : 'Exibindo pedidos de exemplo deste navegador. Esta área não tem autenticação real.'}</p>
      <label>Filtrar pedidos<select id="order-filter"><option value="">Todos</option>${options(['open','done','cancel'],filter,value =>
        ({open:'Em andamento',done:'Entregues',cancel:'Cancelados ou expirados'})[value])}</select></label>
      <div class="stack section">${orders.length ? orders.map(order => `<article class="panel">
        <h3>${esc(order.code)} <span class="badge">${esc(statusText(order))}</span></h3><p>${dateTime(order.createdAt)} · ${money(order.total)}</p>
        <div class="row"><a class="btn" href="${orderUrl(order)}">Acompanhar</a><button type="button" class="btn" data-receipt="${esc(order.code)}">Comprovante</button>
        ${statusOf(order) === 'waiting' ? `<a class="btn" href="checkout.html?pedido=${encodeURIComponent(order.code)}">Retomar Pix</a>` : ''}
        ${statusOf(order) === 'waiting' || order.status === 'paid' && order.stage < 4 ? `<button type="button" class="btn danger" data-cancel="${esc(order.code)}">Cancelar simulação</button>` : ''}</div>
      </article>`).join('') : '<p>Nenhum pedido para este filtro.</p>'}</div></section>
      <section class="section"><h2>Visualizados recentemente</h2>${recent.length ? cardGrid(recent) : info('Nenhum celular visualizado ainda.')}</section>
      <section class="panel section"><h2>Histórico de navegação</h2>${state.history.length ?
        `<ul>${state.history.map(item => {
          const product = findProduct(item.id);
          return product ? `<li><a href="${productUrl(product)}">${esc(product.name)}</a> · ${dateTime(item.time)}</li>` : '';
        }).join('')}</ul><button class="btn" type="button" id="clear-history">Limpar histórico local</button>` : info('Nenhuma visita registrada.')}
        <p><a href="favoritos.html">Lista de desejos</a> · <a href="contato.html#formulario">Solicitar suporte</a></p></section>`;
    main.querySelector('#mode')?.addEventListener('click', () => { mode = mode === 'login' ? 'register' : 'login'; render(); main.querySelector('#account-form input').focus(); });
    main.querySelector('#samples-profile')?.addEventListener('click', () => {
      const form = main.querySelector('#account-form');
      for (const [key,value] of Object.entries(SAMPLE_PERSON)) if (form.elements[key]) form.elements[key].value = value;
    });
    bind(main,'#account-form', async fields => {
      const email = fields.email.trim().toLowerCase();
      if (!validEmail(email)) throw new Error('Use um e-mail de exemplo, como cliente@example.com.');
      await change(data => {
        if (mode === 'register') {
          if (!validPerson(fields)) throw new Error('Use os dados fictícios do botão Preencher exemplo.');
          if (data.profiles[email]) throw new Error('Este perfil já existe. Volte ao login.');
          data.profiles[email] = {person:{name:fields.name.trim(),email,phone:SAMPLE_PERSON.phone}, addresses:[]};
        } else if (!data.profiles[email]) throw new Error('Perfil não encontrado. Use Criar perfil para cadastrar o exemplo.');
        data.session = email;
      });
      render();
      report('Perfil demonstrativo conectado.');
    });
    main.querySelector('#logout')?.addEventListener('click',uiAction(async () => {
      await change(data => { data.session = ''; });
      mode = 'login';
      render();
      main.querySelector('#account-form input').focus();
    }));
    bind(main,'#address-form', async fields => {
      if (!validAddress(fields)) throw new Error('Preencha somente um endereço fictício permitido.');
      await change(data => {
        const addresses = data.profiles[data.session]?.addresses;
        if (!addresses) throw new Error('Entre no perfil novamente.');
        if (addresses.some(address => formatAddress(address) === formatAddress(fields))) throw new Error('Endereço já cadastrado.');
        addresses.push(fields);
      });
      render();
      report('Endereço fictício salvo.');
    });
    for (const button of main.querySelectorAll('[data-address-remove]')) button.addEventListener('click',uiAction(async () => {
      await change(data => { data.profiles[data.session]?.addresses.splice(Number(button.dataset.addressRemove),1); });
      render();
      report('Endereço removido.');
    }));
    main.querySelector('#order-filter').addEventListener('change', event => {
      filter = event.target.value;
      render();
      main.querySelector('#order-filter').focus();
    });
    for (const button of main.querySelectorAll('[data-receipt]')) button.addEventListener('click', () =>
      orderReceipt(visibleOrders().find(order => order.code === button.dataset.receipt)));
    for (const button of main.querySelectorAll('[data-cancel]')) button.addEventListener('click',uiAction(async () => {
      if (!window.confirm('Cancelar este pedido demonstrativo?')) return;
      await change(data => {
        const order = data.orders.find(item => item.code === button.dataset.cancel);
        if (!order) throw new Error('Pedido não encontrado.');
        progressOrder(data,order,'cancel');
      });
      render();
      report('Pedido demonstrativo cancelado.');
    }));
    main.querySelector('#clear-history')?.addEventListener('click',uiAction(async () => {
      await change(data => { data.history = []; data.recent = []; });
      render();
      report('Histórico local apagado.');
    }));
  }
  render();
  const receipt = visibleOrders().find(order => order.code === query.get('comprovante'));
  if (receipt) orderReceipt(receipt);
}

export function aboutPage() {
  main.classList.add('page');
  const settings = state.settings;
  main.innerHTML = `${heading('Sobre nós','História institucional fictícia e personalizável pelo proprietário.')}
  <section class="panel"><h2>A história da ${esc(settings.name)}</h2>${settings.story.split(/\n\s*\n/).map(paragraph => `<p>${esc(paragraph)}</p>`).join('')}</section>
  <div class="grid three section">${[['Missão',settings.mission],['Visão',settings.vision],['Valores',settings.values]].map(([label,value]) =>
    `<section class="panel"><h2>${label}</h2><p>${esc(value)}</p></section>`).join('')}</div>
  <div class="split equal"><section class="panel"><h2>Linha do tempo fictícia</h2><ol class="timeline">
    ${settings.timeline.split('\n').filter(Boolean).map(value => `<li>${esc(value)}</li>`).join('')}</ol></section>
    <section class="panel"><h2>Diferenciais</h2><ul>${settings.differences.split('\n').filter(Boolean).map(value => `<li>${esc(value)}</li>`).join('')}</ul></section></div>`;
}

const policies = {
  garantia:['Garantia','As fichas exibem uma garantia demonstrativa. Não há venda, assistência contratada ou cobertura real nesta versão.'],
  entregas:['Política de entrega','Prazos e valores são simulados em dias corridos. A retirada é um exemplo e não há local comercial indicado por padrão. A entrega no mesmo dia aparece para o CEP fictício 00000-000.'],
  trocas:['Política de troca e devolução','Na demonstração, cancele um pedido antes da etapa de envio pela Minha conta. Em uma operação comercial, o responsável deve publicar condições e procedimento compatíveis com o Código de Defesa do Consumidor.'],
  privacidade:['Política de privacidade','Use somente dados fictícios. Carrinho, perfil de teste, pedidos e histórico são locais. O mapa-base OpenStreetMap, quando solicitado, recebe requisições para os pontos ilustrativos. Links externos seguem as políticas dos destinos. Apague o armazenamento do site pelo navegador para remover todos os dados locais.'],
  termos:['Termos de uso','Este ambiente demonstra o fluxo de uma loja. Os valores de referência são cotações datadas; estoques, pessoas e operações são simulados. Nenhum pedido gera contrato, cobrança ou entrega. Não envie dados pessoais ou financeiros reais.']
};

export function contactPage() {
  main.classList.add('page');
  const settings = state.settings;
  const topics = ['Pedido demonstrativo','Garantia e trocas','Pagamento simulado','Sugestão'];
  main.innerHTML = `${heading('Central de atendimento','Encontre orientações ou simule o envio de uma solicitação.')}
    <div class="split equal"><section class="panel" id="formulario"><h2>Formulário de contato</h2>
    <p>Use um e-mail de exemplo. O texto é descartado e a solicitação não é enviada.</p>
    <form class="stack" id="contact-form">${field('E-mail de exemplo','email','','required type="email" maxlength="65" placeholder="cliente@example.com"')}
      <label>Assunto<select name="topic">${options(topics)}</select></label>
      <label>Mensagem fictícia<textarea name="message" required minlength="10" maxlength="500" rows="4" placeholder="Quero testar o acompanhamento do meu pedido."></textarea></label>
      <button class="btn primary">Simular envio de solicitação</button></form><p id="support-status" role="status" class="muted"></p></section>
    <section class="panel"><h2>Perguntas frequentes</h2><details><summary>Algum valor será cobrado?</summary><p>Não. Pix e cartão são apenas simulados.</p></details>
      <details><summary>Como encontro meu pedido?</summary><p>Abra <a href="rastreamento.html">Rastrear pedido</a> e informe o código NX ou NXSIM exibido após a simulação.</p></details>
      <details><summary>Onde ficam meus dados de teste?</summary><p>Somente neste navegador. Para limpeza completa, apague os dados do site pelo navegador.</p></details>
      <details><summary>Por que não aparece a foto de um modelo?</summary><p>O placeholder sinaliza que não há foto autorizada cadastrada.</p></details>
      <hr><p><strong>Horário:</strong> ${esc(settings.hours)}</p>
      ${settings.phone ? `<p>Telefone informado: ${esc(settings.phone)}</p>` : ''}${settings.taxId ? `<p>CNPJ informado: ${esc(settings.taxId)}</p>` : ''}
      ${settings.storeAddress ? `<p>Endereço informado: ${esc(settings.storeAddress)}</p>` : ''}</section></div>
    ${Object.entries(policies).map(([id,[title,text]]) => `<section class="panel section" id="${id}"><h2>${title}</h2><p>${text}</p></section>`).join('')}`;
  bind(main,'#contact-form',async ({email,topic,message},form) => {
    if (!validEmail(email)) throw new Error('Use um e-mail de teste, como cliente@example.com.');
    if (!topics.includes(topic) || message.trim().length < 10) throw new Error('Escolha um assunto e escreva uma mensagem fictícia de pelo menos 10 caracteres.');
    const ticket = `SUP-DEMO-${newId().slice(0,8)}`;
    await change(data => notify(data,`Solicitação demonstrativa ${ticket}: ${topic}.`));
    form.reset();
    main.querySelector('#support-status').textContent = `Protocolo simulado: ${ticket}. Nenhuma mensagem foi enviada.`;
  });
}

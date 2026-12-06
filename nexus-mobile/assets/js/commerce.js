import { DEMO, state, change, report, SAMPLE_PERSON, SAMPLE_ADDRESS, UFS, STAGES, digits, validCep,
  validPerson, validAddress, lookupCep, shippingOptions, formatAddress, stock, variantKey, findProduct, variantLabel, priceFor,
  money, date, eta, quote, pixTotal, installment, makeOrder, paymentSignature, approveOrder, productUrl,
  orderUrl, statusOf, statusText } from './store.js';
import { main, query, esc, selected, disabled, field, options, countOptions, empty, heading, info, icon, bind, readForm,
  installmentText, uiAction, displayPrice } from './ui.js';

const cartEmpty = () => empty('Seu carrinho está vazio','Explore o catálogo e escolha a cor e capacidade do seu próximo celular.');
const deliveryLabel = shipping => `${shipping.name} · ${shipping.days === 0 ? 'Hoje' : `${shipping.days} dia(s) corrido(s)`} · ${money(shipping.price)}`;
const etaShipping = shipping => eta({ shipping, createdAt:Date.now() });

function quoteLines(value) {
  return `<dl class="totals">
    <div><dt>Subtotal</dt><dd>${money(value.subtotal)}</dd></div>
    <div><dt>Promoções</dt><dd>−${money(value.promotion)}</dd></div>
    <div><dt>Cupom${value.coupon ? ` (${esc(value.coupon.code)})` : ''}</dt><dd>−${money(value.discount)}</dd></div>
    <div><dt>Frete</dt><dd>${money(value.freight)}</dd></div>
    <div class="total"><dt>Total antes do pagamento</dt><dd>${money(value.total)}</dd></div>
  </dl>`;
}

function quotePlan(value, count) {
  const plan = installment(value.total, count);
  return `<p>À vista: <strong>${money(value.total)}</strong><br>Pix: <strong>${money(pixTotal(value))}</strong><br>
    Cartão: ${installmentText(plan)}<br>Juros: ${money(plan.interest)}${plan.rate ? ` (${state.settings.interest.toLocaleString('pt-BR')}% ao mês)` : ''}<br>
    Total no cartão: <strong>${money(plan.total)}</strong></p>`;
}

export function cartPage() {
  main.classList.add('page');
  let count = Math.max(1, state.settings.freeInstallments);
  function render() {
    const optionsForCep = shippingOptions(state.cartCep);
    const shipping = optionsForCep.find(item => item.id === state.cartShip);
    const value = quote(state, shipping);
    main.innerHTML = heading('Carrinho','Confira os celulares, opções e valores simulados.');
    if (!value.lines.length) { main.innerHTML += cartEmpty(); return; }
    main.insertAdjacentHTML('beforeend', `<div class="split"><section class="stack" aria-label="Itens do carrinho">
      ${value.lines.map(line => `<form class="panel stack line" data-line="${esc(line.key)}">
        <h2 class="compact">${line.product ? `<a href="${productUrl(line.product)}">${esc(line.product.name)}</a>` : 'Produto removido do catálogo'}</h2>
        ${line.variant ? `<div class="form-grid"><label>Cor e armazenamento<select name="variant">${line.product.variants.map(option =>
          `<option value="${esc(option.id)}"${selected(option.id === line.variant.id)} data-stock="${stock(line.product,option)}" data-priced="${priceFor(line.product,option) !== null}">${esc(variantLabel(option))}${priceFor(line.product,option) === null ? ' — sem cotação' : stock(line.product,option) ? '' : ' — sem estoque'}</option>`).join('')}</select></label>
          ${field('Quantidade','quantity',line.quantity,`type="number" min="1" max="${Math.max(1,line.stock)}" required`)}</div>
          <p class="muted line-stock">${line.stock} em estoque · ${displayPrice(line.unit)}${line.unit === null ? '' : ` por unidade · ${money(line.unit * line.quantity)} nesta linha`}</p>` : info('Remova este item para continuar.')}
        <div class="row">${line.variant ? '<button class="btn" name="op" value="update">Atualizar item</button>' : ''}
        <button class="btn danger" name="op" value="remove" formnovalidate>Remover</button></div></form>`).join('')}
      <a class="btn flat" href="catalogo.html">Continuar comprando</a>
    </section><aside class="panel stack">
      <h2>Resumo</h2>${quoteLines(value)}
      <form id="coupon" class="stack">${field('Cupom promocional','coupon',state.coupon,'maxlength="24" placeholder="NEXUS10"')}
        <div class="row"><button class="btn" name="op" value="apply">Aplicar cupom</button>${state.coupon ? '<button class="btn" name="op" value="remove">Retirar cupom</button>' : ''}</div></form>
      ${state.coupon && !value.coupon ? info('O cupom salvo não é aplicável a este subtotal.') : ''}
      <form class="stack" id="freight">${field('CEP fictício','cep',state.cartCep,'inputmode="numeric" maxlength="9" required placeholder="00000-000" autocomplete="off"')}
        <small>Use 00000-000 (mesmo dia disponível) ou 00000-001.</small><button class="btn">Simular frete</button></form>
      ${optionsForCep.length ? `<label>Modalidade demonstrativa<select id="cart-shipping"><option value="">Escolha um frete</option>
        ${optionsForCep.map(option => `<option value="${esc(option.id)}"${selected(option.id === shipping?.id)}>${esc(deliveryLabel(option))}</option>`).join('')}</select></label>
        ${shipping ? `<small>Previsão: ${etaShipping(shipping)} · ${digits(state.cartCep) === SAMPLE_ADDRESS.cep ? 'São Paulo/SP (exemplo)' : 'destino fictício a preencher no checkout'}</small>` : ''}` : ''}
      <label>Simulador de parcelamento<select id="cart-count-plan">${countOptions(count)}</select></label>
      <div id="cart-plan" role="status">${quotePlan(value,count)}</div>
      ${value.valid ? `<a class="btn primary" href="checkout.html">Finalizar pedido ${icon('arrow')}</a>` : info('Atualize as quantidades ou remova os itens sem estoque ou cotação para continuar.')}
    </aside></div>`);
    for (const form of main.querySelectorAll('.line')) {
      const variantControl = form.elements.variant;
      variantControl?.addEventListener('change', () => {
        const { stock:quantity, priced } = variantControl.selectedOptions[0].dataset;
        const available = Number(quantity);
        form.elements.quantity.max = Math.max(1,available);
        form.querySelector('.line-stock').textContent = priced === 'true' ? `${available} em estoque para a opção selecionada. Atualize para aplicar.` : 'Esta variante não tem cotação atual.';
      });
      form.addEventListener('submit', uiAction(async event => {
        const key = form.dataset.line;
        const {variant,quantity} = readForm(form);
        const remove = event.submitter?.value === 'remove';
        await change(data => {
          const index = data.cart.findIndex(item => item.key === key);
          if (index < 0) throw new Error('Este item já foi alterado em outra aba.');
          if (remove) { data.cart.splice(index,1); return; }
          const line = data.cart[index];
          const product = findProduct(line.productId);
          const option = product?.variants.find(item => item.id === variant);
          if (!option || priceFor(product,option) === null) throw new Error('Opção sem cotação disponível.');
          const newKey = variantKey(product, option);
          const existing = data.cart.find(item => item.key === newKey && item !== line);
          const total = Number(quantity) + (existing?.quantity || 0);
          if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1 || total > stock(product,option,data)) throw new Error('Quantidade acima do estoque demonstrativo.');
          if (existing) { existing.quantity = total; data.cart.splice(index,1); }
          else data.cart[index] = {...line, key:newKey, variantId:variant, quantity:total};
        });
        report(remove ? 'Item removido.' : 'Carrinho atualizado.');
        render();
        (main.querySelector('.line button') || main.querySelector('.empty a'))?.focus();
      }));
    }
    bind(main, '#coupon', async ({coupon}, _, event) => {
      const code = event.submitter?.value === 'remove' ? '' : coupon.trim().toUpperCase();
      await change(data => {
        data.coupon = code;
        if (code && !quote(data).coupon) throw new Error('Cupom inválido, inativo ou abaixo do subtotal mínimo.');
      });
      report(code ? 'Cupom aplicado.' : 'Cupom retirado.');
      render();
      main.querySelector('#coupon input')?.focus();
    });
    bind(main, '#freight', async ({cep}) => {
      if (!validCep(cep)) throw new Error('Use um CEP fictício: 00000-000 ou 00000-001.');
      await change(data => {
        data.cartCep = digits(cep);
        const choices = shippingOptions(cep,data);
        if (!choices.some(option => option.id === data.cartShip)) data.cartShip = choices[0]?.id || '';
      });
      report(optionsForCep.length || shippingOptions(cep).length ? 'Frete demonstrativo calculado.' : 'Nenhuma modalidade habilitada para este CEP.');
      render();
      (main.querySelector('#cart-shipping') || main.querySelector('#freight input'))?.focus();
    });
    main.querySelector('#cart-shipping')?.addEventListener('change', uiAction(async event => {
      const id = event.currentTarget.value;
      await change(data => { data.cartShip = id; });
      render();
      main.querySelector('#cart-shipping')?.focus();
    }));
    main.querySelector('#cart-count-plan').addEventListener('change', event => {
      count = Number(event.target.value);
      main.querySelector('#cart-plan').innerHTML = quotePlan(value,count);
    });
  }
  render();
}

const stepNames = ['Identificação','Endereço','Frete','Pagamento','Revisão','Confirmação'];
const stepNav = active => `<ol class="steps" aria-label="Etapas da compra">${stepNames.map((label,index) =>
  `<li class="badge"${index === active ? ' aria-current="step"' : ''}>${index + 1}. ${label}</li>`).join('')}</ol>`;
const checkoutTitle = (step, description) => `${heading('Finalizar pedido',description,'Checkout demonstrativo')}${info(DEMO)}${stepNav(step)}`;
const actions = (step, next = 'Continuar') => `<div class="row">${step > 0 ? '<button type="button" class="btn" id="checkout-back">Voltar</button>' : '<a class="btn" href="carrinho.html">Voltar ao carrinho</a>'}
  <button class="btn primary">${next} ${icon('arrow')}</button></div>`;
export const personFields = person => `
  ${field('Nome fictício','name',person.name,'required maxlength="35" placeholder="Cliente Nexus" autocomplete="off"')}
  ${field('E-mail de exemplo','email',person.email,'required type="email" maxlength="65" placeholder="cliente@example.com" autocomplete="off"')}
  ${field('Telefone fictício','phone',person.phone,'required type="tel" maxlength="17" inputmode="tel" placeholder="00000000000" autocomplete="off"')}`;
export const addressFields = address => `
  ${field('CEP fictício','cep',address.cep,'required maxlength="9" inputmode="numeric" placeholder="00000-000" autocomplete="off"')}
  ${field('Endereço fictício','street',address.street,'required maxlength="30" placeholder="Rua Exemplo" autocomplete="off"')}
  ${field('Número','number',address.number,'required maxlength="5" inputmode="numeric" autocomplete="off"')}
  ${field('Complemento (opcional)','extra',address.extra,'maxlength="14" placeholder="Apto 1" autocomplete="off"')}
  ${field('Bairro fictício','district',address.district,'required maxlength="18" placeholder="Bairro Exemplo" autocomplete="off"')}
  ${field('Cidade da simulação','city',address.city,'required maxlength="20" placeholder="São Paulo" autocomplete="off"')}
  <label>Estado<select name="uf" required><option value="">Escolher estado</option>${options(UFS,address.uf)}</select></label>`;

// Cartões de teste Stripe. O navegador não processa ou envia uma transação.
const TEST_CARDS = { approve:'4242424242424242', decline:'4000000000000002' };
const TEST_HOLDER = 'CLIENTE NEXUS TESTE';
const TEST_EXPIRY = '12/39';
const TEST_CVC = '123';
const PIX_CODE = 'NEXUS-DEMO-SEM-COBRANCA';

export function checkoutPage() {
  main.classList.add('page');
  const profile = state.profiles[state.session];
  const draft = { person:profile?.person || {}, address:{ ...profile?.addresses[0], cep:profile?.addresses[0]?.cep || state.cartCep },
    shippingId:state.cartShip, method:'pix', count:1 };
  let step = 0;
  let reviewed = null;
  let cardApproved = false;
  let orderCode = query.get('pedido');
  let timer;
  let finalizing = false;
  function go(next) {
    step = next;
    render();
    main.querySelector('h1')?.setAttribute('tabindex','-1');
    main.querySelector('h1')?.focus();
  }
  function showOrder() {
    clearInterval(timer);
    const order = state.orders.find(item => item.code === orderCode);
    if (!order) {
      main.innerHTML = checkoutTitle(5, 'Este pedido não está neste navegador.') + empty('Pedido não encontrado','Volte ao carrinho para simular uma compra.','carrinho.html','Ir ao carrinho');
      return;
    }
    const status = statusOf(order);
    main.innerHTML = checkoutTitle(5, 'Acompanhe o resultado da simulação.') + `<section class="panel stack">
      <h2>${status === 'paid' ? 'Compra simulada confirmada' : esc(statusText(order))}</h2>
      <p>Pedido <strong>${esc(order.code)}</strong> · ${money(order.total)} · ${order.method === 'pix' ? 'Pix' : 'Cartão (simulação)'}</p>
      ${status === 'waiting' ? `<p>Este QR Code contém apenas texto demonstrativo. Não é um QR Pix.</p>
        <img class="qr" src="assets/images/pix-demo.png" width="158" height="158" alt="QR Code demonstrativo sem instruções de pagamento">
        ${field('Código fictício','pix',PIX_CODE,'id="pix-copy-value" readonly')}
        <p class="muted" id="pix-timer" aria-live="off"></p><div class="row">
        <button type="button" class="btn primary" id="confirm-pix">Simular confirmação Pix</button>
        <button type="button" class="btn" id="expire-pix">Simular expiração</button><button type="button" class="btn" id="copy-pix">Copiar código fictício</button></div>` :
        status === 'paid' ? `<p>${esc(order.carrier)} · ${esc(deliveryLabel(order.shipping))} · previsão ${eta(order)}</p>
        <p>${esc(formatAddress(order.address))}</p><div class="row"><a class="btn primary" href="${orderUrl(order)}">Acompanhar pedido</a><a class="btn" href="minha-conta.html?comprovante=${encodeURIComponent(order.code)}">Ver comprovante</a></div>` :
        '<p>Nenhuma cobrança ocorreu. Os itens permanecem no carrinho, se não tiverem sido alterados.</p><a class="btn" href="carrinho.html">Voltar ao carrinho</a>'}
    </section>`;
    if (status !== 'waiting') return;
    function timeLeft() {
      const seconds = Math.max(0, Math.ceil((order.expiresAt - Date.now()) / 1000));
      main.querySelector('#pix-timer').textContent = `Tempo restante: ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2,'0')}`;
      if (!seconds) showOrder();
    }
    timer = setInterval(timeLeft, 1000);
    timeLeft();
    main.querySelector('#copy-pix')?.addEventListener('click', uiAction(async () => {
      try { await navigator.clipboard.writeText(PIX_CODE); report('Código fictício copiado.'); }
      catch { main.querySelector('#pix-copy-value').select(); report('Código selecionado. Copie pelo menu do navegador.'); }
    }));
    async function resolve(approved) {
      if (finalizing) return;
      finalizing = true;
      try {
        await change(data => {
          const saved = data.orders.find(item => item.code === orderCode);
          if (!saved || statusOf(saved) !== 'waiting') throw new Error('Esta tentativa não está mais disponível.');
          if (approved) approveOrder(data, saved);
          else saved.status = 'expired';
        });
        go(5);
      } finally { finalizing = false; }
    }
    main.querySelector('#confirm-pix')?.addEventListener('click', uiAction(() => resolve(true)));
    main.querySelector('#expire-pix')?.addEventListener('click', uiAction(() => resolve(false)));
  }
  function render() {
    if (orderCode) { showOrder(); return; }
    if (!quote().valid) {
      main.innerHTML = checkoutTitle(0, 'Revise os itens para continuar.') + (state.cart.length ?
        empty('Carrinho indisponível','Algum item não tem estoque suficiente.','carrinho.html','Revisar carrinho') : cartEmpty());
      return;
    }
    const choices = shippingOptions(draft.address.cep);
    const freight = choices.find(item => item.id === draft.shippingId);
    const value = quote(state, freight);
    const forms = [
      () => `<h2>1. Identificação</h2><p>Use apenas dados fictícios. O telefone e os dados financeiros não são salvos.</p>
        <div class="form-grid">${personFields(draft.person)}</div><button type="button" class="btn" id="sample-person">Preencher identificação de teste</button>`,
      () => `<h2>2. Endereço de entrega</h2><p>00000-000 simula uma consulta disponível. Com 00000-001, preencha manualmente usando os exemplos dos campos.</p>
        ${profile?.addresses.length ? `<label>Endereço do perfil<select id="saved-address"><option value="">Preencher manualmente</option>${options(profile.addresses.map((_,index) => index),'',index => formatAddress(profile.addresses[index]))}</select></label>` : ''}
        <div class="form-grid">${addressFields(draft.address)}</div><div class="row"><button type="button" id="lookup" class="btn">Consultar CEP fictício</button>
        <button type="button" id="sample-address" class="btn">Preencher endereço de teste</button></div><p class="muted" id="cep-message" role="status"></p>`,
      () => `<h2>3. Escolha o frete</h2><p>${esc(formatAddress(draft.address))}</p>
        ${choices.length ? `<label>Modalidade<select name="freight" required>${choices.map(item =>
          `<option value="${esc(item.id)}"${selected(item.id === freight?.id)}>${esc(deliveryLabel(item))}</option>`).join('')}</select></label>
          <p id="freight-date" class="muted" role="status"></p>` : info('Nenhuma modalidade habilitada. Reveja o CEP ou a configuração no painel.')}`,
      () => `<h2>4. Forma de pagamento</h2><label>Forma<select name="method"><option value="pix"${selected(draft.method === 'pix')}>Pix demonstrativo</option>
        <option value="card"${selected(draft.method === 'card')}>Cartão de crédito de teste</option></select></label><div id="method-fields"></div>`,
      () => `<h2>5. Revisão do pedido</h2>
        <ul>${reviewed.items.map(line => `<li>${line.quantity}× ${esc(line.name)} · ${esc(line.variant)} · ${money(line.unit * line.quantity)}</li>`).join('')}</ul>
        <p><strong>${esc(draft.person.name)}</strong> · ${esc(draft.person.email)}<br>${esc(formatAddress(draft.address))}<br>
        ${esc(deliveryLabel(reviewed.shipping))} · previsão ${eta(reviewed)}</p>
        ${quoteLines(value)}<p><strong>${draft.method === 'pix' ? 'Total no Pix' : `Cartão: ${installmentText(reviewed.installments)}`} · ${money(reviewed.total)}</strong></p>
        ${draft.method === 'card' && !cardApproved ? info('Simulação de recusa selecionada. Nenhum valor será cobrado.') : ''}`
    ];
    main.innerHTML = checkoutTitle(step,'Use os dados de exemplo disponíveis em cada etapa.') + `<div class="split"><section class="panel">
      <form class="stack" id="checkout-form" autocomplete="off">${forms[step]()}${actions(step,step === 4 ?
        (draft.method === 'pix' ? 'Gerar Pix fictício' : 'Simular pagamento') : 'Continuar')}</form>
      </section><aside class="panel"><h2>Resumo</h2>${quoteLines(value)}${quotePlan(value,draft.count)}</aside></div>`;
    const form = main.querySelector('#checkout-form');
    if (step === 2 && !choices.length) form.querySelector('button.btn.primary').disabled = true;
    const fill = values => {
      for (const [key,val] of Object.entries(values)) if (form.elements[key]) form.elements[key].value = val;
    };
    main.querySelector('#sample-person')?.addEventListener('click', () => fill(SAMPLE_PERSON));
    main.querySelector('#sample-address')?.addEventListener('click', () => fill(SAMPLE_ADDRESS));
    main.querySelector('#saved-address')?.addEventListener('change', event => {
      if (event.target.value !== '') fill(profile.addresses[Number(event.target.value)]);
    });
    main.querySelector('#lookup')?.addEventListener('click', uiAction(async () => {
      const cep = form.elements.cep.value;
      if (!validCep(cep)) throw new Error('Use o CEP fictício 00000-000 ou 00000-001.');
      const address = await lookupCep(cep);
      if (address) fill(address);
      main.querySelector('#cep-message').textContent = address ? 'Endereço de teste preenchido.' : 'Consulta demonstrativa indisponível. Preencha o endereço manualmente.';
    }));
    if (step === 2 && choices.length) {
      const update = () => {
        const choice = choices.find(item => item.id === form.elements.freight.value);
        main.querySelector('#freight-date').textContent = `Previsão demonstrativa: ${etaShipping(choice)}`;
      };
      form.elements.freight.addEventListener('change', update);
      update();
    }
    function paymentFields() {
      const host = main.querySelector('#method-fields');
      if (form.elements.method.value === 'pix') {
        host.innerHTML = info(`Pix demonstrativo: ${money(pixTotal(value))}. O QR Code será exibido após a revisão.`);
        return;
      }
      host.innerHTML = `<div class="stack">
        ${info('Use exclusivamente os cartões oficiais de teste Stripe. Não digite um cartão real.')}
        <div class="row"><button type="button" class="btn" data-test-card="approve">Preencher teste aprovado</button>
          <button type="button" class="btn" data-test-card="decline">Preencher teste recusado</button></div>
        <div class="form-grid">${field('Número de teste','cardNumber','','required inputmode="numeric" maxlength="23" autocomplete="off"')}
          ${field('Titular fictício','cardHolder','','required maxlength="30" autocomplete="off"')}
          ${field('Validade fictícia (MM/AA)','cardExpiry','','required inputmode="numeric" maxlength="5" autocomplete="off"')}
          ${field('Código de teste','cardCvc','','required type="password" inputmode="numeric" maxlength="3" autocomplete="off"')}
          ${field('Bandeira de teste','brand','Visa','readonly')}
          <label>Parcelamento<select name="count">${countOptions(draft.count)}</select></label></div>
        <div id="card-plan" role="status"></div></div>`;
      for (const button of host.querySelectorAll('[data-test-card]')) button.addEventListener('click', () =>
        fill({cardNumber:TEST_CARDS[button.dataset.testCard], cardHolder:TEST_HOLDER, cardExpiry:TEST_EXPIRY, cardCvc:TEST_CVC}));
      const update = () => { host.querySelector('#card-plan').innerHTML = quotePlan(value,form.elements.count.value); };
      form.elements.count.addEventListener('change', update);
      update();
    }
    if (step === 3) {
      form.elements.method.addEventListener('change', paymentFields);
      paymentFields();
    }
    main.querySelector('#checkout-back')?.addEventListener('click', () => go(step - 1));
    bind(main, '#checkout-form', async (fields, formNode) => {
      if (step === 0) {
        if (!validPerson(fields)) throw new Error('Use Cliente Nexus, um e-mail @example.com e um telefone composto por zeros.');
        draft.person = {name:fields.name.trim(),email:fields.email.trim().toLowerCase(),phone:digits(fields.phone)};
      }
      if (step === 1) {
        if (!validAddress(fields)) throw new Error('Use os dados fictícios de exemplo: CEP 00000-000 ou 00000-001, Rua Exemplo, Bairro Exemplo, cidade da simulação e UF.');
        draft.address = {...fields, cep:digits(fields.cep)};
      }
      if (step === 2) {
        if (!choices.some(choice => choice.id === fields.freight)) throw new Error('Escolha um frete disponível.');
        draft.shippingId = fields.freight;
      }
      if (step === 3) {
        draft.method = fields.method;
        draft.count = fields.method === 'pix' ? 1 : Number(fields.count);
        if (fields.method === 'card') {
          const number = digits(fields.cardNumber);
          // Descarta imediatamente todos os campos de cartão, mesmo se a tentativa for inválida.
          fill({cardNumber:'',cardHolder:'',cardExpiry:'',cardCvc:''});
          if (!Object.values(TEST_CARDS).includes(number) || fields.cardHolder.trim().toUpperCase() !== TEST_HOLDER ||
              fields.cardExpiry !== TEST_EXPIRY || fields.cardCvc !== TEST_CVC) {
            throw new Error('Cartão não autorizado. Use um dos botões de preenchimento de teste.');
          }
          cardApproved = number === TEST_CARDS.approve;
        }
        reviewed = makeOrder(state,draft);
      }
      if (step === 4) {
        if (finalizing) return;
        if (draft.method === 'card' && !cardApproved) {
          go(3);
          report('Pagamento simulado recusado. Escolha outro teste ou Pix.');
          return;
        }
        finalizing = true;
        formNode.querySelector('button.primary').disabled = true;
        try {
          orderCode = await change(data => {
            const order = makeOrder(data,draft);
            if (paymentSignature(order) !== paymentSignature(reviewed)) throw new Error('A revisão ficou desatualizada. Volte ao pagamento e revise os novos valores.');
            if (order.method === 'card') approveOrder(data, order);
            data.orders.unshift(order);
            return order.code;
          });
          history.replaceState(null,'',`checkout.html?pedido=${encodeURIComponent(orderCode)}`);
        } finally {
          formNode.querySelector('button.primary').disabled = false;
          finalizing = false;
        }
      }
      go(step + 1);
    });
  }
  render();
}

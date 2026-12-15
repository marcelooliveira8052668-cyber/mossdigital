/* ============================================================
   Ateliê Bella Unhas + JB Nail Studio — interface (app.js)
   JavaScript puro manipulando o DOM com createElement/textContent
   (nunca innerHTML com dados da usuária). Toda a regra de negócio
   fica em js/core.js (BellaCore), testável isoladamente.
   ============================================================ */
(function () {
  'use strict';
  var C = window.BellaCore;
  if (!C) return; // sem o núcleo, nada deve ser gravado

  /* ---------- atalhos e criação segura de elementos ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text !== undefined && text !== null) e.textContent = String(text);
    if (cls) e.className = cls;
    return e;
  }
  function btnEl(text, cls, fn) {
    var b = el('button', text, cls); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  var DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var STATUS_LABEL = { agendado: 'Agendado', confirmado: 'Confirmado', concluido: 'Concluído', cancelado: 'Cancelado' };

  /* ---------- estado, carregamento e migração ---------- */
  var state = null;
  var storageOK = true;
  var storageError = '';

  // Lê com segurança: chave atual primeiro; se vazia, migra a prévia anterior.
  // Se o JSON estiver corrompido, NÃO sobrescreve nada (preserva para recuperação manual).
  function loadState() {
    var raw = null, kind = 'auto';
    try { raw = localStorage.getItem(C.PRIMARY_KEY); } catch (e) { storageOK = false; storageError = 'localStorage inacessível neste navegador.'; }
    if (storageOK && !raw) {
      try {
        var prev = localStorage.getItem(C.PREVIEW_KEY);
        if (prev) { raw = prev; kind = 'cents'; } // prévia antiga gravava centavos
      } catch (e) { storageOK = false; storageError = 'localStorage inacessível neste navegador.'; }
    }
    if (!raw) { state = C.emptyState(); return; }
    try {
      var parsed = JSON.parse(raw);
      var norm = C.normalizeState(parsed, kind);
      if (!norm) throw new Error('Estrutura inválida');
      state = norm.state;
      // Grava a migração já no formato atual, sem apagar a chave antiga
      if (kind === 'cents' || norm.meta.sourceVersion !== C.STATE_VERSION) {
        try { localStorage.setItem(C.PRIMARY_KEY, JSON.stringify(state)); }
        catch (e) { /* segue apenas em leitura */ }
      }
      if (norm.meta.discarded > 0) setTimeout(function () { notify(norm.meta.discarded + ' registro(s) antigo(s) inválido(s) foram ignorados na migração. Faça backup e revise.', true); }, 600);
    } catch (e) {
      storageOK = false;
      storageError = 'Os dados salvos não puderam ser lidos. Nada foi apagado nem sobrescrito.';
      state = C.emptyState();
    }
  }

  // Persiste o estado inteiro; falha de espaço/permissão é avisada, nunca silenciosa
  function save(next) {
    if (!storageOK) { notify('Armazenamento indisponível: ' + storageError + ' Nenhuma alteração foi gravada.', true); return false; }
    try {
      localStorage.setItem(C.PRIMARY_KEY, JSON.stringify(next));
      state = next;
      return true;
    } catch (e) {
      notify('Não foi possível salvar (espaço ou permissão do navegador). Baixe um backup e libere espaço.', true);
      return false;
    }
  }

  // Cópia profunda via JSON (estado é JSON puro, sem funções/DOM)
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- avisos, modal e confirmações ---------- */
  function notify(msg, isError, isWarn) {
    var n = $('adminNotice'); if (!n) return;
    n.hidden = false;
    n.textContent = msg;
    n.className = 'notice' + (isError ? ' error' : (isWarn ? ' warn' : ''));
  }
  var modalResolve = null;
  function showModal(title, text, buttons) {
    var overlay = $('modalOverlay');
    $('modalTitle').textContent = title;
    $('modalText').textContent = text || '';
    var actions = $('modalActions'); clear(actions);
    buttons.forEach(function (b, i) {
      var btn = btnEl(b.label, 'btn ' + (b.cls || ''), function () {
        closeModal();
        if (modalResolve) { var r = modalResolve; modalResolve = null; r(b.value); }
        if (b.fn) b.fn();
      });
      actions.appendChild(btn);
      if (i === 0) setTimeout(function () { btn.focus(); }, 30);
    });
    overlay.hidden = false;
  }
  function closeModal() { $('modalOverlay').hidden = true; }
  function confirmModal(title, text, confirmLabel, danger) {
    return new Promise(function (resolve) {
      modalResolve = resolve;
      showModal(title, text, [
        { label: 'Cancelar', cls: 'outline', value: false },
        { label: confirmLabel, cls: danger ? 'danger' : '', value: true }
      ]);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !$('modalOverlay').hidden) {
      closeModal();
      if (modalResolve) { var r = modalResolve; modalResolve = null; r(false); }
    }
  });

  /* ---------- seleção de navegação (admin) ---------- */
  var TAB_NAMES = ['painel', 'agenda', 'clientes', 'servicos', 'financeiro', 'config', 'backup', 'manual'];
  var currentTab = 'painel';
  function showTab(name) {
    if (TAB_NAMES.indexOf(name) < 0) name = 'painel';
    currentTab = name;
    document.querySelectorAll('.tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    TAB_NAMES.forEach(function (t) { var s = $('tab-' + t); if (s) s.hidden = t !== name; });
    renderAll();
  }
  document.querySelectorAll('.tab').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); });
  });
  document.querySelectorAll('[data-goto]').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.getAttribute('data-goto')); });
  });

  /* ---------- PIN local (verificador com sal; SHA-256 quando possível) ---------- */
  var SESSION_KEY = 'bella-jb-unlocked';
  function sessionUnlocked() { try { return sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) { return false; } }
  function setSessionUnlocked(v) { try { if (v) sessionStorage.setItem(SESSION_KEY, '1'); else sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* sessão é opcional */ } }
  async function hashPin(pin, salt) {
    if (window.crypto && crypto.subtle && window.isSecureContext) {
      try {
        var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin));
        var hex = Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        return { algo: 'sha256', hash: hex };
      } catch (e) { /* reserva abaixo */ }
    }
    return { algo: 'iter1', hash: C.hashPinSync(pin, salt) };
  }
  async function pinMatches(pin) {
    if (!state.pin) return true;
    var calc = state.pin.algo === 'sha256' ? await hashPin(pin, state.pin.salt) : { hash: C.hashPinSync(pin, state.pin.salt) };
    return calc.hash === state.pin.hash;
  }
  function pinStatusText() {
    if (!state.pin) return 'Nenhum PIN configurado.';
    return 'PIN ativo (bloqueio básico de tela neste aparelho).';
  }
  function refreshPinGate() {
    var locked = !!state.pin && !sessionUnlocked();
    $('pinGate').hidden = !locked;
    $('adminApp').hidden = locked;
    $('pinStatus').textContent = pinStatusText();
    $('removePin').hidden = !state.pin;
    if (locked) setTimeout(function () { $('pinInput').focus(); }, 40);
  }
  $('pinForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var pin = $('pinInput').value;
    $('pinError').hidden = true;
    if (await pinMatches(pin)) {
      setSessionUnlocked(true);
      $('pinInput').value = '';
      refreshPinGate();
      renderAll();
      notify('Agenda desbloqueada neste aparelho.');
    } else {
      $('pinError').textContent = 'PIN incorreto. Confira e tente novamente.';
      $('pinError').hidden = false;
    }
  });
  $('pinSetupForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var a = $('pinNew').value, b = $('pinConfirm').value;
    var err = $('pinSetupError'); err.hidden = true;
    function fail(m) { err.textContent = m; err.hidden = false; }
    if (!/^\d{4,12}$/.test(a)) return fail('Use somente dígitos, de 4 a 12.');
    if (a !== b) return fail('Os PINs não conferem.');
    var salt = C.newSalt();
    var hashed = await hashPin(a, salt);
    var next = clone(state);
    next.pin = { algo: hashed.algo, salt: salt, hash: hashed.hash, updatedAt: new Date().toISOString() };
    if (save(next)) {
      $('pinNew').value = ''; $('pinConfirm').value = '';
      setSessionUnlocked(true);
      refreshPinGate();
      notify('PIN salvo neste aparelho. Ele será pedido ao abrir a agenda.');
    }
  });
  $('removePin').addEventListener('click', async function () {
    if (!await confirmModal('Remover o PIN?', 'A área administrativa ficará aberta neste aparelho (sem bloqueio de tela). Qualquer pessoa com acesso ao aparelho poderá ver a agenda.', 'Remover PIN', true)) return;
    var next = clone(state); next.pin = null;
    if (save(next)) { setSessionUnlocked(false); refreshPinGate(); notify('PIN removido.'); }
  });

  /* ---------- abrir/fechar a administração ---------- */
  function showAdmin() {
    $('publicSite').hidden = true;
    $('adminSite').hidden = false;
    document.body.classList.remove('has-mobile-bar');
    window.scrollTo(0, 0);
    refreshPinGate();
    if (!storageOK) notify('O armazenamento local está indisponível ou os dados não puderam ser lidos. Nada será gravado enquanto isso persistir.', true);
    updateBackupReminder();
    showTab('painel');
  }
  function closeAdmin() {
    $('adminSite').hidden = true;
    $('publicSite').hidden = false;
    document.body.classList.add('has-mobile-bar');
    window.scrollTo(0, 0);
    applyPublic(); // garante vitrine atualizada com serviços/configurações locais
  }
  $('openAdmin').addEventListener('click', showAdmin);
  $('closeAdmin').addEventListener('click', closeAdmin);

  /* ---------- WhatsApp helpers ---------- */
  function waDigits(phone) {
    var d = C.digits(phone || '');
    if ((d.length === 10 || d.length === 11) && d.indexOf('55') !== 0) d = '55' + d;
    return d;
  }
  function waLinkFor(phone, message) { return C.waLink(waDigits(phone), message); }
  function genericWaMessage() {
    return 'Olá! Vim pelo site do ' + state.settings.studioName + ' e gostaria de solicitar um horário.';
  }

  /* ---------- aplicação pública (marca, cores, horários, serviços) ---------- */
  function shade(hex, factor) {
    var m = /^#([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#65374a';
    var n = parseInt(m[1], 16);
    var r = Math.round(((n >> 16) & 255) * factor), g = Math.round(((n >> 8) & 255) * factor), b = Math.round((n & 255) * factor);
    return '#' + [r, g, b].map(function (v) { return v.toString(16).padStart(2, '0'); }).join('');
  }
  function applyColors() {
    var s = state.settings, root = document.documentElement.style;
    root.setProperty('--brand', s.primaryColor);
    root.setProperty('--brand-dark', shade(s.primaryColor, 0.72));
    root.setProperty('--accent', s.accentColor);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', s.primaryColor);
  }
  function applyBrand() {
    var s = state.settings;
    document.querySelectorAll('[data-brand]').forEach(function (e) { e.textContent = s.studioName; });
    document.title = s.studioName + ' | Beleza em cada detalhe';
    var sub = document.querySelector('[data-brand-sub]');
    if (sub) sub.textContent = s.professionalName ? ('com ' + s.professionalName) : 'Nail studio · cuidado & beleza';
    document.querySelectorAll('.brand-logo').forEach(function (img) {
      if (s.logo) { img.src = s.logo; img.hidden = false; } else { img.removeAttribute('src'); img.hidden = true; }
    });
    document.querySelectorAll('.brand-initial').forEach(function (sp) {
      if (s.logo) sp.hidden = true; else { sp.hidden = false; sp.textContent = (s.studioName.trim()[0] || 'B').toUpperCase(); }
    });
  }
  function applyPublicContacts() {
    var s = state.settings;
    $('pubAddress').textContent = s.address || 'Endereço será informado pelo estabelecimento.';
    $('pubPhone').textContent = C.formatPhone ? C.formatPhone(s.phone) : (s.phone || 'Telefone será informado pelo estabelecimento.');
    // Instagram: aceita @usuario ou URL completa; vira link seguro criado via DOM
    var ig = $('pubInstagram'); clear(ig);
    if (s.instagram) {
      var url = /^https:\/\//i.test(s.instagram) ? s.instagram : 'https://instagram.com/' + s.instagram.replace('@', '');
      var a = el('a', s.instagram.indexOf('http') === 0 ? s.instagram : ('@' + s.instagram.replace('@', '')), '');
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      ig.appendChild(a);
    } else ig.textContent = 'será informado';
    $('footerContact').textContent = [s.address, s.phone ? C.digits(s.phone) : ''].filter(Boolean).join(' · ');
    // Horários públicos (segunda→domingo em leitura natural)
    var tbody = $('publicHours'); clear(tbody);
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
      var tr = el('tr');
      tr.appendChild(el('td', DIAS[d]));
      tr.appendChild(el('td', C.dayHoursLabel(s, d)));
      tbody.appendChild(tr);
    });
    // Links de WhatsApp públicos (somente com número configurado)
    var link = s.whatsapp && C.phoneLooksBrazilian(s.whatsapp) ? waLinkFor(s.whatsapp, genericWaMessage()) : '';
    [$('pubWhatsAppBtn'), $('waFloat')].forEach(function (a) { if (a) a.href = link || '#agendar'; });
    var mw = $('mobileWhatsApp'); if (mw) mw.href = link || '#agendar';
  }
  function visibleServices() { return state.services.filter(function (s) { return s.active !== false; }); }
  function renderPublicServices() {
    var grid = $('servicesGrid'); clear(grid);
    visibleServices().forEach(function (svc) {
      var card = el('article', null, 'service');
      if (svc.photo) {
        var img = el('img', null, 'service-photo');
        img.src = svc.photo; img.alt = 'Foto ilustrativa do serviço ' + svc.name; img.loading = 'lazy';
        card.appendChild(img);
      } else {
        var ph = el('div', '✧', 'service-photo');
        ph.style.display = 'grid'; ph.style.placeItems = 'center'; ph.style.background = '#f3e4e8'; ph.style.color = 'var(--brand)'; ph.style.fontSize = '44px';
        ph.setAttribute('role', 'img'); ph.setAttribute('aria-label', 'Imagem do serviço ' + svc.name);
        card.appendChild(ph);
      }
      var content = el('div', null, 'service-content');
      content.appendChild(el('h3', svc.name));
      content.appendChild(el('p', svc.desc || ''));
      var meta = el('div', null, 'service-meta');
      var left = el('div');
      left.appendChild(el('div', C.formatMoney(svc.priceCents), 'price'));
      left.appendChild(el('div', svc.duration + ' min', 'duration'));
      meta.appendChild(left);
      content.appendChild(meta);
      var choose = btnEl('Quero este', 'btn full', function () { chooseService(svc); });
      content.appendChild(choose);
      card.appendChild(content);
      grid.appendChild(card);
    });
    if (!visibleServices().length) grid.appendChild(el('p', 'Nenhum serviço disponível no momento.', 'empty'));
    populateServiceSelects();
  }
  function chooseService(svc) {
    var sel = $('reqService');
    if (sel) sel.value = svc.name;
    var target = $('agendar');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { var n = $('reqName'); if (n) n.focus({ preventScroll: true }); }, 450);
  }
  // Preenche os <select> de serviços preservando a escolha atual quando possível
  function populateServiceSelects() {
    ['reqService', 'bkService'].forEach(function (id) {
      var sel = $(id); if (!sel) return;
      var current = sel.value;
      clear(sel);
      visibleServices().forEach(function (svc) {
        var o = el('option', svc.name); o.value = svc.name; sel.appendChild(o);
      });
      // Ao editar um atendimento antigo, mantém o serviço mesmo se desativado/excluído
      if (current && !sel.querySelector('option[value="' + CSS.escape(current) + '"]')) {
        var extra = el('option', current); extra.value = current; sel.appendChild(extra);
      }
      if (current) sel.value = current;
    });
  }
  function populateClientSelect() {
    var sel = $('bkClientSelect'); if (!sel) return;
    var current = sel.value;
    clear(sel);
    var first = el('option', '— Nova cliente (preencher abaixo) —'); first.value = ''; sel.appendChild(first);
    state.clients.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'pt-BR'); }).forEach(function (c) {
      var o = el('option', c.name + (c.phone ? ' · ' + c.phone : '')); o.value = c.id; sel.appendChild(o);
    });
    sel.value = current || '';
  }
  function applyPublic() { applyColors(); applyBrand(); applyPublicContacts(); renderPublicServices(); }

  /* ---------- painel inicial ---------- */
  function statCard(label, value, sub) {
    var d = el('div', null, 'stat');
    d.appendChild(el('small', label));
    d.appendChild(el('strong', value));
    if (sub) d.appendChild(el('span', sub, 'sub'));
    return d;
  }
  function renderDashboard() {
    var today = C.todayISO();
    var week = C.computeFinance(state, 'semana', today);
    var month = C.computeFinance(state, 'mes', today);
    var dayF = C.computeFinance(state, 'dia', today);
    var active = state.bookings.filter(function (b) { return b.status !== 'cancelado'; });
    var todayCount = active.filter(function (b) { return b.date === today; }).length;
    var upcoming = active.filter(function (b) { return b.date >= today; });
    var next7 = upcoming.filter(function (b) { return b.date <= C.addDaysISO(today, 7); }).length;
    var box = $('dashStats'); clear(box);
    box.appendChild(statCard('Atendimentos hoje', String(todayCount), C.formatMoney(dayF.faturamento) + ' vendidos'));
    box.appendChild(statCard('Próximos 7 dias', String(next7), upcoming.length + ' no total a partir de hoje'));
    box.appendChild(statCard('Clientes cadastradas', String(state.clients.length), 'na agenda local'));
    box.appendChild(statCard('Faturamento do mês', C.formatMoney(month.faturamento), month.atendimentos + ' atendimento(s)'));
    box.appendChild(statCard('Recebido no mês', C.formatMoney(month.recebido), 'pela data do pagamento'));
    box.appendChild(statCard('A receber no mês', C.formatMoney(month.aReceber), 'atendimentos do mês não pagos'));
    box.appendChild(statCard('Resultado do mês', C.formatMoney(month.resultado), 'recebido − despesas'));
    box.appendChild(statCard('Esta semana', C.formatMoney(week.faturamento), 'faturamento semanal'));
    // Próximos atendimentos
    var list = $('upcomingList'); clear(list);
    var sorted = upcoming.slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); }).slice(0, 8);
    if (!sorted.length) { list.appendChild(el('p', 'Nenhum atendimento futuro. Toque em “+ Novo agendamento” para começar.', 'empty')); return; }
    sorted.forEach(function (b) { list.appendChild(bookingRow(b, true)); });
  }
  function updateBackupReminder() {
    var rem = $('backupReminder');
    if (!state.lastBackup || (Date.now() - Date.parse(state.lastBackup) > 7 * 86400000)) {
      rem.hidden = false;
      rem.textContent = state.lastBackup
        ? 'Lembrete de backup: o último backup foi em ' + new Date(state.lastBackup).toLocaleDateString('pt-BR') + '. Baixe uma cópia atualizada na aba Backup.'
        : 'Lembrete de backup: nenhum backup registrado. Baixe uma cópia dos seus dados na aba Backup.';
    } else rem.hidden = true;
  }

  /* ---------- agenda: calendário, dia, histórico ---------- */
  var selectedDate = C.todayISO();
  var viewMonth = selectedDate.slice(0, 8) + '01'; // YYYY-MM-01 visível
  function fillMonthYearSelects() {
    var ms = $('monthSelect'), ys = $('yearSelect');
    clear(ms); clear(ys);
    MESES.forEach(function (m, i) { var o = el('option', m); o.value = String(i + 1).padStart(2, '0'); ms.appendChild(o); });
    var yNow = new Date().getFullYear();
    for (var y = yNow - 3; y <= yNow + 6; y++) { var oy = el('option', String(y)); oy.value = String(y); ys.appendChild(oy); }
    syncMonthSelects();
  }
  function syncMonthSelects() {
    var p = viewMonth.split('-');
    $('monthSelect').value = p[1]; $('yearSelect').value = p[0];
  }
  function shiftMonth(delta) {
    var d = C.dateFromISO(viewMonth);
    d.setMonth(d.getMonth() + delta);
    viewMonth = C.isoFromDate(d);
    syncMonthSelects(); renderCalendar();
  }
  function renderCalendar() {
    var counts = {};
    state.bookings.forEach(function (b) {
      if (b.status === 'cancelado') return;
      counts[b.date] = (counts[b.date] || 0) + 1;
    });
    var cal = $('calendar'); clear(cal);
    ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].forEach(function (w) { cal.appendChild(el('span', w, 'weekday')); });
    var first = C.dateFromISO(viewMonth);
    var y = first.getFullYear(), m = first.getMonth();
    for (var i = 0; i < first.getDay(); i++) cal.appendChild(el('span', ''));
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var today = C.todayISO();
    for (var d = 1; d <= daysInMonth; d++) {
      var iso = C.isoFromDate(new Date(y, m, d));
      var n = counts[iso] || 0;
      var cls = (iso === selectedDate ? 'selected' : '') + (iso === today ? ' today' : '');
      var b = btnEl(String(d), cls, (function (dateIso) { return function () { selectDate(dateIso); }; })(iso));
      b.setAttribute('aria-label', C.dateFromISO(iso).toLocaleDateString('pt-BR') + ', ' + n + ' atendimento(s)');
      b.setAttribute('aria-pressed', String(iso === selectedDate));
      if (n) b.appendChild(el('small', n + ' agend.'));
      cal.appendChild(b);
    }
  }
  function selectDate(iso) {
    selectedDate = iso;
    viewMonth = iso.slice(0, 8) + '01';
    syncMonthSelects();
    closeBookingEditor();
    renderAgendaDay(); renderCalendar(); renderHistory();
  }
  function bookingRow(b, compact) {
    var row = el('div', null, 'booking-card');
    var info = el('div');
    var when = C.dateFromISO(b.date).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
    info.appendChild(el('div', (compact ? when + ' · ' : '') + b.time + '–' + C.clock(C.mins(b.time) + b.duration), 'time'));
    info.appendChild(el('div', b.name, 'name'));
    info.appendChild(el('p', b.service + ' · ' + C.formatMoney(b.amountCents) + (b.duration ? ' · ' + b.duration + ' min' : '')));
    var badges = el('div');
    var stCls = b.status === 'cancelado' ? 'cancelled' : (b.paid ? 'paid' : '');
    badges.appendChild(el('span', STATUS_LABEL[b.status] || b.status, 'status ' + stCls));
    if (b.status !== 'cancelado') badges.appendChild(el('span', b.paid ? 'Recebido' : 'A receber', 'status' + (b.paid ? ' paid' : '')));
    info.appendChild(badges);
    if (b.notes) info.appendChild(el('p', b.notes));
    row.appendChild(info);
    var actions = el('div', null, 'actions');
    if (b.status !== 'cancelado') {
      actions.appendChild(btnEl(b.paid ? 'Desmarcar pgto.' : 'Receber', 'btn soft small', function () { togglePaid(b); }));
      var wa = waLinkFor(b.phone, C.buildReminderMessage({
        name: b.name, studioName: state.settings.studioName,
        dateLabel: C.dateFromISO(b.date).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }),
        time: b.time, service: b.service
      }));
      if (wa) {
        var a = el('a', 'Lembrar no WhatsApp', 'btn outline small');
        a.href = wa; a.target = '_blank'; a.rel = 'noopener noreferrer';
        actions.appendChild(a);
      }
      actions.appendChild(btnEl('Editar / reagendar', 'btn outline small', function () { showTab('agenda'); openBookingEditor(b); }));
      actions.appendChild(btnEl('Cancelar', 'btn danger small', function () { cancelBooking(b); }));
    } else {
      actions.appendChild(btnEl('Reagendar', 'btn outline small', function () { showTab('agenda'); openBookingEditor(Object.assign({}, b, { status: 'agendado' })); editingId = b.id; openBookingEditor(b); }));
    }
    row.appendChild(actions);
    return row;
  }
  function renderAgendaDay() {
    var d = C.dateFromISO(selectedDate);
    $('dayTitle').textContent = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    var dayList = state.bookings.filter(function (b) { return b.date === selectedDate; })
      .sort(function (a, b) { return a.time.localeCompare(b.time); });
    var active = dayList.filter(function (b) { return b.status !== 'cancelado'; });
    var rec = active.filter(function (b) { return b.paid; }).reduce(function (s, b) { return s + b.amountCents; }, 0);
    $('daySummary').textContent = active.length + ' atendimento(s) · Recebido no dia: ' + C.formatMoney(rec);
    var box = $('bookings'); clear(box);
    if (!dayList.length) { box.appendChild(el('p', 'Nenhum atendimento neste dia. Toque em “+ Agendar” para marcar o primeiro.', 'empty')); return; }
    dayList.forEach(function (b) { box.appendChild(bookingRow(b, false)); });
  }
  function renderHistory() {
    var from = $('histFrom').value || '0000-01-01';
    var to = $('histTo').value || '9999-12-31';
    var q = ($('histSearch').value || '').trim().toLowerCase();
    var st = $('histStatus').value;
    var rows = state.bookings.filter(function (b) {
      return b.date >= from && b.date <= to && (!st || b.status === st) && (!q || b.name.toLowerCase().indexOf(q) >= 0);
    }).sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); });
    var box = $('historyList'); clear(box);
    if (!rows.length) { box.appendChild(el('p', 'Nenhum atendimento com esses filtros.', 'empty')); return; }
    rows.slice(0, 100).forEach(function (b) { box.appendChild(bookingRow(b, true)); });
    if (rows.length > 100) box.appendChild(el('p', 'Mostrando 100 de ' + rows.length + ' resultados. Refine os filtros para ver os demais.', 'muted'));
  }

  /* ---------- editor de agendamento ---------- */
  var editingId = null;
  function currentService(name) {
    return state.services.filter(function (s) { return s.name === name; })[0] || null;
  }
  function previewEnd() {
    var t = $('bkTime').value, dur = Number($('bkDuration').value), buf = Number($('bkBuffer').value) || 0;
    var out = '';
    if (C.isValidTime(t) && dur > 0) {
      var end = C.mins(t) + dur;
      out = end > 1440 ? 'Atenção: o atendimento ultrapassa o dia.' : 'Término previsto: ' + C.clock(end) + (buf ? ' · horário ocupado até ' + C.clock(end + buf) + ' (com intervalo)' : '');
      var wh = C.withinWorkingHours(state.settings, $('bkDate').value, t, dur);
      if ($('bkDate').value && !wh.ok) out += ' ' + wh.message;
    }
    $('bkEndPreview').textContent = out;
  }
  function openBookingEditor(b) {
    editingId = b ? b.id : null;
    closeBookingEditor(true);
    $('editorTitle').textContent = b ? ((b.status === 'cancelado') ? 'Reagendar atendimento' : 'Editar atendimento') : 'Novo agendamento';
    $('bkClientSelect').value = b && b.clientId ? b.clientId : '';
    $('bkClientName').value = b ? b.name : '';
    $('bkClientPhone').value = b ? (b.phone || '') : '';
    if (state.clients.length && b && b.clientId) {
      var cl = state.clients.filter(function (x) { return x.id === b.clientId; })[0];
      if (cl && !b.phone) $('bkClientPhone').value = cl.phone || '';
    }
    $('bkService').value = b ? b.service : ($('bkService').options[0] ? $('bkService').options[0].value : '');
    $('bkDate').value = b ? b.date : selectedDate;
    $('bkTime').value = b ? b.time : '09:00';
    var svc = currentService($('bkService').value);
    $('bkDuration').value = b ? b.duration : (svc ? svc.duration : 60);
    $('bkBuffer').value = b ? (b.bufferAfter || 0) : (svc ? (svc.buffer || 0) : state.settings.intervalMinutes);
    $('bkAmount').value = b ? (b.amountCents / 100).toFixed(2) : (svc ? (svc.priceCents / 100).toFixed(2) : '0.00');
    $('bkStatus').value = b ? (b.status === 'cancelado' ? 'agendado' : b.status) : 'agendado';
    $('bkPaid').checked = b ? !!b.paid : false;
    $('bkPaymentMethod').value = b ? (b.paymentMethod || '') : '';
    $('bkPaymentDate').value = b && b.paymentDate ? b.paymentDate : (b && b.paid ? b.date : '');
    $('bkNotes').value = b ? (b.notes || '') : '';
    $('bookingError').hidden = true;
    $('bookingForm').hidden = false;
    previewEnd();
    $('bookingForm').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(function () { $('bkClientName').focus({ preventScroll: true }); }, 60);
  }
  function closeBookingEditor(keepFormState) {
    if (!keepFormState) editingId = null;
    var f = $('bookingForm'); if (f) f.hidden = true;
  }
  $('bkService').addEventListener('change', function () {
    if (editingId) { previewEnd(); return; } // ao editar, duração/valor são os do atendimento
    var svc = currentService($('bkService').value);
    if (svc) {
      $('bkDuration').value = svc.duration;
      $('bkBuffer').value = svc.buffer || 0;
      $('bkAmount').value = (svc.priceCents / 100).toFixed(2);
    }
    previewEnd();
  });
  $('bkTime').addEventListener('input', previewEnd);
  $('bkDuration').addEventListener('input', previewEnd);
  $('bkBuffer').addEventListener('input', previewEnd);
  $('bkDate').addEventListener('change', previewEnd);
  $('bkClientSelect').addEventListener('change', function () {
    var id = this.value;
    if (!id) return;
    var cl = state.clients.filter(function (x) { return x.id === id; })[0];
    if (cl) { $('bkClientName').value = cl.name; $('bkClientPhone').value = cl.phone || ''; }
  });
  $('newTop').addEventListener('click', function () { showTab('agenda'); openBookingEditor(null); });
  $('newDay').addEventListener('click', function () { openBookingEditor(null); });
  $('cancelEdit').addEventListener('click', function () { closeBookingEditor(); });
  $('bookingForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var errBox = $('bookingError');
    function fail(m) { errBox.textContent = m; errBox.hidden = false; }
    var name = $('bkClientName').value.trim();
    var phone = C.digits($('bkClientPhone').value).slice(0, 15);
    var date = $('bkDate').value, time = $('bkTime').value;
    if (!name) return fail('Informe o nome da cliente.');
    // Cliente: usa o cadastro escolhido, um cadastro de mesmo nome ou cria um novo
    var clientId = $('bkClientSelect').value || null;
    var next = clone(state);
    var client = null;
    if (clientId) client = next.clients.filter(function (x) { return x.id === clientId; })[0] || null;
    if (!client) {
      var low = name.toLowerCase();
      client = next.clients.filter(function (x) { return x.name.trim().toLowerCase() === low; })[0] || null;
    }
    if (client) { if (phone) client.phone = phone; }
    else {
      client = { id: C.uid(), name: name, phone: phone, notes: '', createdAt: new Date().toISOString() };
      next.clients.push(client);
    }
    if (!clientId || client.name !== name) { /* nome digitado vale para o atendimento */ }
    var svc = currentService($('bkService').value);
    var candidate = C.normalizeBooking({
      id: editingId || C.uid(),
      clientId: client.id, name: name, phone: phone || client.phone || '',
      serviceId: svc ? svc.id : null, service: $('bkService').value,
      date: date, time: time,
      duration: Number($('bkDuration').value),
      bufferAfter: Number($('bkBuffer').value) || 0,
      amountCents: C.reaisToCents($('bkAmount').value),
      status: $('bkStatus').value,
      paid: $('bkPaid').checked,
      paymentMethod: $('bkPaymentMethod').value,
      paymentDate: $('bkPaymentDate').value,
      notes: $('bkNotes').value,
      createdAt: (function () { var old = state.bookings.filter(function (x) { return x.id === editingId; })[0]; return old ? old.createdAt : new Date().toISOString(); })(),
      updatedAt: new Date().toISOString()
    }, 'cents');
    if (!candidate) return fail('Confira os campos: data, horário, duração e valor. O atendimento precisa terminar no mesmo dia.');
    var wh = C.withinWorkingHours(next.settings, candidate.date, candidate.time, candidate.duration);
    if (candidate.status !== 'cancelado' && !wh.ok) return fail(wh.message + ' Ajuste data/hora ou os horários em Configurações.');
    var conflicts = C.findConflicts(next.bookings, candidate, editingId);
    if (conflicts.length) {
      var o = conflicts[0];
      return fail('Horário ocupado por ' + o.name + ' (' + o.time + '–' + C.clock(C.mins(o.time) + o.duration) + '). Escolha outro horário ou reagende o atendimento existente.');
    }
    next.bookings = next.bookings.filter(function (x) { return x.id !== candidate.id; }).concat([candidate]);
    if (save(next)) {
      closeBookingEditor();
      selectedDate = candidate.date; viewMonth = candidate.date.slice(0, 8) + '01'; syncMonthSelects();
      populateClientSelect();
      renderAll();
      notify('Atendimento salvo neste aparelho.');
      showTab('agenda');
    } else fail('Não foi possível gravar. Verifique o aviso acima.');
  });
  function togglePaid(b) {
    var next = clone(state);
    var t = next.bookings.filter(function (x) { return x.id === b.id; })[0];
    if (!t) return;
    t.paid = !t.paid;
    if (t.paid && !t.paymentDate) t.paymentDate = C.todayISO();
    if (!t.paid) { t.paymentMethod = ''; t.paymentDate = ''; }
    t.updatedAt = new Date().toISOString();
    if (save(next)) { renderAll(); notify(t.paid ? 'Pagamento marcado como recebido.' : 'Pagamento desmarcado (valor volta para “a receber”).'); }
  }
  async function cancelBooking(b) {
    var extra = b.paid ? '\n\nEste atendimento tem pagamento registrado: ao cancelar, ele sairá dos cálculos financeiros, mas o registro ficará no histórico.' : '';
    if (!await confirmModal('Cancelar atendimento?', b.name + ' · ' + C.dateFromISO(b.date).toLocaleDateString('pt-BR') + ' às ' + b.time + extra + '\n\nO horário será liberado. O registro fica no histórico.', 'Cancelar atendimento', true)) return;
    var next = clone(state);
    var t = next.bookings.filter(function (x) { return x.id === b.id; })[0];
    if (!t) return;
    t.status = 'cancelado'; t.updatedAt = new Date().toISOString();
    if (save(next)) { renderAll(); notify('Atendimento cancelado. O registro foi mantido no histórico.'); }
  }

  /* ---------- clientes ---------- */
  function clientStats() {
    var map = {};
    state.clients.forEach(function (c) {
      map[c.id] = { client: c, count: 0, last: '', totalCents: 0 };
    });
    state.bookings.forEach(function (b) {
      if (b.status === 'cancelado') return;
      var key = b.clientId && map[b.clientId] ? b.clientId : null;
      if (!key) {
        var low = b.name.trim().toLowerCase();
        state.clients.forEach(function (c) { if (c.name.trim().toLowerCase() === low) key = c.id; });
      }
      if (!key) {
        key = 'ghost:' + low;
        if (!map[key]) map[key] = { client: { id: null, name: b.name, phone: b.phone || '', notes: '' }, count: 0, last: '', totalCents: 0, ghost: true };
      }
      var s = map[key]; s.count++;
      if (b.date > s.last) s.last = b.date;
      if (b.paid) s.totalCents += b.amountCents;
    });
    return map;
  }
  function renderClients() {
    var q = ($('clientSearch').value || '').trim().toLowerCase();
    var qd = C.digits(q);
    var stats = clientStats();
    var items = Object.keys(stats).map(function (k) { return stats[k]; })
      .filter(function (s) {
        if (!q) return true;
        return s.client.name.toLowerCase().indexOf(q) >= 0 || (qd && C.digits(s.client.phone || '').indexOf(qd) >= 0);
      })
      .sort(function (a, b) { return a.client.name.localeCompare(b.client.name, 'pt-BR'); });
    var box = $('clientsList'); clear(box);
    if (!items.length) { box.appendChild(el('p', 'Nenhuma cliente encontrada. Cadastre a primeira no formulário acima.', 'empty')); return; }
    items.slice(0, 200).forEach(function (s) {
      var c = s.client;
      var row = el('div', null, 'client-row');
      var left = el('div');
      left.appendChild(el('strong', c.name));
      left.appendChild(el('p', (s.last ? 'Último atendimento: ' + C.dateFromISO(s.last).toLocaleDateString('pt-BR') + ' · ' : '') + 'Recebido: ' + C.formatMoney(s.totalCents) + (c.phone ? ' · ' + c.phone : ''), 'muted'));
      row.appendChild(left);
      var right = el('div', null, 'row-actions');
      right.appendChild(el('span', s.count + ' atendimento(s)', 'status'));
      var wa = waLinkFor(c.phone, 'Olá, ' + c.name + '! Aqui é do ' + state.settings.studioName + '. Como posso ajudar?');
      if (wa) {
        var a = el('a', 'WhatsApp', 'btn outline small'); a.href = wa; a.target = '_blank'; a.rel = 'noopener noreferrer'; right.appendChild(a);
      }
      if (!s.ghost) {
        right.appendChild(btnEl('Editar', 'btn soft small', function () { editClient(c); }));
        right.appendChild(btnEl('Excluir', 'btn danger small', function () { deleteClient(c); }));
      }
      row.appendChild(right);
      box.appendChild(row);
    });
    if (items.length > 200) box.appendChild(el('p', 'Mostrando 200 de ' + items.length + ' clientes. Use a busca para encontrar as demais.', 'muted'));
  }
  function editClient(c) {
    $('clId').value = c.id; $('clName').value = c.name; $('clPhone').value = c.phone || ''; $('clNotes').value = c.notes || '';
    $('clientSaveBtn').textContent = 'Salvar alterações';
    $('clientCancel').hidden = false;
    $('clName').focus();
  }
  function resetClientForm() {
    $('clientForm').reset(); $('clId').value = '';
    $('clientSaveBtn').textContent = 'Cadastrar cliente';
    $('clientCancel').hidden = true;
  }
  $('clientCancel').addEventListener('click', resetClientForm);
  $('clientForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var id = $('clId').value;
    var name = $('clName').value.trim();
    var phone = C.digits($('clPhone').value).slice(0, 15);
    if (!name) return notify('Informe o nome da cliente.', true);
    var next = clone(state);
    var clash = next.clients.filter(function (x) { return x.id !== id && x.name.trim().toLowerCase() === name.toLowerCase(); })[0];
    if (clash) return notify('Já existe uma cliente com este nome. Edite o cadastro existente para evitar duplicidade.', true);
    if (id) {
      var t = next.clients.filter(function (x) { return x.id === id; })[0];
      if (!t) return notify('Cliente não encontrada.', true);
      t.name = name; t.phone = phone; t.notes = $('clNotes').value.trim();
    } else {
      next.clients.push({ id: C.uid(), name: name, phone: phone, notes: $('clNotes').value.trim(), createdAt: new Date().toISOString() });
    }
    if (save(next)) { resetClientForm(); populateClientSelect(); renderAll(); notify('Cliente salva.'); }
  });
  async function deleteClient(c) {
    if (!await confirmModal('Excluir cliente?', '“' + c.name + '” sairá do cadastro. O histórico dos atendimentos será mantido com o nome da cliente.', 'Excluir cliente', true)) return;
    var next = clone(state);
    next.clients = next.clients.filter(function (x) { return x.id !== c.id; });
    next.bookings.forEach(function (b) { if (b.clientId === c.id) b.clientId = null; });
    if (save(next)) { resetClientForm(); populateClientSelect(); renderAll(); notify('Cliente excluída do cadastro. Histórico preservado.'); }
  }
  $('clientSearch').addEventListener('input', renderClients);

  /* ---------- serviços (administração) ---------- */
  function renderServicesAdmin() {
    var box = $('servicesAdminList'); clear(box);
    state.services.forEach(function (svc) {
      var row = el('div', null, 'simple-row');
      var left = el('div');
      left.appendChild(el('strong', svc.name));
      left.appendChild(el('p', C.formatMoney(svc.priceCents) + ' · ' + svc.duration + ' min · intervalo após: ' + (svc.buffer || 0) + ' min' + (svc.active === false ? ' · oculto no site' : ''), 'muted'));
      row.appendChild(left);
      var acts = el('div', null, 'row-actions');
      acts.appendChild(btnEl('Editar', 'btn soft small', function () {
        $('svId').value = svc.id; $('svName').value = svc.name; $('svDesc').value = svc.desc || '';
        $('svPrice').value = (svc.priceCents / 100).toFixed(2); $('svDuration').value = svc.duration;
        $('svBuffer').value = svc.buffer || 0; $('svPhoto').value = svc.photo && svc.photo.indexOf('data:image') !== 0 ? svc.photo : '';
        $('svActive').checked = svc.active !== false;
        $('serviceSaveBtn').textContent = 'Salvar alterações'; $('serviceCancel').hidden = false;
        $('svName').focus();
      }));
      acts.appendChild(btnEl('Excluir', 'btn danger small', async function () {
        if (!await confirmModal('Excluir serviço?', '“' + svc.name + '” será removido do catálogo. Atendimentos antigos mantêm o nome do serviço no histórico.', 'Excluir serviço', true)) return;
        var next = clone(state);
        next.services = next.services.filter(function (x) { return x.id !== svc.id; });
        next.bookings.forEach(function (b) { if (b.serviceId === svc.id) b.serviceId = null; });
        if (save(next)) { resetServiceForm(); applyPublic(); renderAll(); notify('Serviço excluído.'); }
      }));
      row.appendChild(acts);
      box.appendChild(row);
    });
    if (!state.services.length) box.appendChild(el('p', 'Nenhum serviço cadastrado.', 'empty'));
  }
  function resetServiceForm() {
    $('serviceForm').reset(); $('svId').value = ''; $('svActive').checked = true; $('svBuffer').value = 0;
    $('serviceSaveBtn').textContent = 'Salvar serviço'; $('serviceCancel').hidden = true;
  }
  $('serviceCancel').addEventListener('click', resetServiceForm);
  $('serviceForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var raw = {
      id: $('svId').value || C.uid(), name: $('svName').value, desc: $('svDesc').value,
      duration: Number($('svDuration').value), buffer: Number($('svBuffer').value) || 0,
      priceCents: C.reaisToCents($('svPrice').value), photo: $('svPhoto').value.trim(), active: $('svActive').checked
    };
    var normalized = C.normalizeService(raw, 'cents');
    if (!normalized) return notify('Confira nome, preço e duração do serviço.', true);
    var next = clone(state);
    var idx = next.services.findIndex(function (x) { return x.id === normalized.id; });
    if (idx >= 0) next.services[idx] = normalized; else next.services.push(normalized);
    if (save(next)) { resetServiceForm(); applyPublic(); renderAll(); notify('Serviço salvo. Ele aparece no site deste aparelho.'); }
  });

  /* ---------- financeiro ---------- */
  function finRangeRows() {
    var range = C.periodRange($('finPeriodType').value, $('finRef').value || C.todayISO());
    var bookings = state.bookings.filter(function (b) { return b.date >= range.from && b.date <= range.to; })
      .sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
    var expenses = state.expenses.filter(function (x) { return x.date >= range.from && x.date <= range.to; })
      .sort(function (a, b) { return a.date.localeCompare(b.date); });
    return { range: range, bookings: bookings, expenses: expenses };
  }
  function renderFinance() {
    var f = C.computeFinance(state, $('finPeriodType').value, $('finRef').value || C.todayISO());
    var box = $('finStats'); clear(box);
    box.appendChild(statCard('Faturamento', C.formatMoney(f.faturamento), f.atendimentos + ' atendimento(s) vendidos'));
    box.appendChild(statCard('Recebido', C.formatMoney(f.recebido), f.recebimentos + ' pagamento(s) no período'));
    box.appendChild(statCard('A receber', C.formatMoney(f.aReceber), 'do faturamento do período'));
    box.appendChild(statCard('Despesas', C.formatMoney(f.despesas), 'gastos cadastrados'));
    box.appendChild(statCard('Resultado', C.formatMoney(f.resultado), 'recebido − despesas'));
    // Gráfico de barras dos últimos 6 meses
    var chart = $('finChart'); clear(chart);
    var series = C.monthlySeries(state, 6, C.todayISO());
    var max = 0;
    series.forEach(function (s) { max = Math.max(max, s.faturamento, s.despesas); });
    series.forEach(function (s) {
      var row = el('div', null, 'chart-row');
      row.appendChild(el('span', s.label));
      var bars = el('div', null, 'chart-bars');
      var b1 = el('div', null, 'bar receita'); b1.style.width = max ? Math.max(2, Math.round(s.faturamento / max * 100)) + '%' : '2%';
      b1.title = 'Faturamento: ' + C.formatMoney(s.faturamento);
      var b2 = el('div', null, 'bar despesa'); b2.style.width = max ? Math.max(2, Math.round(s.despesas / max * 100)) + '%' : '2%';
      b2.title = 'Despesas: ' + C.formatMoney(s.despesas);
      bars.appendChild(b1); bars.appendChild(b2);
      row.appendChild(bars);
      row.appendChild(el('span', C.formatMoney(s.faturamento), 'muted'));
      chart.appendChild(row);
    });
    // Tabela de atendimentos do período
    var data = finRangeRows();
    var tbody = $('finRows'); clear(tbody);
    data.bookings.slice(0, 500).forEach(function (b) {
      var tr = el('tr');
      [C.dateFromISO(b.date).toLocaleDateString('pt-BR'), b.name, b.service, C.formatMoney(b.amountCents),
       (STATUS_LABEL[b.status] || b.status) + (b.status !== 'cancelado' ? (b.paid ? ' · Recebido' : ' · A receber') : ''),
       b.paid ? ((C.PAY_LABELS[b.paymentMethod] || '') + ' ' + C.effectivePaymentDate(b)) : '—'
      ].forEach(function (v) { tr.appendChild(el('td', v)); });
      tbody.appendChild(tr);
    });
    if (!data.bookings.length) {
      var tr = el('tr'), td = el('td', 'Nenhum atendimento neste período.'); td.colSpan = 6; tr.appendChild(td); tbody.appendChild(tr);
    } else if (data.bookings.length > 500) {
      var tr2 = el('tr'), td2 = el('td', 'Mostrando 500 de ' + data.bookings.length + ' linhas. Exporte o CSV para o relatório completo.'); td2.colSpan = 6; tr2.appendChild(td2); tbody.appendChild(tr2);
    }
    renderExpenses(data.expenses);
  }
  function renderExpenses(rowsInPeriod) {
    var tbody = $('expenseRows'); clear(tbody);
    var list = rowsInPeriod || state.expenses.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    list.forEach(function (x) {
      var tr = el('tr');
      tr.appendChild(el('td', C.dateFromISO(x.date).toLocaleDateString('pt-BR')));
      tr.appendChild(el('td', x.desc));
      tr.appendChild(el('td', x.category || '—'));
      tr.appendChild(el('td', C.formatMoney(x.amountCents)));
      var td = el('td');
      var acts = el('div', null, 'row-actions');
      acts.appendChild(btnEl('Editar', 'btn soft small', function () {
        $('exId').value = x.id; $('exDesc').value = x.desc; $('exDate').value = x.date;
        $('exAmount').value = (x.amountCents / 100).toFixed(2); $('exCategory').value = x.category || ''; $('exMethod').value = x.paymentMethod || '';
        $('expenseCancel').hidden = false; $('exDesc').focus();
      }));
      acts.appendChild(btnEl('Excluir', 'btn danger small', async function () {
        if (!await confirmModal('Excluir despesa?', '“' + x.desc + '” (' + C.formatMoney(x.amountCents) + ') será removida do financeiro.', 'Excluir despesa', true)) return;
        var next = clone(state);
        next.expenses = next.expenses.filter(function (y) { return y.id !== x.id; });
        if (save(next)) { renderAll(); notify('Despesa excluída.'); }
      }));
      td.appendChild(acts); tr.appendChild(td);
      tbody.appendChild(tr);
    });
    if (!list.length) {
      var tr = el('tr'), td = el('td', 'Nenhuma despesa neste período.'); td.colSpan = 5; tr.appendChild(td); tbody.appendChild(tr);
    }
  }
  function resetExpenseForm() { $('expenseForm').reset(); $('exId').value = ''; $('exDate').value = C.todayISO(); $('expenseCancel').hidden = true; }
  $('expenseCancel').addEventListener('click', resetExpenseForm);
  $('expenseForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var raw = {
      id: $('exId').value || C.uid(), desc: $('exDesc').value, date: $('exDate').value,
      amountCents: C.reaisToCents($('exAmount').value), category: $('exCategory').value, paymentMethod: $('exMethod').value
    };
    var normalized = C.normalizeExpense(raw);
    if (!normalized) return notify('Confira descrição, data e valor da despesa.', true);
    var next = clone(state);
    var idx = next.expenses.findIndex(function (x) { return x.id === normalized.id; });
    if (idx >= 0) next.expenses[idx] = normalized; else next.expenses.push(normalized);
    if (save(next)) { resetExpenseForm(); renderAll(); notify('Despesa salva.'); }
  });
  $('finPeriodType').addEventListener('change', renderFinance);
  $('finRef').addEventListener('change', renderFinance);
  $('exportCsv').addEventListener('click', function () {
    var data = finRangeRows();
    var csv = C.buildFinanceCsv(data.bookings, data.expenses);
    downloadFile('bella-financeiro-' + data.range.from + '-a-' + data.range.to + '.csv', csv, 'text/csv;charset=utf-8');
    notify('CSV gerado: ' + data.bookings.length + ' atendimento(s) e ' + data.expenses.length + ' despesa(s) do período.');
  });
  function downloadFile(filename, text, type) {
    var url = URL.createObjectURL(new Blob([text], { type: type }));
    var a = el('a'); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  /* ---------- configurações, horários e logotipo ---------- */
  var pendingLogo = '';
  function fillSettingsForm() {
    var s = state.settings;
    $('cfgStudioName').value = s.studioName;
    $('cfgProfessional').value = s.professionalName || '';
    $('cfgPhone').value = s.phone || '';
    $('cfgWhatsApp').value = s.whatsapp || '';
    $('cfgInstagram').value = s.instagram || '';
    $('cfgAddress').value = s.address || '';
    $('cfgInterval').value = s.intervalMinutes;
    $('cfgPrimary').value = s.primaryColor;
    $('cfgAccent').value = s.accentColor;
    pendingLogo = s.logo || '';
    updateLogoPreview();
    buildHoursEdit();
  }
  function updateLogoPreview() {
    var img = $('logoPreview');
    if (pendingLogo) { img.src = pendingLogo; img.hidden = false; } else { img.removeAttribute('src'); img.hidden = true; }
  }
  function buildHoursEdit() {
    var tbody = $('hoursEditBody'); clear(tbody);
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) { // segunda→domingo na tela
      var cfg = state.settings.hours[d] || { open: '08:00', close: '19:00', closed: false };
      var tr = el('tr');
      var tdName = el('td', DIAS[d], 'closed-cell'); tr.appendChild(tdName);
      var tdClosed = el('td', null, 'closed-cell');
      var chk = document.createElement('input');
      chk.type = 'checkbox'; chk.checked = !!cfg.closed; chk.dataset.day = String(d); chk.className = 'hours-closed';
      var lbl = el('label', null, 'checkline'); lbl.style.margin = '0'; lbl.style.minHeight = '44px';
      lbl.appendChild(chk); lbl.appendChild(el('span', 'Fechado'));
      tdClosed.appendChild(lbl); tr.appendChild(tdClosed);
      var tdOpen = el('td'); var io = document.createElement('input'); io.type = 'time'; io.value = cfg.open; io.dataset.day = String(d); io.className = 'hours-open'; io.disabled = !!cfg.closed; io.setAttribute('aria-label', 'Abre às');
      tdOpen.appendChild(io); tr.appendChild(tdOpen);
      var tdClose = el('td'); var ic = document.createElement('input'); ic.type = 'time'; ic.value = cfg.close; ic.dataset.day = String(d); ic.className = 'hours-close'; ic.disabled = !!cfg.closed; ic.setAttribute('aria-label', 'Fecha às');
      tdClose.appendChild(ic); tr.appendChild(tdClose);
      chk.addEventListener('change', function () { io.disabled = chk.checked; ic.disabled = chk.checked; });
      tbody.appendChild(tr);
    });
  }
  function readHoursEdit() {
    var hours = C.defaultHours();
    document.querySelectorAll('.hours-closed').forEach(function (chk) {
      var d = chk.dataset.day;
      var open = document.querySelector('.hours-open[data-day="' + d + '"]').value;
      var close = document.querySelector('.hours-close[data-day="' + d + '"]').value;
      hours[d] = { closed: chk.checked, open: C.isValidTime(open) ? open : '08:00', close: C.isValidTime(close) ? close : '19:00' };
    });
    return hours;
  }
  $('saveHours').addEventListener('click', function () {
    var hours = readHoursEdit();
    for (var d = 0; d < 7; d++) {
      var h = hours[d];
      if (!h.closed && C.mins(h.open) >= C.mins(h.close)) return notify('Confira os horários: em ' + DIAS[d] + ', a abertura precisa ser antes do fechamento.', true);
    }
    var next = clone(state);
    next.settings = C.normalizeSettings(Object.assign({}, next.settings, { hours: hours }));
    if (save(next)) { applyPublic(); notify('Horários salvos e atualizados no site deste aparelho.'); }
  });
  $('cfgPrimary').addEventListener('input', function () { document.documentElement.style.setProperty('--brand', this.value); });
  $('cfgAccent').addEventListener('input', function () { document.documentElement.style.setProperty('--accent', this.value); });
  $('logoInput').addEventListener('change', async function () {
    var file = this.files && this.files[0]; this.value = '';
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return notify('Envie uma imagem PNG, JPG ou WebP.', true);
    if (file.size > 3 * 1024 * 1024) return notify('Imagem muito grande (máx. 3 MB).', true);
    try {
      var bmp = await createImageBitmap(file);
      var scale = Math.min(1, 512 / Math.max(bmp.width, bmp.height));
      var canvas = document.createElement('canvas');
      canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
      canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
      pendingLogo = canvas.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.86);
      if (pendingLogo.length > 600000) return notify('A imagem continua grande após reduzir. Tente uma foto menor.', true);
      updateLogoPreview();
      notify('Logotipo pronto. Toque em “Salvar configurações” para guardar.');
    } catch (e) { notify('Não foi possível ler a imagem. Tente outro arquivo.', true); }
  });
  $('removeLogo').addEventListener('click', function () { pendingLogo = ''; updateLogoPreview(); });
  $('settingsForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var whatsapp = C.digits($('cfgWhatsApp').value);
    var phone = C.digits($('cfgPhone').value);
    if (whatsapp && !C.phoneLooksBrazilian(whatsapp)) return notify('WhatsApp comercial precisa ter DDI 55 + DDD + número (12–13 dígitos).', true);
    if (phone.length > 15) return notify('Telefone muito longo. Confira o número.', true);
    var merged = Object.assign({}, state.settings, {
      studioName: $('cfgStudioName').value.trim(), professionalName: $('cfgProfessional').value.trim(),
      phone: phone, whatsapp: whatsapp, instagram: $('cfgInstagram').value.trim(), address: $('cfgAddress').value.trim(),
      intervalMinutes: Number($('cfgInterval').value) || 0,
      primaryColor: $('cfgPrimary').value, accentColor: $('cfgAccent').value,
      logo: pendingLogo, hours: state.settings.hours
    });
    var next = clone(state);
    next.settings = C.normalizeSettings(merged);
    if (save(next)) {
      fillSettingsForm();
      applyPublic();
      notify('Configurações salvas neste navegador. Para outros visitantes, exporte a configuração do site (abaixo) e aplique-a na publicação.');
    }
  });
  $('exportPublicConfig').addEventListener('click', function () {
    var cfg = C.exportPublicConfig(state);
    downloadFile('bella-configuracao-publica.json', JSON.stringify(cfg, null, 2), 'application/json');
    notify('Configuração comercial exportada (sem dados de clientes). Entregue a quem hospeda o site para aplicar como padrão público.');
  });

  /* ---------- backup e recuperação ---------- */
  function backupInfoText() {
    return state.lastBackup
      ? 'Último backup: ' + new Date(state.lastBackup).toLocaleString('pt-BR') + '.'
      : 'Nenhum backup registrado ainda. Faça o primeiro agora!';
  }
  $('downloadBackup').addEventListener('click', function () {
    if (!storageOK) return notify('Não gere um backup a partir de dados não lidos. Preserve os dados originais.', true);
    var backup = C.buildBackup(state);
    downloadFile('bella-jb-backup-' + C.todayISO() + '.json', JSON.stringify(backup, null, 2), 'application/json');
    var next = clone(state);
    next.lastBackup = new Date().toISOString();
    if (save(next)) { $('backupInfo').textContent = backupInfoText(); updateBackupReminder(); notify('Download do backup iniciado. Confirme que o arquivo ficou salvo em local privado.'); }
  });
  $('restoreTrigger').addEventListener('click', function () { $('restoreFile').click(); });
  $('restoreFile').addEventListener('change', async function () {
    var file = this.files && this.files[0]; this.value = '';
    if (!file) return;
    var report = $('restoreReport');
    function showReport(msg, isError) {
      report.hidden = false; report.textContent = msg; report.className = 'notice' + (isError ? ' error' : '');
    }
    if (file.size > 10 * 1024 * 1024) { showReport('Arquivo maior que 10 MB. Envie um backup menor.', true); return; }
    var parsed;
    try {
      var text = await file.text();
      parsed = C.parseBackupText(text);
    } catch (e) { showReport('Não foi possível ler o arquivo.', true); return; }
    if (!parsed.ok || !parsed.state) { showReport('Backup inválido: ' + (parsed.error || 'verifique o arquivo e tente outro backup.'), true); return; }
    var incoming = parsed.state;
    // Resumo honesto antes de decidir: contagens, descartes, duplicados e conflitos
    var dupIds = 0;
    [['clients'], ['bookings'], ['services'], ['expenses']].forEach(function (k) {
      var listName = k[0], ids = {};
      state[listName].forEach(function (x) { ids[x.id] = 1; });
      incoming[listName].forEach(function (x) { if (ids[x.id]) dupIds++; });
    });
    var summary = 'Backup versão ' + parsed.version + ' · ' + incoming.clients.length + ' cliente(s), ' +
      incoming.bookings.length + ' atendimento(s), ' + incoming.services.length + ' serviço(s), ' + incoming.expenses.length + ' despesa(s).';
    if (parsed.meta && parsed.meta.discarded) summary += '\nAtenção: ' + parsed.meta.discarded + ' registro(s) inválido(s) do arquivo foram ignorados.';
    if (dupIds) summary += '\nIdentificadores já existentes aqui: ' + dupIds + ' (na mesclagem, os atuais são mantidos).';
    if (parsed.conflicts && parsed.conflicts.length) {
      summary += '\nConflitos de horário dentro do backup: ' + parsed.conflicts.length + ' (primeiros: ' + parsed.conflicts.slice(0, 3).map(function (c) { return c.message; }).join(' ') + ')';
    }
    summary += '\n\n“Substituir” troca tudo o que está neste aparelho pelo backup. “Mesclar” adiciona o que é novo, sem duplicar e sem criar conflito.';
    showModal('Restaurar backup?', summary, [
      { label: 'Cancelar', cls: 'outline', fn: function () { showReport('Importação cancelada. Nada foi alterado.', false); } },
      { label: 'Mesclar sem duplicados', cls: 'soft', fn: function () {
          var mergedRes = C.mergeStates(state, incoming);
          if (save(mergedRes.state)) {
            var r = mergedRes.report;
            afterDataReplace('Backup mesclado.');
            var msg = 'Mesclagem concluída: ' + r.bookingsAdded + ' atendimento(s), ' + r.clientsAdded + ' cliente(s), ' + r.servicesAdded + ' serviço(s) e ' + r.expensesAdded + ' despesa(s) adicionados. ' + r.skippedDuplicateIds + ' duplicado(s) ignorado(s).';
            if (r.skippedConflicts.length) msg += ' ' + r.skippedConflicts.length + ' atendimento(s) foram ignorados por conflito de horário.';
            showReport(msg, false);
            notify(msg);
          }
        } },
      { label: 'Substituir tudo', cls: 'danger', fn: function () {
          var repl = clone(incoming);
          repl.lastBackup = state.lastBackup || new Date().toISOString();
          if (save(repl)) {
            afterDataReplace('Backup restaurado (substituição).');
            showReport('Backup restaurado com sucesso.', false);
          }
        } }
    ]);
  });
  function afterDataReplace(msg) {
    fillSettingsForm();
    populateClientSelect();
    populateServiceSelects();
    applyPublic();
    setSessionUnlocked(false);
    refreshPinGate();
    $('monthSelect').value = String(new Date().getMonth() + 1);
    selectDate(C.todayISO());
    $('backupInfo').textContent = backupInfoText();
    updateBackupReminder();
    renderAll();
    notify(msg);
  }

  /* ---------- demonstração e limpeza ---------- */
  $('seedDemo').addEventListener('click', function () {
    var demos = C.demoBookings(selectedDate);
    var next = clone(state);
    var added = 0, skipped = 0;
    demos.forEach(function (b) {
      if (next.bookings.some(function (x) { return x.id === b.id; }) || C.findConflicts(next.bookings, b, b.id).length) { skipped++; return; }
      // Garante a cliente de exemplo no cadastro
      if (!next.clients.some(function (c) { return c.name === b.name; })) {
        next.clients.push({ id: b.clientId || C.uid(), name: b.name, phone: '', notes: 'Cliente fictícia de demonstração.', createdAt: new Date().toISOString() });
      }
      next.bookings.push(b); added++;
    });
    if (save(next)) {
      populateClientSelect();
      renderAll();
      notify(added + ' exemplo(s) adicionado(s) em ' + C.dateFromISO(selectedDate).toLocaleDateString('pt-BR') + (skipped ? ' · ' + skipped + ' ignorado(s) por horário ocupado ou já existente.' : '.'));
    }
  });
  $('clearAll').addEventListener('click', async function () {
    if (!await confirmModal('Apagar todos os dados locais?', 'Clientes, atendimentos, serviços, despesas e configurações DESSA agenda, neste navegador, serão apagados. Faça um backup antes — esta ação não pode ser desfeita.', 'Apagar tudo', true)) return;
    if (save(C.emptyState())) {
      setSessionUnlocked(false);
      fillSettingsForm(); populateClientSelect(); applyPublic(); refreshPinGate(); selectDate(C.todayISO());
      $('backupInfo').textContent = backupInfoText();
      renderAll();
      notify('Dados locais apagados. A agenda voltou ao estado inicial.');
    }
  });

  /* ---------- calendário: controles ---------- */
  $('monthPrev').addEventListener('click', function () { shiftMonth(-1); });
  $('monthNext').addEventListener('click', function () { shiftMonth(1); });
  $('monthSelect').addEventListener('change', function () {
    viewMonth = $('yearSelect').value + '-' + this.value + '-01'; renderCalendar();
  });
  $('yearSelect').addEventListener('change', function () {
    viewMonth = this.value + '-' + $('monthSelect').value + '-01'; renderCalendar();
  });
  $('todayBtn').addEventListener('click', function () { selectDate(C.todayISO()); });

  /* ---------- histórico: filtros ---------- */
  ['histFrom', 'histTo', 'histSearch', 'histStatus'].forEach(function (id) {
    $(id).addEventListener('input', renderHistory);
    $(id).addEventListener('change', renderHistory);
  });

  /* ---------- solicitação pública pelo WhatsApp ---------- */
  $('requestForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var errBox = $('requestError'); errBox.hidden = true;
    function fail(m) { errBox.textContent = m; errBox.hidden = false; }
    var name = $('reqName').value.trim();
    var phone = $('reqPhone').value.trim();
    var service = $('reqService').value;
    var date = $('reqDate').value;
    var time = $('reqTime').value;
    var notes = $('reqNotes').value.trim();
    if (!name) return fail('Conte pra gente o seu nome (campo 1).');
    if (phone && C.digits(phone).length < 10) return fail('Confira seu telefone/WhatsApp com DDD, por favor.');
    if (!service) return fail('Escolha o serviço desejado.');
    if (!C.isValidDateStr(date) || date < C.todayISO()) return fail('Escolha uma data a partir de hoje.');
    if (!C.isValidTime(time)) return fail('Escolha o horário que você prefere.');
    var dateLabel = C.dateFromISO(date).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    var message = C.buildRequestMessage({
      studioName: state.settings.studioName, name: name, phone: phone,
      service: service, dateLabel: dateLabel, time: time, notes: notes
    });
    $('requestText').textContent = message;
    $('requestResult').hidden = false;
    var send = $('sendRequest');
    var configured = state.settings.whatsapp && C.phoneLooksBrazilian(state.settings.whatsapp);
    if (configured) {
      send.hidden = false;
      send.href = waLinkFor(state.settings.whatsapp, message);
      $('requestStatus').textContent = 'Toque em “Enviar pelo WhatsApp” e confirme o envio. A profissional responde confirmando se o horário está livre — o pedido ainda não é uma reserva.';
    } else {
      send.hidden = true;
      $('requestStatus').textContent = 'O WhatsApp do estabelecimento ainda não foi configurado nesta prévia. Copie o pedido acima para simular o envio.';
    }
    $('requestResult').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('copyRequest').addEventListener('click', async function () {
    var text = $('requestText').textContent;
    try {
      await navigator.clipboard.writeText(text);
      $('requestStatus').textContent = 'Pedido copiado! Cole na conversa com o estabelecimento.';
    } catch (e) {
      $('requestStatus').textContent = 'Selecione o texto do pedido acima e copie manualmente.';
    }
  });

  /* ---------- menu mobile simples ---------- */
  var menuBtn = $('menuToggle'), mainMenu = $('mainMenu');
  function closeMenu() { mainMenu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () {
    var open = mainMenu.hidden;
    mainMenu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? '✕' : '☰';
  });
  mainMenu.addEventListener('click', function (e) { if (e.target.tagName === 'A') closeMenu(); });
  window.addEventListener('resize', function () { if (window.innerWidth > 850) closeMenu(); });

  /* ---------- conexão online/offline e atualização do PWA ---------- */
  function refreshConn() {
    var pill = $('connPill');
    var on = navigator.onLine;
    pill.textContent = on ? '● Online' : '● Offline — seus dados continuam neste aparelho';
    pill.classList.toggle('off', !on);
  }
  window.addEventListener('online', refreshConn);
  window.addEventListener('offline', refreshConn);
  var waitingWorker = null;
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    var isLocal = /(^localhost$|^127\.0\.0\.1$)/.test(location.hostname);
    if (!isLocal && location.protocol !== 'https:') return; // instalação PWA exige HTTPS/localhost
    navigator.serviceWorker.register('./sw.js').then(function (reg) {
      function watch(worker) {
        if (!worker) return;
        worker.addEventListener('statechange', function () {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            waitingWorker = worker;
            $('updateBar').hidden = false; // nunca troca a versão no meio do uso sem avisar
          }
        });
      }
      watch(reg.installing);
      reg.addEventListener('updatefound', function () { watch(reg.installing); });
      if (reg.waiting && navigator.serviceWorker.controller) { waitingWorker = reg.waiting; $('updateBar').hidden = false; }
    }).catch(function () { /* SW é melhoria: o site segue funcionando sem ele */ });
  }
  $('updateNow').addEventListener('click', function () {
    var apply = function () { if (waitingWorker) waitingWorker.postMessage({ type: 'SKIP_WAITING' }); };
    if (waitingWorker) apply();
    else if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(function (r) { if (r && r.waiting) r.waiting.postMessage({ type: 'SKIP_WAITING' }); });
  });
  $('updateLater').addEventListener('click', function () { $('updateBar').hidden = true; });
  var swReloading = false;
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (swReloading) return;
      // Só recarrega quando houve troca de controlador após um clique de atualização
      if (sessionStorage.getItem('bella-sw-update') === '1') {
        swReloading = true;
        sessionStorage.removeItem('bella-sw-update');
        location.reload();
      }
    });
  }
  $('updateNow').addEventListener('click', function () { try { sessionStorage.setItem('bella-sw-update', '1'); } catch (e) {} });

  /* ---------- renderização geral ---------- */
  function renderAll() {
    if (!state) return;
    renderDashboard();
    renderCalendar();
    renderAgendaDay();
    renderHistory();
    renderClients();
    renderServicesAdmin();
    renderFinance();
    $('backupInfo').textContent = backupInfoText();
  }

  /* ---------- inicialização ---------- */
  function init() {
    loadState();
    // Formulários e filtros com padrão inicial sensato
    var today = C.todayISO();
    $('reqDate').min = today; $('reqDate').value = today;
    $('finRef').value = today;
    $('histFrom').value = today.slice(0, 8) + '01'; $('histTo').value = today;
    $('exDate').value = today;
    fillMonthYearSelects();
    fillSettingsForm();
    populateClientSelect();
    applyPublic();
    refreshPinGate();
    refreshConn();
    updateBackupReminder();
    selectDate(today);
    renderAll();
    registerSW();
    if (!storageOK) setTimeout(function () {
      notify('Atenção: ' + storageError + ' A agenda ficará somente em leitura até resolver.', true);
    }, 300);
    // Exposição mínima para inspeção local/teste manual no console do navegador da profissional
    window.BellaApp = { version: C.STATE_VERSION, getState: function () { return state; }, storageOK: function () { return storageOK; } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

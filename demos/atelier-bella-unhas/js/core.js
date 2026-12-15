/* ============================================================
   JB Nail Studio + Ateliê Bella Unhas — núcleo de dados (core.js)
   JavaScript puro, sem dependências. Concentra: montantes em
   centavos, validação, migração da chave legada jb-agenda-simples-v1,
   conflitos de horário com intervalo, financeiro, CSV e backup.
   Este arquivo NÃO acessa o DOM: pode ser testado no Node.
   ============================================================ */
(function (global) {
  'use strict';

  /* Chaves de armazenamento e formatos aceitos */
  var PRIMARY_KEY = 'jb-agenda-simples-v1';      // chave original da JB preservada
  var PREVIEW_KEY = 'bella-jb-preview-v1';       // chave da prévia anterior (migrada se existir)
  var BACKUP_FORMAT = 'bella-jb-backup';         // formato atual do backup
  var BACKUP_ACCEPTED = ['bella-jb-backup', 'bella-jb-preview-v1']; // formatos aceitos na importação
  var STATE_VERSION = 2;                         // versão da estrutura salva no navegador
  var MAX_CENTS = 99999900;                      // teto de segurança por valor (R$ 999.999,00)

  /* ---------- utilidades de data/hora (tudo em horário local) ---------- */

  // Gera identificador único (UUID quando disponível; reserva segura em outros casos)
  function uid() {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') return global.crypto.randomUUID();
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10) + '-' + Math.random().toString(36).slice(2, 6);
  }

  // Normaliza texto: garante string, remove espaços das pontas e limita o tamanho
  function txt(v, max) {
    var s = (v === null || v === undefined) ? '' : String(v);
    s = s.trim();
    if (max && s.length > max) s = s.slice(0, max);
    return s;
  }

  // Mantém apenas dígitos (telefones/WhatsApp são guardados assim)
  function digits(v) { return txt(v, 40).replace(/\D/g, ''); }

  // Formata um telefone brasileiro para exibição: (00) 00000-0000 / +55 00 00000-0000
  function formatPhone(v) {
    var d = digits(v);
    if (d.length === 11) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    if (d.length === 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    if (d.length === 13 && d.indexOf('55') === 0) return '+55 (' + d.slice(2, 4) + ') ' + d.slice(4, 9) + '-' + d.slice(9);
    if (d.length === 12 && d.indexOf('55') === 0) return '+55 (' + d.slice(2, 4) + ') ' + d.slice(4, 8) + '-' + d.slice(8);
    return txt(v, 40);
  }

  // Valida uma string YYYY-MM-DD de verdade (rejeita 2026-02-31, por exemplo)
  function isValidDateStr(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    return d.getFullYear() === p[0] && (d.getMonth() + 1) === p[1] && d.getDate() === p[2];
  }

  // Converte YYYY-MM-DD em Date ao meio-dia (evita virada de dia por fuso)
  function dateFromISO(s) {
    var p = s.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2], 12, 0, 0);
  }

  // Converte Date em YYYY-MM-DD no horário local
  function isoFromDate(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // Hoje em YYYY-MM-DD (horário local)
  function todayISO(now) {
    var d = now ? new Date(now) : new Date();
    return isoFromDate(d);
  }

  // Soma dias a uma data ISO e devolve outra data ISO
  function addDaysISO(s, n) {
    var d = dateFromISO(s); d.setDate(d.getDate() + n); return isoFromDate(d);
  }

  // Valida horário HH:MM entre 00:00 e 23:59
  function isValidTime(s) { return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }

  // HH:MM -> minutos desde meia-noite
  function mins(s) { var p = s.split(':').map(Number); return p[0] * 60 + p[1]; }

  // Minutos -> HH:MM (com suporte a >= 24h apenas para exibição de erro)
  function clock(n) {
    n = Math.round(n);
    return String(Math.floor(Math.abs(n) / 60)).padStart(2, '0') + ':' + String(Math.abs(n) % 60).padStart(2, '0');
  }

  // Dia da semana 0=Dom … 6=Sáb para uma data ISO
  function weekdayOf(iso) { return dateFromISO(iso).getDay(); }

  /* ---------- dinheiro: sempre centavos inteiros no armazenamento ---------- */

  // Formata centavos como moeda brasileira (R$ 1.234,56)
  function formatMoney(cents) {
    var v = isFiniteNumber(cents) ? Math.round(cents) : 0;
    return (v / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function isFiniteNumber(v) { return typeof v === 'number' && isFinite(v); }

  // Converte um valor digitado em reais para centavos.
  // Aceita: número (25.9), ponto decimal de <input type=number> ("25.90")
  // e formato pt-BR com vírgula ("1.234,56" — ponto é milhar só quando há vírgula).
  function reaisToCents(v) {
    var n;
    if (typeof v === 'string') {
      var s = v.replace(/[ ]/g, '');
      if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
      n = Number(s);
    } else n = Number(v);
    if (!isFinite(n) || n < 0) return -1;
    return Math.round(n * 100);
  }

  // Inteiro seguro dentro do teto permitido
  function safeCents(v) {
    return (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v <= MAX_CENTS) ? v : -1;
  }

  /* ---------- valores padrão do produto ---------- */

  // Horários padrão de funcionamento por dia da semana (0=Dom … 6=Sáb)
  function defaultHours() {
    var h = {};
    for (var i = 0; i < 7; i++) h[i] = { open: '08:00', close: '19:00', closed: i === 0 };
    h[6].close = '17:00'; // sábado até 17h no padrão
    return h;
  }

  // Configurações padrão (editáveis na tela de Configurações; locais ao navegador)
  function defaultSettings() {
    return {
      studioName: 'Ateliê Bella Unhas',
      professionalName: '',
      phone: '',
      whatsapp: '',                 // somente dígitos, com DDI 55 quando configurado
      instagram: '',                // @usuaria ou URL completa
      address: '',
      logo: '',                     // dataURL pequena (após redimensionar) ou vazia
      intervalMinutes: 0,           // intervalo padrão entre atendimentos (min)
      primaryColor: '#8a4b5e',      // vinho suave
      accentColor: '#c99aa3',       // rosa antigo
      hours: defaultHours()
    };
  }

  // Catálogo inicial de serviços (valores/fotos são exemplos editáveis antes da entrega)
  function defaultServices() {
    var U = function (id) { return 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=900&q=82'; };
    return [
      { id: 'srv-man-svc', name: 'Manicure clássica', duration: 45, buffer: 0, priceCents: 4500, active: true, photo: U('photo-1604654894610-df63bc536371'), desc: 'Cuidado completo com as unhas e esmaltação clássica.' },
      { id: 'srv-gel-polish', name: 'Esmaltação em gel', duration: 75, buffer: 0, priceCents: 8500, active: true, photo: U('photo-1607779097040-26e80aa78e66'), desc: 'Acabamento luminoso, durabilidade e variedade de cores.' },
      { id: 'srv-gel-ext', name: 'Alongamento em gel', duration: 120, buffer: 15, priceCents: 15000, active: true, photo: U('photo-1632345031435-8727f6897d53'), desc: 'Formato e estilo personalizados para suas unhas.' },
      { id: 'srv-blindagem', name: 'Blindagem (banho de gel)', duration: 90, buffer: 10, priceCents: 12000, active: true, photo: U('photo-1610992015732-2449b76344bc'), desc: 'Proteção e brilho para unhas naturais fracas.' },
      { id: 'srv-nailart', name: 'Nail art personalizada', duration: 90, buffer: 10, priceCents: 11000, active: true, photo: U('photo-1519014816548-bf5fe059798b'), desc: 'Desenhos e detalhes do seu jeito, combinados antes.' },
      { id: 'srv-pedicure', name: 'Pedicure e spa dos pés', duration: 60, buffer: 0, priceCents: 7000, active: true, photo: U('photo-1604654894610-df63bc536371'), desc: 'Cuidado, hidratação e esmaltação dos pés.' }
    ];
  }

  // Estado vazio e seguro (base de toda migração)
  function emptyState() {
    return {
      version: STATE_VERSION,
      clients: [],
      bookings: [],
      services: defaultServices(),
      expenses: [],
      settings: defaultSettings(),
      pin: null,              // {algo, salt, hash, updatedAt} — nunca o PIN em texto puro
      lastBackup: null
    };
  }

  /* ---------- normalização de cada entidade ---------- */

  var STATUSES = ['agendado', 'confirmado', 'concluido', 'cancelado'];
  var PAY_METHODS = ['', 'pix', 'dinheiro', 'debito', 'credito'];
  var PAY_LABELS = { '': 'Não informado', pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Débito', credito: 'Crédito' };

  // Normaliza um cliente; devolve null quando inválido
  function normalizeClient(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var name = txt(raw.name || raw.nome, 80);
    if (!name) return null;
    return {
      id: txt(raw.id, 100) || uid(),
      name: name,
      phone: digits(raw.phone || raw.telefone || raw.whatsapp).slice(0, 15),
      notes: txt(raw.notes || raw.observacoes, 500),
      createdAt: txt(raw.createdAt, 40) || new Date().toISOString()
    };
  }

  // Normaliza um serviço; priceCents tem prioridade sobre price/amount legados
  function normalizeService(raw, amountKind) {
    if (!raw || typeof raw !== 'object') return null;
    var name = txt(raw.name || raw.nome, 100);
    var cents = -1;
    if (safeCents(raw.priceCents) >= 0) cents = raw.priceCents;
    else if (raw.priceCents !== undefined) cents = -1;
    if (cents < 0) {
      var src = (raw.price !== undefined) ? raw.price : raw.amount;
      cents = legacyToCents(src, amountKind || 'cents');
    }
    var duration = Math.round(Number(raw.duration || raw.duracao));
    if (!name || cents < 0 || !Number.isInteger(duration) || duration < 1 || duration > 1440) return null;
    var buffer = Math.round(Number(raw.buffer != null ? raw.buffer : (raw.intervalAfter || 0)));
    if (!isFinite(buffer) || buffer < 0) buffer = 0; if (buffer > 240) buffer = 240;
    var photo = txt(raw.photo || raw.foto, 2000);
    return {
      id: txt(raw.id, 100) || uid(), name: name,
      desc: txt(raw.desc || raw.description || raw.descricao, 300),
      duration: duration, buffer: buffer, priceCents: cents,
      photo: /^https:\/\//i.test(photo) || photo.indexOf('data:image/') === 0 ? photo : '',
      active: raw.active !== false
    };
  }

  // Heurística documentada para valores legados sem sufixo:
  //  - 'cents' : o número já está em centavos (prévia anterior)
  //  - 'reais' : número em reais com centavos ou inteiro até 999 (JB original em formulário)
  //  - 'auto'  : >999 tratado como centavos; demais como reais (serviços custam < R$ 1.000)
  function legacyToCents(v, kind) {
    if (v === null || v === undefined) return -1;
    if (typeof v === 'string') { var c = reaisToCents(v); return c; }
    if (!isFiniteNumber(v) || v < 0) return -1;
    if (kind === 'cents') return safeCents(Math.round(v));
    if (kind === 'reais') return safeCents(Math.round(v * 100));
    return safeCents(v > 999 ? Math.round(v) : Math.round(v * 100));
  }

  // Normaliza um agendamento; amountKind define a origem dos valores legados
  function normalizeBooking(raw, amountKind) {
    if (!raw || typeof raw !== 'object') return null;
    var name = txt(raw.name || raw.clientName || raw.cliente || raw.nome, 80);
    var service = txt(raw.service || raw.serviceName || raw.servico, 100);
    var date = txt(raw.date || raw.data, 10);
    var time = txt(raw.time || raw.hora || raw.startTime, 8);
    var duration = Math.round(Number(raw.duration != null ? raw.duration : raw.duracao));
    var cents = safeCents(raw.amountCents);
    if (cents < 0) cents = legacyToCents(raw.amount !== undefined ? raw.amount : raw.price, amountKind || 'auto');
    var paid = raw.paid === true || raw.received === true || raw.pago === true;
    var status = txt(raw.status, 20).toLowerCase();
    if (raw.cancelled === true) status = 'cancelado';
    if (STATUSES.indexOf(status) < 0) status = 'agendado';
    var method = txt(raw.paymentMethod || raw.formaPagamento || '', 20).toLowerCase();
    if (PAY_METHODS.indexOf(method) < 0) method = '';
    var payDate = txt(raw.paymentDate || raw.dataPagamento || '', 10);
    if (payDate && !isValidDateStr(payDate)) payDate = '';
    var buffer = Math.round(Number(raw.bufferAfter != null ? raw.bufferAfter : (raw.buffer || 0)));
    if (!isFinite(buffer) || buffer < 0) buffer = 0; if (buffer > 240) buffer = 240;
    var ok = name && service && isValidDateStr(date) && isValidTime(time) &&
      Number.isInteger(duration) && duration >= 1 && duration <= 1440 &&
      (mins(time) + duration) <= 1440 && cents >= 0;
    if (!ok) return null;
    return {
      id: txt(raw.id, 100) || uid(),
      clientId: txt(raw.clientId || raw.clienteId, 100) || null,
      name: name,
      phone: digits(raw.phone || raw.telefone || raw.clientPhone).slice(0, 15),
      serviceId: txt(raw.serviceId || raw.servicoId, 100) || null,
      service: service,
      date: date, time: time, duration: duration, bufferAfter: buffer,
      amountCents: cents, amount: cents, // 'amount' mantido como alias em centavos (compatibilidade)
      status: status, paid: paid,
      paymentMethod: paid ? method : (method || ''),
      paymentDate: payDate,
      notes: txt(raw.notes || raw.observacoes, 500),
      createdAt: txt(raw.createdAt, 40) || new Date().toISOString(),
      updatedAt: txt(raw.updatedAt, 40) || new Date().toISOString()
    };
  }

  // Normaliza uma despesa (registro opcional do financeiro)
  function normalizeExpense(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var desc = txt(raw.desc || raw.description || raw.descricao, 150);
    var date = txt(raw.date || raw.data, 10);
    var cents = safeCents(raw.amountCents);
    if (cents < 0) cents = legacyToCents(raw.amount !== undefined ? raw.amount : raw.valor, 'auto');
    var method = txt(raw.paymentMethod || raw.formaPagamento || '', 20).toLowerCase();
    if (PAY_METHODS.indexOf(method) < 0) method = '';
    if (!desc || !isValidDateStr(date) || cents < 0) return null;
    return {
      id: txt(raw.id, 100) || uid(), desc: desc, date: date, amountCents: cents,
      category: txt(raw.category || raw.categoria, 60), paymentMethod: method,
      createdAt: txt(raw.createdAt, 40) || new Date().toISOString()
    };
  }

  // Normaliza configurações mesclando com os padrões e validando cores/horários
  function normalizeSettings(raw) {
    var s = defaultSettings();
    if (!raw || typeof raw !== 'object') return s;
    s.studioName = txt(raw.studioName || raw.name || raw.nome, 60) || s.studioName;
    s.professionalName = txt(raw.professionalName || raw.profissional, 60);
    s.phone = digits(raw.phone || raw.telefone).slice(0, 15);
    s.whatsapp = digits(raw.whatsapp || raw.phone || raw.telefone).slice(0, 15);
    s.instagram = txt(raw.instagram, 120);
    s.address = txt(raw.address || raw.endereco, 300);
    var iv = Math.round(Number(raw.intervalMinutes != null ? raw.intervalMinutes : raw.intervalo));
    s.intervalMinutes = (isFinite(iv) && iv >= 0 && iv <= 120) ? iv : 0;
    if (/^#[0-9a-f]{6}$/i.test(txt(raw.primaryColor || raw.corPrimaria, 10))) s.primaryColor = txt(raw.primaryColor, 10).toLowerCase();
    if (/^#[0-9a-f]{6}$/i.test(txt(raw.accentColor || raw.corDestaque, 10))) s.accentColor = txt(raw.accentColor, 10).toLowerCase();
    var logo = txt(raw.logo || '', 600000);
    s.logo = logo.indexOf('data:image/') === 0 ? logo : '';
    if (raw.hours && typeof raw.hours === 'object') {
      for (var d = 0; d < 7; d++) {
        var h = raw.hours[d] || raw.hours[String(d)];
        if (h && typeof h === 'object') {
          s.hours[d] = {
            closed: h.closed === true,
            open: isValidTime(h.open) ? h.open : s.hours[d].open,
            close: isValidTime(h.close) ? h.close : s.hours[d].close
          };
        }
      }
    }
    return s;
  }

  /* ---------- migração segura de estruturas antigas ---------- */

  // Converte qualquer estrutura conhecida (arrays, prévia, JB original) para o estado v2.
  // amountKind: 'cents' (prévia), 'reais'|'auto' (JB original). Nunca falha silenciosamente em dados:
  // registros inválidos são descartados e contados em meta.discarded para o chamador avisar.
  function normalizeState(raw, amountKind) {
    var meta = { discarded: 0, sourceVersion: null, migratedFrom: null };
    if (raw === null || raw === undefined) return { state: emptyState(), meta: meta };
    if (raw && typeof raw === 'object' && raw.data && typeof raw.data === 'object' && !raw.bookings && !raw.clients) {
      meta.sourceVersion = raw.version != null ? raw.version : null; // envelope de backup
      raw = raw.data;
    }
    if (Array.isArray(raw)) raw = { bookings: raw }; // JB antiga podia guardar só a lista
    if (!raw || typeof raw !== 'object') return null;

    var st = emptyState();
    var kind = amountKind || 'auto';
    meta.sourceVersion = raw.version != null ? raw.version : meta.sourceVersion;

    // Serviços: usa os salvos; se nenhum for válido, volta ao catálogo padrão
    var rawServices = Array.isArray(raw.services) ? raw.services : [];
    var services = [];
    rawServices.forEach(function (r) { var s = normalizeService(r, kind === 'cents' ? 'cents' : 'auto'); if (s) services.push(s); else meta.discarded++; });
    st.services = services.length ? services : defaultServices();

    // Agendamentos (várias grafias de campo aceitas pela normalização)
    var rawBookings = raw.bookings || raw.appointments || raw.agendamentos || [];
    if (!Array.isArray(rawBookings)) rawBookings = [];
    var bookings = [];
    rawBookings.forEach(function (r) { var b = normalizeBooking(r, kind); if (b) bookings.push(b); else meta.discarded++; });

    // Clientes: usa os salvos; deriva dos agendamentos quando ausentes (nome+telefone)
    var rawClients = Array.isArray(raw.clients) ? raw.clients : [];
    var clients = [];
    rawClients.forEach(function (r) { var c = normalizeClient(r); if (c) clients.push(c); else meta.discarded++; });
    if (!clients.length && bookings.length) {
      var seen = {};
      bookings.forEach(function (b) {
        var k = b.name.trim().toLowerCase() + '|' + b.phone;
        if (!seen[k]) { seen[k] = 1; var c = { id: uid(), name: b.name, phone: b.phone, notes: '', createdAt: b.createdAt }; clients.push(c); }
      });
    }
    // Liga agendamentos ao cadastro pelo nome quando clientId não veio preenchido
    var byName = {};
    clients.forEach(function (c) { byName[c.name.trim().toLowerCase()] = c; });
    bookings.forEach(function (b) {
      if (!b.clientId && byName[b.name.trim().toLowerCase()]) b.clientId = byName[b.name.trim().toLowerCase()].id;
      if (!b.phone && b.clientId) { var cc = clients.filter(function (x) { return x.id === b.clientId; })[0]; if (cc) b.phone = cc.phone; }
      // Liga o serviço pelo nome quando serviceId não veio preenchido
      if (!b.serviceId) { var sv = st.services.filter(function (x) { return x.active !== false && x.name === b.service; })[0]; if (sv) b.serviceId = sv.id; }
    });

    // Despesas
    var rawExpenses = Array.isArray(raw.expenses) ? raw.expenses : (Array.isArray(raw.despesas) ? raw.despesas : []);
    var expenses = [];
    rawExpenses.forEach(function (r) { var e = normalizeExpense(r); if (e) expenses.push(e); else meta.discarded++; });

    st.clients = clients; st.bookings = bookings; st.expenses = expenses;
    st.settings = normalizeSettings(raw.settings || raw.config || {});
    // Prévia antiga guardava settings.name/phone — normalizeSettings já cobre name e phone
    if (raw.pin && typeof raw.pin === 'object' && txt(raw.pin.hash, 200) && txt(raw.pin.salt, 200)) {
      st.pin = { algo: txt(raw.pin.algo, 20) || 'iter1', salt: txt(raw.pin.salt, 200), hash: txt(raw.pin.hash, 200), updatedAt: txt(raw.pin.updatedAt, 40) || new Date().toISOString() };
    } else if (typeof raw.pinHash === 'string' && raw.pinHash && typeof raw.pinSalt === 'string' && raw.pinSalt) {
      st.pin = { algo: 'iter1', salt: raw.pinSalt, hash: raw.pinHash, updatedAt: new Date().toISOString() };
    }
    st.lastBackup = (typeof raw.lastBackup === 'string' && !isNaN(Date.parse(raw.lastBackup))) ? raw.lastBackup : null;
    st.version = STATE_VERSION;
    return { state: st, meta: meta };
  }

  /* ---------- validação estrutural, duplicidades e conflitos ---------- */

  // Horário efetivo ocupado: início, fim do atendimento e intervalo após (se houver)
  function occupiedEndMins(b) { return mins(b.time) + b.duration + (b.bufferAfter || 0); }

  // Dois agendamentos conflitam se estão no mesmo dia, nenhum está cancelado
  // e cada um invade o horário (com intervalo) do outro
  function bookingsOverlap(a, b) {
    if (!a || !b || a.date !== b.date) return false;
    if (a.status === 'cancelado' || b.status === 'cancelado') return false;
    return mins(a.time) < occupiedEndMins(b) && mins(b.time) < occupiedEndMins(a);
  }

  // Encontra conflitos de um candidato contra a lista (ignorando a si mesmo ao editar)
  function findConflicts(bookings, candidate, ignoreId) {
    var out = [];
    (bookings || []).forEach(function (b) {
      if (ignoreId && b.id === ignoreId) return;
      if (candidate.id && b.id === candidate.id) return;
      if (bookingsOverlap(b, candidate)) out.push(b);
    });
    return out;
  }

  // Valida o estado inteiro: ids duplicados são erro; conflitos são aviso detalhado
  function validateState(state) {
    var errors = [], warnings = [], conflicts = [];
    if (!state || typeof state !== 'object') return { ok: false, errors: ['Estado ausente.'], warnings: warnings, conflicts: conflicts };
    var lists = { clients: state.clients || [], bookings: state.bookings || [], services: state.services || [], expenses: state.expenses || [] };
    Object.keys(lists).forEach(function (key) {
      var seen = {};
      lists[key].forEach(function (it) {
        if (!it || !it.id) { errors.push('Registro sem identificador em ' + key + '.'); return; }
        if (seen[it.id]) errors.push('Identificador duplicado em ' + key + ': ' + it.id);
        seen[it.id] = 1;
      });
    });
    lists.bookings.forEach(function (b) { if (!normalizeBooking(b, 'cents')) errors.push('Agendamento inválido: ' + (b && b.id)); });
    lists.clients.forEach(function (c) { if (!normalizeClient(c)) errors.push('Cliente inválido: ' + (c && c.id)); });
    lists.services.forEach(function (s) { if (!normalizeService(s, 'cents')) errors.push('Serviço inválido: ' + (s && s.id)); });
    lists.expenses.forEach(function (e) { if (!normalizeExpense(e)) errors.push('Despesa inválida: ' + (e && e.id)); });
    // Conflitos entre agendamentos ativos do mesmo dia
    var sorted = lists.bookings.filter(function (b) { return b.status !== 'cancelado'; })
      .slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
    for (var i = 1; i < sorted.length; i++) {
      if (bookingsOverlap(sorted[i - 1], sorted[i])) {
        conflicts.push({ aId: sorted[i - 1].id, bId: sorted[i].id, date: sorted[i].date,
          message: sorted[i].date + ': ' + sorted[i - 1].name + ' (' + sorted[i - 1].time + ') conflita com ' + sorted[i].name + ' (' + sorted[i].time + ').' });
        warnings.push(conflicts[conflicts.length - 1].message);
      }
    }
    return { ok: errors.length === 0, errors: errors, warnings: warnings, conflicts: conflicts };
  }

  /* ---------- horários de funcionamento ---------- */

  // Verifica se um horário cabe no funcionamento configurado daquele dia da semana
  function withinWorkingHours(settings, date, time, duration) {
    if (!settings || !settings.hours || !isValidDateStr(date) || !isValidTime(time)) return { ok: true, message: '' };
    var cfg = settings.hours[weekdayOf(date)];
    if (!cfg) return { ok: true, message: '' };
    if (cfg.closed) return { ok: false, message: 'O estabelecimento não funciona neste dia da semana.' };
    var start = mins(time), end = start + duration;
    if (start < mins(cfg.open) || end > mins(cfg.close)) {
      return { ok: false, message: 'Fora do horário de funcionamento (' + cfg.open + '–' + cfg.close + ') neste dia.' };
    }
    return { ok: true, message: '' };
  }

  // Texto curto do horário de um dia (para a área pública)
  function dayHoursLabel(settings, weekday) {
    var cfg = settings && settings.hours ? settings.hours[weekday] : null;
    if (!cfg) return '—';
    return cfg.closed ? 'Fechado' : cfg.open + ' às ' + cfg.close;
  }

  /* ---------- financeiro ---------- */

  // Intervalo inclusivo [from,to] para os períodos dia/semana/mês/ano
  function periodRange(type, ref) {
    // ref pode ser YYYY-MM-DD ou YYYY-MM (para mês) ou YYYY (ano)
    if (typeof ref === 'string' && /^\d{4}-\d{2}$/.test(ref) && type === 'mes') ref = ref + '-15';
    if (typeof ref === 'string' && /^\d{4}$/.test(ref) && type === 'ano') ref = ref + '-07-01';
    if (!isValidDateStr(ref)) ref = todayISO();
    var d = dateFromISO(ref), from, to;
    if (type === 'dia') { from = to = ref; }
    else if (type === 'semana') { // segunda a domingo
      var dow = (d.getDay() + 6) % 7; // dias desde segunda
      from = addDaysISO(ref, -dow); to = addDaysISO(from, 6);
    } else if (type === 'ano') {
      from = ref.slice(0, 4) + '-01-01'; to = ref.slice(0, 4) + '-12-31';
    } else { // padrão: mês
      type = 'mes';
      from = ref.slice(0, 7) + '-01';
      var last = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      to = isoFromDate(last);
    }
    return { type: type, ref: ref, from: from, to: to };
  }

  // Data efetiva do recebimento: a registrada ou, na falta, a do atendimento
  function effectivePaymentDate(b) {
    return b && b.paid ? (isValidDateStr(b.paymentDate) ? b.paymentDate : b.date) : '';
  }

  // Indicadores do período — faturamento NÃO é lucro (despesas vão separadas)
  function computeFinance(state, type, ref) {
    var r = periodRange(type, ref);
    var inR = function (d) { return d >= r.from && d <= r.to; };
    var out = { range: r, faturamento: 0, recebido: 0, aReceber: 0, despesas: 0, resultado: 0, atendimentos: 0, recebimentos: 0 };
    (state.bookings || []).forEach(function (b) {
      if (b.status === 'cancelado') return;
      if (inR(b.date)) {
        out.faturamento += b.amountCents; out.atendimentos++;
        if (!b.paid) out.aReceber += b.amountCents;
      }
      if (b.paid && inR(effectivePaymentDate(b))) { out.recebido += b.amountCents; out.recebimentos++; }
    });
    (state.expenses || []).forEach(function (e) { if (inR(e.date)) out.despesas += e.amountCents; });
    out.resultado = out.recebido - out.despesas; // resultado = recebido − despesas do período
    return out;
  }

  // Série dos últimos N meses (para o gráfico simples de barras)
  function monthlySeries(state, months, refISO) {
    var base = dateFromISO(isValidDateStr(refISO) ? refISO : todayISO());
    var out = [];
    for (var i = months - 1; i >= 0; i--) {
      var d = new Date(base.getFullYear(), base.getMonth() - i, 1);
      var key = isoFromDate(d).slice(0, 7);
      var f = computeFinance(state, 'mes', key + '-15');
      out.push({ key: key, label: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }), faturamento: f.faturamento, recebido: f.recebido, despesas: f.despesas });
    }
    return out;
  }

  /* ---------- CSV compatível com Excel ---------- */

  // Célula segura: aspas escapadas e proteção contra fórmula (=, +, -, @, tab)
  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^\s*[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  // Monta o CSV (seção de agendamentos + seção de despesas) com separador ;
  function buildFinanceCsv(bookingRows, expenseRows) {
    var lines = [];
    lines.push(['Data', 'Hora', 'Cliente', 'Telefone', 'Serviço', 'Duração (min)', 'Valor (R$)', 'Situação', 'Forma de pagamento', 'Data do pagamento'].map(csvCell).join(';'));
    (bookingRows || []).forEach(function (b) {
      lines.push([b.date, b.time, b.name, b.phone || '', b.service, b.duration,
        (b.amountCents / 100).toFixed(2).replace('.', ','), b.status, b.paid ? (PAY_LABELS[b.paymentMethod] || '') : '',
        b.paid ? effectivePaymentDate(b) : ''].map(csvCell).join(';'));
    });
    lines.push([]);
    lines.push(['Despesa', 'Data', 'Categoria', 'Forma de pagamento', 'Valor (R$)'].map(csvCell).join(';'));
    (expenseRows || []).forEach(function (e) {
      lines.push([e.desc, e.date, e.category || '', PAY_LABELS[e.paymentMethod] || '', (e.amountCents / 100).toFixed(2).replace('.', ',')].map(csvCell).join(';'));
    });
    return '\uFEFF' + lines.join('\r\n'); // BOM para o Excel abrir em utf-8 corretamente
  }

  /* ---------- backup: montar, validar e mesclar ---------- */

  // Envelope de backup com identificação de formato e versão
  function buildBackup(state, nowISO) {
    return { format: BACKUP_FORMAT, version: STATE_VERSION, exportedAt: nowISO || new Date().toISOString(), data: state };
  }

  // Analisa o texto de um backup sem tocar no armazenamento atual.
  // Devolve {ok, error, state, meta, version, conflicts, errors} para a confirmação do usuário.
  function parseBackupText(text) {
    var obj;
    try { obj = JSON.parse(text); } catch (e) { return { ok: false, error: 'Arquivo não é um JSON válido.' }; }
    if (!obj || typeof obj !== 'object') return { ok: false, error: 'Arquivo de backup inválido.' };
    var version = obj.version != null ? obj.version : null;
    var accepted = obj.format ? BACKUP_ACCEPTED.indexOf(obj.format) >= 0 : true; // sem format = estado bruto antigo
    if (!accepted) return { ok: false, error: 'Formato de backup não reconhecido (' + obj.format + ').' };
    if (version !== null && (typeof version !== 'number' || version < 1 || version > STATE_VERSION)) {
      return { ok: false, error: 'Versão de backup incompatível (' + version + '). Atualize o aplicativo ou use um backup mais recente.' };
    }
    var norm = normalizeState(obj.data !== undefined ? obj.data : obj, 'cents');
    if (!norm) return { ok: false, error: 'Estrutura de dados do backup inválida.' };
    var val = validateState(norm.state);
    return { ok: val.errors.length === 0, error: val.errors.length ? val.errors.join(' ') : '', state: norm.state, meta: norm.meta, version: version || 1, conflicts: val.conflicts, errors: val.errors, warnings: val.warnings };
  }

  // Mescla um backup ao estado atual sem duplicar ids nem criar conflitos.
  // Configurações são mantidas (decisão explícita: mesclar não sobrescreve a identidade local).
  function mergeStates(current, incoming) {
    var st = JSON.parse(JSON.stringify(current)); // cópia profunda (dados são JSON puro)
    var report = { clientsAdded: 0, bookingsAdded: 0, servicesAdded: 0, expensesAdded: 0, skippedDuplicateIds: 0, skippedConflicts: [], skippedInvalid: 0 };
    var idOf = function (list) { var m = {}; list.forEach(function (x) { m[x.id] = 1; }); return m; };
    var seenC = idOf(st.clients), seenS = idOf(st.services), seenE = idOf(st.expenses), seenB = idOf(st.bookings);
    incoming.clients.forEach(function (c) { if (seenC[c.id]) { report.skippedDuplicateIds++; return; } st.clients.push(c); seenC[c.id] = 1; report.clientsAdded++; });
    incoming.services.forEach(function (s) { if (seenS[s.id]) { report.skippedDuplicateIds++; return; } st.services.push(s); seenS[s.id] = 1; report.servicesAdded++; });
    incoming.expenses.forEach(function (e) { if (seenE[e.id]) { report.skippedDuplicateIds++; return; } st.expenses.push(e); seenE[e.id] = 1; report.expensesAdded++; });
    incoming.bookings.forEach(function (b) {
      if (seenB[b.id]) { report.skippedDuplicateIds++; return; }
      var conf = findConflicts(st.bookings, b, null);
      if (conf.length) { report.skippedConflicts.push({ booking: b, conflictsWith: conf[0] }); return; }
      st.bookings.push(b); seenB[b.id] = 1; report.bookingsAdded++;
    });
    return { state: st, report: report };
  }

  /* ---------- mensagens de WhatsApp ---------- */

  // Telefone válido para wa.me: só dígitos, 10–15 (com DDI 55 = 12–13)
  function waLink(phone, message) {
    var d = digits(phone);
    if (d.length < 10 || d.length > 15) return '';
    return 'https://wa.me/' + d + '?text=' + encodeURIComponent(message || '');
  }

  function phoneLooksBrazilian(d) { d = digits(d); return /^55\d{10,11}$/.test(d); }

  // Mensagem organizada da solicitação pública (nunca afirma reserva automática)
  function buildRequestMessage(o) {
    var lines = [
      'Olá! Gostaria de solicitar um horário' + (o.studioName ? ' no ' + o.studioName : '') + '.',
      'Nome: ' + o.name
    ];
    if (o.phone) lines.push('Telefone: ' + o.phone);
    lines.push('Serviço: ' + o.service);
    lines.push('Data pretendida: ' + o.dateLabel);
    lines.push('Horário pretendido: ' + o.time);
    if (o.notes) lines.push('Observações: ' + o.notes);
    lines.push('Aguardo a confirmação da disponibilidade. Obrigada!');
    return lines.join('\n');
  }

  // Lembrete manual de um atendimento já agendado
  function buildReminderMessage(o) {
    return 'Olá, ' + o.name + '! Lembrando seu horário' + (o.studioName ? ' no ' + o.studioName : '') +
      ': ' + o.dateLabel + ' às ' + o.time + ' (' + o.service + '). Qualquer dúvida, é só chamar. Até logo!';
  }

  /* ---------- configuração comercial para a versão pública ---------- */

  // Exporta somente os dados comerciais (sem clientes/agendamentos) para aplicar na hospedagem
  function exportPublicConfig(state) {
    var s = state.settings || defaultSettings();
    return {
      generatedAt: new Date().toISOString(),
      note: 'Copiar estes valores para os padrões públicos (js/core.js) antes de publicar. Alterações locais não atualizam o site visto por outros visitantes.',
      studioName: s.studioName, professionalName: s.professionalName,
      phone: s.phone, whatsapp: s.whatsapp, instagram: s.instagram, address: s.address,
      intervalMinutes: s.intervalMinutes, primaryColor: s.primaryColor, accentColor: s.accentColor,
      hasLogo: !!s.logo,
      hours: s.hours,
      services: (state.services || []).filter(function (x) { return x.active !== false; }).map(function (x) {
        return { name: x.name, desc: x.desc, duration: x.duration, buffer: x.buffer, priceCents: x.priceCents, photo: x.photo };
      })
    };
  }

  /* ---------- PIN: verificador sem texto puro (fallback síncrono) ---------- */

  // Sal aleatório para o PIN
  function newSalt() { return uid().replace(/-/g, '') + uid().replace(/-/g, ''); }

  // Hash iterado com sal (FNV-1a + rodadas). Se crypto.subtle estiver disponível,
  // a tela usa SHA-256 (algo 'sha256'); este é o reserva e serve de referência/teste.
  function hashPinSync(pin, salt) {
    var s = String(salt) + ':' + String(pin);
    var h1 = 0x811c9dc5, h2 = 0x01000193, out = '';
    for (var r = 0; r < 2000; r++) {
      for (var i = 0; i < s.length; i++) {
        var c = s.charCodeAt(i);
        h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
        h2 = Math.imul(h2 + c, 2654435761) >>> 0;
      }
      s = h1.toString(16) + ':' + h2.toString(16) + ':' + s;
    }
    out = ('0000000' + h1.toString(16)).slice(-8) + ('0000000' + h2.toString(16)).slice(-8) + r;
    // Recalcula a partir do texto final para estabilidade entre chamadas iguais
    var h = 2166136261;
    var seed = String(salt) + ':' + String(pin);
    for (var k = 0; k < seed.length; k++) h = Math.imul(h ^ seed.charCodeAt(k), 16777619) >>> 0;
    return out + '-' + ('0000000' + h.toString(16)).slice(-8);
  }

  /* ---------- dados de demonstração (fictícios, para teste) ---------- */

  // Três atendimentos de exemplo na data escolhida, em horários livres típicos
  function demoBookings(dateISO) {
    var base = [
      { name: 'Cliente Exemplo A', service: 'Manicure clássica', time: '09:00', duration: 45, amountCents: 4500, paid: true },
      { name: 'Cliente Exemplo B', service: 'Esmaltação em gel', time: '10:30', duration: 75, amountCents: 8500, paid: false },
      { name: 'Cliente Exemplo C', service: 'Alongamento em gel', time: '14:00', duration: 120, amountCents: 15000, paid: false }
    ];
    return base.map(function (b, i) {
      return normalizeBooking({
        id: 'demo-' + dateISO + '-' + (i + 1), name: b.name, phone: '', service: b.service,
        date: dateISO, time: b.time, duration: b.duration, bufferAfter: 0,
        amountCents: b.amountCents, paid: b.paid, status: 'agendado', paymentMethod: b.paid ? 'pix' : ''
      }, 'cents');
    }).filter(Boolean);
  }

  /* ---------- exportação para navegador e Node (testes) ---------- */

  var api = {
    PRIMARY_KEY: PRIMARY_KEY, PREVIEW_KEY: PREVIEW_KEY, BACKUP_FORMAT: BACKUP_FORMAT,
    BACKUP_ACCEPTED: BACKUP_ACCEPTED, STATE_VERSION: STATE_VERSION, MAX_CENTS: MAX_CENTS,
    STATUSES: STATUSES, PAY_METHODS: PAY_METHODS, PAY_LABELS: PAY_LABELS,
    uid: uid, txt: txt, digits: digits, formatPhone: formatPhone, isValidDateStr: isValidDateStr, isValidTime: isValidTime,
    dateFromISO: dateFromISO, isoFromDate: isoFromDate, todayISO: todayISO, addDaysISO: addDaysISO,
    weekdayOf: weekdayOf, mins: mins, clock: clock,
    formatMoney: formatMoney, reaisToCents: reaisToCents, safeCents: safeCents, legacyToCents: legacyToCents,
    defaultSettings: defaultSettings, defaultServices: defaultServices, defaultHours: defaultHours, emptyState: emptyState,
    normalizeClient: normalizeClient, normalizeService: normalizeService, normalizeBooking: normalizeBooking,
    normalizeExpense: normalizeExpense, normalizeSettings: normalizeSettings, normalizeState: normalizeState,
    occupiedEndMins: occupiedEndMins, bookingsOverlap: bookingsOverlap, findConflicts: findConflicts,
    validateState: validateState, withinWorkingHours: withinWorkingHours, dayHoursLabel: dayHoursLabel,
    periodRange: periodRange, effectivePaymentDate: effectivePaymentDate, computeFinance: computeFinance,
    monthlySeries: monthlySeries, csvCell: csvCell, buildFinanceCsv: buildFinanceCsv,
    buildBackup: buildBackup, parseBackupText: parseBackupText, mergeStates: mergeStates,
    waLink: waLink, phoneLooksBrazilian: phoneLooksBrazilian,
    buildRequestMessage: buildRequestMessage, buildReminderMessage: buildReminderMessage,
    exportPublicConfig: exportPublicConfig, newSalt: newSalt, hashPinSync: hashPinSync,
    demoBookings: demoBookings
  };

  global.BellaCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

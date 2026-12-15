// ============================================================
// Cinema Prime — CAMADA DE DADOS (ponto único de integração)
// ------------------------------------------------------------
// O site (index.html) NÃO fala direto com banco nenhum: ele chama
// apenas as funções window.CinemaDB.* abaixo. Para ligar um banco,
// o cliente edita config.js e pronto — nada mais muda no site.
//   modo demo     -> dados fictícios locais (funciona offline)
//   modo api      -> API REST própria (contrato em INTEGRACAO-BANCO.md)
//   modo supabase -> PostgREST do Supabase (somente anon key + RLS)
// Se a conexão falhar e fallbackToDemoOnError=true, o site volta
// para os dados demo e avisa no console — nunca fica em branco.
// ============================================================
(function () {
  'use strict';
  var cfg = window.CINEMA_CONFIG || {};
  var MODE = cfg.mode || 'demo';
  var TIMEOUT = cfg.timeoutMs || 8000;

  // ---------- Dados demonstrativos locais (seed) ----------
  // Espelho fiel de dados-exemplo.json — é o que vai para o banco
  // quando o cliente importar a programação fictícia.
  var DEMO_ENTRIES = [
    ['Além de Órion','Ficção científica',128,'12','Uma equipe encontra um sinal misterioso na fronteira do universo.','orion'],
    ['A Última Aurora','Aventura',112,'10','Dois exploradores atravessam montanhas em busca de uma cidade esquecida.','aurora'],
    ['O Código da Meia-Noite','Suspense',115,'14','Uma investigadora tenta decifrar uma mensagem que chega todas as noites.','meia_noite'],
    ['Pequenos Gigantes','Animação',92,'Livre','Amigos diminutos embarcam em uma aventura em um jardim gigantesco.','gigantes'],
    ['Cartas para o Amanhã','Romance',104,'12','Duas pessoas descobrem uma conexão por meio de cartas antigas.','cartas'],
    ['Rota 77','Ação',119,'14','Um piloto precisa atravessar o deserto para entregar uma encomenda decisiva.','rota'],
    ['O Jardim das Estrelas','Fantasia',108,'Livre','Uma menina encontra flores capazes de iluminar o céu.','estrelas'],
    ['Cidade em Silêncio','Suspense',110,'16','Um repórter investiga o desaparecimento de sons em uma cidade.','cidade'],
    ['Um Verão Inesquecível','Comédia',95,'10','Uma família improvisa férias em uma pequena vila costeira.','verao'],
    ['Marés de Esperança','Drama',120,'12','Uma comunidade pesqueira se une para reconstruir seu porto.','mares'],
    ['Projeto Eclipse','Ficção científica',130,'14','Cientistas enfrentam um fenômeno que altera a passagem do tempo.'],
    ['A Floresta de Cristal','Fantasia',106,'10','Um guardião procura a origem de cristais que guardam memórias.'],
    ['O Grande Concerto','Drama',114,'Livre','Uma jovem musicista reúne uma orquestra de talentos improváveis.'],
    ['Missão Horizonte','Ação',122,'14','Uma equipe de resgate enfrenta uma tempestade no alto mar.'],
    ['Pinguins em Férias','Animação',88,'Livre','Um grupo de pinguins descobre um mundo muito diferente do gelo.'],
    ['Café com Destino','Romance',99,'10','Uma cafeteria aproxima duas pessoas com sonhos opostos.'],
    ['A Casa das Sombras','Suspense',103,'16','Uma restauradora descobre segredos atrás das paredes de uma mansão.'],
    ['O Mapa Perdido','Aventura',116,'12','Irmãos seguem pistas deixadas por um antigo cartógrafo.'],
    ['Tudo Fora do Plano','Comédia',97,'12','Uma festa cuidadosamente planejada vira uma sequência de surpresas.'],
    ['Planeta Azul 9','Ficção científica',124,'12','Astronautas descobrem um oceano vivo em um planeta distante.'],
    ['Ventos do Norte','Drama',109,'12','Uma família reencontra suas raízes em uma aldeia nas montanhas.'],
    ['A Chave de Âmbar','Fantasia',111,'10','Um aprendiz precisa devolver uma chave ao reino das estações.'],
    ['Velocidade Máxima','Ação',118,'14','Uma mecânica e sua equipe disputam uma corrida de resistência.'],
    ['O Pequeno Inventor','Animação',94,'Livre','Um menino cria máquinas que ajudam os moradores de seu bairro.'],
    ['Dois Bilhetes','Romance',100,'12','Uma viagem de trem muda os planos de dois desconhecidos.'],
    ['Sinal Vermelho','Suspense',107,'16','Uma operadora de rádio percebe um padrão em transmissões interrompidas.'],
    ['Ilha dos Ventos','Aventura',113,'10','Um grupo de amigos procura uma passagem escondida em uma ilha.'],
    ['O Vizinho Improvável','Comédia',96,'10','Dois vizinhos rivais precisam organizar juntos uma feira comunitária.'],
    ['Memórias do Sol','Drama',117,'12','Uma fotógrafa revisita lugares marcantes de sua infância.'],
    ['Estação Infinita','Ficção científica',125,'14','Uma viajante chega a uma estação orbital que guarda futuros possíveis.']
  ];
  function scoreOf(id) { return Math.round((4 + ((id * 37) % 10) / 10) * 10) / 10; }
  function demoMovies() {
    return DEMO_ENTRIES.map(function (e, id) {
      return { id: id, name: e[0], genre: e[1], duration: e[2], rating: String(e[3]), synopsis: e[4], photo: e[5] || null, score: scoreOf(id) };
    });
  }
  var DEMO_SNACKS = [
    { name: 'Pipoca clássica', desc: 'Pipoca média salgada', price: 18 },
    { name: 'Combo individual', desc: 'Pipoca média + refrigerante', price: 29 },
    { name: 'Combo duplo', desc: 'Pipoca grande + 2 refrigerantes', price: 49 },
    { name: 'Kit doce', desc: 'Chocolate + bebida', price: 22 }
  ];
  // Sala/formato por horário (na API real isto vem da tabela sessions)
  var SESSION_TYPES = {
    '14:00': { room: 'Sala 2', format: '2D · Dublado' },
    '16:30': { room: 'Sala 1', format: '2D · Legendado' },
    '19:00': { room: 'Sala 1', format: '3D · Dublado' },
    '21:30': { room: 'Sala 3', format: '2D · Legendado' }
  };

  // ---------- Normalização (aceita nomes de campo dos dois mundos) ----------
  function mapMovie(m, i) {
    return {
      id: (m.id !== undefined ? m.id : i),
      name: m.name || m.title || 'Sem título',
      genre: m.genre || 'Drama',
      duration: Number(m.duration || m.duration_min || 0),
      rating: String(m.rating === undefined ? 'Livre' : m.rating),
      synopsis: m.synopsis || m.description || '',
      photo: m.photo || m.photo_slug || null,
      score: m.score ? Number(m.score) : scoreOf(i)
    };
  }
  function mapSnack(s) {
    var price = (s.price !== undefined && s.price !== null) ? Number(s.price)
      : (s.price_cents !== undefined ? Number(s.price_cents) / 100 : 0);
    return { name: s.name, desc: s.desc || s.description || '', price: price };
  }

  // ---------- HTTP com timeout ----------
  function fetchJson(url, options) {
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT) : null;
    var opts = Object.assign({}, options || {});
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(url, opts).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status + ' em ' + url);
      return r.json();
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }
  function fallback(promise, demoFn, label) {
    return promise.catch(function (err) {
      console.warn('[Cinema Prime] Falha ao carregar ' + label + ' (' + (err && err.message) + ').' +
        (cfg.fallbackToDemoOnError ? ' Usando dados demonstrativos locais.' : ''));
      if (cfg.fallbackToDemoOnError) return demoFn();
      throw err;
    });
  }

  // ---------- Fontes de dados ----------
  function getMovies() {
    if (MODE === 'api' && cfg.apiBaseUrl) {
      return fallback(
        fetchJson(cfg.apiBaseUrl.replace(/\/$/, '') + '/movies').then(function (list) {
          if (!Array.isArray(list) || !list.length) throw new Error('API sem filmes');
          return list.map(mapMovie);
        }), demoMovies, 'a programação (API)');
    }
    if (MODE === 'supabase' && cfg.supabaseUrl && cfg.supabaseAnonKey) {
      var table = (cfg.tables && cfg.tables.movies) || 'movies';
      return fallback(
        fetchJson(cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/' + table + '?select=*&active=eq.true&order=sort_order.asc', {
          headers: { apikey: cfg.supabaseAnonKey, Authorization: 'Bearer ' + cfg.supabaseAnonKey }
        }).then(function (list) {
          if (!Array.isArray(list) || !list.length) throw new Error('Supabase sem filmes ativos');
          return list.map(mapMovie);
        }), demoMovies, 'a programação (Supabase)');
    }
    return Promise.resolve(demoMovies());
  }

  function getSnacks() {
    if (MODE === 'api' && cfg.apiBaseUrl) {
      return fallback(
        fetchJson(cfg.apiBaseUrl.replace(/\/$/, '') + '/snacks').then(function (list) {
          if (!Array.isArray(list) || !list.length) throw new Error('API sem lanches');
          return list.map(mapSnack);
        }), function () { return DEMO_SNACKS.slice(); }, 'a bomboniere (API)');
    }
    if (MODE === 'supabase' && cfg.supabaseUrl && cfg.supabaseAnonKey) {
      var table = (cfg.tables && cfg.tables.snacks) || 'snacks';
      return fallback(
        fetchJson(cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/' + table + '?select=*&active=eq.true&order=sort_order.asc', {
          headers: { apikey: cfg.supabaseAnonKey, Authorization: 'Bearer ' + cfg.supabaseAnonKey }
        }).then(function (list) {
          if (!Array.isArray(list) || !list.length) throw new Error('Supabase sem lanches ativos');
          return list.map(mapSnack);
        }), function () { return DEMO_SNACKS.slice(); }, 'a bomboniere (Supabase)');
    }
    return Promise.resolve(DEMO_SNACKS.slice());
  }

  // Envia o pedido ao banco/API. Retorna o código do pedido.
  // No modo demo, apenas gera um código local (nenhum envio real).
  function createOrder(payload) {
    if (MODE === 'api' && cfg.apiBaseUrl) {
      return fetchJson(cfg.apiBaseUrl.replace(/\/$/, '') + '/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) { return { code: (res && res.code) || 'API-' + Date.now().toString(36).toUpperCase() }; });
    }
    if (MODE === 'supabase' && cfg.supabaseUrl && cfg.supabaseAnonKey) {
      var table = (cfg.tables && cfg.tables.orders) || 'orders';
      return fetchJson(cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/' + table, {
        method: 'POST',
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: 'Bearer ' + cfg.supabaseAnonKey,
          'Content-Type': 'application/json',
          Prefer: 'return=representation'
        },
        body: JSON.stringify(payload.orderRow)
      }).then(function (res) {
        var row = Array.isArray(res) ? res[0] : res;
        return { code: (row && (row.code || row.id)) || 'SB-' + Date.now().toString(36).toUpperCase() };
      });
    }
    return Promise.resolve({ code: 'CP-' + Date.now().toString(36).toUpperCase().slice(-6), demo: true });
  }

  window.CinemaDB = {
    mode: MODE,
    statusLabel: function () {
      return MODE === 'api' ? 'API CONECTADA' : MODE === 'supabase' ? 'BANCO CONECTADO' : 'DEMO LOCAL';
    },
    getMovies: getMovies,
    getSnacks: getSnacks,
    getSessionMeta: function (time) { return SESSION_TYPES[time] || { room: 'Sala 1', format: '2D' }; },
    sessionTimes: function () { return Object.keys(SESSION_TYPES); },
    createOrder: createOrder,
    demoMovies: demoMovies,
    demoSnacks: function () { return DEMO_SNACKS.slice(); },
    coupons: cfg.coupons || {}
  };
})();

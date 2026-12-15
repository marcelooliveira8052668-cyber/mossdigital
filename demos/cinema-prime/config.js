// ============================================================
// Cinema Prime — CONFIGURAÇÃO (o cliente edita SÓ este arquivo
// para ligar o banco de dados de sua preferência).
// Guia completo: INTEGRACAO-BANCO.md  |  SQL pronto: banco-de-dados.sql
// ------------------------------------------------------------
// NUNCA coloque aqui: senha, service_role key, chave secreta
// de gateway de pagamento ou qualquer segredo de servidor.
// Para Supabase use apenas a "anon key" pública + RLS ativa.
// ============================================================
window.CINEMA_CONFIG = {
  // 'demo'     = dados fictícios locais (api.js), site funciona offline
  // 'api'      = API REST própria do cliente (ver INTEGRACAO-BANCO.md, opção B)
  // 'supabase' = Supabase/PostgREST do cliente (ver INTEGRACAO-BANCO.md, opção C)
  mode: 'demo',

  // --- Opção B: API própria ---
  // Ex.: 'https://api.cinema-do-cliente.com.br/v1'
  apiBaseUrl: '',

  // --- Opção C: Supabase ---
  // Ex.: supabaseUrl: 'https://abcdefgh.supabase.co'
  //      supabaseAnonKey: 'eyJ...' (somente a anon/public key)
  supabaseUrl: '',
  supabaseAnonKey: '',

  // Nomes das tabelas (padrão do banco-de-dados.sql; mude só se renomear)
  tables: { movies: 'movies', snacks: 'snacks', sessions: 'sessions', orders: 'orders' },

  // Tempo máximo de espera por resposta do banco (ms)
  timeoutMs: 8000,

  // Se a API falhar, volta automaticamente para os dados demo
  // (o site nunca fica em branco) e avisa o visitante.
  fallbackToDemoOnError: true,

  // Cupom demonstrativo: código -> percentual de desconto
  coupons: { PRIME10: 10 }
};

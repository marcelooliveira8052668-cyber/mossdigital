# Cinema Prime — Evolução v2

Cópia evoluída do site que estava no VS Code
(`Documents\MOSS Digital - Demos privadas\Cinema Prime`, que **não foi alterada**).
Publicada no GitHub (MOSS Digital) para visualização e salva em
`Downloads\Cinema-Prime-Evolucao`.

## Novidades desta versão

- **Carrossel no topo:** os banners dos 3 filmes em destaque passam
  automaticamente (fade, ~6s cada), com setas, miniaturas clicáveis,
  barra de progresso e pausa ao passar o mouse/focar. Respeita
  `prefers-reduced-motion`.
- **Faixa de cartazes rolando** logo abaixo do banner, com todos os
  filmes em loop contínuo (pausa no hover; clique abre a sessão).
- **Catálogo mais rico:** busca também na sinopse/gênero, ordenação
  (título, duração, avaliação), sinopse e próxima sessão no card,
  nota ★ e botão de **favoritar** (♡) com filtro “Só favoritos”
  persistido no aparelho.
- **Sessão completa:** sala/formato por horário (ex.: Sala 1 · 3D ·
  Dublado), ingresso **Clube Prime** (R$ 25,60) além de inteira/meia,
  poltronas **preferenciais** destacadas no mapa.
- **Sacola evoluída:** persiste no aparelho (localStorage), quantidades
  da bomboniere (+/−), cupom `PRIME10` (10% demo) com subtotal/desconto/
  total detalhados, “copiar resumo” e botão **copiar cupom** na seção
  Clube Prime.
- **Comprovante com código do pedido**, desconto itemizado e gravação
  do pedido pela camada de dados (demo/API/Supabase) — se o banco falhar,
  os itens são mantidos e o visitante é avisado.
- **Seção Clube Prime + FAQ** explicando a demonstração e a integração.
- **Pronto para o banco do cliente (ponto de bala):**
  `config.js` (só editar este), `api.js` (demo/API REST/Supabase com
  timeout e fallback automático), `banco-de-dados.sql` (tabelas + RLS +
  dados de exemplo), `dados-exemplo.json` e o passo a passo em
  `INTEGRACAO-BANCO.md`. Basta ligar no banco de preferência do cliente.
- **PWA leve:** `manifest.webmanifest`, ícone `capa.svg` e metadados
  Open Graph.

## Arquivos

`index.html` (página) · `app.js` (interação) · `api.js` (dados) ·
`config.js` (configuração do cliente) · `imagens/` · `creditos.html` ·
`capa.svg` · `INTEGRACAO-BANCO.md` · `banco-de-dados.sql` ·
`dados-exemplo.json` · `MANUAL.md`

Continua sendo uma **demonstração**: sem cobrança, reserva ou ingresso
real, como avisado na página. Para vender, siga o checklist de produção
em `INTEGRACAO-BANCO.md`.

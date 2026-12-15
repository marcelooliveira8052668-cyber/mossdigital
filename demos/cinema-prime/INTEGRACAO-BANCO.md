# Ligar o Cinema Prime ao banco de dados do cliente

O site foi entregue **pronto e funcionando sozinho** (modo demonstração).
Para usar com dados reais basta escolher **uma** das opções abaixo e editar
**somente `config.js`**. Nenhum outro arquivo precisa mudar.
O selo no topo da página mostra a fonte atual: `DEMO LOCAL`,
`API CONECTADA` ou `BANCO CONECTADO`.

Estrutura dos arquivos:

| Arquivo | Para que serve | Quem edita |
| --- | --- | --- |
| `index.html` | Página (visual, seções, diálogos) | Só se mudar o visual/textos |
| `app.js` | Interação: busca, filtros, carrossel, poltronas, sacola | Quase nunca |
| `api.js` | Camada de dados: fala demo / API / Supabase | Quase nunca |
| `config.js` | **Configuração do cliente** (modo, URLs, chave pública) | **Cliente/UX ao ligar** |
| `banco-de-dados.sql` | Tabelas + RLS + dados de exemplo (Supabase/Postgres) | Uma vez, no banco |
| `dados-exemplo.json` | Programação/bomboniere fictícias para importar na API própria | Referência |
| `imagens/` | Cartazes e banners (`.webp`) | Ao trocar as fotos |

---

## Opção A — Continuar como demonstração (padrão)

Nada a fazer. `config.js` já vem com `mode: 'demo'`: filmes, lanches e
horários fictícios ficam em `api.js`, as poltronas ocupadas são simuladas
e nenhum pedido sai do aparelho (a sacola fica no `localStorage`).

## Opção B — API REST própria do cliente

Contrato que `api.js` espera (JSON, HTTPS):

- `GET /movies` → `[{ "id": 1, "name": "Título", "genre": "Drama",
  "duration": 110, "rating": "12", "synopsis": "...",
  "photo": "slug-da-foto-ou-null", "score": 4.8 }]`
  (os nomes `title`, `duration_min` e `photo_slug` também são aceitos)
- `GET /snacks` → `[{ "name": "Pipoca", "description": "...", "price": 18.00 }]`
  (`price_cents` também é aceito e convertido)
- `POST /orders` → recebe `{ coupon, discount_cents, total_cents, items: [...] }`
  e responde `{ "code": "PEDIDO-123" }`

Depois, em `config.js`:

```js
mode: 'api',
apiBaseUrl: 'https://api.cinema-do-cliente.com.br/v1',
```

Se a API estiver fora do ar, o site volta sozinho para os dados demo
(`fallbackToDemoOnError: true`) e avisa no console — nunca fica em branco.

## Opção C — Supabase (recomendado para começar rápido)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. **SQL Editor** → cole o conteúdo de `banco-de-dados.sql` → **Run**.
   Isso cria `movies`, `snacks`, `sessions`, `orders`, ativa a RLS
   (catálogo público de leitura; pedido só de escrita) e insere os
   filmes/lanches de exemplo.
3. **Project Settings → API**: copie a *Project URL* e a *anon public key*.
4. Em `config.js`:

```js
mode: 'supabase',
supabaseUrl: 'https://SEU-PROJETO.supabase.co',
supabaseAnonKey: 'eyJ...',   // SOMENTE a anon key (pública)
```

5. Recarregue: o selo muda para `BANCO CONECTADO` e os pedidos feitos
   na simulação aparecem na tabela `orders`.

**Nunca** coloque a `service_role` key no site. Ela ignora a RLS e é
segredo de servidor.

## Trocando a programação, preços e horários

- **Demo:** edite a lista em `api.js` (`DEMO_ENTRIES` / `DEMO_SNACKS`) e
  os horários em `SESSION_TYPES`.
- **Com banco:** edite direto nas tabelas (`movies`, `snacks`, `sessions`).
  `photo_slug` aponta para `imagens/<slug>.webp`; vazio/`null` gera a arte
  vetorial por gênero automaticamente.
- Os 3 banners do carrossel do topo são os 3 primeiros filmes ativos
  (ordenados por `sort_order`) — as fotos de banner ficam em
  `imagens/orion_banner.webp`, `aurora_banner.webp`, `meia_noite_banner.webp`.

## Produção real (checklist antes de vender)

Esta entrega é uma **demonstração**. Para vender de verdade, o cliente
precisa, no mínimo:

1. **Servidor validando tudo:** disponibilidade de poltrona por sessão
   (evitar venda dupla), preço recalculado no servidor (nunca confiar
   no total que vem do navegador) e gravação do pedido com transação.
2. **Login/conta** se houver área do cliente; no Supabase, políticas
   RLS por usuário (`auth.uid()`) em dados pessoais.
3. **Gateway de pagamento** com chave secreta **no servidor** e
   confirmação por webhook assinado (tratando notificações repetidas).
4. Trocar os avisos de “demonstração” somente depois que o fluxo real
   estiver testado de ponta a ponta, e revisar a política de
   privacidade/cookies conforme os dados coletados.

## Teste rápido (5 minutos)

1. Abra `index.html` (ou sirva a pasta) e confira o selo no topo.
2. Troque os banners do carrossel (setas e miniaturas) e veja a faixa
   de cartazes rolando abaixo do banner.
3. Favorita um filme (♡), filtre por ele, ordene por avaliação.
4. Escolha uma sessão, marque poltronas (inclusive preferenciais),
   adicione um combo com quantidade 2.
5. Na sacola, aplique `PRIME10`, copie o resumo, simule a compra e
   confira o código do pedido no comprovante.

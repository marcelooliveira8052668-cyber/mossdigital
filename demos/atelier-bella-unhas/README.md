# Ateliê Bella Unhas + JB Nail Studio — MOSS Digital

Produto comercial completo e **pré-publicação**: site público para a cliente solicitar horário pelo WhatsApp + sistema local de agendamento, clientes, serviços, financeiro, backup e personalização (JB Nail Studio), em **HTML5, CSS3 e JavaScript puro**, com dados em **localStorage**. Sem React, sem framework, sem banco externo, sem custo mensal obrigatório.

> **Estado:** prévia local para avaliação. **Não publicado.** Publicação somente após autorização expressa do professor Marcelo Oliveira (MOSS Digital). Valores, fotos e dados de exemplo são ilustrativos e configuráveis. A cópia da versão original está em `_original_backup/` (não faz parte do deploy).

## Navegação pensada para a cliente

- Menu curto (Serviços · Fotos · Horários e contato · **Agendar horário**), botão hambúrguer no celular.
- Botões grandes (≥ 52 px), tipografia legível e linguagem simples em 3 passos: * escolha o serviço → envie o pedido → receba a confirmação*.
- Cada serviço tem botão **“Quero este”**, que já preenche o formulário e rola até ele.
- Navegação **sempre no topo** (cabeçalho fixo): no celular, botão **Agendar horário** visível ao lado do hambúrguer; no computador, botão flutuante de WhatsApp.
- Formulário curto: nome, telefone, serviço, data pretendida, horário pretendido e observações. Ele monta uma mensagem organizada de WhatsApp — **é uma solicitação sujeita à confirmação da profissional, nunca uma reserva automática**.

## Estrutura do projeto

```
Atelie_Bella_Unhas_JB_Previa/
├── index.html                 # Site público + área administrativa (mesma página)
├── css/
│   └── styles.css             # Design mobile-first (rosa antigo, vinho suave, bege, branco)
├── js/
│   ├── core.js                # Regras de negócio puras e testáveis (sem DOM)
│   └── app.js                 # Interface: telas, formulários, PWA, PIN, backup
├── tests/
│   ├── core.test.js           # Testes automatizados do núcleo (node tests/core.test.js)
│   └── serve-local.js         # Servidor estático só para prévia em localhost
├── manifest.webmanifest       # Manisfesto PWA (instalação como aplicativo)
├── sw.js                      # Service Worker (cache + atualização avisada)
├── icon-192.png               # Ícone Android/desktop 192×192
├── icon-512.png               # Ícone Android/desktop 512×512
├── icon-180.png               # Ícone Apple touch (iPhone/iPad)
├── README.md                  # Este documento (técnico)
├── MANUAL-DO-COMPRADOR.md     # Manual simples, sem jargão
├── PRIVACIDADE.md             # Política de privacidade (modelo local)
├── LEIA-ME.txt                # Aviso curto da prévia
└── _original_backup/          # Cópia intacta da versão recebida — excluir do deploy
```

| Arquivo | Função |
|---|---|
| `index.html` | Vitrine (hero, serviços, galeria, horários/contato, formulário, privacidade resumida, rodapé com acesso discreto) e as 8 seções do painel |
| `css/styles.css` | Layout mobile-first, barra de atalhos do celular, calendário, tabelas, gráfico de barras, modal, PIN e responsividade |
| `js/core.js` | Migração `jb-agenda-simples-v1`, validação, conflitos com intervalo, financeiro por período, CSV seguro, montar/validar/mesclar backup, WhatsApp, configuração pública exportável, PIN (verificador) |
| `js/app.js` | Renderização sem `innerHTML` com dados de usuário, CRUDs, calendário, dashboard, backup/restauração, PWA (registro, aviso de atualização, online/offline) |
| `sw.js` | Cache dos arquivos essenciais; rede primeiro com reserva em cache (offline); atualização só após clique em “Atualizar agora” (suba a versão `CACHE` a cada release) |
| `manifest.webmanifest` | Nome, tema, ícones any/maskable e `display: standalone` |

## Como executar localmente (prévia)

O PWA **só instala em `https://` ou `localhost`** (nunca via `file://`). Para avaliar:

```bash
# na pasta do projeto (Node já disponível é suficiente; é só para servir arquivos)
node tests/serve-local.js 8080
# abrir http://127.0.0.1:8080/
```

Outras opções equivalentes: extensão *Live Server* do VS Code ou qualquer servidor estático (`python -m http.server 8080`, se Python estiver instalado). A pasta `_original_backup/` é bloqueada pelo `serve-local.js` e deve ser **excluída** de qualquer publicação.

## Área pública — o que a cliente vê

- Logotipo e identidade configuráveis, menu responsivo, banner com foto real licenciada (Unsplash, verificada com HTTP 200 na entrega), apresentação, catálogo com foto/descrição/preço/duração, galeria, horários configuráveis, contatos (telefone, WhatsApp, Instagram e endereço configuráveis).
- Sem avaliações/depoimentos inventados; fotos são referências ilustrativas até o estabelecimento fornecer as próprias.
- Formulário de solicitação (nome, telefone, serviço, data, horário pretendido, observações) → mensagem de WhatsApp organizada para o número **comercial configurável** (nunca o número da MOSS). Sem WhatsApp configurado, o pedido pode ser copiado.
- Rodapé profissional com acesso discreto (**Área da profissional**).

## Área administrativa (JB Nail Studio)

Seções: **Painel · Agenda · Clientes · Serviços · Financeiro · Configurações · Backup · Manual**.

- **Painel:** atendimentos de hoje, próximos 7 dias/próximos atendimentos, total de clientes, faturamento diário e mensal, recebido, a receber, resultado do mês e lembrete semanal de backup.
- **Agenda:** calendário mensal com navegação por mês/ano, seleção de dia, cliente (cadastro existente ou novo no ato), telefone, serviço, data, hora inicial, duração personalizada, **cálculo automático do término**, intervalo após o atendimento, valor, situação (agendado/confirmado/concluído/cancelado), forma e data efetiva de pagamento, observações, edição/reagendamento, cancelamento (mantém histórico), lembrete manual pelo WhatsApp, histórico com filtros por período, situação e busca.
- **Conflitos:** horários sobrepostos são impedidos considerando duração **+ intervalo** de cada atendimento — inclusive ao editar (o próprio registro é ignorado). Horários fora do funcionamento configurado geram aviso bloqueante.
- **Clientes:** cadastro com nome, telefone e observações; busca por nome/telefone; totais de atendimentos, último atendimento e recebido.
- **Serviços:** CRUD completo (nome, descrição, preço, duração, intervalo após, foto `https://`, visível no site). Repercute no site **deste aparelho**; ver “Personalização” abaixo.
- **Financeiro:** períodos **dia/semana/mês/ano**; faturamento, recebido (pela data efetiva do pagamento), a receber, despesas, resultado (recebido − despesas) — cada indicador rotulado, sem confundir faturamento com lucro; histórico; cadastro opcional de despesas; gráfico simples de barras (6 meses); **CSV compatível com Excel** (BOM, `;`, proteção contra fórmula). Sem pagamentos reais e sem dados de cartão.
- **Configurações:** nome do estabelecimento e da profissional, telefone, WhatsApp, Instagram, endereço, logotipo (redimensionado e salvo localmente), cores principais, horários por dia da semana, intervalo padrão, PIN opcional, exportação da configuração comercial pública e dados de demonstração.
- **Manual:** instalação PWA por plataforma, uso da agenda/financeiro, onde os dados ficam e problemas comuns — também em `MANUAL-DO-COMPRADOR.md`.

### Solicitação pelo WhatsApp (fluxo da cliente)

1. Cliente preenche o formulário público (ou toca em “Quero este” num serviço).
2. O site monta a mensagem (`js/core.js → buildRequestMessage`) e abre `wa.me/<número comercial configurado>` com o texto protocolado.
3. A profissional confirma a disponibilidade na conversa. **Nada é reservado automaticamente** — o armazenamento é local e não é compartilhado entre dispositivos.

## Armazenamento local e migração

- Chave principal: **`jb-agenda-simples-v1`** (a original da JB Nail Studio, preservada).
- Estrutura atual **v2**: `clients`, `bookings`, `services`, `expenses`, `settings`, `pin` (verificador), `lastBackup`. Valores monetários sempre em **centavos inteiros** (`amountCents`).
- **Migração segura:** ao abrir, se a chave principal estiver vazia e existir a prévia anterior (`bella-jb-preview-v1`), ela é migrada (centavos) sem apagar a chave antiga. Formatos antigos em arranjo simples ou com campos alternativos (`name/cliente`, `amount` em reais, etc.) são normalizados por `normalizeState`; registros inválidos são descartados **e contados**, com aviso na tela. Se o JSON estiver corrompido, o sistema **não sobrescreve nada** e entra em leitura com aviso.
- IDs únicos (UUID quando disponível). Em caso de falha ao gravar (espaço/permissão), a alteração é recusada com mensagem — nunca perda silenciosa.
- **Limites:** o localStorage tem poucos MB (varia por navegador). O núcleo foi testado com 5.000 agendamentos (validação/financeiro em ~0,1 s no Node); listas são limitadas na tela (100–500 itens) com exportação CSV completa. Para volumes extremos, use backup + CSV e arquive períodos antigos.

## Backup e recuperação (obrigatório)

- **Baixar:** JSON completo com `format: bella-jb-backup`, `version: 2`, `exportedAt` e os dados; registra `lastBackup`. Lembrete semanal no Painel se passar de 7 dias (ou se nunca houve backup).
- **Importar:** valida tamanho (≤ 10 MB), JSON, formato aceito (`bella-jb-backup` e legado `bella-jb-preview-v1`), versão (1–2), registros inválidos, **ids duplicados** e **conflitos de horário** — com resumo antes de decidir.
- **Escolha explícita:** *Substituir tudo* ou *Mesclar sem duplicados* (ignora ids já existentes e agendamentos que conflitam; mantém as configurações locais). Nada é substituído sem confirmação.
- Backups contêm **dados pessoais**: guardar em local privado e protegido. **Não há sincronização automática** — a transferência entre aparelhos é manual (baixar num, importar no outro).

## Personalização para o comprador

Tudo na aba **Configurações** (nome, profissional, logotipo, telefone, WhatsApp, Instagram, endereço, horários, serviços/preços/durações, cores, intervalo padrão) fica salvo **neste navegador**. Isso **não** atualiza automaticamente o site visto por outros visitantes. Para publicar as mudanças:

1. Na aba Configurações, toque em **Exportar configuração do site** (JSON somente comercial, sem clientes/agendamentos).
2. Entregue o arquivo a quem mantém a hospedagem: os valores são aplicados aos padrões públicos (`defaultSettings`/`defaultServices` em `js/core.js` e, se houver, o logotipo como arquivo) na próxima publicação.

## Proteção e privacidade

- **PIN opcional** na área administrativa: verificador com sal — SHA-256 quando o navegador oferece `crypto.subtle` em contexto seguro, reserva iterada caso contrário — **nunca o PIN em texto puro**. É bloqueio básico de tela neste aparelho, **não** autenticação de servidor nem criptografia do banco de dados (deixado claro na tela).
- Nenhum dado de cliente aparece na área pública. Dados de usuário entram no DOM apenas via `textContent`/`createElement` (sem `innerHTML` com entrada do usuário). CSV neutraliza células que começam com `= + - @`.
- Política completa em `PRIVACIDADE.md` e resumo na seção “Sua privacidade” da página.

## Instalação como aplicativo (PWA)

- `manifest.webmanifest` (ícones 192/512 `any` + 512 `maskable`), `icon-180.png` (Apple), Service Worker com cache dos arquivos essenciais e funcionamento offline após o primeiro carregamento on-line bem-sucedido.
- **Atualização segura:** nova versão fica em espera e aparece o aviso “Atualizar agora”; só então o cache troca. Agendamentos vivem no localStorage e **não são apagados** pela atualização do aplicativo.
- **Indicador online/offline** fixo na tela.
- Compatibilidade planejada: iPhone/iPad (Safari, via “Adicionar à Tela de Início”), Android (Chrome), tablets, Windows/macOS (Chrome/Edge). Instruções passo a passo no Manual (aba **Manual** e `MANUAL-DO-COMPRADOR.md`).
- Testar a instalação **somente em localhost ou HTTPS**; não prometer instalação por `file://`.

## Como hospedar futuramente (após autorização)

1. Remova `_original_backup/` e `tests/` do pacote publicado (o site não depende deles).
2. Publique **todos** os arquivos na raiz de um domínio com **HTTPS** válido (qualquer hospedagem estática serve; sem custo de servidor/banco nesta versão).
3. Defina os valores comerciais reais: aplique a configuração exportada, troque fotos/prints de referência por fotos do ateliê, confirme WhatsApp/Instagram/endereço e revise `PRIVACIDADE.md`.
4. Teste em aparelho real iOS e Android: adicionar à tela de início, abrir offline, agendar, backup/restore entre aparelhos.

## Testes realizados (evidências da entrega)

- **Núcleo (Node):** `node tests/core.test.js` — conversão de valores (`25.90` de input number, `1.234,56` pt-BR), migração da prévia e da JB antiga, descarte contado de inválidos, conflitos com intervalo e ao editar, cancelado não conflita, horários de funcionamento, financeiro (faturamento × recebido × resultado × despesas, data efetiva), CSV com BOM e anti-fórmula, backup inválido/formato/versão rejeitados, id duplicado detectado, mesclagem sem duplicar/conflitar, mensagem de WhatsApp sem promessa de reserva, configuração pública sem dados pessoais, PIN determinístico sem texto puro, desempenho com 5.000 registros. **32/32 aprovados.**
- **Navegador (Chrome com emulação de celular 390 px, via CDP):** sem rolagem horizontal (`scrollWidth == innerWidth`), 6 serviços renderizados, menu hambúrguer e barra fixa presentes, formulário público montando o pedido; no admin, migração da prévia gravando na chave `jb-agenda-simples-v1` (chave antiga preservada), criação de atendimento persistida, conflito no mesmo horário bloqueado com mensagem, PIN SHA-256 com gate após nova sessão (errado recusado, certo libera), backup inválido rejeitado e mesclagem adicionando só o atendimento novo (duplicados ignorados), despesa de R$ 25,90 refletida no financeiro, CSV capturado com a despesa, CRUDs de cliente/serviço, Service Worker `activated` e recarga **offline** servindo o site do cache com os dados intactos.
- Dois problemas reais foram encontrados por esses testes e corrigidos antes da entrega: a conversão de valores com ponto decimal (input number) e a estratégia do SW (de cache-first para rede primeiro com reserva em cache, para atualizações chegarem sem troca manual de versão).
- **Fotos externas:** URLs do Unsplash verificadas com HTTP 200.
- **Dependem de aparelho físico (pendentes):** instalação PWA no Safari do iPhone/iPad e no Chrome Android, fluxo de “Adicionar à Tela de Início”, comportamento com a tela do aparelho bloqueada e teclado do iOS. O funcionamento offline foi preparado (cache + fallback), mas deve ser confirmado no aparelho real após publicar em HTTPS.

## Limitações conhecidas

- Sem sincronização entre aparelhos/navegadores e sem login real de servidor: cada cópia é independente; backup manual é o meio de transferência.
- localStorage pode ser apagado se a usuária limpar os dados do navegador — backups são essenciais.
- O PIN não protege contra quem já tem acesso ao aparelho desbloqueado nem criptografa o backup.
- Alterações de personalização são locais até serem aplicadas à versão pública hospedada.
- Fotos de serviços/galeria são referências licenciadas (Unsplash) até serem substituídas por fotos próprias.

## Desenvolvimento

- Sem dependências de produção e sem build: editar `index.html`/`css`/`js` e recarregar. Código comentado em português nos pontos tecnicamente viáveis.
- Sintaxe conferida com `node --check` em `core.js`, `app.js` e `sw.js`; rede de segurança: se `js/core.js` não carregar, `app.js` não grava nada.

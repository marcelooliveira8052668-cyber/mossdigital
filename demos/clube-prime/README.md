# Clube Prime — Sistema demonstrativo de assinaturas e mensalidades

Projeto 014 da MOSS Digital. Código HTML, CSS e JavaScript puros, em um arquivo, sem instalação de dependências. Identidade editorial em creme, azul-marinho, lilás e amarelo-limão. Ilustrações SVG próprias.

## Como executar

Abra `index.html` em navegador atualizado. Se o armazenamento local for bloqueado na abertura direta, use Live Server no VS Code. A demonstração também funciona em hospedagem estática. Não é necessário instalar Node ou npm.

## Como experimentar

1. No perfil Visitante, compare preços mensais e anuais. O preço anual exibido é integral.
2. Selecione um plano e use somente um nome fictício. Confirme a adesão simulada, sem dados bancários.
3. No perfil Assinante, consulte a carteirinha, histórico, vencimentos e benefícios. Resgate um código fictício permitido pelo plano.
4. Agende uma troca de plano em Minha assinatura. Simule uma renovação para efetivar a troca. A renovação manual antecipa a simulação de um novo período; não há cobrança programada nem cálculo proporcional de saldo.
5. No perfil Administrador, pesquise associados, renove uma assinatura vencida, edite preços, cadastre benefícios e consulte relatórios.
6. Exporte os registros em CSV ou JSON. O botão de restauração apaga alterações locais; faça a cópia antes de usá-lo.

## Onde personalizar e encontrar erros

Use Ctrl+F no editor para localizar as expressões indicadas. Os comentários numerados em português identificam os blocos. Algumas funções que geram HTML permanecem em linhas longas para preservar seus templates.

| Alteração | Onde procurar em index.html |
|---|---|
| Cores | CSS `:root` (`--ink`, `--paper`, `--lilac`, `--lime`) |
| Tipografia e layout | CSS BASE, PÁGINA EDITORIAL e PAINEL |
| Mobile | CSS RESPONSIVIDADE e `@media` |
| Título da página e marca | `<title>`, cabeçalho e `publicPage` |
| Ilustração de carteirinhas | `art` |
| Planos, preços e benefícios iniciais | `seedPlans`, `seedBenefits` |
| Valores em reais | `money` (recebe centavos) |
| Datas e períodos | `today`, `plusMonths`, `dateBR` |
| Vencimento e situação | `effective`, `statusName` |
| Cadastro de assinaturas | `subscribe`, `createMember` |
| Renovação e troca de plano | `renew`, `applyRenew`, evento `change-plan-form` |
| Benefício permitido por nível | `eligible`, `memberBenefits`, evento `claim` |
| Receita recorrente estimada e recebimentos | `metrics` |
| Relatórios | `csv`, `download`, eventos `export-members`, `export-payments` e `backup` |
| Botões que não respondem | `data-act`, `data-id` e listener de clique |
| Campos e formulários | listeners de `submit`, `change` e `input` |
| Dados não persistem | `KEY`, `commit`, permissões e cota do localStorage |

## Regras de negócio

- Valores são armazenados em centavos. Pagamentos e assinaturas existentes preservam o preço contratado, mesmo se o gestor editar a tabela de preços.
- Os planos anuais registram o preço integral. A estimativa de receita mensal recorrente divide valores anuais por doze e soma os preços dos planos mensais ativos.
- O vencimento é calculado por mês de calendário, limitado ao último dia do mês. Assinaturas ativas vencidas aparecem como vencidas; a renovação de uma assinatura vencida começa na data atual.
- A troca de plano é aplicada quando o usuário confirma a renovação de teste. Não há cálculo proporcional, reembolso ou transição programada em servidor.
- Cancelamento demonstrativo é imediato, sem estorno. Impede novas renovações e o resgate de benefícios.
- Os três níveis iniciais Essencial, Prime e Signature têm hierarquia fixa. Nomes, descrições, preços e disponibilidade podem ser editados pelo administrador. Benefícios podem ser cadastrados e editados.
- Alterações iniciais no código só aparecem em um estado novo, pois o localStorage preserva as alterações já feitas pelo usuário. Chave: `moss-clube-prime-v1`.

## Diagnóstico

Abra F12 no navegador, reproduza o problema e consulte Console (erros e linhas), Rede (arquivos indisponíveis) e Aplicativo/Storage (armazenamento). Faça backup antes de alterar código ou restaurar dados. Teste no desktop e em celular.

## Verificação realizada

Testes automatizados no Chromium: três planos; troca mensal/anual; adesão anual; verificação de preço e vencimento; resgate conforme nível; agendamento e efetivação de troca de plano; renovação de associado vencido; edição de preço sem alterar contrato anterior; cadastro de benefício; exportação CSV; cancelamento e bloqueio de benefícios; layout público e administrativo de 390 px sem rolagem horizontal na página. Nenhum erro JavaScript detectado nesses fluxos. A navegação direta foi bloqueada pelo ambiente de testes; o HTML foi carregado via `set_content` e o armazenamento foi simulado. A persistência entre sessões reais ainda precisa ser verificada em navegador convencional.

## Limitações e implantação comercial

Todos os registros, valores, códigos de benefícios e transações são fictícios. Os perfis não representam autenticação ou autorização real. Não há servidor, sincronização, cobrança automática, envio de mensagens, integração de pagamento, validade comercial de códigos, reembolso ou controle de acesso seguro. Não informe dados reais de clientes. Para comercialização, implemente backend, autenticação, autorização, banco de dados, gateway com pagamentos recorrentes, webhooks, gestão de cancelamentos e estornos, proteção de dados, notificações e testes de produção. Versão demonstrativa aprovada para publicação no catálogo da MOSS Digital.

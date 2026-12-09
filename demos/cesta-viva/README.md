# Cesta Viva — supermercado online demonstrativo

Projeto 012 da MOSS Digital. HTML, CSS e JavaScript em arquivo único, sem dependências externas ou build.

## Como abrir

Abra `index.html` em um navegador moderno ou use o Live Server no VS Code. Para publicar, hospede a pasta em um servidor estático. Não é necessário instalar npm.

## Como personalizar ou corrigir erros

Use Ctrl+F para localizar as funções e os nomes abaixo. Os comentários em português identificam as partes importantes; alguns componentes HTML e regras CSS permanecem na mesma linha para preservar a legibilidade dos templates.

| Alteração | Onde procurar em index.html |
|---|---|
| Cores e identidade | CSS `:root`, variáveis `--red`, `--dark`, `--yellow`, `--bg`, `--sage` |
| Fontes, botões e espaçamentos | CSS BASE, CABEÇALHO e VITRINE |
| Mobile | CSS RESPONSIVIDADE, regras `@media` |
| Nome e descrição do site | `<head>`, botão `.brand` e `hero()` |
| Produtos iniciais | `seed` (preços em centavos, estoque por embalagem) |
| Categorias | `cats` (não mudar a ordem sem atualizar índices dos produtos) |
| Ilustrações | `art` e `svg()`; são desenhos, não fotos reais |
| Pesquisa | `norm()`, `filtered()` e formulário `search-form` |
| Carrinho | `cartLines()`, `subtotal()`, `add()`, `cart()` |
| Frete | `shipping()`; R$ 9,90 abaixo de R$ 120,00 na entrega; retirada grátis. Atualize também a mensagem em `cart()` |
| Checkout | `checkout()`, `placeOrder()` |
| Estoque baixo | `dashboard()` e `inventory()`; limite de cinco unidades |
| Cadastro de produto | `edit()` e listener de `submit` |
| Etapas do pedido | array `statuses` e listener de `change` |
| Armazenamento | `KEY`, `initial()`, `commit()` |
| Exportação | `download()`, `exportOrders()` |

Os dados iniciais são usados quando ainda não há dados locais. Para testar mudanças no catálogo inicial, exporte um backup JSON e restaure a demonstração pelo painel da loja. A restauração apaga as alterações locais. O JSON é uma cópia para consulta; não há importação automática implementada.

## Diagnóstico no navegador

1. Abra F12 e procure a mensagem na aba Console.
2. Consulte o nome da função e o número da linha na mensagem.
3. Na aba Elements, verifique se o ID e o atributo `data-act` correspondem ao listener.
4. Verifique as permissões de armazenamento local (chave `moss-cesta-viva-v1`).
5. Faça backup antes de alterações e teste novamente no computador e no celular.

## Testes

Verificação automatizada em Chromium: catálogo inicial, pesquisa sem acentos, favorito, lista, carrinho, seleção de retirada, pedido, redução de estoque, cadastro de produto, atualização de situação, exportação CSV e layout de 390 px sem rolagem horizontal. A abertura direta do arquivo foi bloqueada pelo ambiente automatizado; o HTML foi carregado no navegador com armazenamento simulado. Não foi verificada persistência entre sessões reais.

## Limitações e implantação comercial

Todos os produtos, valores e pedidos são exemplos fictícios. Não há autenticação, pagamento, envio de pedido, frete ou retirada reais. A área do gestor é uma simulação e não possui controle de acesso no servidor. Não informe dados pessoais reais. Para vender a operação completa, será necessário integrar um backend, banco compartilhado, autorização, estoque real, logística, pagamentos, proteção dos dados e rotinas de backup. Versão demonstrativa aprovada para publicação no catálogo da MOSS Digital.

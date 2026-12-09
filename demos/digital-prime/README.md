# Digital Prime — Plataforma demonstrativa de produtos digitais

Projeto 013 da MOSS Digital. HTML, CSS e JavaScript puros, em um arquivo, sem dependências ou processo de compilação.

## Como executar

Abra `index.html` em um navegador atualizado. Se o armazenamento estiver bloqueado ao abrir o arquivo diretamente, use o Live Server do VS Code para servir a pasta em HTTP. Nenhuma instalação npm é necessária. Use o seletor no cabeçalho para experimentar os perfis comprador, produtor e administrador.

## Como experimentar

1. Adicione um e-book, uma planilha e um template ao carrinho.
2. Aplique `PRIME10` (10% de desconto).
3. Escolha Pix ou cartão **simulado**, marque a confirmação de demonstração e finalize.
4. Na biblioteca, baixe os arquivos de amostra TXT, CSV e HTML. Não se trata de produtos completos.
5. No painel Produtor, selecione um criador e consulte as vendas e repasses.
6. No painel Administrador, consulte todas as vendas, cadastre produtores e cupons, altere a comissão ou exporte relatórios CSV e JSON.

## Mapa de manutenção

| O que alterar | Onde buscar no index.html |
|---|---|
| Cores e identidade | CSS `:root`, variáveis `--dark`, `--teal`, `--mint`, `--gold` |
| Fontes e espaçamentos | CSS BASE, COMPONENTES |
| Tamanho e layout em celulares | CSS RESPONSIVIDADE, `@media` |
| Textos principais | `hero()`, cabeçalho e rodapé |
| Capas geradas | `cover()` e `categories` |
| Categorias e formatos | `categories` |
| Criadores iniciais | `producers` |
| Produtos, preços, conteúdo | `seed` e `item()` (valores em centavos) |
| Cupom e comissão padrão | `initial()` |
| Busca e filtros | `filtered()`, `catalog()`, `resetFilters()` |
| Carrinho | `cartProducts()`, `totals()`, `add()`, `showCart()` |
| Descontos e divisão das comissões | `placeOrder()` |
| Biblioteca e downloads | `library()`, `downloadSample()`, `saveFile()` |
| Painéis e indicadores | `dashboard()`, `metrics()`, `overview()` |
| Cadastro de produto e produtor | `productForm()`, `producerForm()`, evento submit |
| Persistência local | `KEY`, `initial()`, `commit()` |
| Botões | evento click, atributos `data-act` e `data-id` |
| Exportação | `csv()` e `saveFile()` |

Use Ctrl+F no editor para localizar funções e seções numeradas. Comentários explicam as regras comerciais e propriedades importantes. Alguns componentes HTML gerados por JavaScript e regras CSS permanecem agrupados para preservar o funcionamento das strings de template. Nunca insira comentários dentro de JSON, atributos HTML ou strings de código sem revisar a sintaxe.

## Investigação de erros

Abra F12 > Console para identificar mensagem, arquivo e linha. Se um botão falhar, confira os atributos `data-act` e `data-id`. Se as alterações não aparecerem, confira a chave `moss-digital-prime-v1` na aba Application/Aplicativo. O estado salvo prevalece sobre os registros iniciais. Exporte o JSON antes de restaurar. Não apague dados reais de clientes. Se o navegador recusar gravação por limite de espaço, use materiais menores ou restaure somente a demonstração após backup. Teste todas as alterações no computador e no celular.

## Testes executados

Verificação de sintaxe pelo Node.js e teste automatizado no Chromium: catálogo com 12 itens, busca sem acento, favoritos, compra com três produtores, cupom e totais em centavos, distribuição de comissão, download de três formatos, cadastro de produto e produtor, exportação CSV, alteração de percentual sem modificar vendas antigas, criação de cupom e layout de 390 px sem rolagem horizontal. Não houve erro JavaScript nos fluxos testados. O ambiente bloqueou a navegação direta; o HTML foi carregado com armazenamento simulado. A persistência real entre sessões ainda requer verificação em navegador normal.

## Limitações e implantação comercial

Produtos, valores, vendas, perfis e repasses são fictícios. Os arquivos são amostras geradas localmente, não cursos, e-books ou produtos comerciais completos. O produtor pode editar texto de amostra, não enviar arquivos binários ou vídeos. A plataforma não possui autenticação, gateway de pagamento, proteção de arquivos nem banco de dados compartilhado. O código-fonte e as amostras ficam disponíveis no navegador; não são protegidos por autenticação real. Não use dados reais, CPF, cartão ou senhas. Abra apenas arquivos de origem confiável. Para uma operação comercial, implemente autenticação, autorização no servidor, armazenamento privado, validação e moderação de arquivos, links temporários de download, processamento de pagamentos, repasses, gestão de direitos, política de privacidade e rotinas de backup. Versão demonstrativa aprovada para publicação no catálogo da MOSS Digital.

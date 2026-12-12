# Manual da demonstração Feirão Brasil

## Abrir e testar

Abra `index.html` em um navegador atual. O HTML, o CSS, o JavaScript e as 101 fotos são arquivos estáticos; a vitrine funciona sem internet. Os links externos de fontes, licenças e WhatsApp precisam de conexão.

- Em celular e computador, confira a capa, os departamentos e as nove páginas de produtos.
- Teste a busca, os filtros de preço e conservação, a ordenação e os detalhes com os créditos das fotos.
- Use Tab para alcançar busca, filtros, cartões e botões; use Esc para fechar os detalhes e o carrinho.
- Favorite um item, adicione outro ao carrinho e recarregue a página para conferir a persistência local. Remova o item e confira o total.
- Teste o simulador e a preparação de mensagens com dados fictícios. A abertura do WhatsApp não envia a mensagem por si só.

## Personalizar para um cliente

- Edite textos, departamentos e a configuração de preços em `index.html`. Antes de fazer ofertas reais, substitua a fórmula de demonstração por valores, disponibilidade e condições comerciais confirmados.
- Troque o número `WA` em `index.html` pelo contato comercial com DDI e DDD, só com dígitos. Teste o destino e revise as mensagens.
- Substitua `img/fotos/hero.jpg` e os arquivos dos produtos pelas fotos autorizadas. Cada nome de arquivo de produto corresponde ao ID em minúsculas (por exemplo, `FB-1-1` usa `fb-1-1.jpg`). Atualize os nomes e créditos em `fotos.js` e ajuste `photoCredit` em `index.html` se a fonte deixar de ser o Wikimedia Commons.
- As imagens originais da demonstração são do Wikimedia Commons. Autor, fonte e licença estão em `fotos.js` e são exibidos na capa e nos detalhes. Preserve os créditos e as condições de licença das imagens reutilizadas.

## Publicar e entender os limites

Publique a pasta em uma hospedagem estática, mantendo os caminhos relativos. No repositório MOSS Digital, a página fica em [`/demos/feirao-brasil/`](https://mossdigital.com.br/demos/feirao-brasil/).

O carrinho, os favoritos e o tema usam `localStorage` no navegador. A demo não tem banco de dados, sincronização, estoque real ou cálculo de transportadora. O carrinho e o formulário apenas preparam mensagens; o cliente precisa enviá-las e o lojista precisa confirmá-las. Para registrar e gerenciar pedidos fora do WhatsApp, integre um serviço de e-mail comercial ou um backend com banco de dados e autenticação.

Não há cobrança nem confirmação automática de pagamento. Para cobrança real, use um gateway integrado a um backend com credenciais secretas no servidor e confirmação por webhook autenticado. Proteja acessos aos pedidos e dados pessoais; se usar Supabase, configure autenticação e políticas de segurança em nível de linha (RLS).

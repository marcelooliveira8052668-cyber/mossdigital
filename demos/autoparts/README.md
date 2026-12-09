# AutoParts — catálogo de autopeças e cotação

Projeto 189 da MOSS Digital. Demonstração responsiva de loja de autopeças, em HTML, CSS e JavaScript puros, sem bibliotecas. Identidade em azul elétrico, marinho e branco. A marca é fictícia.

## Executar
Abra `index.html` em um navegador moderno ou use Live Server no VS Code. Não há instalação de dependências. Catálogo, filtros e orçamento funcionam sem internet. As três fotografias de referência externas e o WhatsApp precisam de conexão. As fotos abriram na consulta web; o download no ambiente de desenvolvimento falhou por resolução DNS. Não há arquivos de fotos locais. O site apresenta desenhos técnicos e avisa quando uma foto não carrega. As fichas dos 24 produtos usam ilustrações SVG originais, não fotos específicas de SKUs.

## Manutenção
Localize os blocos numerados e comentários em português usando Ctrl+F. Algumas regras CSS e funções JavaScript estão agrupadas em uma linha ou bloco; não há comentário individual para todas as instruções.

| Alteração | Bloco |
|---|---|
| Paleta e dimensões | 02 PALETA, `:root` |
| Tipografia e acessibilidade | 03 BASE |
| Cabeçalho e busca | 04 e 12 |
| Seleção de veículo | 05, 13, 20, 24 |
| Banner | 06, 14 |
| Catálogo, estoque e preço | 21, array `raw` (centavos) |
| Categorias e filtros | 07, 08, 15, 25 |
| Ilustrações | 22, `artShapes` |
| Cotação | 26 e 27 |
| Botões e interações | 28 |
| Fotos e contingência | 16 e 29; CREDITOS-FOTOS.md |
| Layout móvel | 11 RESPONSIVIDADE |

## Base demonstrativa e cálculo
24 referências fictícias, seis categorias, oito combinações ilustrativas de marca/modelo/ano/motor (cinco marcas). Os códigos AP não são referências OEM. As associações a veículos são inventadas para demonstrar o filtro; não são afirmações de aplicação real. O sistema soma preços inteiros em centavos multiplicados por quantidades. Exemplo: 2 filtros de óleo fictícios a R$ 32,90 = R$ 65,80. A quantidade não pode ultrapassar o estoque de exemplo; itens sem estoque não podem ser adicionados. A cotação sinaliza quando um item anterior não consta na aplicação ilustrativa do novo veículo. Não inclui frete, tributos ou descontos. A cesta permanece apenas na memória desta sessão, sem persistência.

## Testes executados
Chromium via set_content com requisições HTTPS bloqueadas para simular indisponibilidade de fotos. Testados: 24 itens, paginação progressiva, Chevrolet Onix 2022 1.0 Turbo (5 referências fictícias), busca por código, detalhe, inclusão/quantidade/remoção e total, download TXT, URL de WhatsApp sem envio, filtros de categoria, estoque e preço, ordenação, busca vazia e restauração dos filtros. Em 1440 e 390 px não houve rolagem horizontal da página; filtros móveis abrem e fecham. Zero erros JavaScript observados nos fluxos testados. Não houve teste real de imagens dentro do site, de envio de mensagens nem de todos os navegadores.

## Limitações comerciais
Não é uma loja real: sem pagamento, pedido, estoque compartilhado, autenticação ou confirmação técnica de compatibilidade. Não use o catálogo para comprar ou instalar peças reais. Antes de vender, importe a base homologada do fornecedor (códigos OEM, marca, motorização, versão e demais especificações), fotos autorizadas dos produtos, preços e estoque reais. Implemente backend, logística e checkout conforme o escopo. O WhatsApp abre o contato da MOSS Digital para solicitar um site semelhante. O usuário decide se envia a mensagem. Não informe dados reais de clientes. Versão demonstrativa publicada conforme autorização de Marcelo. Na revisão final, três URLs de imagens responderam individualmente na consulta web, duas substituídas por miniaturas alternativas; download local bloqueado por DNS. Contingências de todas as três imagens e ausência de rolagem horizontal foram novamente testadas em Chromium a 1440 e 390 px, sem erros JavaScript. O carregamento remoto no domínio ainda não foi validado.

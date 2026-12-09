# AgroTerra — Casa do campo

Projeto 192 da MOSS Digital. Demonstração de loja agropecuária independente, em HTML, CSS e JavaScript puros, com 50 referências fictícias em cinco departamentos. Identidade visual em verde floresta, oliva, terra e areia. Paisagem e desenhos vetoriais originais, explicitamente identificados como ilustrações. Não é uma loja real.

## Executar
Abra `index.html` no navegador ou pelo Live Server do VS Code. Sem instalação de bibliotecas ou npm. Catálogo, filtros, cotação e exportação funcionam sem internet. Fotografias externas e WhatsApp exigem conexão. Três endereços de fotografias abriram individualmente pela consulta web, mas o download local falhou por DNS. Não foram incluídos arquivos fotográficos. Há contingências vetoriais e textuais. Consulte `CREDITOS-FOTOS.md`.

## Manutenção
Use Ctrl+F para localizar os 24 blocos numerados e comentários em português. Regras CSS e operações JavaScript estão agrupadas por bloco; não há comentário individual em todas as linhas.

| Alteração | Bloco |
|---|---|
| Paleta, fontes, foco | 02, `:root` |
| Barra de acessibilidade | 03, 11, 19 |
| Cabeçalho e busca | 04, 11 |
| Paisagem e apresentação | 05, 12 |
| Departamentos e filtros | 06, 07, 13, 20 |
| Catálogo, preços em centavos, estoque | 17, `data` |
| Ilustrações | 18, `shapes` |
| Cotação | 08, 14, 21 |
| Download e WhatsApp | 22 |
| Fotografias e créditos | 09, 15, 23 |
| Responsividade e preferências | 10, 19 |

## Catálogo e cotação
50 itens (10 ferramentas, 10 sementes, 10 rações e grãos, 10 itens de irrigação e 10 equipamentos). Valores e estoques inventados para exemplificar a interface. Busca sem distinguir acentos, código e nome; filtros de categoria, preço e disponibilidade; ordenação e carregamento progressivo. Cada linha tem preço inteiro em centavos, multiplicado pela quantidade inteira. Exemplo: 2 enxadas a R$ 59,90 = R$ 119,80. Quantidades respeitam o estoque fictício. Cotação fica na memória até fechar/recarregar a página; download TXT permite salvar o resumo. Não reserva estoque, não cria pedido, não cobra e não inclui tributos, frete ou entrega. WhatsApp abre mensagem para solicitar um site à MOSS Digital; o visitante decide enviar. Não informe dados pessoais.

## Acessibilidade
Idioma pt-BR, títulos e regiões semânticas, atalho ao conteúdo, controles nativos rotulados, foco visível, botões principais de 48 px, ampliação de 100% a 200%, contraste, espaçamento ampliado, restauração, zoom nativo permitido, estados aria-pressed e mensagens de status. Apenas preferências visuais tentam persistir no localStorage. Nenhuma função depende de áudio. Não há tradução automática em Libras. Ainda não possui auditoria completa WCAG, testes com leitores de tela reais ou avaliação por pessoas com deficiência.

## Testes realizados
Node: sintaxe JavaScript válida. Chromium via set_content (navegação direta bloqueada pelo ambiente), requisições HTTPS bloqueadas para testar contingências. Verificados: 50 referências, paginação de 12 para 24, seleção de sementes (10), estoque (9), preço máximo, busca por nome sem acento e código, ordenação, busca vazia e limpeza. Adição de itens, alteração de quantidade, limite de estoque, cálculo R$ 119,80 e R$ 186,60, download TXT com o total, endereço e mensagem WhatsApp simulados (sem envio), remoção e limpeza. Três contingências de fotos visíveis. Tab/Enter levou ao conteúdo principal. Em 1440, 390 e 320 px, página sem rolagem horizontal no modo padrão e com fonte a 200%, contraste e espaçamento simultâneos; corrigido o seletor de ordenação na revisão. Nenhum erro JavaScript nos fluxos testados. Não foram confirmados carregamento efetivo das fotos, persistência em origem publicada, envio WhatsApp, demais navegadores e leitores de tela reais.

## Implantação comercial
Substituir marca, ilustrações, dados, imagens, especificações, preços, estoque e contatos por informações autorizadas pelo lojista. Verificar regras aplicáveis aos produtos agropecuários com responsáveis técnicos. Não usar as fichas como indicação agronômica, nutricional ou veterinária. Integrar backend, estoque, privacidade, logística e checkout caso contratado. Publicação como demonstração funcional. Na revisão final, os três endereços de imagens abriram na consulta web, dois foram substituídos por miniaturas alternativas. O download local continua bloqueado por DNS. Repetidos em Chromium os testes de inclusão de item na cotação, carregamento progressivo, contingências das três fotos e ausência de rolagem horizontal a 1440, 390 e 320 px, incluindo ampliação de 200%, alto contraste e espaçamento. Nenhum erro JavaScript observado. Carregamento efetivo das fotos no domínio e auditoria integral de acessibilidade não confirmados.

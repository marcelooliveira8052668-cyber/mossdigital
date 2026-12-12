# Manual da Tintas Prime

## Abrir e testar

Abra `index.html` no navegador. No VS Code, o Live Server é opcional e permite atualizar a prévia automaticamente. A demo é estática: HTML, CSS, JavaScript e imagens WebP locais, sem instalação, API ou banco de dados. Os links da MOSS Digital exigem internet.

- Em celular e computador, confira a abertura, as fotos e o menu. Em tela estreita, abra o menu, escolha um destino e confirme que ele fecha; `Esc` fecha e devolve o foco ao botão.
- Navegue com `Tab`, `Shift+Tab` e `Enter`; confira a visibilidade do foco e a leitura nos temas claro e escuro.
- No catálogo, a lista começa com oito produtos. Os filtros mostram cinco de interior, um de exterior e dois de preparação.
- Em Inspiração, clique em uma cor para testá-la na parede ilustrada. No simulador, troque entre os cinco tons e confira o nome ativo.
- Na calculadora, teste 4,5 m × 2,8 m, duas demãos e 6 m²/L: a área é 12,6 m² e o resultado é 4,2 L. Teste uma medida vazia ou zero; o navegador deve impedir o cálculo.
- No formulário, use dados fictícios e clique em **Preparar mensagem**. Confira a prévia. O WhatsApp abre em uma ação separada e aponta para a MOSS Digital. Para testar a prévia, não é preciso enviar nada.

## Personalizar para uma loja

| O que mudar | Onde editar |
| --- | --- |
| Nome, textos, catálogo e preços | `index.html`. Revise o preço junto com o volume de cada embalagem, as indicações de uso e as categorias do filtro (`data-category`). |
| Fotos | Coloque as novas imagens em `assets/` e atualize `src`, `alt`, dimensões e legendas em `index.html`. Prefira WebP otimizado. Use fotos autorizadas e registre a licença. |
| Cores da marca e do simulador | Edite as variáveis em `estilos.css`. Para uma cor do simulador, alinhe o `data-color`, a amostra `--sample` e os links `data-preview` em `index.html`. A parede inicial é definida por `--wall` em `estilos.css`. |
| WhatsApp e Instagram | Atualize os links em `index.html` e o número e texto do orçamento em `site.js`. Use número com código do país e DDD, sem espaços ou sinais. Revise os avisos de destino junto com os links. |
| Rendimento de exemplo | Altere o valor inicial de `rendimento` em `index.html`. O cálculo em `site.js` multiplica largura × altura × demãos e divide pelo rendimento em m²/L por demão. |

O simulador é uma ilustração: monitor, luz e superfície alteram a percepção da cor. A calculadora não desconta portas ou janelas, não inclui perdas e não monta combinações de embalagens. Confirme o rendimento e a cobertura indicados pelo fabricante.

## Orçamento, pagamentos e publicação

A demonstração prepara texto no navegador e não registra ou envia pedidos. O WhatsApp só recebe a mensagem se o visitante enviar por lá. O site guarda localmente apenas a preferência de tema, quando o navegador permite. Não há carrinho, estoque, pagamento ou conexão com banco.

Para receber solicitações reais, configure o WhatsApp comercial da loja ou implemente um serviço de e-mail/backend que confirme o recebimento. Para guardar dados pessoais, defina autenticação, permissões e retenção; com Supabase, proteja as tabelas com RLS. Para cobrança online, use um gateway com chave secreta no servidor e confirme o pagamento por webhook validado antes de marcar o pedido como pago.

Esta pasta contém a versão de demonstração para o portfólio da MOSS Digital. Após aprovação de uma nova revisão, publique a pasta completa em um serviço estático HTTPS, mantendo `index.html`, `estilos.css`, `site.js`, `capa.svg` e `assets/` juntos. Abra o endereço publicado e repita os testes antes de divulgar.

## Créditos das fotografias

As fotografias foram obtidas no Pexels, convertidas e redimensionadas via CDN em WebP e armazenadas localmente. Elas ilustram ambientes e materiais e não retratam instalações, estoque, equipe ou projetos da marca fictícia. Uso conforme a [licença do Pexels](https://www.pexels.com/license/).

| Arquivo | Crédito e origem |
| --- | --- |
| `assets/sala-verde.webp` | [Lisett Kruusimäe — Red Couch Beside the Green Wall](https://www.pexels.com/photo/red-couch-beside-the-green-wall-13169774/) |
| `assets/canto-quente.webp` | [Ömer Gülen — Orange Wall behind Armchair in House](https://www.pexels.com/photo/orange-wall-behind-armchair-in-house-20036265/) |
| `assets/sala-neutra.webp` | [Lisa Anna — Living Room with Beige Walls](https://www.pexels.com/photo/living-room-with-beige-walls-19836805/) |
| `assets/sala-azul.webp` | [AJ Ahamad — A living room with a blue wall and a tv](https://www.pexels.com/photo/a-living-room-with-a-blue-wall-and-a-tv-28319154/) |
| `assets/latas-e-rolo.webp` | [cottonbro studio — A Paint Roller on the Paint Can](https://www.pexels.com/photo/a-paint-roller-on-the-paint-can-9222200/) |
| `assets/kit-pintura.webp` | [Blue Bird — Paint Roller And Brush On A Tray](https://www.pexels.com/photo/paint-roller-and-brush-on-a-tray-7217921/) |

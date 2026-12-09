# GuardaBox — guarda-móveis e self storage

Demonstração 185 da MOSS Digital. HTML, CSS e JavaScript puros em um arquivo. Identidade industrial em carvão, amarelo e prata. Cinco fotografias reais de referência do Wikimedia Commons, com licenças abertas e créditos na página. Plantas técnicas vetoriais próprias. Não representa instalação real.

## Como abrir

Abra `index.html` em navegador moderno ou use Live Server no VS Code. Não é necessário instalar Node, npm ou bibliotecas. O simulador funciona sem internet; os links de contato e as fotografias remotas exigem conexão. O ambiente de desenvolvimento não permitiu baixar os arquivos. As imagens usam os endereços originais, com alternativas visuais em caso de falha. Os cinco endereços de imagem foram abertos individualmente na revisão de publicação. O carregamento no domínio e a hospedagem local ainda não foram validados. Para reduzir dependência externa, recomenda-se hospedar cópias licenciadas localmente e atualizar os caminhos.

## Manutenção

Use Ctrl+F para localizar os blocos numerados e comentários em português.

| Alteração | Onde editar |
| --- | --- |
| Cores e cantos | CSS `:root` |
| Fontes e tamanhos | BASE, títulos e `.micro` |
| Cabeçalho e navegação | CABEÇALHO e NAVEGAÇÃO |
| Banner e fotografias | HERO e APRESENTAÇÃO |
| Layout mobile | RESPONSIVIDADE, regras `@media` |
| Dimensões e mensalidades | array `units` (metros, preços em centavos) |
| Objetos e volumes médios | array `objects` (m³) |
| Descontos por prazo | `discounts` |
| Margem e cálculo | `estimate()` (25% de margem opcional) |
| Mensagens, ocupação e total | `render()` |
| Resumo e WhatsApp | `summary()` e `render()` |
| Download | listener do botão `download` |
| Dúvidas e contato | FAQ e seção final |

## Como testar e solucionar falhas

1. Abra F12 e consulte Console e Rede se o conteúdo ou botões falharem.
2. Verifique se os IDs utilizados por `$()` correspondem aos elementos do HTML.
3. Teste a adição e remoção de objetos, volume extra, margem, prazo e seleção manual.
4. Confirme a desativação do orçamento quando o volume é inválido ou excede a unidade.
5. Teste o TXT e o destino do WhatsApp sem enviar mensagens automaticamente.
6. Confira a largura em desktop e celular e o funcionamento do menu.
7. Faça backup e revise o diff antes de publicar alterações.

## Cálculo

O volume estimado soma volumes médios multiplicados por quantidades e volume extra. A margem opcional multiplica a soma por 1,25. O box sugerido é o primeiro de capacidade nominal igual ou superior ao resultado, usando a ordem crescente de `units`. A estimativa total usa mensalidade em centavos multiplicada pelo prazo, menos o desconto fictício correspondente. Exemplo: Mini a R$ 199 por seis meses, desconto de 6%, total R$ 1.122,36.

O cálculo não considera a geometria de encaixe, altura de empilhamento, passagem pela porta, restrições de peso ou itens incompatíveis. Confirme medidas e condições com o operador do depósito. Não inclui seguro, transporte, caução ou demais taxas.

## Testes executados

Chromium automatizado, HTML carregado via `set_content`: quatro unidades, dez objetos, recomendação automática, desconto, seleção manual, entradas inválidas, volume excessivo, bloqueio de orçamento insuficiente, reset, download TXT, destino do WhatsApp, menu mobile e ausência de rolagem horizontal em 1440 e 390 px. Nenhum erro JavaScript detectado nesses fluxos. Não foram realizados testes em todos os navegadores ou no domínio publicado.

## Limitações comerciais

Marca, preços, tamanhos e descontos fictícios. O simulador é local, sem coleta de dados pessoais ou persistência. Não há disponibilidade real, reserva, contrato, pagamento ou envio automático de pedidos. O contato leva à MOSS Digital para solicitar adaptação do modelo. Uma implantação real exige dados e fotos autorizados do estabelecimento, regras de armazenagem e integração de disponibilidade, reserva, contrato e pagamento conforme o escopo. Versão demonstrativa aprovada para publicação por Marcelo.

## Fotografias
Consulte CREDITOS-FOTOS.md para autoria, fontes e licenças. Os endereços estão no banner e no objeto unitPhotos. As fotos não correspondem às dimensões específicas dos modelos; as plantas permanecem como referência técnica.

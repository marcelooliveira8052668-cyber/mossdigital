# MetalForma — Serralheria industrial e estruturas metálicas

Projeto 188 da MOSS Digital. Demonstração independente, HTML, CSS e JavaScript puros, em um único arquivo. Visual arquitetônico em azul-aço, cobre e concreto. A marca é fictícia.

## Executar

Abra `index.html` em navegador moderno ou use o Live Server do VS Code. Nenhuma instalação de bibliotecas, Node ou npm. O simulador funciona sem internet, mas as fotografias e o WhatsApp exigem conexão. Os cinco endereços das imagens foram abertos na fonte pelo navegador de pesquisa; o ambiente de desenvolvimento bloqueou o download e a rede do Chromium de testes. A página inclui esquemas vetoriais de contingência com aviso de foto indisponível. Confira as imagens no navegador normal antes de publicar. Para robustez, hospede cópias licenciadas no repositório, conservando créditos e licenças.

## Localização dos trechos para manutenção

Use Ctrl+F pelos números e nomes dos blocos, comentados em português.

| Alteração | Localização |
| --- | --- |
| Cores, tamanho e identidade | 02 PALETA, `:root` |
| Tipografia, botões e foco | 03 BASE |
| Cabeçalho e menu | 04 NAVEGAÇÃO e 11 CABEÇALHO |
| Banner e foto principal | 05 HERO e 12 HERO |
| Mosaico de projetos | 06 GALERIA, 18 CATÁLOGO e 21 GALERIA |
| Imagens e atribuições | 17 FOTOGRAFIAS e CREDITOS-FOTOS.md |
| Preço por unidade e acabamento | 19 TABELA COMERCIAL (`services`, `finishes`, `installFactor`, `motorCost`) |
| Lógica de cálculo | 23 ESTIMATIVA |
| Texto do orçamento | 24 RESUMO |
| Resultado e endereço de WhatsApp | 25 RENDERIZAÇÃO e `contact` |
| Botões, filtros e menu | 26 EVENTOS |
| Download de texto | 27 DOWNLOAD |
| Ajustes de tela pequena | 10 RESPONSIVIDADE |

## Cálculo demonstrativo

Portão: R$ 650/m²; grade: R$ 390/m²; corrimão: R$ 340/m linear. Acabamento básico fator 1, eletrostático 1,18, galvanização 1,28. Instalação fictícia: 18% sobre fabricação. Automação: R$ 1.200 por portão. Área total = largura × altura × quantidade; corrimão = comprimento × quantidade. Valores arredondados a centavos. Escadas e estruturas não têm cálculo automático de preço: o resumo registra medidas geométricas para avaliação profissional.

Exemplo: portão 3 × 2 m, quantidade 1, acabamento básico e sem montagem/automação = R$ 3.900,00. Duas unidades, pintura eletrostática, instalação e automação = R$ 13.260,72. Não são valores de mercado ou proposta comercial. Não calcula peso, perfil, espessura, resistência, carga, fixação ou segurança estrutural. Exige projeto e avaliação técnica conforme o serviço. Frete, impostos e materiais especiais não incluídos.

## Testes executados

Chromium automatizado, HTML carregado via set_content, imagens externas deliberadamente bloqueadas para testar contingência. Conferidos: 4 cards, filtros por categoria, seleção de serviço a partir da galeria, cálculo por área e metro linear, adicionais, quantidade, reset, bloqueio de dimensões inválidas, ausência de preço para estrutura, geração TXT, destino e texto do link WhatsApp sem envio, menu móvel, ausência de rolagem horizontal em 1440 e 390 px. Nenhum erro JavaScript na execução final de desktop. Não houve teste de entrega no WhatsApp nem carregamento de imagens no navegador da demo. Verifique também outros navegadores e carregamento no domínio antes de publicação.

## Limitações comerciais

Marca, preços, serviços e fluxo fictícios. Fotografias de terceiros não são portfólio de obras próprias. Sem backend, pagamento, reserva, envio automático, armazenamento de leads ou cálculo de engenharia. O botão de contato encaminha à MOSS para adaptar o site, não a uma serralheria real. Não informe dados pessoais no formulário. Para operação comercial, substituir marca, valores, fotos e contatos pelos dados autorizados do contratante e implementar o escopo real. Preservar as licenças das fotografias. Publicação demonstrativa autorizada por Marcelo, inclusive caso as fotografias externas não carreguem.


## Revisão de fotografias
Os cinco endereços anteriores falharam na nova consulta. Foram substituídos por quatro miniaturas em resoluções alternativas e um arquivo original. Os cinco novos endereços retornaram imagens na consulta web individual. A transferência de arquivos para o ambiente local permanece bloqueada; o carregamento no navegador da demonstração não foi confirmado. As alternativas vetoriais permanecem disponíveis. O carregamento das imagens externas no domínio não foi validado; recomenda-se hospedar cópias locais licenciadas futuramente.

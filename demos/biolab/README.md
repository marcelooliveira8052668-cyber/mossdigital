# BioLab — Ciência próxima de você

Projeto 194 da MOSS Digital. Modelo independente de laboratório de análises clínicas, em HTML, CSS e JavaScript puros. Marca fictícia, paleta azul clínico, verde tecnológico, menta e gelo. Não é um laboratório, não recebe pacientes nem realiza exames.

## Executar
Abra `index.html` em navegador moderno ou use o Live Server do VS Code. Não há dependências, npm ou backend. Catálogo, cotação, simulação de coleta, portal sintético e exportações funcionam offline. Fotografias e WhatsApp exigem internet. As três imagens foram abertas individualmente pela consulta web; a tentativa de baixar a primeira falhou por DNS. Não foram incluídos arquivos fotográficos locais. Alternativas vetoriais e textuais em caso de falha. Consulte `CREDITOS-FOTOS.md`.

## Manutenção
O código está organizado em 25 blocos numerados e comentados em português. Algumas regras e instruções estão agrupadas, não comentadas linha por linha.

| Alteração | Blocos |
|---|---|
| Cores, fontes e foco | 02, `:root` |
| Navegação e acessibilidade | 03, 09, 10, 19 |
| Apresentação e desenho científico | 04, 11 |
| Lista e cotação | 05, 12, 20, 21 |
| Formulários e resultados | 06, 13, 23, 24 |
| Orientações de preparo | 14 |
| Fotografias, créditos e contingência | 07, 15, 25 |
| Responsividade e alto contraste | 08 |
| Preços e nomes dos exames | 18, `groups` (centavos) |
| Downloads | 22 |

## Catálogo e cotação
50 nomes de exames em cinco categorias, dez por categoria. Códigos BL são fictícios. Preços inventados; não são referências de mercado nem indicação de exames. A seleção contém no máximo uma unidade de cada exame; preços inteiros em centavos. Exemplo: hemograma completo R$ 25,90 + glicose R$ 15,90 = R$ 41,80. Busca por nome e código, sem distinguir acentos; filtro por categoria; ordenação; carregamento progressivo. A seleção não é um pedido e é descartada ao recarregar. O TXT contém apenas informações de exemplo. Não há venda, pagamento ou disponibilidade real.

## Coleta e portal de resultados
Simulação com data hoje ou futura, horário e modalidade de exemplo, preferência de comunicação e opção de incluir cotação. Validação de campos, foco no primeiro erro e resumo local. A seleção de exames ou mudança dos campos invalida o resumo anterior. Nenhuma reserva real. O portal contém três exemplos fixos, selecionáveis sem login, com campos sintéticos de demonstração (não são medições, nem valores de referência). Os arquivos TXT identificam expressamente que não são laudos. Não há CPF, nome, telefone, credenciais, prontuário, diagnóstico ou interpretação. Não solicita dados de saúde. As orientações de preparo encaminham o visitante ao laboratório real; não estabelece protocolos de jejum ou suspensão de medicamentos.

## Acessibilidade
Idioma pt-BR, títulos, regiões semânticas, rótulos, textos alternativos, foco visível, atalho ao conteúdo, navegação por teclado, controles principais com altura mínima de 48 px, fonte-base de 100% a 200%, alto contraste, espaçamento ampliado e restauração. Zoom nativo permitido. Mensagens de status, erros associados aos campos e foco nos resumos. Preferência por atendimento escrito e solicitação simulada de intérprete de Libras, sem intérprete real. Apenas as preferências visuais tentam persistir no localStorage. Nenhuma etapa depende de som. Não é uma declaração de conformidade WCAG.

## Testes realizados
Sintaxe JavaScript validada pelo Node. Chromium via set_content, requisições HTTPS bloqueadas para testar contingência. Verificados: 50 exames, paginação para 20, filtros, busca por código e nome, ordenação, busca vazia, seleção e remoção/limpeza, total R$ 25,90 e R$ 41,80, download TXT, transferência da seleção, foco no primeiro erro de formulário vazio, resumo de coleta com preferência por Libras, download, invalidação do resumo, seleção vazia do portal, abertura e fechamento de exemplo, exportação de resultado sintético. Três alternativas de fotos visíveis. Tab/Enter levou ao conteúdo principal. Larguras 1440, 390 e 320 px: padrão e fonte-base a 200% + alto contraste + espaçamento, sem rolagem horizontal; zero erros JavaScript nos fluxos executados. Carregamento efetivo de fotos na página, persistência em domínio, leitores de tela reais e auditoria completa de acessibilidade ainda não verificados.

## Implantação comercial
Substituir dados, fotos, preços, instruções e contatos por informações autorizadas e revisadas pelo responsável técnico. Para uso real, exigir backend seguro, autenticação, autorização por paciente, gestão de consentimento e privacidade, integrações com sistemas laboratoriais e agenda, logs de acesso, validação clínica e revisão da legislação aplicável. O WhatsApp é exclusivamente comercial da MOSS Digital, para encomendar um site semelhante. Publicação da demonstração autorizada por Marcelo. As fotografias continuam externas, com contingências; o carregamento no domínio e a auditoria integral de acessibilidade ainda não foram confirmados.

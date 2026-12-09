# Memorial Serenidade — assistência familiar e memorial virtual

Projeto 193 da MOSS Digital. Demonstração independente em HTML, CSS e JavaScript puros, sem bibliotecas. Identidade editorial sóbria em verde profundo, sálvia, dourado e marfim. Marca fictícia, sem prestação de serviços funerários, plantão, seguros, contratos ou atendimento real.

## Executar
Abra `index.html` em navegador moderno ou com Live Server do VS Code. Não é necessário Node ou npm. Simulador, homenagem simbólica e exportações funcionam offline. Fotografias e links externos exigem conexão. As duas imagens abriram individualmente na consulta web; o download local da foto do jardim falhou por DNS. Não há arquivos fotográficos locais. O site oferece ilustrações próprias e texto de contingência. Consulte `CREDITOS-FOTOS.md`.

## Manutenção
Use Ctrl+F para localizar os 26 blocos numerados e comentados em português. Algumas regras CSS e instruções JavaScript estão agrupadas, não comentadas linha por linha.

| Alteração | Bloco |
|---|---|
| Paleta, tipografia, foco | 02, `:root` |
| Barra de acessibilidade | 03, 10, 18 |
| Hero e ilustração | 04, 11 |
| Serviços e orientação | 05, 12 |
| Planos e simulador | 06, 13, 19, 20 |
| Memorial | 07, 14, 22 |
| Atendimento e FAQ | 08, 15, 16, 23, 24 |
| Contraste e responsividade | 09 |
| Exportação TXT | 21 |
| Contingência de fotos | 25 |

## Cálculo de planos
Valores fictícios: Amparo R$ 39,90 para 1 pessoa; Presença R$ 69,90 para até 3; Legado R$ 109,90 para até 5. Adicional de R$ 12 por pessoa acima do número incluído. Quantidade inteira de 1 a 10. Mensalidade em centavos = preço-base + máximo(0, pessoas − incluídas) × 1200. O total de 12 mensalidades é a multiplicação por 12, sem reajuste ou desconto. Exemplo: Legado para 7 pessoas = R$ 133,90/mês e R$ 1.606,80 em 12 meses. A cotação não promete cobertura, aceitação, carência ou prestação de serviços. Não há pagamentos.

## Memorial e atendimento
Escolha de três frases originais prontas; até dez homenagens na sessão, com remoção individual, limpeza e exportação em TXT. Não solicita nome, foto, datas, mensagem livre ou dados reais. Não cria página pública. As homenagens e os resumos desaparecem ao recarregar. A solicitação escolhe assunto, forma de comunicação e período, com possibilidade de anexar uma cópia da cotação. Não envia mensagens, reserva serviço ou agenda. O WhatsApp no rodapé é exclusivamente o comercial da MOSS Digital. O visitante decide enviar ou não uma mensagem sobre a criação de site.

## Acessibilidade
HTML semântico em pt-BR, cabeçalhos, regiões, rótulos, textos alternativos, atalho para conteúdo, foco visível, controles principais com altura mínima de 48 px, ampliação do texto até 200%, alto contraste, espaçamento, restauração, zoom nativo permitido. Somente preferências visuais tentam persistir no localStorage. Erros vinculados ao campo, foco no primeiro erro do formulário e no título do resumo; regiões de status para resultado e homenagens. Opção de atendimento por escrito e preferência por intérprete de Libras, sem intérprete real. Nenhuma etapa exige áudio. Não é uma declaração de conformidade WCAG.

## Testes realizados
Node: sintaxe JavaScript válida. Chromium automatizado via set_content, com requisições HTTPS bloqueadas para testar contingências. Verificados: duas alternativas de imagem; atalho Tab/Enter para main; preço inicial R$ 69,90; Presença para cinco pessoas R$ 93,90 e 12 mensalidades R$ 1.126,80; bloqueio de zero e fração; restauração; escolha do Legado, adicionais e download TXT; transferência da cotação ao atendimento; foco em campo obrigatório e resumo; exportação de atendimento; invalidação após mudança; seleção de orientação imediata; duas homenagens, exportação, remoção, limite de dez, limpeza. Corrigido excesso de largura em 320 px. Testados 1440, 390 e 320 px no padrão e com texto 200%, alto contraste e espaçamento simultâneos, sem rolagem horizontal. Zero erros JavaScript nos fluxos executados. Não houve verificação de carregamento efetivo das fotos, persistência de preferências em domínio publicado, todos os navegadores, leitores de tela reais ou teste com usuários com deficiência. Capturas mostram ilustrações de contingência. Auditoria integral de acessibilidade pendente.

## Implantação comercial
Para uso real, substituir marca, informações, preços, condições, contatos e fotos por dados autorizados e revisados pela empresa. Confirmar disponibilidade de assistência e canais reais, regras aplicáveis, condições contratuais, proteção de dados e requisitos de acessibilidade com profissionais responsáveis. Memorial público exigiria consentimento, moderação, segurança e gestão de exclusão. Publicação como demonstração funcional. Na revisão final, os dois endereços de fotografias foram substituídos por miniaturas alternativas visualizadas individualmente na consulta web. O download local continua bloqueado por DNS. Repetidos em Chromium, com rede de fotos bloqueada, os testes de contingência, cálculo, quantidade inválida, download TXT, homenagem, transferência de cotação, formulário e foco no resumo. Larguras 320, 390 e 1440 px no padrão e a 200% com contraste e espaçamento, sem rolagem horizontal. Zero erros JavaScript. Carregamento das fotos no domínio e auditoria integral de acessibilidade ainda não confirmados.

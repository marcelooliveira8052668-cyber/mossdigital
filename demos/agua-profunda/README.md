# Água Profunda — Engenharia hídrica e poços tubulares

Projeto 191 da MOSS Digital. Site demonstrativo independente em HTML, CSS e JavaScript, sem bibliotecas. Marca fictícia; não representa empresa ou profissional real. Identidade em azul profundo, turquesa e areia, com corte esquemático original do subsolo e layout editorial.

## Executar

Abra `index.html` em navegador moderno ou utilize Live Server do VS Code. Não é necessário instalar Node ou npm. O simulador e o formulário de resumo funcionam sem conexão. As fotografias de referência e o link do WhatsApp precisam de internet. As duas imagens abriram individualmente pela consulta web, mas o download local falhou por DNS. A página apresenta alternativas vetoriais e textuais em caso de falha. Consulte `CREDITOS-FOTOS.md`.

## Manutenção

Use Ctrl+F para encontrar os blocos numerados e comentários em português. Algumas regras CSS e operações JavaScript estão agrupadas por bloco, não comentadas individualmente.

| Alteração | Localização |
|---|---|
| Paleta, tipografia, foco | 02, `:root` |
| Navegação e barra de acessibilidade | 03, 08 |
| Hero, desenho do subsolo | 04, 09 |
| Serviços e etapas | 05, 10, 11 |
| Calculadora e formulário | 06, 12, 13 |
| Layout mobile e contraste | 07 |
| Perguntas, fontes e contato | 14 |
| Preferências de acessibilidade | 16, `prefs`, `applyPrefs` |
| Validação e mensagens | 17, `numeric`, `error` |
| Consumo | 18, `calculate` |
| Seleção de serviço e transferência da demanda | 19 |
| Resumo e TXT | 20–21 |
| Contingência de fotos | 22 |

## Cálculo e limites

Consumo diário base = pessoas × litros por pessoa/dia + outros usos em litros/dia. Demanda diária planejada = consumo base × (1 + margem/100). Demanda mensal em m³ = demanda diária × dias de uso/1000. Exemplo: 4 × 150 L = 600 L/dia; margem de 10% = 660 L/dia; em 30 dias = 19,8 m³. Os valores iniciais são exemplos editáveis, não recomendações. O campo opcional de medição mensal permite comparação aritmética. Não dimensiona poço, profundidade, vazão, bomba, reservatório, custo ou viabilidade. A análise depende de profissionais habilitados, requisitos locais, condições hidrogeológicas e avaliação de qualidade da água.

## Acessibilidade

Idioma pt-BR, HTML semântico, títulos hierárquicos, atalho para conteúdo, foco visível, controles nativos e rótulos. Ampliação do texto de 100% a 200%, alto contraste, espaçamento ampliado, restauração de preferências, tentativa de persistência apenas das preferências no localStorage. Zoom nativo permitido. Erros vinculados ao campo, foco no primeiro inválido, resultado textual via região de status, foco no resumo e imagens com descrição. Atendimento por escrito e opção demonstrativa de solicitação de intérprete de Libras (não oferece tradução ou intérprete real). Não é uma declaração de conformidade WCAG. Testes com leitores de tela reais, usuários e auditoria integral ainda necessários.

## Testes executados

Node: sintaxe JavaScript válida. Chromium via set_content, rede HTTPS bloqueada intencionalmente: valores iniciais 660 L/dia e 19,8 m³/mês; alteração de outros usos; comparação com medição; bloqueio de valores inválidos e foco; restauração; transferência de demanda; seleção de serviço; formulário incompleto; geração de resumo com preferência por Libras; download TXT; ocultação do resumo após alteração; limpeza. Atalho Tab/Enter leva ao conteúdo principal. Larguras 1440, 390 e 320 px, padrão e 200% + contraste + espaçamento ampliado: sem rolagem horizontal. Zero erros JavaScript nos fluxos testados. Capturas mostram contingências; carregamento das fotos no site, persistência em origem publicada, leitores de tela reais e outros navegadores não foram verificados.

## Privacidade e implantação comercial

Não solicita nome, telefone ou endereço. O formulário não envia dados e não reserva visitas. Não há banco de dados, pagamento ou agenda compartilhada. O WhatsApp do rodapé leva à MOSS Digital para contratar um site semelhante. Para implantação, substituir informações, fotos e contatos por dados autorizados, verificar o escopo com responsável técnico, requisitos locais, acessibilidade, privacidade e integrar um canal seguro de atendimento. Publicação autorizada por Marcelo como demonstração funcional. Na revisão final, os dois endereços diretos de fotografia foram novamente abertos na consulta web. O download local continua bloqueado por DNS. Carregamento dentro da página publicada e auditoria completa de acessibilidade não confirmados.

# Ouvir Bem — centro auditivo acessível

Demonstração 190 da MOSS Digital, HTML, CSS e JavaScript puros, sem dependências. Identidade em ameixa, lavanda, menta e pérola. Não representa clínica real, não comercializa aparelhos, não realiza diagnóstico ou reserva.

## Executar
Abra index.html no navegador ou com Live Server no VS Code. O conteúdo e a simulação funcionam sem internet. As fotos remotas e o WhatsApp precisam de conexão. As três imagens foram vistas individualmente na consulta web; o download local falhou por DNS. Alternativas vetoriais e textuais são exibidas quando falham. A leitura em voz alta depende do suporte a síntese de voz do navegador e das vozes disponíveis, podendo depender de serviços do sistema. Não há reprodução automática.

## Acessibilidade
Referência de desenvolvimento: WCAG 2.2 (https://www.w3.org/TR/WCAG22/). Não é uma declaração de conformidade AA.
- Idioma pt-BR, títulos hierárquicos, regiões semânticas, rótulos explícitos e textos alternativos.
- Atalho para o conteúdo, foco visível, controles nativos e navegação por teclado. Não há menus que dependam do mouse.
- Aumento de texto de 100% a 200% (passos de 25%), contraste elevado, espaçamento ampliado, restauração e tentativa de persistência das preferências visuais no localStorage. Zoom nativo permitido. Nenhuma informação depende exclusivamente de cor ou som.
- Áreas interativas com altura mínima de 48 px nos controles principais; radio buttons associados a rótulos amplos. Layout sem cabeçalho fixo, sem flashes ou animações obrigatórias.
- Mensagens de estado via role=status e erros relacionados por aria-describedby e aria-invalid. Foco no primeiro erro e no título do resumo.
- Comparação textual por formatos, sem indicação clínica; solicitação fictícia com opção de mensagem escrita ou preferência por intérprete de Libras, sem intérprete ou tradução automática reais.
- Leitura opcional de breve apresentação; botão de parada e texto equivalente. Não substitui leitor de tela. Não há áudio necessário para completar tarefas.

## Manutenção
Ctrl+F para localizar os blocos numerados e comentários em português. Algumas regras CSS e operações estão agrupadas por bloco, não comentadas individualmente.

| Alteração | Bloco |
|---|---|
| Cores e alto contraste | 02, 03 (`:root` e `data-contrast`) |
| Barra de acessibilidade e cabeçalho | 04, 11 |
| Hero e fotografias | 05, 12, 13, 14, 27 |
| Serviços | 13 |
| Catálogo educativo e comparação | 14, 20–22 |
| Solicitação e validação | 15, 23–25 |
| Preferências visuais | 18, 19 |
| Leitura opcional | 16, 26 |
| Dúvidas e créditos | 17 e CREDITOS-FOTOS.md |
| Responsividade | 10 |

## Testes executados
Chromium automatizado, HTML carregado via set_content e requisições externas bloqueadas para testar contingências. Validado: Tab para o atalho e Enter com foco no main; 3 tipos e 2 resultados de comparação; mudança de seleção anunciada em texto; envio vazio com foco no primeiro campo e aria-invalid; seleção de serviço/data/hora e preferência por intérprete; geração de resumo e foco no título; download TXT e limpeza. Testes de layout em 1440, 390 e 320 px: normal e 200% com espaçamento ampliado e alto contraste simultaneamente; sem rolagem horizontal na página. Zero erros JavaScript nos fluxos executados. Sintaxe validada pelo Node.

Contrastes calculados para pares da paleta: texto principal/fundo 12,95:1; texto secundário/lavanda 6,85:1; ameixa/branco 10,55:1; ameixa/menta 7,99:1; amarelo/preto 17,20:1; borda/branco 4,46:1; foco verde/fundo 6,85:1. São verificações pontuais, não auditoria de todos os estados, controles e combinações.

Ainda não foram testados leitores de tela reais (NVDA, JAWS, VoiceOver ou TalkBack), reprodução efetiva da voz, persistência em origem publicada, carregamento das fotos dentro do site, zoom nativo de todos os navegadores ou avaliação por pessoas com deficiência. Antes de declarar conformidade WCAG, faça avaliação automatizada e manual completa e testes com usuários. Publicação como demonstração funcional. Na revisão final, as três fotografias foram novamente visualizadas individualmente na consulta web, sem download local. Repetidos em Chromium via set_content os testes de ampliação a 200%, alto contraste, espaçamento, larguras 320/390/1440 px, formulário com foco no erro e no resumo, comparador e inspeção da árvore de acessibilidade do formulário. Nenhum erro JavaScript observado. A navegação direta foi bloqueada pelo ambiente, portanto persistência em origem publicada, carregamento remoto no site e leitores de tela reais continuam não verificados.

## Limitações comerciais e privacidade
Não há nome, telefone, prontuário ou coleta de dados pessoais no formulário. O resumo é local e não envia informações. Os horários são exemplos e não confirmam disponibilidade; não há pagamentos, agenda real, servidor ou interpretação de Libras. Para versão comercial, use equipe e dados autorizados, valide informações clínicas com profissional habilitado, implemente agendamento seguro e políticas de privacidade, confirme disponibilidade de atendimento acessível e intérprete, e teste com usuários. O WhatsApp do rodapé é apenas para solicitar um site à MOSS Digital.

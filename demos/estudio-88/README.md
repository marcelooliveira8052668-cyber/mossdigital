# Estúdio 88 — Gravação e produção musical

Demonstração independente para a MOSS Digital, HTML, CSS e JavaScript puros, sem bibliotecas. Identidade visual em violeta, coral, grafite e creme, inspirada em discos e consoles de áudio. A marca, os valores e a disponibilidade são fictícios.

## Executar
Abra `index.html` em navegador atualizado ou use o Live Server do VS Code. A simulação funciona sem internet; fotografias e WhatsApp exigem conexão. As fotos remotas têm alternativas visuais em caso de falha. Não é necessário instalar npm.

## Manutenção
Localize os blocos numerados e comentários em português com Ctrl+F. As regras CSS e algumas operações JavaScript estão agrupadas por bloco, não comentadas individualmente.

| Alteração | Onde editar |
|---|---|
| Paleta e aparência | 02 IDENTIDADE, `:root` |
| Banner | 05 HERO e 12 APRESENTAÇÃO |
| Galeria | 07 ESPAÇOS e 14 GALERIA |
| Formulário e resumo | 08 RESERVA e 15 SIMULADOR |
| Fotos e licenças | 17 FOTOGRAFIAS e CREDITOS-FOTOS.md |
| Serviços e preços | 18 SERVIÇOS, arrays `services` e `extras` |
| Dados locais | 19, chave `moss-estudio88-sessions-v1` |
| Horários | 23, função `free` e lista `blocks` |
| Validação e cálculo | 24, função `estimate` |
| Interface e WhatsApp | 25, função `render` |
| Registro e cancelamento | 27 |
| Exportação | 28 |
| Mobile | 10 RESPONSIVIDADE |

## Cálculo e disponibilidade
O orçamento usa preço por hora em centavos multiplicado pela duração, somado aos opcionais de edição básica e finalização. Exemplo fictício: gravação vocal de duas horas (R$120/h), edição (R$90) e finalização (R$120) = R$450. O simulador representa uma única sala das 9h às 22h, com bloqueios demonstrativos 12h–13h e 17h–19h. A sessão não pode cruzar bloqueios ou sessões gravadas no navegador na mesma data. Os limites de participantes variam por serviço. Não há reserva real.

## Testes
Chromium via `set_content` com localStorage simulado e rede externa bloqueada de propósito. Foram validados: preço inicial R$240, total com adicionais R$450, bloqueio às 12h, download TXT, registro e conflito local, cancelamento, validação de participantes, troca para podcast, ausência de rolagem horizontal em 1440 e 390 px, abertura/fechamento do menu móvel e zero erros JavaScript nos fluxos executados. Sintaxe conferida pelo Node. Capturas feitas com as alternativas de imagem; carregamento efetivo das fotografias e persistência real entre sessões não foram validados.

## Limitações e implantação
Sem backend, pagamento, autenticação, agenda compartilhada, envio automático ou disponibilidade comercial. Não informe dados pessoais. Para produção, use dados reais autorizados, calendário compartilhado com controle concorrente no servidor, políticas de privacidade e integração de reserva e cobrança conforme escopo. O WhatsApp leva à MOSS Digital para contratar um site semelhante. Fotos licenciadas são referências de terceiros, não instalações da marca fictícia. Recomenda-se hospedar cópias licenciadas após obtenção dos arquivos, preservando créditos. Versão aprovada para publicação como demonstração. Os três endereços de fotografias foram abertos individualmente na consulta web, com dois corrigidos. O carregamento dentro da página e a persistência real ainda não foram validados; o download local foi bloqueado.

# Manual do Bar Íris

**Status:** versão revisada aprovada para publicação no site da MOSS Digital, em `/demos/bar/`. A capa para Instagram é uma peça separada.

## Abrir e testar

Abra `index.html` no navegador. No VS Code, também é possível abrir a pasta `demos/bar` e usar a extensão Live Server. O site usa HTML, CSS e JavaScript nativos, sem instalação, compilação ou servidor de aplicação. As fotos ficam em `img/`. As fontes Barlow Condensed e Space Grotesk vêm do Google Fonts; sem internet, o navegador usa as fontes alternativas.

- [ ] Abra em celular e computador. Confira se não há rolagem horizontal, se as fotos aparecem e se os textos permanecem legíveis.
- [ ] Use Tab para alcançar os links, Enter para abrir o menu móvel, Escape para fechá-lo e Enter ou Espaço para alternar as dúvidas.
- [ ] Navegue para a carta, a agenda, a galeria, a apresentação do bar e as reservas. Confira se as legendas da galeria correspondem às imagens.
- [ ] Teste o formulário com nome em branco, número acima de 20 e dados fictícios válidos. O WhatsApp deve abrir com o texto preenchido; feche a aba sem enviar.
- [ ] Confira se o rodapé leva aos créditos e se o botão de contato abre a conversa correta.

## Personalizar para um cliente

| O que trocar | Onde editar |
| --- | --- |
| Nome, título, descrição, seções e textos | `index.html`: edite também os metadados no `<head>` e a marca no rodapé. |
| Categorias, preços, agenda, endereço e horários | `index.html`: ajuste `#carta`, `#agenda`, `#duvidas` e `#contato` junto com a faixa da capa, para manter os dados coerentes. |
| Fotos e legendas | Substitua ou acrescente WebP em `img/`. Atualize os caminhos, textos alternativos, legendas e dimensões no `index.html`; confirme os direitos e ajuste `fotos.html`. |
| Cores e tipografia | `estilo.css`: comece pelas variáveis em `:root`; revise contraste e legibilidade após mudar a paleta. |
| WhatsApp e mensagem | Troque o número internacional e a mensagem inicial no link `#whatsapp` em `index.html`. O formulário usa o mesmo número. Ajuste o texto da simulação em `bar.js` e as referências à MOSS na área de contato. |

## Reservas, dados e pagamento

Nesta demo, o formulário só monta a mensagem no navegador. Não há `localStorage`, banco de dados, envio automático ou pagamento. O WhatsApp abre com o rascunho; somente o visitante pode enviá-lo. Nenhuma mesa está reservada até que o estabelecimento confirme a disponibilidade.

Para atender pedidos reais pelo WhatsApp, use o número comercial autorizado e defina como a equipe recebe, verifica e confirma cada solicitação. Para recebimento automático por e-mail ou armazenamento em banco, é necessário um serviço de envio ou uma API no servidor; esta demo não inclui esses recursos. Um banco com dados pessoais precisa de autenticação, permissões restritas e, quando houver Supabase, políticas de segurança em nível de linha (RLS) para que somente usuários autorizados leiam e atualizem as reservas.

Se o cliente quiser cobrar antecipadamente, integre um gateway com chave secreta no servidor. Confirme a cobrança por webhook com assinatura validada e trate notificações repetidas antes de mudar o status da reserva. O botão do WhatsApp não cobra nem aprova pagamentos.

## Publicar

Depois de aprovada, envie a pasta inteira a uma hospedagem estática, mantendo os caminhos relativos. Para atualizar a rota da MOSS, use `/demos/bar/` e revise as entradas da página principal e do catálogo. Para um cliente real, valide marca, fotos, contatos e preços, retire os avisos fictícios e revise a regra `noindex` antes de habilitar indexação. Repita o checklist no endereço final.

As fotos atuais são do Pexels, usadas como referências de pista, coquetelaria e ambiente. Consulte [fontes e licença](fotos.html).

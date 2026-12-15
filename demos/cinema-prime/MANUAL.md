# Manual do comprador — Cinema Prime

## Abrir e testar

Abra `index.html` diretamente num navegador moderno com JavaScript habilitado ou sirva a pasta com uma extensão de servidor local do VS Code. Mantenha juntos `config.js`, `api.js`, `app.js` e a pasta `imagens/` ao lado de `index.html`. O site não precisa de instalação nem de bibliotecas externas; no modo demonstração também não precisa de internet/chaves. As fotos são arquivos WebP locais. Links para a MOSS Digital e para as fontes das fotografias precisam de internet. **Evolução v2:** carrossel de banners no topo, faixa rolante de cartazes, favoritos, ordenação, cupom `PRIME10`, poltronas preferenciais e camada de dados pronta para plugar no banco do cliente — ver `EVOLUCAO.md` e `INTEGRACAO-BANCO.md`.

## Checklist

- No computador e no celular, troque os três destaques e verifique se **Escolher sessão** abre o mesmo título mostrado no banner.
- Busque um título sem acentos, combine os filtros de gênero e classificação, confira a mensagem de nenhum resultado e use **Ver mais filmes**.
- Mude data, horário e tipo de ingresso; confirme a atualização do subtotal e que lugares ocupados não podem ser marcados. Trocar de sessão deve limpar a seleção anterior.
- Adicione ingressos e um item da bomboniere; abra a sacola, confira o total e remova um item. Execute **Simular compra** e confira a identificação do comprovante e a visualização de impressão.
- Use `Tab`, `Enter`, `Espaço` e `Esc` para percorrer os controles e abrir ou fechar os diálogos. Confira o tema claro e o escuro, as âncoras do menu e o carregamento das imagens sem rolagem horizontal.

## Personalizar para um cliente

| O que trocar | Onde editar |
| --- | --- |
| Marca, chamadas, informações e contato | HTML em `index.html`: `<title>`, descrição, cabeçalho, seção `#sobre` e rodapé. O link atual leva à MOSS Digital; substitua ou inclua o contato público do cliente. |
| Programação | No modo demo, a lista `DEMO_ENTRIES` em `api.js` (título, gênero, duração, classificação, sinopse e, opcionalmente, foto). Com banco ligado, direto nas tabelas — ver `INTEGRACAO-BANCO.md`. Os 3 primeiros filmes da ordem aparecem no carrossel do topo. |
| Fotografias | Coloque arquivos otimizados em `imagens/`. O `photo_slug` aponta para `imagens/<slug>.webp` (sem `.webp`); os banners do carrossel são `orion_banner.webp`, `aurora_banner.webp` e `meia_noite_banner.webp`. Nas seções de bomboniere e sobre, atualize também o texto alternativo e a legenda. Use fotos horizontais no banner e verticais nos cartazes; verifique o recorte no celular. Atualize `creditos.html` ao trocar imagens. |
| Preços, datas e horários | Ingressos no seletor `#ticket` em `index.html` (inteira/meia/clube); lanches em `DEMO_SNACKS` (`api.js`) ou na tabela `snacks`; salas/formatos em `SESSION_TYPES` (`api.js`) ou na tabela `sessions`; datas são os próximos 7 dias gerados em `app.js`. |
| Banco de dados | Edite **somente `config.js`**: `mode` (`demo`/`api`/`supabase`), `apiBaseUrl` ou `supabaseUrl` + anon key. SQL pronto em `banco-de-dados.sql`; passo a passo em `INTEGRACAO-BANCO.md`. Nunca coloque segredos no site. |

Use somente imagens próprias ou licenciadas. Os links individuais, fotógrafos e a licença estão em [Créditos das imagens](creditos.html). Fotos de banco ilustram o segmento; não as apresente como fotos da equipe, das instalações ou dos produtos do cliente.

## Pedidos, reservas e pagamentos

A sacola, os favoritos e a preferência de tema ficam salvos neste aparelho (`localStorage`, quando permitido); as poltronas marcadas no mapa só entram na sacola ao clicar em “Adicionar ingressos”. Os lugares indisponíveis são simulados no modo demo, não sincronizam entre visitantes e não reservam assentos. Com banco ligado (`config.js`), o pedido é gravado pela camada de dados (`api.js`) e o comprovante mostra o código retornado; se a gravação falhar, os itens são mantidos na sacola. A última etapa continua sendo uma simulação — sem cobrança, envio ou emissão de ingresso real — até o cliente integrar servidor e gateway (checklist em `INTEGRACAO-BANCO.md`).

Para pedidos reais, conecte um canal confirmado de atendimento (WhatsApp ou e-mail) ou envie o pedido a um servidor. Um link para WhatsApp com mensagem pronta abre a conversa; o visitante ainda precisa enviar a mensagem. Para reservas de poltronas, o servidor deve registrar e validar a disponibilidade de cada lugar por sessão, inclusive quando duas pessoas tentam escolher o mesmo lugar.

Para cobrança real, integre um gateway por meio de um servidor: mantenha a chave secreta fora do site, calcule os valores no servidor e confirme a cobrança por webhook autenticado, tratando notificações repetidas. Se usar um banco com dados pessoais, configure autenticação e controle de acesso por usuário e função. Em Supabase, habilite RLS e restrinja o acesso a pedidos, reservas e perfis; nunca exponha a chave de serviço no frontend. A presente versão não inclui servidor, banco nem gateway.

## Publicar

Depois da aprovação, envie `index.html`, `creditos.html`, `capa.svg`, `config.js`, `api.js`, `app.js`, `manifest.webmanifest` e `imagens/` ao diretório escolhido da hospedagem estática com HTTPS. Preserve os caminhos relativos e teste a URL final, inclusive o link do card quando houver. Antes de usar para vendas, ligue o banco (`config.js`), valide o fluxo real integrado no servidor e ajuste os avisos conforme o que o sistema de fato confirma.

**Status desta edição (Evolução v2):** carrossel de banners no topo, faixa rolante de cartazes e camada de dados pronta para o banco do cliente. A bilheteria segue em modo demonstrativo até a integração real.

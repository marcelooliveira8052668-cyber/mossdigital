# Manual do comprador — Cinema Prime

## Abrir e testar

Abra `index.html` diretamente num navegador moderno com JavaScript habilitado ou sirva a pasta com uma extensão de servidor local do VS Code. Mantenha a pasta `imagens/` ao lado de `index.html`. O site não precisa de instalação, bibliotecas externas nem chaves de API. As fotos são arquivos WebP locais. Links para a MOSS Digital e para as fontes das fotografias precisam de internet.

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
| Programação | Lista `entries` em `index.html`: título, gênero, duração, classificação, sinopse e, opcionalmente, foto. A lista `highlights` seleciona quais títulos aparecem no banner. |
| Fotografias | Coloque arquivos otimizados em `imagens/`. Ajuste os nomes em `entries` e `highlights` (sem `.webp`) e o `src` inicial de `#hero-art`. Nas seções de bomboniere e sobre, atualize também o texto alternativo e a legenda. Use fotos horizontais no banner e verticais nos cartazes; verifique o recorte no celular. Atualize `creditos.html` ao trocar imagens. |
| Preços, datas e horários | Atualize as opções do seletor `#ticket` (valor, texto mostrado e `data-type` para o comprovante), a lista `snacks`, os horários de `#time` e o laço que gera as datas, todos em `index.html`. |

Use somente imagens próprias ou licenciadas. Os links individuais, fotógrafos e a licença estão em [Créditos das imagens](creditos.html). Fotos de banco ilustram o segmento; não as apresente como fotos da equipe, das instalações ou dos produtos do cliente.

## Pedidos, reservas e pagamentos

A sacola e as poltronas selecionadas ficam somente na memória da página: recarregar ou fechar a aba apaga a seleção. Apenas a preferência de tema é salva no `localStorage`, quando permitido pelo navegador. Os lugares indisponíveis são simulados, não sincronizam entre visitantes e não reservam assentos. A última etapa gera um comprovante de demonstração, sem transação, envio ou emissão de ingresso real.

Para pedidos reais, conecte um canal confirmado de atendimento (WhatsApp ou e-mail) ou envie o pedido a um servidor. Um link para WhatsApp com mensagem pronta abre a conversa; o visitante ainda precisa enviar a mensagem. Para reservas de poltronas, o servidor deve registrar e validar a disponibilidade de cada lugar por sessão, inclusive quando duas pessoas tentam escolher o mesmo lugar.

Para cobrança real, integre um gateway por meio de um servidor: mantenha a chave secreta fora do site, calcule os valores no servidor e confirme a cobrança por webhook autenticado, tratando notificações repetidas. Se usar um banco com dados pessoais, configure autenticação e controle de acesso por usuário e função. Em Supabase, habilite RLS e restrinja o acesso a pedidos, reservas e perfis; nunca exponha a chave de serviço no frontend. A presente versão não inclui servidor, banco nem gateway.

## Publicar

Depois da aprovação, envie `index.html`, `creditos.html`, `capa.svg` e `imagens/` ao diretório escolhido da hospedagem estática com HTTPS. Preserve os caminhos relativos e teste a URL final, inclusive o link do card quando houver. Antes de usar para vendas, valide o fluxo real integrado e ajuste os avisos conforme o que o sistema de fato confirma.

**Status desta edição:** atualização aprovada para publicação no catálogo da MOSS Digital. A bilheteria segue em modo demonstrativo.

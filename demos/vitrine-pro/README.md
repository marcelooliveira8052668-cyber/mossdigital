# Vitrine Pro — Guia de manutenção

Marketplace demonstrativo da MOSS Digital, com três perfis locais: comprador, lojista e administrador.

## Abrir o projeto

Abra index.html em um navegador moderno ou utilize um servidor estático local (por exemplo, Live Server no VS Code). Não há dependências externas, npm ou processo de compilação. O arquivo capa.svg é apenas a imagem de divulgação no catálogo.

## Personalizar

| Alteração | Procure em index.html |
| --- | --- |
| Identidade visual | CSS :root: --orange, --bg, --paper, --ink, --gold, --radius |
| Layout para celulares | Regras @media |
| Título e descrição | head e função hero |
| Ícones e desenhos | icons, art e artSVG |
| Categorias | categories |
| Lojas iniciais | shops |
| Produtos, preços e estoques iniciais | seedProducts e item |
| Comissão e cupom iniciais | initial |
| Descontos, frete e carrinho | totals, cartLines, add, summary e showCart |
| Checkout de teste | checkout e placeOrder |
| Pedidos e indicadores | buyerOrders, metrics, manageOrders e overview |
| Formulários de lojista | productForm e shopForm |
| Botões e formulários | listeners de click, submit e change |
| Persistência | KEY e commit |

As listas iniciais alimentam o estado padrão. Se houver dados previamente salvos no navegador, eles prevalecem até restaurar a demonstração. Exporte o JSON antes de restaurar para preservar uma cópia dos dados locais.

## Diagnosticar erros

Abra F12 e consulte Console e Rede. Os comentários MOSS explicam os blocos da lógica; procure a função mencionada na mensagem de erro. Se uma ação falhar, confira data-act, data-id, IDs e o manipulador correspondente. Em caso de falha de armazenamento, verifique a permissão e a cota do localStorage. A chave desta demo é moss-vitrine-pro-v1. Fotos são limitadas a 500 KB por arquivo; a capacidade total de armazenamento depende do navegador.

## Conferência funcional

Teste busca e filtros, cadastro de produto e loja, carrinho com dois vendedores, cupom VITRINE10, checkout simulado, redução de estoque, pedidos, comissões e exportação CSV/JSON. Repita em largura de celular. Use apenas dados fictícios.

## Limites e evolução comercial

Os perfis não são autenticação real. Não há pagamentos reais, divisão de valores entre contas, entrega de pedidos, banco de dados compartilhado nem sincronização entre dispositivos. Para operar um marketplace comercial, implemente backend, autenticação, autorização por vendedor, persistência segura, gateway com divisão de pagamentos, logística, políticas comerciais e proteção de dados.

## Revisão do código

A revisão inicial de manutenção adicionou comentários em português, expandiu as declarações CSS e preservou os blocos executáveis existentes. O JavaScript ainda possui algumas funções longas em uma única linha; elas estão documentadas por bloco, e a expansão de cada instrução requer revisão sintática e testes de regressão.

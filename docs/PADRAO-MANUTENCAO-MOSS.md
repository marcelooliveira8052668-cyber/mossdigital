# Padrão de desenvolvimento e manutenção — MOSS Digital

Este guia define o padrão para novos projetos e para a revisão gradual do catálogo existente. A documentação não representa uma revisão concluída de todas as demonstrações.

## 1. Como organizar e comentar o código

- HTML: identificar a finalidade das seções, atributos essenciais, formulários, imagens, links e elementos que o JavaScript utiliza.
- CSS: explicar as variáveis de identidade visual, as propriedades relevantes, os componentes e os pontos de adaptação para celulares.
- JavaScript: explicar as entradas, saídas, validações, regras comerciais, funções, eventos e armazenamento. Comentar cada instrução relevante em português, quando a sintaxe permitir.
- Indentar o código e evitar compactação. Manter literais, expressões regulares, URLs, JSON e textos de templates intactos.
- Não escrever comentários dentro de JSON, atributos HTML, strings ou outros locais que não aceitam comentários.
- Preferir comentários que expliquem o propósito e os cuidados de manutenção. Não incluir senhas, tokens privados ou dados de clientes.
- Cada nova demonstração deve ter README com instalação, personalização, limitações, dependências, testes e pontos de integração.

## 2. Onde procurar problemas na página principal

| Problema | Arquivo ou ponto de entrada |
| --- | --- |
| Texto, oferta, menu, logo ou link incorreto | `index.html`: cabeçalho, vitrine ou contato |
| Novo modelo não aparece | `index.html`: article.demo-card, categoria e endereço da demo |
| Capa não carrega | `src` do img no card; confira se o arquivo existe e se o nome respeita maiúsculas/minúsculas |
| Busca ou filtro não funciona | `assets/js/moss-carrossel.js`: funções norm e apply |
| Contador incorreto | `index.html`: #count; função apply no script do carrossel |
| Carrossel lento ou parado | `assets/js/moss-carrossel.js`: schedule, setPlaying e move |
| Modo dia/noite não funciona | `assets/js/moss-tema.js`: atualizarInterface, evento de clique; CSS do tema |
| Fonte, cor ou disposição da página principal | `assets/css/moss-unificada.css` e as folhas complementares carregadas no head |
| Depoimentos | `index.html`: seção #depoimentos, CSS isolado e script dos controles |

O HTML contém comentários identificados por MOSS MANUTENÇÃO. Os scripts revisados contêm comentários MOSS em português. Utilize Ctrl+F no editor para localizar funções, classes ou IDs.

## 3. Investigação de erros no navegador

1. Faça uma cópia ou crie uma branch antes de alterar arquivos.
2. Abra a página no navegador e pressione F12 (Ferramentas do desenvolvedor).
3. Na aba Console, reproduza o erro e confira o arquivo e a linha informados.
4. Na aba Rede/Network, confira se arquivos HTML, CSS, JS e imagens carregaram, especialmente se houver HTTP 404.
5. Em Elementos/Elements, inspecione classes, IDs e estilos aplicados.
6. Na aba Application/Aplicativo, examine a chave do localStorage da demonstração, quando existente. Não apague dados reais do cliente sem backup e autorização.
7. Corrija uma causa por vez, teste novamente no desktop e celular, confira o console, os formulários e os fluxos principais.
8. Revise o diff do Git e publique somente após aprovação. O commit no GitHub não significa que o Pages já terminou a implantação.

## 4. Limites das demonstrações

Dados fictícios, armazenamento local e perfis simulados não substituem autenticação, autorização no servidor, banco de dados compartilhado, proteção de dados ou integrações de pagamento reais. Não use uma demonstração para armazenar dados pessoais de clientes.

## 5. Registro da primeira revisão

- `index.html`: comentários de manutenção do catálogo e dos principais pontos de personalização.
- `assets/js/moss-carrossel.js`: comentários por instrução relevante.
- `assets/js/moss-tema.js`: comentários por instrução relevante.
- `demos/vitrine-pro/index.html`: CSS expandido e comentado, HTML e blocos JavaScript explicados.
- `demos/vitrine-pro/README.md`: documentação específica do marketplace.

As demais demonstrações permanecem na fila de revisão. Esta etapa não muda os 181 cards nem adiciona funcionalidades.

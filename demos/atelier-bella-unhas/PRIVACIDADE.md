# Política de privacidade — Ateliê Bella Unhas + JB Nail Studio

> Versão de prévia local. Antes da publicação comercial, o estabelecimento deve revisar este texto com seus dados de contato reais.

## O que este sistema é

- Um site público (vitrine) e uma agenda administrativa que funcionam **no próprio aparelho**, com HTML, CSS e JavaScript puros.
- **Não há servidor de banco de dados, conta de usuária, login remoto nem sincronização automática.** Os dados da agenda ficam no armazenamento local do navegador (**localStorage**, chave `jb-agenda-simples-v1`) do aparelho da profissional.

## Site público (para a cliente)

- O formulário de solicitação de agendamento **não envia dados a nenhum servidor deste site**. Ao enviar, ele apenas monta uma mensagem de WhatsApp para o número comercial configurado pelo estabelecimento — o envio acontece no aplicativo de mensagens da própria visitante.
- A solicitação **não reserva horário automaticamente**: a disponibilidade é confirmada pela profissional.
- Não crie formulários pedindo senhas, dados bancários ou de cartão. Não compartilhe informações sensíveis no campo de observações.

## Área administrativa (para a profissional)

- Clientes, agendamentos, serviços, receitas, despesas e configurações são gravados **somente neste navegador/aparelho**.
- O PIN opcional é um **bloqueio básico da tela**: guarda-se um verificador com sal (hash), nunca o PIN em texto puro. Não é autenticação de servidor nem criptografia dos dados — quem tem acesso ao aparelho desbloqueado vê a agenda.
- **Backups (JSON) contêm dados pessoais das clientes.** Guarde-os em local privado e protegido (dispositivo próprio, pasta protegida ou nuvem pessoal com senha), nunca compartilhe por canais públicos e apague cópias desnecessárias.
- Exportações CSV do financeiro também contêm nomes e telefones quando geradas a partir dos agendamentos: mesmo cuidado.

## Direitos e controles das titulares

- A cliente pode pedir à profissional acesso, correção ou exclusão dos seus dados cadastrais. Como os dados estão no aparelho do estabelecimento, a exclusão é feita diretamente na agenda (aba Clientes) e confirmada com um novo backup.
- Limpar os dados do navegador pode apagar a cópia local da agenda. Por isso, a profissional deve manter backups atualizados (lembrete semanal no Painel) e guardá-los fora do aparelho.

## Cookies e rastreamento

- Esta versão **não usa cookies de rastreamento nem analytics**. O Service Worker (PWA) guarda apenas os arquivos do próprio aplicativo em cache para funcionar offline; ele não coleta dados pessoais.

## Responsável pelo tratamento

- Os dados pessoais são tratados pelo próprio estabelecimento usuário desta agenda, no seu aparelho. Dúvidas sobre seus dados: fale diretamente com o estabelecimento pelos canais publicados na página (telefone/WhatsApp/Instagram configurados).

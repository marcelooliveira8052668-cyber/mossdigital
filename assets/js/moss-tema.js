/* Alternância Dia/Noite da página inicial MOSS Digital. Não altera as demonstrações. */
(() => {
  'use strict';
  // MOSS: Elemento raiz que recebe o atributo data-tema.
  const raiz = document.documentElement;
  // MOSS: Localiza o botão de alternância no cabeçalho.
  const botao = document.getElementById('moss-tema-botao');
  // MOSS: Encerra se o botão não estiver presente.
  if (!botao) return;

  // MOSS: Referência ao ícone de sol ou lua.
  const icone = botao.querySelector('.moss-tema-icone');
  // MOSS: Referência ao texto que indica a próxima ação.
  const nome = botao.querySelector('.moss-tema-texto');
  // MOSS: Metadado que controla a cor da interface do navegador.
  const corNavegador = document.querySelector('meta[name="theme-color"]');

  // MOSS: Sincroniza texto, ícone e acessibilidade com o tema atual.
  function atualizarInterface() {
    // MOSS: Verifica se o modo dia está ativo.
    const dia = raiz.dataset.tema === 'dia';
    // O botão indica para qual modo o visitante mudará ao clicar.
    // MOSS: O texto informa o modo para o qual o botão alternará.
    const texto = dia ? 'Noite' : 'Dia';
    // MOSS: Descrição da próxima ação para acessibilidade.
    const acao = dia ? 'Ativar modo noite' : 'Ativar modo dia';
    // MOSS: Altera o ícone do botão.
    icone.textContent = dia ? '☾' : '☀';
    // MOSS: Altera o texto visível.
    nome.textContent = texto;
    // MOSS: Atualiza a descrição lida por tecnologias assistivas.
    botao.setAttribute('aria-label', acao);
    // MOSS: Atualiza a dica exibida no ponteiro.
    botao.title = acao;
    // MOSS: Ajusta a cor da interface do navegador, se o metadado existir.
    if (corNavegador) corNavegador.content = dia ? '#fff9ef' : '#0b1f4d';
  }

  // MOSS: Executa a troca quando o usuário clica.
  botao.addEventListener('click', () => {
    // MOSS: Escolhe o tema oposto ao atual.
    const proximo = raiz.dataset.tema === 'dia' ? 'noite' : 'dia';
    // MOSS: Aplica o atributo que aciona as regras CSS.
    raiz.dataset.tema = proximo;
    // MOSS: Tenta salvar a preferência do visitante.
    try {
      // MOSS: Guarda o tema localmente para visitas posteriores.
      localStorage.setItem('moss:tema', proximo);
    } catch (_) {
      // Em navegadores restritos, a troca continua funcionando nesta página.
    }
    // MOSS: Atualiza os controles após a troca.
    atualizarInterface();
  });

  // MOSS: Sincroniza os controles com o tema inicial.
  atualizarInterface();
})();

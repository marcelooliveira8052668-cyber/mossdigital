const menuBotao = document.querySelector('.menu-botao');
const menu = document.querySelector('#menu');
const topo = document.querySelector('.topo');
const telaPequena = window.matchMedia('(max-width: 48rem)');

function fecharMenu() {
  menuBotao.setAttribute('aria-expanded', 'false');
}

topo.classList.add('com-menu');
menuBotao.addEventListener('click', () => {
  const aberto = menuBotao.getAttribute('aria-expanded') === 'true';
  menuBotao.setAttribute('aria-expanded', String(!aberto));
});

menu.addEventListener('click', (evento) => {
  const link = evento.target.closest('a');
  if (!link || !telaPequena.matches) return;
  fecharMenu();
  const destino = document.querySelector(link.hash);
  destino.setAttribute('tabindex', '-1');
  destino.focus({ preventScroll: true });
});

topo.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape' || menuBotao.getAttribute('aria-expanded') !== 'true') return;
  fecharMenu();
  menuBotao.focus();
});

telaPequena.addEventListener('change', fecharMenu);

const formulario = document.querySelector('#formReserva');
const campoNome = formulario.elements.nome;
campoNome.addEventListener('input', () => campoNome.setCustomValidity(''));

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const dados = new FormData(formulario);
  const nome = dados.get('nome').trim();
  if (!nome) {
    campoNome.setCustomValidity('Informe um nome de exemplo.');
    campoNome.reportValidity();
    return;
  }

  const data = dados.get('data').split('-').reverse().join('/');
  const mensagem = [
    'Olá! Estou testando a demonstração do Bar Íris da MOSS Digital.',
    'Esta mensagem é um exemplo, não um pedido de reserva real.',
    `Nome: ${nome}`,
    `Data: ${data || 'a definir'}`,
    `Pessoas: ${dados.get('pessoas') || 'a definir'}`,
    `Observações: ${dados.get('detalhes').trim() || '—'}`,
  ].join('\n');
  const whatsapp = new URL(document.querySelector('#whatsapp').href);
  whatsapp.searchParams.set('text', mensagem);
  window.open(whatsapp.href, '_blank', 'noopener');
});

formulario.hidden = false;

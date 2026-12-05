const descriptions = {
  cabecalho: 'Fica no topo e reúne sua marca e os links para as principais seções do site.',
  destaque: 'É a primeira seção de conteúdo. Apresenta sua mensagem principal e indica o próximo passo.',
  sobre: 'Apresenta a marca, a equipe ou a história por trás do site.',
  servicos: 'Organiza o que você oferece em blocos para o visitante entender e comparar as opções.',
  galeria: 'Mostra fotos, trabalhos ou produtos para que o visitante possa conhecê-los visualmente.',
  depoimentos: 'Reúne relatos de clientes para mostrar como foi a experiência de outras pessoas.',
  contato: 'Facilita uma conversa com a marca. Pode reunir WhatsApp, e-mail ou um formulário.',
  rodape: 'Fecha a página com informações complementares, como redes sociais e política de privacidade.',
};

const moduleButtons = [...document.querySelectorAll('[data-module]')];
const viewButtons = [...document.querySelectorAll('[data-view]')];
const browser = document.querySelector('.browser');
const browserContent = browser.querySelector('.browser-content');
const description = document.querySelector('#module-description');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let selectedSection = browser.querySelector('.selected');

function revealSection(animate) {
  const position = selectedSection.getBoundingClientRect().top -
    browserContent.getBoundingClientRect().top + browserContent.scrollTop;
  browserContent.scrollTo({
    top: Math.max(0, position - 10),
    behavior: animate && !reducedMotion.matches ? 'smooth' : 'auto',
  });
}

function selectModule(moduleId) {
  selectedSection.classList.remove('selected');
  selectedSection = document.getElementById(moduleId);
  selectedSection.classList.add('selected');
  description.textContent = descriptions[moduleId];
  moduleButtons.forEach((button) => {
    if (button.dataset.module === moduleId) {
      button.setAttribute('aria-current', 'true');
    } else {
      button.removeAttribute('aria-current');
    }
  });
  revealSection(true);
}

moduleButtons.forEach((button) => {
  button.addEventListener('click', () => selectModule(button.dataset.module));
});

browser.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    selectModule(link.hash.slice(1));
  });
});

viewButtons.forEach((button) => {
  button.addEventListener('click', () => {
    browser.dataset.layout = button.dataset.view;
    viewButtons.forEach((control) => {
      control.setAttribute('aria-pressed', String(control === button));
    });
    revealSection(false);
  });
});

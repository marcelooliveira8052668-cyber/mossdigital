import { loadCatalog, catalogError, report } from './store.js';
import { main, shell, heading, info } from './ui.js';
import { home, catalogPage, productPage, comparePage, favoritesPage } from './catalog.js';
import { cartPage, checkoutPage } from './commerce.js';
import { trackingPage, accountPage, aboutPage, contactPage } from './customer.js';
import { adminPage } from './admin.js';

const views = {
  home, catalog:catalogPage, product:productPage, favorites:favoritesPage, compare:comparePage,
  cart:cartPage, checkout:checkoutPage, tracking:trackingPage, account:accountPage, about:aboutPage,
  contact:contactPage, admin:adminPage
};
const page = document.body.dataset.page;
shell();
await loadCatalog();
if (catalogError.message && !['tracking','account','about','contact','admin'].includes(page)) {
  main.classList.add('page');
  main.innerHTML = `${heading('Catálogo indisponível')}${info(catalogError.message)}<button class="btn primary" id="retry" type="button">Tentar novamente</button>`;
  main.querySelector('#retry').addEventListener('click', () => location.reload());
} else {
  await (views[page] || home)();
  if (catalogError.message) report(catalogError.message);
}
if (location.hash) {
  // O conteúdo do fragmento só existe depois de carregar a página dinâmica.
  const anchor = document.getElementById(location.hash.slice(1));
  anchor?.scrollIntoView();
}
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./service-worker.js').catch(() => {
    report('O modo offline não pôde ser instalado. A loja segue disponível pela conexão atual.');
  });
}

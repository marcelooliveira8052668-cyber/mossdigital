/* MOSS: navegação por categorias e grade paginada sem alterar o filtro original. */
(()=>{'use strict';
const root=document.querySelector('#modelos'),rail=document.querySelector('#cards'),category=document.querySelector('#categoria-modelo'),input=document.querySelector('#busca-modelo');
if(!root||!rail||!category||!input)return;
const cards=[...rail.querySelectorAll(':scope > article.demo-card')],quick=[...root.querySelectorAll('[data-moss-category]')],views=[...root.querySelectorAll('[data-moss-view]')],bar=root.querySelector('.moss-viewbar'),pager=root.querySelector('.moss-pagination'),more=root.querySelector('[data-moss-more]'),page=root.querySelector('[data-moss-page]');
if(!bar||!pager||!more||!page)return;
let mode='carousel',limit=12;
function pause(){const play=root.querySelector('.carousel-play');if(root.dataset.carouselMotion==='playing'&&play)play.click();}
function render(){const matches=cards.filter(c=>!c.hidden);cards.forEach(c=>delete c.dataset.mossPageHidden);if(mode==='grid'){matches.slice(limit).forEach(c=>c.dataset.mossPageHidden='true');pager.hidden=matches.length===0;more.hidden=matches.length<=limit;page.textContent='Mostrando '+Math.min(limit,matches.length)+' de '+matches.length+' modelos';}else{pager.hidden=true;}quick.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mossCategory===category.value)));}
function setMode(next){mode=next;root.dataset.mossView=mode;if(mode==='grid')pause();rail.scrollLeft=0;rail.setAttribute('aria-roledescription',mode==='grid'?'grade':'carrossel');rail.setAttribute('aria-label',mode==='grid'?'Modelos de sites em grade':'Modelos de sites. Use as setas para navegar.');views.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mossView===mode)));render();window.dispatchEvent(new Event('resize'));}
function reset(){limit=12;render();}
quick.forEach(b=>b.addEventListener('click',()=>{input.value='';category.value=b.dataset.mossCategory;category.dispatchEvent(new Event('change',{bubbles:true}));reset();}));
views.forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mossView)));
more.addEventListener('click',()=>{const first=cards.filter(c=>!c.hidden)[limit];limit+=12;render();if(more.hidden&&first){const link=first.querySelector('a');if(link)link.focus({preventScroll:true});}});
input.addEventListener('input',reset);input.addEventListener('search',reset);category.addEventListener('change',reset);
root.querySelector('[data-clear]')?.addEventListener('click',reset);root.querySelector('[data-reset]')?.addEventListener('click',reset);
input.addEventListener('keydown',e=>{if(e.key==='Escape')reset();});
// MOSS: o carrossel automático é o modo inicial; a grade continua opcional.
bar.hidden=false;setMode('carousel');
})();
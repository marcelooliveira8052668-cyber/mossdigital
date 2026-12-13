/* MOSS: atalhos rápidos de categoria, sem alterar o filtro original do catálogo. */
(()=>{'use strict';
const root=document.querySelector('#modelos'),rail=document.querySelector('#cards'),category=document.querySelector('#categoria-modelo'),input=document.querySelector('#busca-modelo');
if(!root||!rail||!category||!input)return;
const quick=[...root.querySelectorAll('[data-moss-category]')];
if(!quick.length)return;
function sync(){quick.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mossCategory===category.value)));}
quick.forEach(b=>b.addEventListener('click',()=>{input.value='';category.value=b.dataset.mossCategory;category.dispatchEvent(new Event('change',{bubbles:true}));sync();}));
input.addEventListener('input',sync);input.addEventListener('search',sync);category.addEventListener('change',sync);
root.querySelector('[data-clear]')?.addEventListener('click',sync);
root.querySelector('[data-reset]')?.addEventListener('click',sync);
input.addEventListener('keydown',e=>{if(e.key==='Escape')sync();});
sync();
})();

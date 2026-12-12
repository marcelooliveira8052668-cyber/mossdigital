/* Apresentação animada de 24 segundos. Não carrega a aplicação original. */
(() => {
  const root = document.querySelector('.player');
  if (!root) return;
  const stage = root.querySelector('.stage'), heading = root.querySelector('.stage-text strong'), sub = root.querySelector('.stage-text p');
  const audio = root.querySelector('audio'), play = root.querySelector('[data-play]'), sound = root.querySelector('[data-sound]'), volume = root.querySelector('[data-volume]'), progress = root.querySelector('progress'), status = root.querySelector('.status');
  const title = document.querySelector('h1').textContent, category = document.querySelector('.tag').textContent;
  const description = document.querySelector('.hero > div > p:not(.tag)').textContent;
  const slides = [[title,category],['Conheça o modelo',title],['Recursos do projeto',description],['Seu negócio, sua identidade','Solicite uma proposta personalizada à MOSS Digital.']];
  let elapsed=0,started=0,running=false,frame=0,phase=-1,muted=false;
  audio.volume=0.32;
  const render=()=>{const next=Math.min(3,Math.floor(elapsed/6));if(next!==phase){phase=next;stage.dataset.phase=String(next);heading.textContent=slides[next][0];sub.textContent=slides[next][1];}progress.value=elapsed;};
  const audioStart=()=>{if(muted)return;audio.play().catch(()=>{status.textContent='O navegador bloqueou o som. Use o botão de música para ativar.';muted=true;sound.textContent='Ativar música';sound.setAttribute('aria-pressed','false');});};
  const stop=()=>{running=false;cancelAnimationFrame(frame);audio.pause();play.textContent=elapsed>=24?'Rever apresentação':'Continuar apresentação';};
  const tick=now=>{if(!running)return;elapsed=Math.min(24,(now-started)/1000);render();if(elapsed>=24){stop();status.textContent='Apresentação concluída.';return;}frame=requestAnimationFrame(tick);};
  play.addEventListener('click',()=>{if(running){stop();status.textContent='Apresentação pausada.';return;}if(elapsed>=24){elapsed=0;audio.currentTime=0;}started=performance.now()-elapsed*1000;running=true;play.textContent='Pausar apresentação';status.textContent='Apresentação em reprodução.';audioStart();frame=requestAnimationFrame(tick);});
  sound.addEventListener('click',()=>{muted=!muted;sound.setAttribute('aria-pressed',String(!muted));sound.textContent=muted?'Ativar música':'Desativar música';if(muted)audio.pause();else if(running)audioStart();});
  volume.addEventListener('input',()=>{audio.volume=Number(volume.value)/100;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){stop();status.textContent='Apresentação pausada.';}});
  window.addEventListener('pagehide',stop);render();
})();
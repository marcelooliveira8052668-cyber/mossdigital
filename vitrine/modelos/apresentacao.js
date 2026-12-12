/* Player comercial compartilhado: não carrega o código das aplicações originais. */
(() => {
  const root = document.querySelector('.player');
  if (!root) return;
  const stage=root.querySelector('.stage'), heading=root.querySelector('.stage-text strong'), sub=root.querySelector('.stage-text p');
  const audio=root.querySelector('audio'), play=root.querySelector('[data-play]'), sound=root.querySelector('[data-sound]'), volume=root.querySelector('[data-volume]'), progress=root.querySelector('progress'), status=root.querySelector('.status');
  const title=document.querySelector('h1').textContent, category=document.querySelector('.tag').textContent;
  const description=document.querySelector('.hero > div > p:not(.tag)').textContent;
  const slides=[[title,category],['Conheça o modelo',title],['Recursos do projeto',description],['Seu negócio, sua identidade','Solicite uma proposta personalizada à MOSS Digital.']];
  const palettes={'Alimentação':['#943f27','#38241c','#fff8ef'],'Comércio':['#235ea4','#183149','#f3f8ff'],'Serviços':['#236359','#163b37','#f2f8f6'],'Beleza e saúde':['#356e79','#25424a','#f3f9fa'],'Beleza':['#89506a','#492c40','#fff5f8'],'Moda':['#70468d','#312740','#faf5ff'],'Educação':['#285c92','#233b56','#f3f8ff'],'Eventos e fotografia':['#956126','#3f3027','#fff9ef'],'Empreendedorismo':['#385e92','#25374d','#f3f7fd'],'Utilidade pública':['#286745','#173b2e','#f3f9f4']};
  const palette=palettes[category];if(palette){['--accent','--ink','--paper'].forEach((key,i)=>document.documentElement.style.setProperty(key,palette[i]));}
  let elapsed=0,started=0,running=false,frame=0,phase=-1,muted=false,attempt=0;
  const duration=30;
  const chapterDuration=duration/slides.length;
  // Cria navegação por capítulos e uma barra de progresso operável por teclado.
  const chapters=document.createElement('div');chapters.className='chapter-nav';chapters.setAttribute('role','group');chapters.setAttribute('aria-label','Capítulos da apresentação');
  const buttons=['Introdução','O modelo','Recursos','Personalização'].map((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>seek(i*chapterDuration));chapters.append(b);return b;});
  stage.after(chapters);
  const timeline=document.createElement('div');timeline.className='timeline';
  const range=document.createElement('input');range.type='range';range.min='0';range.max=String(duration);range.step='.1';range.value='0';range.setAttribute('aria-label','Posição da apresentação');
  const clock=document.createElement('output');clock.textContent='0:00 / 0:30';timeline.append(range,clock);progress.replaceWith(timeline);
  const controls=root.querySelector('.controls');const restart=document.createElement('button');restart.type='button';restart.textContent='Reiniciar';restart.addEventListener('click',()=>{seek(0);if(!running){play.textContent='Reproduzir apresentação';status.textContent='Apresentação reiniciada.';}});controls.append(restart);
  if(root.requestFullscreen&&document.fullscreenEnabled){const full=document.createElement('button');full.type='button';full.textContent='Tela cheia';full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen();}catch{status.textContent='Tela cheia indisponível neste navegador.';}});document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'Sair da tela cheia':'Tela cheia';});controls.append(full);}
  audio.volume=Number(volume.value)/100;
  function render(){const next=Math.min(3,Math.floor(elapsed/chapterDuration));if(next!==phase){phase=next;stage.dataset.phase=String(next);heading.textContent=slides[next][0];sub.textContent=slides[next][1];buttons.forEach((b,i)=>{if(i===next)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});}range.value=String(elapsed);clock.textContent='0:'+String(Math.floor(elapsed)).padStart(2,'0')+' / 0:30';range.setAttribute('aria-valuetext',Math.floor(elapsed)+' de 30 segundos');}
  // Alinha a trilha quando o visitante pula para outro capítulo.
  function syncAudio(){if(Number.isFinite(audio.duration)&&audio.duration>0){try{audio.currentTime=elapsed%audio.duration;}catch{}}}
  function audioStart(){if(muted||!running)return;const token=++attempt;audio.play().then(()=>{if(!running||muted||token!==attempt){if(!running||muted)audio.pause();}}).catch(()=>{if(token!==attempt||!running||muted)return;status.textContent='Som indisponível. Use Ativar música para tentar novamente.';muted=true;sound.textContent='Ativar música';sound.setAttribute('aria-pressed','false');});}
  function stop(){running=false;++attempt;cancelAnimationFrame(frame);audio.pause();play.textContent=elapsed>=duration?'Rever apresentação':elapsed===0?'Reproduzir apresentação':'Continuar apresentação';}
  function seek(value){elapsed=Math.max(0,Math.min(duration,Number(value)||0));if(running)started=performance.now()-elapsed*1000;syncAudio();render();if(elapsed>=duration){stop();status.textContent='Apresentação concluída.';}else if(!running){play.textContent=elapsed===0?'Reproduzir apresentação':'Continuar apresentação';}}
  function tick(now){if(!running)return;elapsed=Math.min(duration,(now-started)/1000);render();if(elapsed>=duration){stop();status.textContent='Apresentação concluída.';return;}frame=requestAnimationFrame(tick);}
  range.addEventListener('input',()=>seek(range.value));audio.addEventListener('loadedmetadata',syncAudio);
  play.addEventListener('click',()=>{if(running){stop();status.textContent='Apresentação pausada.';return;}if(elapsed>=duration)seek(0);started=performance.now()-elapsed*1000;running=true;play.textContent='Pausar apresentação';status.textContent='Apresentação em reprodução.';syncAudio();audioStart();frame=requestAnimationFrame(tick);});
  sound.addEventListener('click',()=>{muted=!muted;sound.setAttribute('aria-pressed',String(!muted));sound.textContent=muted?'Ativar música':'Desativar música';if(muted){++attempt;audio.pause();}else if(running){syncAudio();audioStart();}});
  volume.addEventListener('input',()=>{audio.volume=Number(volume.value)/100;});document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){stop();status.textContent='Apresentação pausada.';}});window.addEventListener('pagehide',stop);render();
})();
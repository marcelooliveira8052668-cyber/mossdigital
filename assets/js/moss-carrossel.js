/* Carrossel aprovado: deslizamento contínuo, pausa e busca por todas as demos. */
(()=>{
  'use strict';
  // MOSS: Localiza a seção do catálogo e a faixa de cartões.
  const root=document.querySelector('#modelos'),rail=document.querySelector('#cards');
  // MOSS: Encerra a inicialização se a página não possui catálogo.
  if(!root||!rail)return;
  // MOSS: Referências aos cartões, filtros, contador e controles. IDs e atributos devem corresponder ao HTML.
  const cards=[...rail.querySelectorAll(':scope > article')],input=document.querySelector('#busca-modelo'),category=document.querySelector('#categoria-modelo'),clear=document.querySelector('[data-clear]'),reset=document.querySelector('[data-reset]'),empty=document.querySelector('[data-empty]'),count=document.querySelector('#count'),prev=document.querySelector('[data-prev]'),next=document.querySelector('[data-next]'),position=document.querySelector('#slide-position');
  // MOSS: Normaliza acentos e maiúsculas para tornar a busca mais flexível; guarda os textos pesquisáveis.
  const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),texts=new Map(cards.map(c=>[c,norm(c.textContent)]));
  // MOSS: Consulta a preferência de movimento reduzido do dispositivo.
  const motion=matchMedia('(prefers-reduced-motion:reduce)'),reduced=()=>motion.matches;
  // MOSS: Cria o botão de pausa e retomada.
  const play=document.createElement('button');play.type='button';play.className='carousel-play';play.setAttribute('aria-controls','cards');
  // MOSS: Insere o botão no conjunto de controles do carrossel.
  document.querySelector('.carousel-arrows').prepend(play);
  // MOSS: Estado da animação, resultados filtrados e interação do visitante.
  let matches=cards,timer,animationFrame,playing=!reduced(),inView=false,userAllowedMotion=false;
  // MOSS: Recalcula quando a animação automática deve funcionar.
  function schedule(){
    // MOSS: Cancela o quadro anterior para impedir animações simultâneas.
    cancelAnimationFrame(animationFrame);
    // MOSS: Só avança quando a faixa está visível, possui rolagem e a preferência permite movimento.
    const running=playing&&(!reduced()||userAllowedMotion)&&inView&&!document.hidden&&!rail.hidden&&rail.scrollWidth>rail.clientWidth+3;
    // MOSS: Informa ao CSS se o carrossel está em movimento.
    root.dataset.carouselRunning=String(running);
    // MOSS: Atualiza a orientação de uso conforme a animação.
    document.querySelector('.desktop-carousel-hint').textContent=running?'Os sites estão passando':'Use as setas para ver os sites';
    // MOSS: Sai sem agendar novos quadros se a animação estiver pausada.
    if(!running)return;
    // MOSS: Registra tempo, posição horizontal e intervalo de atualização.
    let previous=0,left=rail.scrollLeft,lastUpdate=0;
    // MOSS: Velocidade em pixels por segundo: 56 no celular e 48 nas demais telas.
    const speed=matchMedia('(max-width:650px)').matches?56:48;
    // MOSS: Calcula o final da faixa rolável.
    const limit=rail.scrollWidth-rail.clientWidth;
    // MOSS: Função chamada a cada quadro da animação.
    const animate=now=>{
      // MOSS: Inicializa a referência temporal no primeiro quadro.
      if(!previous)previous=now;
      // MOSS: Limita o intervalo entre quadros para evitar saltos.
      const elapsed=Math.min(now-previous,50);previous=now;
      // MOSS: Calcula a distância proporcional ao tempo decorrido.
      left+=speed*elapsed/1000;
      // MOSS: Volta ao início ao ultrapassar o final.
      if(left>limit)left=0;
      // MOSS: Aplica a nova posição horizontal.
      rail.scrollLeft=left;
      // MOSS: Atualiza o indicador de posição a cada 400 ms.
      if(now-lastUpdate>400){update();lastUpdate=now;}
      // MOSS: Agenda o quadro seguinte.
      animationFrame=requestAnimationFrame(animate);
    };
    // MOSS: Inicia o primeiro quadro.
    animationFrame=requestAnimationFrame(animate);
  }
  // MOSS: Controla reprodução, pausa e acessibilidade dos controles.
  function setPlaying(value,manual=false){
    // MOSS: Registra que o visitante autorizou o movimento manualmente.
    if(manual)userAllowedMotion=true;
    // MOSS: Respeita movimento reduzido até autorização explícita.
    playing=value&&(!reduced()||userAllowedMotion);
    // MOSS: Exibe a ação disponível no botão.
    play.textContent=playing?'Ⅱ Pausar':'▶ Iniciar';
    // MOSS: Informa a ação aos leitores de tela.
    play.setAttribute('aria-label',playing?'Pausar avanço automático':'Iniciar avanço automático');
    // MOSS: Atualiza o estado visual do controle.
    play.disabled=false;root.dataset.carouselMotion=playing?'playing':'paused';
    // MOSS: Evita anúncios repetitivos durante movimento automático e reavalia a animação.
    position.setAttribute('aria-live',playing?'off':'polite');schedule();
  }
  // MOSS: Atualiza intervalo de cartões visíveis e disponibilidade das setas.
  function update(){
    // MOSS: Obtém a largura do primeiro cartão filtrado.
    const width=matches[0]?.getBoundingClientRect().width||1;
    // MOSS: Soma a largura e o espaçamento entre cartões.
    const step=width+parseFloat(getComputedStyle(rail).gap||0);
    // MOSS: Calcula o primeiro cartão visível.
    const first=matches.length?Math.min(matches.length,Math.floor(rail.scrollLeft/step)+1):0;
    // MOSS: Calcula o último cartão visível.
    const last=matches.length?Math.min(matches.length,Math.ceil((rail.scrollLeft+rail.clientWidth)/step)):0;
    // MOSS: Mostra a posição atual ou a mensagem sem resultados.
    position.textContent=matches.length?`${first}–${last} de ${matches.length}`:'Nenhum site';
    // MOSS: Desativa setas nos limites da faixa.
    prev.disabled=rail.scrollLeft<=2;next.disabled=rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-3||matches.length===0;
  }
  // MOSS: Aplica busca e categoria aos cartões do catálogo.
  function apply(){
    // MOSS: Normaliza o termo digitado.
    const query=norm(input.value.trim());
    // MOSS: Seleciona somente os cartões da categoria e do texto informados.
    matches=cards.filter(c=>(category.value==='Todos'||c.dataset.category===category.value)&&texts.get(c).includes(query));
    // MOSS: Oculta os cartões que não correspondem aos filtros.
    const set=new Set(matches);cards.forEach(c=>c.hidden=!set.has(c));
    // MOSS: Atualiza a contagem exibida, com singular ou plural.
    count.textContent=matches.length+(matches.length===1?' site encontrado':' sites de exemplo disponíveis');
    // MOSS: Controla limpar busca, mensagem vazia e faixa de resultados.
    clear.hidden=!input.value;empty.hidden=matches.length!==0;rail.hidden=matches.length===0;
    // MOSS: Volta ao início e atualiza indicadores e animação.
    rail.scrollTo({left:0,behavior:'instant'});update();schedule();
  }
  // MOSS: Avança ou retrocede uma largura de tela, respeitando movimento reduzido.
  function move(direction){rail.scrollBy({left:direction*(rail.clientWidth+22),behavior:reduced()?'instant':'smooth'})}
  // MOSS: Alterna entre reproduzir e pausar ao clicar.
  play.addEventListener('click',()=>setPlaying(!playing,true));
  // MOSS: Setas interrompem o avanço automático e movem a faixa.
  prev.addEventListener('click',()=>{setPlaying(false);move(-1)});next.addEventListener('click',()=>{setPlaying(false);move(1)});
  // MOSS: Pausa quando o visitante navega com foco.
  rail.addEventListener('focusin',()=>setPlaying(false));
  // MOSS: Pausa quando o visitante interage por toque ou mouse.
  rail.addEventListener('pointerdown',()=>setPlaying(false),{passive:true});
  // MOSS: Atualiza a posição após a rolagem parar.
  rail.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(update,130)},{passive:true});
  // MOSS: Permite navegação do carrossel pelo teclado.
  rail.addEventListener('keydown',event=>{
    // MOSS: Não intercepta teclas de elementos internos.
    if(event.target!==rail)return;
    // MOSS: Pausa a animação durante a navegação manual.
    setPlaying(false);
    // MOSS: Impede rolagem padrão nas teclas controladas pelo carrossel.
    if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key))event.preventDefault();
    // MOSS: Setas esquerda e direita movimentam a faixa.
    if(event.key==='ArrowLeft')move(-1);if(event.key==='ArrowRight')move(1);
    // MOSS: Home leva ao início.
    if(event.key==='Home')rail.scrollTo({left:0,behavior:reduced()?'instant':'smooth'});
    // MOSS: End leva ao final.
    if(event.key==='End')rail.scrollTo({left:rail.scrollWidth,behavior:reduced()?'instant':'smooth'});
  });
  // MOSS: Pesquisar interrompe a animação e aplica filtros.
  const filter=()=>{setPlaying(false);apply()};
  // MOSS: Pausa assim que o visitante entra nos campos de pesquisa.
  input.addEventListener('focus',()=>setPlaying(false));category.addEventListener('focus',()=>setPlaying(false));
  // MOSS: Atualiza resultados ao digitar ou trocar categoria.
  input.addEventListener('input',filter);input.addEventListener('search',filter);category.addEventListener('change',filter);
  // MOSS: Escape limpa o termo pesquisado.
  input.addEventListener('keydown',event=>{if(event.key==='Escape'){input.value='';filter()}});
  // MOSS: Botão limpar remove o termo e devolve o foco ao campo.
  clear.addEventListener('click',()=>{input.value='';filter();input.focus()});
  // MOSS: Restaura todos os filtros.
  reset.addEventListener('click',()=>{input.value='';category.value='Todos';filter();input.focus()});
  // MOSS: Observa se o catálogo está visível para evitar animação desnecessária.
  new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule()},{threshold:.02}).observe(rail);
  // MOSS: Reavalia movimento quando a aba ou a preferência do sistema mudar.
  document.addEventListener('visibilitychange',schedule);motion.addEventListener('change',()=>{userAllowedMotion=false;setPlaying(false)});
  // MOSS: Atualiza ao redimensionar e inicializa a busca e a animação.
  window.addEventListener('resize',()=>{update();schedule()});root.classList.add('carousel-enabled');apply();setPlaying(playing);
})();

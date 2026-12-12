/* Trilha original da MOSS: acompanha o vídeo, sem reprodução automática da página. */
(() => {
  const video = document.querySelector('video');
  const audio = document.querySelector('#trilha-moss');
  const button = document.querySelector('#controle-trilha');
  const status = document.querySelector('#status-trilha');
  if (!video || !audio || !button || !status) return;
  let enabled = true;
  audio.volume = 0.32;
  const sync = () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      const target = video.currentTime % audio.duration;
      if (Math.abs(audio.currentTime - target) > 0.25) audio.currentTime = target;
    }
  };
  const start = () => {
    if (!enabled || video.paused || video.ended || video.muted || video.volume === 0) return;
    sync();
    audio.play().then(() => { status.textContent = 'Trilha acompanhando o vídeo.'; }).catch(() => { status.textContent = 'Toque em Ativar música para liberar o som.'; button.textContent = 'Ativar música'; button.setAttribute('aria-pressed','false'); enabled = false; });
  };
  const stop = () => audio.pause();
  video.addEventListener('playing', start);
  video.addEventListener('pause', stop);
  video.addEventListener('waiting', stop);
  video.addEventListener('ended', stop);
  video.addEventListener('seeking', stop);
  video.addEventListener('seeked', () => { sync(); start(); });
  video.addEventListener('ratechange', () => { audio.playbackRate = video.playbackRate; sync(); });
  video.addEventListener('volumechange', () => { audio.volume = video.volume * 0.32; if (video.muted || video.volume === 0) stop(); else start(); });
  audio.addEventListener('loadedmetadata', sync);
  button.addEventListener('click', () => {
    enabled = !enabled;
    button.setAttribute('aria-pressed', String(enabled));
    button.textContent = enabled ? 'Desativar música' : 'Ativar música';
    status.textContent = enabled ? 'Música ativada para a reprodução do vídeo.' : 'Música desativada.';
    if (enabled) { if (video.paused) video.play().catch(() => {}); else start(); } else stop();
  });
  window.addEventListener('pagehide', stop);
})();
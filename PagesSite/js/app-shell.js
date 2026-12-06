(() => {
  const frame = document.querySelector('#site-frame');
  const audio = document.querySelector('#our-song');
  const toggle = document.querySelector('#play-toggle');
  const volume = document.querySelector('#volume');
  window.hamosaAudio = audio;
  window.hamosaEnterStory = () => { frame.src = 'timeline.html'; };
  audio.volume = Number(localStorage.getItem('hamosa-volume') || .8);
  volume.value = audio.volume;
  toggle.onclick = () => audio.paused ? audio.play().then(() => toggle.textContent = 'Ⅱ').catch(() => {}) : (audio.pause(), toggle.textContent = '♫');
  volume.oninput = () => { audio.volume = Number(volume.value); localStorage.setItem('hamosa-volume', audio.volume); };
  audio.onplay = () => toggle.textContent = 'Ⅱ';
  audio.onpause = () => toggle.textContent = '♫';
  frame.src = sessionStorage.getItem('hamosa-unlocked') ? 'timeline.html' : 'login.html';
  addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data === 'hamosa:login-success') {
      audio.currentTime = 0;
      audio.play().catch(() => { toggle.textContent = '♫'; });
      frame.src = 'timeline.html';
    } else if (typeof event.data === 'string' && /^hamosa:navigate:(gallery|timeline|letter|song)$/.test(event.data)) {
      frame.src = event.data.split(':')[2] + '.html';
    }
  });
  frame.addEventListener('load', () => {
    try {
      frame.contentDocument.addEventListener('click', event => {
        const link = event.target.closest('a[href]');
        if (!link) return;
        const name = link.getAttribute('href').replace(/\.html(?:#.*)?$/, '');
        if (name === 'index') { event.preventDefault(); frame.src = 'timeline.html'; }
      }, true);
    } catch {}
  });
})();

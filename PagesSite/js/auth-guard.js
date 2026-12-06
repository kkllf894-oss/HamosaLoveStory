(() => {
  if (!sessionStorage.getItem('hamosa-unlocked')) {
    location.replace('login.html');
    return;
  }
  if (window.parent !== window) return;
  const audioPath = 'assets/music/vidssave.com%20Amr%20Diab%20-%20Kol%20Hayaty%20(Official%20Lyric%20Video)%20_%20(%D9%83%D9%84%D9%85%D8%A7%D8%AA)%20%D8%B9%D9%85%D8%B1%D9%88%20%D8%AF%D9%8A%D8%A7%D8%A8%20-%20%D9%83%D9%84%20%D8%AD%D9%8A%D8%A7%D8%AA%D9%8A%2048KBPS-clip.mp3';
  const audio = new Audio(audioPath);
  window.hamosaSharedAudio = audio;
  audio.loop = true;
  audio.volume = Number(localStorage.getItem('hamosa-volume') || 0.8);
  audio.addEventListener('loadedmetadata', () => {
    const t = Number(localStorage.getItem('hamosa-time') || 0);
    if (t < audio.duration) audio.currentTime = t;
  });
  audio.addEventListener('timeupdate', () => localStorage.setItem('hamosa-time', audio.currentTime));
  if (localStorage.getItem('hamosa-music-playing') === 'yes') {
    audio.addEventListener('loadedmetadata', () => {
      const t = Number(localStorage.getItem('hamosa-time') || 0);
      if (t < audio.duration) audio.currentTime = t;
      audio.play().catch(() => {});
    }, { once: true });
  }
  const player = document.createElement('aside');
  player.style.cssText = 'position:fixed;z-index:999;bottom:14px;left:14px;background:#21151e;border:1px solid #d6b477;border-radius:22px;padding:8px 12px;color:#fff;display:flex;gap:10px;align-items:center;font:13px Tahoma';
  player.innerHTML = '<button type="button">♫</button><span lang="ar">يا أحلى حاجة في عمري</span><input aria-label="Volume" type="range" min="0" max="1" step=".05" value=".8">';
  document.body.append(player);
  const button = player.querySelector('button');
  button.onclick = () => audio.paused ? audio.play().then(() => { button.textContent = 'Ⅱ'; localStorage.setItem('hamosa-music-playing','yes'); }).catch(() => {}) : (audio.pause(), button.textContent='♫', localStorage.setItem('hamosa-music-playing','no'));
  player.querySelector('input').oninput = e => { audio.volume = Number(e.target.value); localStorage.setItem('hamosa-volume', audio.volume); };
})();

(() => {
    const player = document.querySelector('[data-background-song]');
    if (!player) return;

    const audio = document.querySelector('[data-background-audio]');
    if (!audio) return;
    const toggle = player.querySelector('[data-background-toggle]');
    const status = player.querySelector('[data-background-status]');
    const playingKey = 'hamosa-background-music-playing';
    const timeKey = 'hamosa-background-music-time';

    const updateState = playing => {
        player.classList.toggle('is-playing', playing);
        player.classList.remove('is-blocked');
        toggle.setAttribute('aria-pressed', String(playing));
        toggle.setAttribute('aria-label', playing ? 'Pause our song' : 'Play our song');
        status.textContent = playing ? 'أغنيتنا شغالة' : 'أغنيتنا';
    };

    const startMusic = async () => {
        try {
            await audio.play();
            window.sessionStorage.setItem(playingKey, 'true');
            status.textContent = 'أغنيتنا شغالة';
        } catch {
            player.classList.add('is-blocked');
            status.textContent = 'اضغطي ♫ لتشغيل الأغنية';
        }
    };

    const restorePosition = () => {
        const savedTime = Number(window.sessionStorage.getItem(timeKey));
        if (Number.isFinite(savedTime) && savedTime > 0 && savedTime < audio.duration) {
            audio.currentTime = savedTime;
        }
    };

    audio.addEventListener('loadedmetadata', restorePosition, { once: true });
    audio.addEventListener('play', () => {
        updateState(true);
        window.sessionStorage.setItem(playingKey, 'true');
    });
    audio.addEventListener('pause', () => updateState(false));
    audio.addEventListener('timeupdate', () => {
        if (Number.isFinite(audio.currentTime)) window.sessionStorage.setItem(timeKey, String(audio.currentTime));
    });
    audio.addEventListener('ended', () => {
        window.sessionStorage.removeItem(playingKey);
        window.sessionStorage.removeItem(timeKey);
    });
    window.addEventListener('pagehide', () => {
        if (Number.isFinite(audio.currentTime)) window.sessionStorage.setItem(timeKey, String(audio.currentTime));
    });

    toggle.addEventListener('click', () => {
        if (audio.paused) {
            void startMusic();
        } else {
            window.sessionStorage.removeItem(playingKey);
            audio.pause();
        }
    });

    document.addEventListener('click', event => {
        if (event.target.closest('[data-start-music]')) void startMusic();
    }, true);

    const shouldStart = player.dataset.startImmediately === 'true' || window.sessionStorage.getItem(playingKey) === 'true';
    if (shouldStart) void startMusic();
})();

(() => {
    const player = document.querySelector('.music-player');
    if (!player) return;

    const audio = player.querySelector('#song-audio');
    const playButton = player.querySelector('[data-play]');
    const muteButton = player.querySelector('[data-mute]');
    const seekSlider = player.querySelector('[data-seek]');
    const volumeSlider = player.querySelector('[data-volume]');
    const status = player.querySelector('[data-song-status]');
    const statusText = player.querySelector('[data-status-text]');
    const currentTime = player.querySelector('[data-current-time]');
    const totalTime = player.querySelector('[data-total-time]');
    const vinyl = player.querySelector('[data-vinyl]');
    const soundWaves = player.querySelector('[data-sound-waves]');
    const audioAvailable = audio.dataset.audioAvailable === 'true';
    const backgroundPlayingKey = 'hamosa-background-music-playing';
    const backgroundTimeKey = 'hamosa-background-music-time';

    const formatTime = seconds => {
        if (!Number.isFinite(seconds) || seconds < 0) return '--:--';
        const wholeSeconds = Math.floor(seconds);
        const hours = Math.floor(wholeSeconds / 3600);
        const minutes = Math.floor((wholeSeconds % 3600) / 60);
        const remainingSeconds = wholeSeconds % 60;
        if (hours > 0) {
            return `${hours}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
        }
        return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
    };

    const setStatus = (message, state) => {
        statusText.textContent = message;
        status.classList.remove('is-loading', 'is-error');
        if (state) status.classList.add(state);
        status.setAttribute('aria-busy', String(state === 'is-loading'));
    };

    const updatePlaybackState = isPlaying => {
        playButton.classList.toggle('is-playing', isPlaying);
        playButton.setAttribute('aria-pressed', String(isPlaying));
        playButton.setAttribute('aria-label', isPlaying ? 'Pause song' : 'Play song');
        vinyl.classList.toggle('is-playing', isPlaying);
        soundWaves.classList.toggle('is-playing', isPlaying);
    };

    const updateProgress = () => {
        currentTime.textContent = formatTime(audio.currentTime);
        totalTime.textContent = formatTime(audio.duration);
        if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
        const progress = Math.min(100, Math.max(0, audio.currentTime / audio.duration * 100));
        seekSlider.value = String(progress);
        seekSlider.style.setProperty('--seek', `${progress}%`);
    };

    const updateVolumeState = () => {
        const isMuted = audio.muted || audio.volume === 0;
        muteButton.classList.toggle('is-muted', isMuted);
        muteButton.setAttribute('aria-pressed', String(isMuted));
        muteButton.setAttribute('aria-label', isMuted ? 'Unmute volume' : 'Mute volume');
        volumeSlider.value = String(audio.volume);
        volumeSlider.style.setProperty('--seek', `${audio.volume * 100}%`);
    };

    currentTime.textContent = '0:00';
    totalTime.textContent = '--:--';
    if (!audioAvailable) return;

    if (audio.canPlayType('audio/mpeg') === '') {
        playButton.disabled = true;
        seekSlider.disabled = true;
        muteButton.disabled = true;
        volumeSlider.disabled = true;
        setStatus('This browser cannot play MP3 audio.', 'is-error');
        return;
    }

    audio.volume = Number(volumeSlider.value);
    updateVolumeState();

    const onMetadataLoaded = () => {
        seekSlider.disabled = false;
        if (window.sessionStorage.getItem(backgroundPlayingKey) === 'true') {
            const savedTime = Number(window.sessionStorage.getItem(backgroundTimeKey));
            if (Number.isFinite(savedTime) && savedTime > 0 && savedTime < audio.duration) audio.currentTime = savedTime;
        }
        updateProgress();
        setStatus('Your song is ready whenever you are.');
        if (window.sessionStorage.getItem(backgroundPlayingKey) === 'true') {
            audio.play().catch(() => setStatus('Press play to continue your song.', 'is-error'));
        }
    };
    audio.addEventListener('loadedmetadata', onMetadataLoaded, { once: true });
    if (audio.readyState >= 1) onMetadataLoaded();
    audio.addEventListener('durationchange', updateProgress);
    audio.addEventListener('timeupdate', () => {
        updateProgress();
        window.sessionStorage.setItem(backgroundTimeKey, String(audio.currentTime));
    });
    audio.addEventListener('play', () => {
        updatePlaybackState(true);
        window.sessionStorage.setItem(backgroundPlayingKey, 'true');
    });
    audio.addEventListener('playing', () => {
        updatePlaybackState(true);
        setStatus('Now playing.');
    });
    audio.addEventListener('pause', () => updatePlaybackState(false));
    audio.addEventListener('waiting', () => setStatus('A little moment while the song catches up…', 'is-loading'));
    audio.addEventListener('ended', () => {
        updatePlaybackState(false);
        updateProgress();
        window.sessionStorage.removeItem(backgroundPlayingKey);
        window.sessionStorage.removeItem(backgroundTimeKey);
        setStatus('The song has ended. Play it again whenever you like.');
    });
    audio.addEventListener('error', () => {
        updatePlaybackState(false);
        playButton.disabled = true;
        seekSlider.disabled = true;
        muteButton.disabled = true;
        volumeSlider.disabled = true;
        setStatus('This file could not be played. Check that it is a supported MP3.', 'is-error');
    });

    playButton.addEventListener('click', async () => {
        if (!audio.paused) {
            window.sessionStorage.removeItem(backgroundPlayingKey);
            audio.pause();
            return;
        }

        try {
            window.sessionStorage.setItem(backgroundPlayingKey, 'true');
            await audio.play();
        } catch {
            window.sessionStorage.removeItem(backgroundPlayingKey);
            setStatus('Playback could not start. Try pressing play once more.', 'is-error');
        }
    });

    seekSlider.addEventListener('input', () => {
        const progress = Number(seekSlider.value);
        seekSlider.style.setProperty('--seek', `${progress}%`);
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
            currentTime.textContent = formatTime(audio.duration * progress / 100);
        }
    });
    seekSlider.addEventListener('change', () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime = audio.duration * Number(seekSlider.value) / 100;
        }
    });

    volumeSlider.addEventListener('input', () => {
        audio.volume = Number(volumeSlider.value);
        if (audio.volume > 0) audio.muted = false;
        updateVolumeState();
    });
    muteButton.addEventListener('click', () => {
        audio.muted = !audio.muted;
        if (!audio.muted && audio.volume === 0) {
            audio.volume = 0.8;
        }
        updateVolumeState();
    });
    audio.addEventListener('volumechange', updateVolumeState);
})();

(() => {
    const form = document.querySelector('.unlock-form');
    if (!form || !window.fetch || !window.DOMParser) return;

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const submitButton = form.querySelector('button[type="submit"]');
        const backgroundAudio = document.querySelector('[data-site-audio]');
        let playAttempt = Promise.resolve(false);

        if (backgroundAudio) {
            backgroundAudio.currentTime = 0;
            backgroundAudio.volume = 0.8;
            backgroundAudio.muted = true;
            // Start inside the password form's user gesture. It stays muted until the server accepts the password.
            playAttempt = backgroundAudio.play().then(() => true).catch(() => false);
        }

        if (submitButton) submitButton.disabled = true;

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                credentials: 'same-origin',
                headers: { 'X-Requested-With': 'XMLHttpRequest' }
            });
            const html = await response.text();
            const nextDocument = new DOMParser().parseFromString(html, 'text/html');
            const nextMain = nextDocument.querySelector('.page-shell');
            const currentMain = document.querySelector('.page-shell');
            if (!response.ok || !nextMain || !currentMain) throw new Error('The sign-in response could not be shown.');

            const unlocked = Boolean(nextDocument.querySelector('[data-dedication-dialog]'));
            if (unlocked) {
                if (backgroundAudio) {
                    backgroundAudio.muted = false;
                    window.sessionStorage.setItem('hamosa-background-music-playing', 'true');
                    playAttempt.then(started => {
                        if (!started && backgroundAudio.paused) {
                            backgroundAudio.play().catch(() => {});
                        }
                    });
                }
            } else {
                if (backgroundAudio) {
                    backgroundAudio.pause();
                    backgroundAudio.muted = false;
                }
                window.sessionStorage.removeItem('hamosa-background-music-playing');
                window.sessionStorage.removeItem('hamosa-background-music-time');
            }

            currentMain.innerHTML = nextMain.innerHTML;
            document.title = nextDocument.title;
            window.history.replaceState({}, '', response.url);

            currentMain.querySelectorAll('script').forEach(oldScript => {
                const newScript = document.createElement('script');
                for (const attribute of oldScript.attributes) newScript.setAttribute(attribute.name, attribute.value);
                newScript.textContent = oldScript.textContent;
                newScript.async = false;
                oldScript.replaceWith(newScript);
            });
        } catch {
            if (backgroundAudio) {
                backgroundAudio.pause();
                backgroundAudio.muted = false;
            }
            if (submitButton) submitButton.disabled = false;
            HTMLFormElement.prototype.submit.call(form);
        }
    });
})();

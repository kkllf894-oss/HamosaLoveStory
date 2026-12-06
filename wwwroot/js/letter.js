(() => {
    const stage = document.querySelector('[data-letter-stage]');
    const openButton = document.querySelector('[data-open-letter]');
    const letter = document.querySelector('#love-letter');
    const body = document.querySelector('[data-letter-body]');
    const emptyNote = document.querySelector('[data-letter-empty]');
    const signoff = document.querySelector('[data-letter-signoff]');
    const source = document.querySelector('#letter-content');
    if (!stage || !openButton || !letter || !body || !source) return;

    let content;
    try { content = JSON.parse(source.textContent); }
    catch { content = ''; }

    openButton.addEventListener('click', () => {
        if (stage.classList.contains('is-opening')) return;
        stage.classList.add('is-opening');
        openButton.setAttribute('aria-expanded', 'true');
        openButton.setAttribute('aria-label', 'Your letter is opening');

        window.setTimeout(() => {
            letter.hidden = false;
            stage.classList.add('is-reading');
            letter.setAttribute('tabindex', '-1');
            letter.focus({ preventScroll: true });

            const text = typeof content === 'string' ? content.trim() : '';
            if (!text) {
                emptyNote.hidden = false;
                signoff.hidden = false;
                return;
            }

            const characters = Array.from(text);
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (reducedMotion) {
                body.textContent = text;
                signoff.hidden = false;
                return;
            }

            let index = 0;
            const revealNext = () => {
                const next = characters.slice(index, index + 2).join('');
                body.append(document.createTextNode(next));
                index += 2;
                if (index < characters.length) window.setTimeout(revealNext, 24);
                else signoff.hidden = false;
            };
            revealNext();
        }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1050);
    }, { once: true });
})();

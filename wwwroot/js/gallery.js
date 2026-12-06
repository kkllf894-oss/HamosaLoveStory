(() => {
    const root = document.documentElement;
    const revealItems = document.querySelectorAll('.memory-reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, currentObserver) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                currentObserver.unobserve(entry.target);
            });
        }, { threshold: 0.04, rootMargin: '0px 0px 100px 0px' });
        revealItems.forEach(item => observer.observe(item));
        root.classList.add('reveal-ready');
    } else {
        revealItems.forEach(item => item.classList.add('is-visible'));
    }

    const dialog = document.querySelector('#memory-lightbox');
    const triggers = Array.from(document.querySelectorAll('[data-memory-open]'));

    const gallery = document.querySelector('[data-memory-gallery]');
    const scrollGallery = direction => {
        if (!gallery) return;
        const card = gallery.querySelector('.memory-card');
        const step = card ? card.getBoundingClientRect().width + 24 : gallery.clientWidth * 0.85;
        gallery.scrollBy({ left: direction * step, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    document.querySelector('[data-gallery-previous]')?.addEventListener('click', () => scrollGallery(-1));
    document.querySelector('[data-gallery-next]')?.addEventListener('click', () => scrollGallery(1));

    document.querySelectorAll('[data-memory-flip]').forEach(flipButton => {
        const card = flipButton.closest('.memory-card');
        const front = card?.querySelector('.memory-front');
        const back = card?.querySelector('.memory-back');
        const viewButton = back?.querySelector('[data-memory-open]');
        if (!card || !front || !back || !viewButton) return;

        flipButton.addEventListener('click', () => {
            card.classList.add('is-flipped');
            flipButton.setAttribute('aria-expanded', 'true');
            front.inert = true;
            front.setAttribute('aria-hidden', 'true');
            back.inert = false;
            back.setAttribute('aria-hidden', 'false');
            viewButton.focus({ preventScroll: true });
        });

        back.querySelector('[data-memory-unflip]')?.addEventListener('click', () => {
            card.classList.remove('is-flipped');
            flipButton.setAttribute('aria-expanded', 'false');
            back.inert = true;
            back.setAttribute('aria-hidden', 'true');
            front.inert = false;
            front.setAttribute('aria-hidden', 'false');
            flipButton.focus({ preventScroll: true });
        });
    });

    if (!dialog || triggers.length === 0) return;

    const image = dialog.querySelector('[data-lightbox-image]');
    const caption = dialog.querySelector('[data-lightbox-caption]');
    const date = dialog.querySelector('[data-lightbox-date]');
    const placeholder = dialog.querySelector('[data-lightbox-placeholder]');
    const count = dialog.querySelector('[data-lightbox-count]');
    const closeButton = dialog.querySelector('[data-lightbox-close]');
    let activeIndex = 0;
    let activeTrigger = null;

    const showPhoto = index => {
        activeIndex = (index + triggers.length) % triggers.length;
        const trigger = triggers[activeIndex];
        image.src = trigger.dataset.src;
        image.alt = trigger.dataset.alt || 'Memory photo';
        caption.textContent = trigger.dataset.caption || '';
        date.textContent = trigger.dataset.date || '';
        date.dateTime = trigger.dataset.dateIso || '';
        date.hidden = !trigger.dataset.date;
        placeholder.hidden = trigger.dataset.placeholder !== 'true';
        dialog.classList.toggle('is-placeholder', trigger.dataset.placeholder === 'true');
        count.textContent = `${String(activeIndex + 1).padStart(2, '0')}  /  ${String(triggers.length).padStart(2, '0')}`;
    };

    const openPhoto = index => {
        activeTrigger = triggers[index];
        showPhoto(index);
        document.body.classList.add('lightbox-open');
        if (typeof dialog.showModal === 'function') {
            dialog.showModal();
        } else {
            dialog.setAttribute('open', '');
        }
        closeButton.focus();
    };

    const closePhoto = () => {
        if (typeof dialog.close === 'function' && dialog.open) {
            dialog.close();
        } else {
            dialog.removeAttribute('open');
            document.body.classList.remove('lightbox-open');
            activeTrigger?.focus();
        }
    };

    triggers.forEach(trigger => {
        trigger.addEventListener('click', () => openPhoto(Number(trigger.dataset.index)));
    });
    dialog.querySelector('[data-lightbox-previous]').addEventListener('click', () => showPhoto(activeIndex - 1));
    dialog.querySelector('[data-lightbox-next]').addEventListener('click', () => showPhoto(activeIndex + 1));
    closeButton.addEventListener('click', closePhoto);
    dialog.addEventListener('click', event => {
        if (event.target === dialog) closePhoto();
    });
    dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            showPhoto(activeIndex - 1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            showPhoto(activeIndex + 1);
        }
    });
    dialog.addEventListener('close', () => {
        document.body.classList.remove('lightbox-open');
        activeTrigger?.focus();
    });
})();

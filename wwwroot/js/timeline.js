(() => {
    const root = document.documentElement;
    const revealItems = document.querySelectorAll('.timeline-reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, currentObserver) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                currentObserver.unobserve(entry.target);
            });
        }, { threshold: 0.04, rootMargin: '0px 0px 90px 0px' });
        revealItems.forEach(item => observer.observe(item));
        root.classList.add('reveal-ready');
    } else {
        revealItems.forEach(item => item.classList.add('is-visible'));
    }

    const counter = document.querySelector('[data-relationship-counter]');
    if (counter && counter.dataset.startDate) {
        const [year, month, day] = counter.dataset.startDate.split('-').map(Number);
        const start = new Date(year, month - 1, day).getTime();
        const values = {
            days: counter.querySelector('[data-days]'),
            hours: counter.querySelector('[data-hours]'),
            minutes: counter.querySelector('[data-minutes]'),
            seconds: counter.querySelector('[data-seconds]')
        };

        const updateCounter = () => {
            let elapsed = Math.max(0, Date.now() - start);
            const days = Math.floor(elapsed / 86400000);
            elapsed %= 86400000;
            const hours = Math.floor(elapsed / 3600000);
            elapsed %= 3600000;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            values.days.textContent = days.toLocaleString();
            values.hours.textContent = String(hours).padStart(2, '0');
            values.minutes.textContent = String(minutes).padStart(2, '0');
            values.seconds.textContent = String(seconds).padStart(2, '0');
        };

        updateCounter();
        window.setInterval(updateCounter, 1000);
    }

    const particles = document.querySelector('[data-particle-field]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (particles && !reducedMotion) {
        const particleCount = window.innerWidth < 700 ? 7 : 12;
        for (let index = 0; index < particleCount; index += 1) {
            const particle = document.createElement('i');
            particle.style.setProperty('--x', `${8 + Math.random() * 84}%`);
            particle.style.setProperty('--y', `${18 + Math.random() * 72}%`);
            particle.style.setProperty('--size', `${2 + Math.random() * 2}px`);
            particle.style.setProperty('--duration', `${7 + Math.random() * 6}s`);
            particle.style.setProperty('--delay', `${Math.random() * -12}s`);
            particles.appendChild(particle);
        }
    }
})();

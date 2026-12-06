(() => {
  const eventList = document.querySelector('[data-timeline-events]');
  const counter = document.querySelector('[data-relationship-counter]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icons = {
    spark: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 24 16l12 4-12 4-4 12-4-12-12-4 12-4 4-12Z"/></svg>',
    message: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 9h26v19H19l-9 6v-6H7V9Z"/><path d="M13 16h14M13 21h10"/></svg>',
    heart: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 34S7 25 7 16a7 7 0 0 1 13-3 7 7 0 0 1 13 3c0 9-13 18-13 18Z"/></svg>',
    flower: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 17c-7-9 1-15 5-10 2 3 0 7-5 10Zm3 3c10-7 15 1 10 5-3 2-7 0-10-5Zm-3 3c7 10-1 15-5 10-2-3 0-7 5-10Zm-3-3C7 27 2 19 7 15c3-2 7 0 10 5Z"/><circle cx="20" cy="20" r="3"/></svg>'
  };
  const formatDate = value => value ? new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(`${value}T12:00:00`)) : 'DATE TO BE ADDED';
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

  const updateCounter = startDate => {
    if (!counter || !startDate) return;
    const start = new Date(`${startDate}T00:00:00`).getTime();
    const values = Object.fromEntries(['days', 'hours', 'minutes', 'seconds'].map(key => [key, counter.querySelector(`[data-${key}]`)]));
    const tick = () => {
      let elapsed = Math.max(0, Date.now() - start);
      const days = Math.floor(elapsed / 86400000); elapsed %= 86400000;
      const hours = Math.floor(elapsed / 3600000); elapsed %= 3600000;
      const minutes = Math.floor(elapsed / 60000); const seconds = Math.floor((elapsed % 60000) / 1000);
      values.days.textContent = days.toLocaleString(); values.hours.textContent = String(hours).padStart(2, '0');
      values.minutes.textContent = String(minutes).padStart(2, '0'); values.seconds.textContent = String(seconds).padStart(2, '0');
    };
    tick(); window.setInterval(tick, 1000);
  };

  fetch('data/timeline.json').then(response => {
    if (!response.ok) throw new Error('Timeline data unavailable');
    return response.json();
  }).then(data => {
    if (eventList) eventList.innerHTML = (data.events || []).map((event, index) => `
      <li class="timeline-item ${index % 2 === 0 ? 'timeline-left' : 'timeline-right'} timeline-reveal" style="--event-index:${index}">
        <span class="timeline-node" aria-hidden="true"><span>${String(index + 1).padStart(2, '0')}</span></span>
        <article class="event-card"><div class="event-card-top"><span class="event-icon" aria-hidden="true">${icons[event.icon] || icons.spark}</span><span class="event-index">A MOMENT TO KEEP</span></div>
          <p class="event-date">${formatDate(event.date)}</p><h2>${escapeHtml(event.title)}</h2>
          <p class="event-description">${escapeHtml(event.description || 'This moment is waiting for your words.')}</p>
          <details class="event-details"><summary><span>Open this memory</span><span class="details-plus" aria-hidden="true">+</span></summary><div class="event-memory"><p>${escapeHtml(event.description || 'This moment is waiting for your words.')}</p></div></details>
        </article>
      </li>`).join('');
    updateCounter(data.relationshipStartDate);
  }).catch(() => {
    if (eventList) eventList.innerHTML = '<li class="event-card">The story details are unavailable right now.</li>';
  }).finally(() => {
    const items = document.querySelectorAll('.timeline-reveal');
    if ('IntersectionObserver' in window && !reducedMotion) {
      const observer = new IntersectionObserver((entries, current) => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible'); current.unobserve(entry.target);
      }), { threshold: .04, rootMargin: '0px 0px 90px 0px' });
      items.forEach(item => observer.observe(item)); document.documentElement.classList.add('reveal-ready');
    } else items.forEach(item => item.classList.add('is-visible'));
    const particles = document.querySelector('[data-particle-field]');
    if (particles && !reducedMotion) for (let i = 0, count = innerWidth < 700 ? 7 : 12; i < count; i += 1) {
      const dot = document.createElement('i'); dot.style.setProperty('--x', `${8 + Math.random() * 84}%`);
      dot.style.setProperty('--y', `${18 + Math.random() * 72}%`); dot.style.setProperty('--size', `${2 + Math.random() * 2}px`);
      dot.style.setProperty('--duration', `${7 + Math.random() * 6}s`); dot.style.setProperty('--delay', `${Math.random() * -12}s`); particles.append(dot);
    }
  });
})();

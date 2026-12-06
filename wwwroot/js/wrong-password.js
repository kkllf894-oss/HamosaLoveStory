(() => {
    const toast = document.querySelector('[data-wrong-password]');
    const closeButton = document.querySelector('[data-dismiss-wrong-password]');
    closeButton?.addEventListener('click', () => toast?.remove());
})();

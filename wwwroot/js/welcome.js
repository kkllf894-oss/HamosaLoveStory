(() => {
    const dialog = document.querySelector('[data-dedication-dialog]');
    const continueButton = document.querySelector('[data-dismiss-dedication]');
    const enterButton = document.querySelector('.enter-button');
    if (!dialog || !continueButton) return;

    try {
        if (window.sessionStorage.getItem('hamosa-dedication-seen') === 'true') {
            dialog.close();
            return;
        }

        if (!dialog.matches(':modal')) {
            dialog.close();
            dialog.showModal();
        }
    } catch {
        if (!dialog.open) dialog.showModal();
    }

    continueButton.addEventListener('click', () => {
        try { window.sessionStorage.setItem('hamosa-dedication-seen', 'true'); }
        catch { /* The dialog remains usable when storage is unavailable. */ }
        dialog.close();
        enterButton?.focus();
    });
})();

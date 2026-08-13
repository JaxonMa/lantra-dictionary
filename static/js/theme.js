// theme.js - Light/dark theme switching logic

(function () {
    const STORAGE_KEY = 'lantra-theme';
    const root = document.documentElement;

    function current() {
        return root.getAttribute('data-theme') || 'light';
    }

    function apply(theme, persist) {
        root.setAttribute('data-theme', theme);
        if (persist) {
            try {
                localStorage.setItem(STORAGE_KEY, theme);
            } catch (e) {}
        }
    }

    // Wire up the toggle button in the page header.
    function initToggle() {
        const btn = document.getElementById('themeToggle');
        if (!btn) return;
        btn.addEventListener('click', () => {
            apply(current() === 'dark' ? 'light' : 'dark', true);
        });
    }

    // Follow the system theme unless the user picked a theme explicitly.
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    if (media.addEventListener) {
        media.addEventListener('change', (event) => {
            let stored = null;
            try {
                stored = localStorage.getItem(STORAGE_KEY);
            } catch (err) {}
            if (!stored) apply(event.matches ? 'dark' : 'light', false);
        });
    }

    document.addEventListener('DOMContentLoaded', initToggle);
})();

// theme.js - 蓝雀词典深浅色主题切换逻辑
(function () {
    const STORAGE_KEY = 'lantra-theme';
    const root = document.documentElement;

    function current() {
        return root.getAttribute('data-theme') || 'light';
    }

    function apply(theme, persist) {
        root.setAttribute('data-theme', theme);
        if (persist) {
            try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) {}
        }
    }

    // 初始化主题切换按钮
    function initToggle() {
        const btn = document.getElementById('themeToggle');
        if (!btn) return;
        btn.addEventListener('click', function () {
            apply(current() === 'dark' ? 'light' : 'dark', true);
        });
    }

    // 系统主题变化时，若用户未手动指定，则跟随系统
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    if (media.addEventListener) {
        media.addEventListener('change', function (e) {
            let stored = null;
            try { stored = localStorage.getItem(STORAGE_KEY); } catch (err) {}
            if (!stored) apply(e.matches ? 'dark' : 'light', false);
        });
    }

    document.addEventListener('DOMContentLoaded', initToggle);
})();

// index-animation.js - Home page animation effects

// Entrance animation for the title and search bar on load.
function initPageAnimation() {
    const headerContainer = document.querySelector('.header-container');
    const searchContainer = document.querySelector('.search-container');

    [headerContainer, searchContainer].forEach((element) => {
        if (!element) return;
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
    });

    if (headerContainer) {
        headerContainer.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        headerContainer.style.transform = 'translateY(-20px)';
    }

    if (searchContainer) {
        searchContainer.style.transition = 'opacity 0.6s ease 0.2s, transform 0.6s ease 0.2s';
    }

    setTimeout(() => {
        [headerContainer, searchContainer].forEach((element) => {
            if (!element) return;
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        });
    }, 100);
}

document.addEventListener('DOMContentLoaded', () => {
    initPageAnimation();
    initSearchBoxAnimation(document.getElementById('searchInput'));
});

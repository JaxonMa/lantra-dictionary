// search-results-animation.js - Search results page animation effects

// Staggered entrance animation for the page sections on load.
function initPageAnimation() {
    const topSection = document.getElementById('topSection');
    if (topSection) {
        topSection.style.opacity = '0';
        topSection.style.transform = 'translateY(-20px)';
        topSection.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    }

    // Fade in the logo, subtitle and search bar one after another.
    const logo = document.querySelector('.logo');
    const subTitle = document.querySelector('.sub-title');
    const searchContainer = document.querySelector('.header .search-container');
    [logo, subTitle, searchContainer].forEach((element) => {
        if (!element) return;
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
    });

    if (logo) {
        logo.style.transition = 'opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s';
    }
    if (subTitle) {
        subTitle.style.transition = 'opacity 0.7s ease 0.2s, transform 0.7s ease 0.2s';
    }
    if (searchContainer) {
        searchContainer.style.transition = 'opacity 0.8s ease 0.3s, transform 0.8s ease 0.3s';
    }

    const definitionSection = document.querySelector('.definition-section');
    if (definitionSection) {
        definitionSection.style.opacity = '0';
        definitionSection.style.transform = 'translateY(20px)';
        definitionSection.style.transition = 'opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s';
    }

    // Kick off the transitions on the next frame.
    setTimeout(() => {
        [topSection, logo, subTitle, searchContainer, definitionSection].forEach((element) => {
            if (!element) return;
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        });
    }, 100);
}

// Toggle the back-to-top button based on the scroll position.
function initBackToTopAnimation() {
    const backToTopBtn = document.getElementById('backToTop');
    if (!backToTopBtn) return;

    window.addEventListener('scroll', () => {
        backToTopBtn.classList.toggle('show', window.scrollY > 300);
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Fade an element in with an optional stagger delay.
function showResultWithAnimation(element, delay = 0) {
    if (!element) return;

    element.style.opacity = '0';
    element.style.transform = 'translateY(20px)';
    element.style.transition = `opacity 0.6s ease ${delay}s, transform 0.6s ease ${delay}s`;

    requestAnimationFrame(() => {
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
    });
}

// Re-run the result area animation after every new search.
function animateSearchResults() {
    const characterItems = document.querySelectorAll('#characterContainer .character-box');
    const definitionCards = document.querySelectorAll('.definition-card');

    characterItems.forEach((item, index) => {
        showResultWithAnimation(item, 0.04 * index);
    });

    definitionCards.forEach((card, index) => {
        showResultWithAnimation(card, 0.06 * (index + 1));
    });
}

// Exposed so the business logic can trigger it after each new search.
window.animateSearchResults = animateSearchResults;

document.addEventListener('DOMContentLoaded', () => {
    initPageAnimation();
    initSearchBoxAnimation(document.getElementById('searchInput'));
    initBackToTopAnimation();
});

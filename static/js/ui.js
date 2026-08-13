// ui.js - Shared UI helpers used by the index and search results pages

// Clear the placeholder on focus and restore it on blur.
function initSearchBoxAnimation(searchInput) {
    if (!searchInput) return;

    searchInput.addEventListener('focus', function () {
        this.style.transform = 'translateY(-2px)';
        this.setAttribute('data-placeholder', this.getAttribute('placeholder'));
        this.setAttribute('placeholder', '');
    });

    searchInput.addEventListener('blur', function () {
        this.style.transform = 'translateY(0)';
        if (this.value === '') {
            this.setAttribute('placeholder', this.getAttribute('data-placeholder') || '输入汉字/词语，回车查询');
        }
    });
}

// Show an auto-dismissing hint bubble below the given search input.
function showSearchHint(inputElement, message) {
    const wrapper = inputElement.closest('.search-input-wrapper');
    if (!wrapper) return;

    clearTimeout(showSearchHint.hintTimer);
    clearTimeout(showSearchHint.hintHideTimer);

    let bubble = wrapper.querySelector('.search-hint-bubble');
    if (!bubble) {
        bubble = document.createElement('div');
        bubble.className = 'search-hint-bubble';
        wrapper.appendChild(bubble);
    }

    // Restart the entry animation even when the bubble is already visible.
    bubble.classList.remove('hint-leaving');
    void bubble.offsetWidth;
    bubble.textContent = message;

    // Fade out after about 2 seconds, then remove the element.
    showSearchHint.hintTimer = setTimeout(() => {
        bubble.classList.add('hint-leaving');
        showSearchHint.hintHideTimer = setTimeout(() => {
            bubble.remove();
        }, 300);
    }, 2000);
}

window.initSearchBoxAnimation = initSearchBoxAnimation;
window.showSearchHint = showSearchHint;

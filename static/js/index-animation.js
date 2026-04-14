// index-animation.js - 蓝雀词典首页动画效果

// 页面加载动画
function initPageAnimation() {
    const headerContainer = document.querySelector('.header-container');
    const searchContainer = document.querySelector('.search-container');

    [headerContainer, searchContainer].forEach((el) => {
        if (!el) return;
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
    });

    if (headerContainer) {
        headerContainer.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        headerContainer.style.transform = 'translateY(-20px)';
    }

    if (searchContainer) {
        searchContainer.style.transition = 'opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s';
    }

    setTimeout(() => {
        if (headerContainer) {
            headerContainer.style.opacity = '1';
            headerContainer.style.transform = 'translateY(0)';
        }

        if (searchContainer) {
            searchContainer.style.opacity = '1';
            searchContainer.style.transform = 'translateY(0)';
        }
    }, 100);
}

// 初始化搜索框动画（与搜索结果页一致）
function initSearchBoxAnimation() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;

    searchInput.addEventListener('focus', function() {
        this.style.transform = 'translateY(-2px)';
        this.setAttribute('data-placeholder', this.getAttribute('placeholder'));
        this.setAttribute('placeholder', '');
    });

    searchInput.addEventListener('blur', function() {
        this.style.transform = 'translateY(0)';
        if (this.value === '') {
            this.setAttribute('placeholder', this.getAttribute('data-placeholder') || '输入汉字/词语，回车查询');
        }
    });
}

document.addEventListener('DOMContentLoaded', function() {
    initPageAnimation();
    initSearchBoxAnimation();
});

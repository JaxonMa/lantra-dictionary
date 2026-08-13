// index.js - 首页搜索业务逻辑
document.addEventListener('DOMContentLoaded', function() {
    const searchBox = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    if (!searchBox) return;

    function performSearch() {
        const query = searchBox.value.trim();
        if (query) {
            sessionStorage.setItem('query', query);
            window.location.href = '/search-results';
        } else {
            showSearchHint('请输入需要查询的汉字或词语');
        }
    }

    // 在搜索框下方弹出提示气泡，短暂展示后自动消失
    let hintTimer = null;
    let hintHideTimer = null;
    function showSearchHint(message) {
        const wrapper = searchBox.closest('.search-input-wrapper');
        if (!wrapper) return;

        clearTimeout(hintTimer);
        clearTimeout(hintHideTimer);

        let bubble = wrapper.querySelector('.search-hint-bubble');
        if (!bubble) {
            bubble = document.createElement('div');
            bubble.className = 'search-hint-bubble';
            wrapper.appendChild(bubble);
        }

        // 重置动画状态
        bubble.classList.remove('hint-leaving');
        void bubble.offsetWidth;
        bubble.textContent = message;

        // 展示约 2 秒后淡出
        hintTimer = setTimeout(() => {
            bubble.classList.add('hint-leaving');
            hintHideTimer = setTimeout(() => {
                bubble.remove();
            }, 300);
        }, 2000);
    }

    // 回车触发搜索
    searchBox.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            performSearch();
        }
    });

    if (searchButton) {
        searchButton.addEventListener('click', function() {
            performSearch();
        });
    }
});
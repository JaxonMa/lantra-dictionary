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
            showSearchHint(searchBox, '请输入需要查询的汉字或词语');
        }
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
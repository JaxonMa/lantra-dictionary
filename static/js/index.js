// index.js - Home page search business logic

document.addEventListener('DOMContentLoaded', () => {
    const searchBox = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    if (!searchBox) return;

    // Store the query in sessionStorage and open the results page.
    function performSearch() {
        const query = searchBox.value.trim();
        if (query) {
            sessionStorage.setItem('query', query);
            window.location.href = '/search-results';
        } else {
            showSearchHint(searchBox, '请输入需要查询的汉字或词语');
        }
    }

    searchBox.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            performSearch();
        }
    });

    if (searchButton) {
        searchButton.addEventListener('click', performSearch);
    }
});

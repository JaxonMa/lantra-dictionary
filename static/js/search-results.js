// search-results.js - Search results page business logic

document.addEventListener('DOMContentLoaded', function () {
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    const characterContainer = document.getElementById('characterContainer');
    const definitionContainer = document.getElementById('definitionContainer');

    const originalPlaceholder = searchInput.getAttribute('placeholder') || '输入汉字/词语，回车查询';

    // Restore the last query (stored in sessionStorage) so a refresh keeps the result.
    const initialQuery = (sessionStorage.getItem('query') || '').trim();
    if (initialQuery) {
        lookup(initialQuery);
    } else {
        window.location.href = '/';
        return;
    }

    // Fetch the lookup API and render the matching result.
    async function lookup(query) {
        const normalizedQuery = (query || '').trim();
        if (!normalizedQuery) {
            window.location.href = '/';
            return;
        }

        sessionStorage.setItem('query', normalizedQuery);
        showLoadingState();

        try {
            const response = await fetch(`/lookup/${encodeURIComponent(normalizedQuery)}`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
            });
            if (!response.ok) {
                throw new Error(`请求失败: ${response.status}`);
            }

            const data = await response.json();

            if (data.char) {
                displayCharacterResult(data);
            } else if (data.word) {
                displayWordResult(data);
            } else if (data.error) {
                displayNoResult(normalizedQuery, data.error);
            } else {
                displayNoResult(normalizedQuery, '返回数据格式不正确');
            }

            if (typeof window.animateSearchResults === 'function') {
                window.animateSearchResults();
            }
        } catch (error) {
            console.error('Search request failed:', error);
            displayNoResult(normalizedQuery, `请求失败: ${error.message}`);
        }

        clearSearchInput();
        searchInput.blur();
    }

    async function handleSearchSubmit() {
        const query = searchInput.value.trim();
        if (query) {
            await lookup(query);
        } else {
            showSearchHint(searchInput, '请输入需要查询的汉字或词语');
        }
    }

    searchInput.addEventListener('keydown', async (event) => {
        if (event.key === 'Enter') {
            await handleSearchSubmit();
        }
    });

    if (searchButton) {
        searchButton.addEventListener('click', async () => {
            await handleSearchSubmit();
        });
    }

    // Empty the input and restore the original placeholder after a search.
    function clearSearchInput() {
        searchInput.value = '';
        searchInput.setAttribute('placeholder', originalPlaceholder);
    }

    // Build a glass card with a section title.
    function createDefinitionCard(title) {
        const card = document.createElement('div');
        card.className = 'definition-card';

        const cardTitle = document.createElement('h2');
        cardTitle.className = 'card-title';
        cardTitle.textContent = title;
        card.appendChild(cardTitle);

        return card;
    }

    // Build the pinyin pill plus the big character square for one character.
    function buildCharacterBox(char, pinyin) {
        const characterBox = document.createElement('div');
        characterBox.className = 'character-box';

        const pinyinBox = document.createElement('div');
        pinyinBox.className = 'pinyin-box';
        pinyinBox.textContent = pinyin || '';

        const characterSquare = document.createElement('div');
        characterSquare.className = 'character-square';

        const characterElement = document.createElement('div');
        characterElement.className = 'character';
        characterElement.textContent = char;

        characterSquare.appendChild(characterElement);
        characterBox.appendChild(pinyinBox);
        characterBox.appendChild(characterSquare);

        return characterBox;
    }

    // Show a "searching" card while the request is in flight.
    function showLoadingState() {
        characterContainer.innerHTML = '';
        definitionContainer.innerHTML = '';

        const loadingCard = createDefinitionCard('搜索中...');

        const loadingText = document.createElement('div');
        loadingText.className = 'no-data';
        loadingText.textContent = '正在查询词典，请稍候...';
        loadingCard.appendChild(loadingText);

        definitionContainer.appendChild(loadingCard);
    }

    // Render a single-character result: character display, definitions and related characters.
    function displayCharacterResult(data) {
        characterContainer.innerHTML = '';

        const characterBox = buildCharacterBox(
            data.char,
            Array.isArray(data.pinyin) ? data.pinyin.join(' / ') : data.pinyin
        );

        // Append the radical info pill below the character square.
        if (data.radicals) {
            const detailsContainer = document.createElement('div');
            detailsContainer.className = 'character-details-container';

            const radicalBox = document.createElement('div');
            radicalBox.className = 'character-info-box';
            radicalBox.textContent = `部首：${data.radicals}`;
            detailsContainer.appendChild(radicalBox);

            characterBox.appendChild(detailsContainer);
        }

        characterContainer.appendChild(characterBox);

        definitionContainer.innerHTML = '';

        const definitionCard = createDefinitionCard(`释义 - ${data.char}`);

        // One entry per pronunciation, each with its own explanation list.
        data.pronunciations?.forEach((pronunciation) => {
            const pronunciationItem = document.createElement('div');
            pronunciationItem.className = 'pronunciation-item';

            const pinyinElement = document.createElement('div');
            pinyinElement.className = 'pronunciation-pinyin';
            pinyinElement.textContent = `拼音：${pronunciation.pinyin}`;
            pronunciationItem.appendChild(pinyinElement);

            if (pronunciation.explanation && pronunciation.explanation.length > 0) {
                const explanationList = document.createElement('ul');
                explanationList.className = 'explanation-list';

                pronunciation.explanation.forEach((explanation) => {
                    const item = document.createElement('li');
                    item.textContent = explanation;
                    explanationList.appendChild(item);
                });

                pronunciationItem.appendChild(explanationList);
            }

            definitionCard.appendChild(pronunciationItem);
        });

        definitionContainer.appendChild(definitionCard);

        // Related characters are clickable tags that trigger a new lookup.
        const relatedWordsCard = createDefinitionCard('相关字词');

        if (data.related_char && data.related_char.length > 0) {
            const relatedWords = document.createElement('div');
            relatedWords.className = 'related-words';

            data.related_char.forEach((char) => {
                const wordTag = document.createElement('div');
                wordTag.className = 'word-tag';
                wordTag.textContent = char;

                wordTag.addEventListener('click', async () => {
                    searchInput.value = char;
                    searchInput.focus();
                    await lookup(char);
                });

                relatedWords.appendChild(wordTag);
            });

            relatedWordsCard.appendChild(relatedWords);
        } else {
            const noData = document.createElement('div');
            noData.className = 'no-data';
            noData.textContent = '暂无相关字词';
            relatedWordsCard.appendChild(noData);
        }

        definitionContainer.appendChild(relatedWordsCard);
    }

    // Render a multi-character word result: one square per character, then the definitions.
    function displayWordResult(data) {
        characterContainer.innerHTML = '';

        const chars = data.word.split('');
        const pinyins = data.pinyin ? data.pinyin.split(' ') : [];

        chars.forEach((char, index) => {
            characterContainer.appendChild(buildCharacterBox(char, pinyins[index]));
        });

        definitionContainer.innerHTML = '';

        const definitionCard = createDefinitionCard(`释义 - ${data.word}`);

        if (data.pinyin) {
            const pinyinItem = document.createElement('div');
            pinyinItem.className = 'definition-item';

            const pinyinType = document.createElement('div');
            pinyinType.className = 'definition-type';
            pinyinType.textContent = '拼音';
            pinyinItem.appendChild(pinyinType);

            const pinyinText = document.createElement('div');
            pinyinText.className = 'definition-text';
            pinyinText.textContent = data.pinyin;
            pinyinItem.appendChild(pinyinText);

            definitionCard.appendChild(pinyinItem);
        }

        if (data.explanation) {
            const explanationItem = document.createElement('div');
            explanationItem.className = 'definition-item';

            const explanationType = document.createElement('div');
            explanationType.className = 'definition-type';
            explanationType.textContent = '解释';
            explanationItem.appendChild(explanationType);

            const explanationText = document.createElement('div');
            explanationText.className = 'definition-text';
            explanationText.textContent = data.explanation;
            explanationItem.appendChild(explanationText);

            definitionCard.appendChild(explanationItem);
        }

        definitionContainer.appendChild(definitionCard);
    }

    // Show a "not found" card, optionally with the server error message.
    function displayNoResult(query, errorMessage = '') {
        characterContainer.innerHTML = '';
        definitionContainer.innerHTML = '';

        const noResultCard = createDefinitionCard('搜索结果');

        const noResultText = document.createElement('div');
        noResultText.className = 'no-data';
        noResultText.textContent = `未找到 "${query}" 的释义`;
        noResultCard.appendChild(noResultText);

        if (errorMessage) {
            const errorText = document.createElement('div');
            errorText.className = 'no-data';
            errorText.style.fontSize = '0.9rem';
            errorText.style.color = '#888';
            errorText.textContent = `错误信息: ${errorMessage}`;
            noResultCard.appendChild(errorText);
        }

        definitionContainer.appendChild(noResultCard);
    }
});

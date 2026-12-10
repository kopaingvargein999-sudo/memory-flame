document.addEventListener('DOMContentLoaded', function () {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.site-nav');

  if (!menuButton || !navigation) {
    return;
  }

  menuButton.addEventListener('click', function () {
    const isOpen = navigation.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    menuButton.textContent = isOpen ? '×' : '☰';
  });

  navigation.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      navigation.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Открыть меню');
      menuButton.textContent = '☰';
    });
  });
});



document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('wiki-search-form');
  const input = document.getElementById('wiki-search-input');
  const status = document.getElementById('wiki-status');
  const results = document.getElementById('wiki-results');

  if (!form || !input || !status || !results) return;

  async function searchWikipedia(query) {
    status.textContent = 'Ищем материалы…';
    results.replaceChildren();
    const params = new URLSearchParams({
      action: 'query', list: 'search', srsearch: query, srlimit: '6',
      srprop: 'snippet', format: 'json', origin: '*', utf8: '1'
    });

    try {
      const response = await fetch('https://ru.wikipedia.org/w/api.php?' + params.toString());
      if (!response.ok) throw new Error('Сервис временно недоступен');
      const data = await response.json();
      const pages = data && data.query && data.query.search ? data.query.search : [];

      if (!pages.length) {
        status.textContent = 'По этому запросу ничего не найдено. Попробуйте изменить формулировку.';
        return;
      }

      status.textContent = 'Найдено материалов: ' + pages.length;
      pages.forEach(function (page) {
        const card = document.createElement('article');
        card.className = 'api-result-card';
        const title = document.createElement('h3');
        const link = document.createElement('a');
        link.href = 'https://ru.wikipedia.org/?curid=' + encodeURIComponent(page.pageid);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = page.title;
        title.appendChild(link);
        const excerpt = document.createElement('p');
        excerpt.textContent = (page.snippet || '').replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
        card.append(title, excerpt);
        results.appendChild(card);
      });
    } catch (error) {
      status.textContent = 'Не удалось загрузить материалы. Проверьте подключение к интернету и попробуйте ещё раз.';
    }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const query = input.value.trim();
    if (query) searchWikipedia(query);
  });

  searchWikipedia(input.value.trim());
});
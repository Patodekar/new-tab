// The search bar finds matching apps on the bar and submits web searches to Google.
const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } };

export function createSearch({ root, getOptions, getApps = () => [], getIcon = () => '' }) {
  root.innerHTML = `
    <div class="search-results" role="listbox" aria-label="Matching apps" hidden></div>
    <form class="google-search" role="search" action="https://www.google.com/search">
      <svg class="google-search-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.25"/>
        <path d="m15 15 4.5 4.5"/>
      </svg>
      <input type="search" name="q" placeholder="Search Google or apps" aria-label="Search Google or apps" autocomplete="off" required>
      <span class="search-key" aria-hidden="true">/</span>
      <button type="submit" aria-label="Submit Google search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5"/></svg>
      </button>
    </form>`;
  const form = root.querySelector('form');
  const input = form.elements.q;
  const list = root.querySelector('.search-results');
  let matches = [];
  let activeIdx = -1;

  function hideResults() {
    matches = [];
    activeIdx = -1;
    list.hidden = true;
    list.replaceChildren();
  }

  function setActive(idx) {
    activeIdx = idx;
    list.querySelectorAll('.search-hit').forEach((el, i) => {
      el.classList.toggle('active', i === activeIdx);
      el.setAttribute('aria-selected', String(i === activeIdx));
    });
  }

  function openApp(app) {
    if (!app) return;
    hideResults();
    input.value = '';
    if (getOptions().newTab && !app.builtin) {
      window.open(app.url, '_blank', 'noopener');
    } else {
      location.href = app.url;
    }
  }

  function renderResults() {
    const q = input.value.trim().toLowerCase();
    if (!q) { hideResults(); return; }
    const apps = getApps() || [];
    matches = apps
      .filter((app) => {
        const name = (app.name || '').toLowerCase();
        const url = (app.url || '').toLowerCase();
        return name.includes(q) || hostOf(url).includes(q) || url.includes(q);
      })
      .sort((a, b) => {
        const aStarts = (a.name || '').toLowerCase().startsWith(q) ? 0 : 1;
        const bStarts = (b.name || '').toLowerCase().startsWith(q) ? 0 : 1;
        return aStarts - bStarts;
      })
      .slice(0, 6);

    if (!matches.length) { hideResults(); return; }
    activeIdx = -1;
    list.replaceChildren(...matches.map((app, i) => {
      const a = document.createElement('a');
      a.className = 'search-hit';
      a.href = app.url;
      a.setAttribute('role', 'option');
      a.setAttribute('aria-selected', 'false');
      if (getOptions().newTab && !app.builtin) { a.target = '_blank'; a.rel = 'noopener'; }

      const iconWrap = document.createElement('span');
      iconWrap.className = 'search-hit-icon';
      const img = document.createElement('img');
      img.alt = '';
      img.src = getIcon(app);
      iconWrap.append(img);

      const meta = document.createElement('span');
      meta.className = 'search-hit-meta';
      const name = document.createElement('strong');
      name.textContent = app.name;
      const host = document.createElement('small');
      host.textContent = app.builtin === 'notes' ? 'Built-in app' : hostOf(app.url) || app.url;
      meta.append(name, host);

      a.append(iconWrap, meta);
      a.addEventListener('pointerenter', () => setActive(i));
      a.addEventListener('click', () => {
        hideResults();
        input.value = '';
      });
      return a;
    }));
    list.hidden = false;
  }

  form.addEventListener('submit', (event) => {
    input.value = input.value.trim();
    if (!input.value) { event.preventDefault(); return; }
    if (activeIdx >= 0 && matches[activeIdx]) {
      event.preventDefault();
      openApp(matches[activeIdx]);
      return;
    }
    hideResults();
    form.target = getOptions().newTab ? '_blank' : '_self';
  });

  input.addEventListener('input', renderResults);
  input.addEventListener('focus', renderResults);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' && matches.length) {
      event.preventDefault();
      setActive(activeIdx < matches.length - 1 ? activeIdx + 1 : 0);
    } else if (event.key === 'ArrowUp' && matches.length) {
      event.preventDefault();
      setActive(activeIdx > 0 ? activeIdx - 1 : matches.length - 1);
    } else if (event.key === 'Escape') {
      if (!list.hidden) {
        hideResults();
      } else {
        input.value = '';
        input.blur();
      }
    }
  });

  document.addEventListener('pointerdown', (event) => {
    if (!list.hidden && !root.contains(event.target)) hideResults();
  });

  document.addEventListener('keydown', (event) => {
    if (root.hidden || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (document.querySelector('dialog[open], .notes-overlay:not([hidden])') ||
        event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (event.key === '/') {
      event.preventDefault();
      input.focus();
    } else if (getOptions().anywhere && event.key.length === 1 && /\S/.test(event.key)) {
      event.preventDefault();
      input.focus();
      input.value = event.key;
      renderResults();
    }
  });
}

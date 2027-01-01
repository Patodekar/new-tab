import { fmtTime } from './timefmt.js';

const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const node = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
const bookmarksApi = globalThis.chrome?.bookmarks;

function bookmarkFolders(root, trail = '') {
  return (root.children ?? []).flatMap((item) => {
    if (!item.children) return [];
    const label = trail ? `${trail} / ${item.title}` : item.title;
    return [{ item, label }, ...bookmarkFolders(item, label)];
  });
}

function bookmarkLinks(folder) {
  return (folder.children ?? []).flatMap((item) => {
    if (item.children) return bookmarkLinks(item);
    try {
      const url = new URL(item.url);
      if (['https:', 'http:', 'ftp:', 'file:'].includes(url.protocol)) return [item];
    } catch { /* Invalid and script-based bookmark entries are omitted. */ }
    return [];
  });
}

let bookmarkTree;
let bookmarkRequest;
async function loadBookmarks() {
  if (bookmarkTree) return bookmarkTree;
  if (!bookmarkRequest) {
    bookmarkRequest = bookmarksApi.getTree().then(([root]) => {
      bookmarkTree = root;
      return root;
    }).finally(() => { bookmarkRequest = null; });
  }
  return bookmarkRequest;
}
for (const event of ['onCreated', 'onChanged', 'onMoved', 'onRemoved', 'onChildrenReordered', 'onImportEnded']) {
  bookmarksApi?.[event]?.addListener(() => {
    bookmarkTree = undefined;
    for (const list of document.querySelectorAll('.type-bookmarks .w-body')) list.refreshBookmarks?.();
  });
}

function mountBookmarks(body, widget, api) {
  const list = node('ul', '');
  list.className = 'bookmark-items';
  const folder = node('select', '');
  folder.ariaLabel = 'Bookmark folder';
  const status = node('p', '');
  status.className = 'dashboard-widget-status';
  status.role = 'status';
  body.append(folder, list, status);
  folder.hidden = true;

  async function render() {
    if (!bookmarksApi) {
      status.textContent = 'Load New Tab as an extension to show your Chrome bookmarks.';
      return;
    }
    try {
      const root = await loadBookmarks();
      const folders = bookmarkFolders(root);
      const active = folders.find(({ item }) => item.id === widget.data.folder)?.item ?? root;
      folder.replaceChildren(new Option('All bookmarks', ''),
        ...folders.map(({ item, label }) => new Option(label, item.id)));
      folder.value = active === root ? '' : active.id;
      folder.hidden = folders.length === 0;
      const links = bookmarkLinks(active);
      list.replaceChildren(...links.map((item) => {
        const link = node('a', item.title || item.url);
        link.href = item.url;
        link.title = item.title || item.url;
        const li = node('li', '');
        li.append(link);
        return li;
      }));
      status.textContent = links.length ? '' : 'No bookmarks in this folder.';
    } catch {
      status.textContent = 'Chrome bookmarks are unavailable.';
    }
  }
  folder.addEventListener('change', () => {
    widget.data.folder = folder.value;
    api.save();
    render();
  });
  body.refreshBookmarks = render;
  render();
}

async function spotifyStatus(action) {
  const tabs = globalThis.chrome?.tabs;
  if (!tabs?.query) return { message: 'Load New Tab as an extension to control Spotify.' };
  const candidates = await tabs.query({ url: 'https://open.spotify.com/*' });
  candidates.sort((a, b) => Number(b.audible) - Number(a.audible) || Number(b.active) - Number(a.active));
  for (const tab of candidates) {
    try {
      const state = await tabs.sendMessage(tab.id, { type: 'new-tab-spotify' });
      if (!state?.ready) continue;
      return action ? await tabs.sendMessage(tab.id, { type: 'new-tab-spotify', action }) : state;
    } catch { /* A Spotify tab can be reloading or predate the extension install. */ }
  }
  return { message: candidates.length ? 'Open the player in your Spotify tab. Reload that tab after installing New Tab.' : 'Open Spotify to use playback controls.' };
}

function mountSpotify(body) {
  const track = node('strong', '');
  track.className = 'spotify-track';
  const detail = node('p', '');
  detail.className = 'dashboard-widget-status';
  const controls = node('div', '');
  controls.className = 'spotify-controls';
  const buttons = [
    ['previous', 'Previous track', '‹'],
    ['toggle', 'Play or pause', '▶'],
    ['next', 'Next track', '›'],
  ].map(([action, label, symbol]) => {
    const button = node('button', symbol);
    button.type = 'button';
    button.ariaLabel = label;
    button.disabled = true;
    button.addEventListener('click', () => refresh(action));
    return button;
  });
  controls.append(...buttons);
  const open = node('a', 'Open Spotify');
  open.className = 'spotify-open';
  open.href = 'https://open.spotify.com/';
  open.target = '_blank';
  open.rel = 'noopener';
  body.append(track, detail, controls, open);

  let latest = 0;
  async function refresh(action) {
    const version = ++latest;
    const state = await spotifyStatus(action).catch(() => ({ message: 'Spotify is unavailable.' }));
    if (version !== latest || !state) return;
    track.textContent = state.track || '';
    detail.textContent = state.message || state.artist || 'Spotify is connected.';
    buttons.forEach((button) => { button.disabled = !state.ready; });
    buttons[1].ariaLabel = state.playLabel || 'Play or pause';
    buttons[1].textContent = /pause/i.test(state.playLabel) && state.playLabel !== 'Play or pause' ? 'Ⅱ' : '▶';
  }
  body.refreshSpotify = refresh;
  refresh();
}

setInterval(() => {
  if (document.hidden) return;
  const now = new Date();
  for (const time of document.querySelectorAll('.widget-local-time')) {
    const value = fmtTime(now);
    if (time.textContent !== value) time.textContent = value;
  }
}, 1000);
setInterval(() => {
  if (document.hidden) return;
  for (const body of document.querySelectorAll('.type-spotify .w-body')) body.refreshSpotify?.();
}, 5000);

export const dashboardWidgets = {
  clock: {
    name: 'Clock',
    description: 'A compact clock for your local time.',
    icon: icon('<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>'),
    showName: true,
    size: '2x2',
    sizes: ['2x2', '4x2'],
    create: () => ({}),
    mount(body) {
      const time = node('time', fmtTime(new Date()));
      time.className = 'widget-local-time';
      body.append(time);
    },
  },
  bookmarks: {
    name: 'Bookmarks',
    description: 'Browse your saved Chrome bookmarks and folders.',
    icon: icon('<path d="M6 4.5h12V20l-6-4-6 4z"/>'),
    showName: true,
    size: '2x2',
    sizes: ['2x2', '2x4', '4x2', '4x4'],
    create: () => ({}),
    mount: mountBookmarks,
  },
  spotify: {
    name: 'Spotify Player',
    description: 'Control playback in an open Spotify browser tab.',
    icon: icon('<circle cx="12" cy="12" r="9"/><path d="M7 10a12 12 0 0 1 10 1m-9 2a9 9 0 0 1 8 1m-7 2a6 6 0 0 1 6 .6"/>'),
    showName: true,
    size: '4x2',
    sizes: ['2x2', '4x2', '4x4'],
    create: () => ({}),
    mount: mountSpotify,
  },
};

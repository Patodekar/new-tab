// Commands act only on the standard controls in an already-open Spotify player.
const playbackButtons = {
  previous: 'control-button-skip-back',
  toggle: 'control-button-playpause',
  next: 'control-button-skip-forward',
};

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message?.type !== 'new-tab-spotify' || sender.id !== chrome.runtime.id ||
      sender.url?.split(/[?#]/)[0] !== chrome.runtime.getURL('index.html')) return;
  const player = document.querySelector('[data-testid="now-playing-bar"]') ?? document.querySelector('footer');
  const byId = (id) => player?.querySelector(`button[data-testid="${id}"]`);
  const action = Object.hasOwn(playbackButtons, message.action) ? byId(playbackButtons[message.action]) : null;
  if (action && !action.disabled && action.getAttribute('aria-disabled') !== 'true') action.click();
  const play = byId(playbackButtons.toggle);
  const nowPlaying = player?.querySelector('[data-testid="now-playing-widget"]');
  const track = nowPlaying?.querySelector('[data-testid="context-item-info-title"]')?.textContent?.trim();
  const artist = nowPlaying?.querySelector('[data-testid="context-item-info-subtitles"]')?.textContent?.trim();
  reply({
    ready: !!play,
    track: track ?? '',
    artist: artist ?? '',
    playLabel: play?.getAttribute('aria-label') || play?.title || 'Play or pause',
  });
});

// Mirror the rendered page inside its own scaled viewport without starting another app instance.
export function mountLivePreview(dialog) {
  const inspector = dialog.querySelector('#settingsInspector');
  const viewport = inspector.querySelector('#previewViewport');
  const frame = inspector.querySelector('iframe');
  const layers = [...document.body.children].filter((element) =>
    element.matches('#wallBg, .sky-shade, #clockDepth, #wallFg, #widgetLayer, .dock-wrap, .corner-action'));
  let queued = 0;

  function paint() {
    queued = 0;
    const preview = frame.contentDocument;
    if (!dialog.open || !inspector.open || !preview?.body?.hasAttribute('data-preview')) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const scale = viewport.clientWidth / width;
    if (!scale) return;
    viewport.style.height = `${height * scale}px`;
    frame.style.width = `${width}px`;
    frame.style.height = `${height}px`;
    frame.style.transform = `scale(${scale})`;
    preview.documentElement.style.cssText = document.documentElement.style.cssText;
    preview.documentElement.dataset.appearance = document.documentElement.dataset.appearance;
    preview.body.className = document.body.className;
    preview.body.inert = true;
    const copies = layers.map((layer) => {
      const copy = preview.importNode(layer, true);
      copy.classList.remove('clock-hold', 'w-hold');
      copy.querySelector('.time')?.classList.remove('clock-hold');
      if (copy.matches('.wall')) copy.classList.add('ready');
      for (const embed of copy.querySelectorAll('audio, video, iframe')) embed.remove();
      return copy;
    });
    preview.body.replaceChildren(...copies);
    const currentTrack = document.querySelector('#track');
    const previewTrack = preview.querySelector('#track');
    if (currentTrack && previewTrack) previewTrack.scrollLeft = currentTrack.scrollLeft;
  }

  function refresh() {
    if (dialog.open && inspector.open && !queued) queued = requestAnimationFrame(paint);
  }

  const observer = new MutationObserver(refresh);
  observer.observe(document.documentElement, { attributes: true });
  observer.observe(document.body, { attributes: true });
  for (const layer of layers) {
    observer.observe(layer, { attributes: true, childList: true, subtree: true, characterData: true });
  }
  new ResizeObserver(refresh).observe(inspector);
  frame.addEventListener('load', refresh);
  inspector.addEventListener('toggle', refresh);
  window.addEventListener('resize', refresh);
  return { refresh };
}

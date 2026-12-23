(() => {
  const root = document.querySelector('.nafl-case');
  if (!root) return;
  const en = document.documentElement.lang.startsWith('en');
  const hall = root.querySelector('[data-nafl-hall]');
  const start = hall.querySelector('[data-nafl-start]');
  start.addEventListener('click', async event => {
    event.preventDefault();
    if (start.getAttribute('aria-busy') === 'true') return;
    start.setAttribute('aria-busy','true');
    start.textContent = en ? 'Loading the tour…' : 'جارٍ تحميل الجولة…';
    try {
      const scene = await import('/assets/js/nafl-scene.mjs?v=1');
      scene.mount(hall);
      hall.querySelector('button')?.focus({ preventScroll: true });
    } catch {
      start.removeAttribute('aria-busy');
      start.textContent = en ? 'Retry the tour' : 'إعادة تحميل الجولة';
      document.getElementById('interior-hall').scrollIntoView();
    }
  });

  // Keep direct links to the originals when native dialogs are unavailable.
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const links = [...root.querySelectorAll('[data-nafl-photo]')];
  const gallery = links.filter(link => !link.closest('.sha-lead'));
  const dialog = document.createElement('dialog');
  dialog.className = 'nafl-view';
  dialog.setAttribute('aria-labelledby','nafl-photo-caption');
  dialog.innerHTML = '<form method="dialog"><button type="button"></button><button autofocus></button><button type="button"></button></form><img alt=""><p id="nafl-photo-caption"></p>';
  const [prev, close, next] = dialog.querySelectorAll('button');
  prev.textContent = en ? 'Previous' : 'السابقة';
  next.textContent = en ? 'Next' : 'التالية';
  close.textContent = en ? 'Close' : 'إغلاق';
  document.body.append(dialog);
  let index = 0;
  function show(i) {
    index = (i + gallery.length) % gallery.length;
    const link = gallery[index];
    const img = dialog.querySelector('img');
    img.src = link.href;
    img.alt = link.querySelector('img').alt;
    dialog.querySelector('p').textContent = [
      link.closest('.sha-stage').querySelector('h3').textContent,
      link.querySelector('.sha-pair-label').textContent,
      link.nextElementSibling.textContent
    ].join(' · ');
  }
  for (const link of links) link.addEventListener('click', event => {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    const i = gallery.findIndex(item => item.href === link.href);
    if (i < 0) return;
    event.preventDefault();
    show(i);
    dialog.showModal();
  });
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      show(index + ((e.key === 'ArrowRight') === en ? 1 : -1));
    }
  });
})();

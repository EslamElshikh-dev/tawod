(() => {
  'use strict';
  const root = document.querySelector('.nafl-case');
  if (!root || root.dataset.initialized) return;
  root.dataset.initialized = 'true';
  const $ = (selector, parent = root) => parent.querySelector(selector);
  const all = (selector, parent = root) => Array.from(parent.querySelectorAll(selector));
  const rtl = document.documentElement.dir === 'rtl';
  const t = (ar, en) => rtl ? ar : en;
  const clamp = (n, lo, hi) => Math.min(Math.max(lo, n), hi);
  const count = n => String(n).padStart(2, '0');
  const pressed = (button, state) => button.setAttribute('aria-pressed', String(state));
  const icon = path => '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
  const button = (name, label, path) => '<button type="button" data-control="' + name + '" aria-label="' + label + '" title="' + label + '">' + icon(path) + '</button>';
  const play = 'M8 4l12 8-12 8z', pause = 'M8 5v14m8-14v14';
  const expand = 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6';
  const close = 'M6 6l12 12M18 6 6 18';
  const zoom = 'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M6 10h8m-4-4v8';
  const rooms = all('.nf-room-list button');
  const ids = rooms.map(item => item.dataset.room);
  const photos = all('.sha-stages [data-nafl-photo]');
  const hero = $('.nf-portfolio a');
  const cover = $('img', hero);
  let featured = ids[0];
  $('.nf-thumbs').hidden = false;
  all('.nf-thumbs button').forEach((thumb, i) => {
    thumb.title = thumb.getAttribute('aria-label');
    thumb.onclick = () => {
      featured = ids[i];
      const anchor = all('.sha-pair a', document.getElementById(featured))[1];
      const image = $('img', anchor);
      hero.href = anchor.href;
      cover.alt = image.alt;
      cover.sizes = '(max-width: 830px) 94vw, 580px';
      cover.srcset = image.srcset;
      cover.src = image.src;
      $('.nf-portfolio figcaption span').textContent = thumb.title;
      $('.nf-portfolio figcaption bdi').textContent = count(i + 1) + ' / ' + count(ids.length);
      all('.nf-thumbs button').forEach(b => pressed(b, b === thumb));
    };
  });

  // Keep the original photograph links usable without script or modal support.
  const dialog = document.createElement('dialog');
  if (dialog.showModal) {
    dialog.className = 'nafl-view';
    dialog.setAttribute('aria-label', t('صور المشروع','Project photographs'));
    dialog.innerHTML = '<div class="nf-tools">' +
      button('close', t('إغلاق', 'Close'), close) +
      button('prev', t('السابق','Previous'), rtl ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7') +
      '<bdi></bdi>' + button('next', t('التالي','Next'), rtl ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') +
      button('zoom', t('تكبير الصورة','Enlarge photo'), zoom) +
      '</div><div class="nf-print"><img alt=""></div><p aria-live="polite"></p>';
    document.body.append(dialog);
    const picture = $('img',dialog), frame = $('.nf-print',dialog);
    const control = id => $('[data-control="' + id + '"]', dialog);
    let index, startX, startY;
    function magnify(on) {
      frame.classList.toggle('nf-zoomed',on);
      pressed(control('zoom'), on);
      frame.scrollTop = (frame.scrollHeight-frame.clientHeight)/2;
      frame.scrollLeft = (frame.scrollWidth-frame.clientWidth)/2;
    }
    function show(i) {
      index = (i + photos.length) % photos.length;
      const link = photos[index];
      picture.src = link.href;
      picture.alt = $('img', link).alt;
      $('bdi', dialog).textContent = count(index+1) + ' / ' + count(photos.length);
      $('p',dialog).textContent = picture.alt;
      magnify(false);
    }
    control('prev').onclick = () => show(index-1);
    control('next').onclick = () => show(index+1);
    control('close').onclick = () => dialog.close();
    control('zoom').onclick = picture.ondblclick = () => magnify(!frame.classList.contains('nf-zoomed'));
    dialog.onkeydown = e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        show(index + ((e.key === 'ArrowLeft') === rtl ? 1 : -1));
      }
    };
    frame.ontouchstart = e => {
      startX = e.touches.length === 1 ? e.touches[0].clientX : null;
      startY = e.touches[0].clientY;
    };
    frame.ontouchend = e => {
      if (startX === null || frame.classList.contains('nf-zoomed')) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY-startY))
        show(index + ((dx > 0) === rtl ? 1 : -1));
    };
    for (const a of [hero, ...photos]) a.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      show(photos.findIndex(link => link.href === a.href));
      dialog.showModal();
    };
  }

  // The fallback panorama uses the same six camera directions as the offline renderer.
  async function panoramas(surface) {
    const base = '/assets/projects/nafl-360/';
    const catalog = await (await fetch(base+'rooms.json?v=2')).json();
    const faces = ['rotateY(0deg)','rotateY(-90deg)','rotateY(180deg)','rotateY(90deg)','rotateX(-90deg)','rotateX(90deg)'];
    const layers = new Map();
    let pending = 0;
    async function prepare(src) {
      if (layers.has(src)) return layers.get(src);
      const image = new Image();
      image.src = base+src;
      await image.decode();
      const layer = document.createElement('div');
      layer.className = 'nf-layer';
      const cube = document.createElement('div');
      cube.className = 'nf-cube';
      for (const [i, direction] of faces.entries()) {
        const face = document.createElement('div');
        face.style.backgroundImage = 'url("' + image.src + '")';
        face.style.backgroundPosition = (i%3*50)+'% '+(i<3?0:100)+'%';
        face.style.transform = direction+' translateZ(-512px)';
        cube.append(face);
      }
      layer.append(cube);
      return layer;
    }
    return {
      async select(id, mode) {
        const token = ++pending;
        const room = catalog[id];
        const urls = mode === 'split' ? (rtl ? [room.after,room.before] : [room.before,room.after]) : [room[mode]];
        const prepared = await Promise.all(urls.map(prepare));
        if (token === pending) {
          layers.clear();
          urls.forEach((url,i) => layers.set(url,prepared[i]));
          surface.replaceChildren(...prepared);
        }
        return room;
      },
      draw({h,yaw,pitch,fov,fraction}) {
        const d = h/(2*Math.tan(fov*Math.PI/360));
        let i = 0;
        for (const layer of layers.values()) {
          layer.style.clipPath = i++ ? 'inset(0 0 0 '+(fraction*100)+'%)' : 'none';
          layer.firstChild.style.transform = 'perspective('+d+'px) translateZ('+d+'px) rotateX('+pitch+'rad) rotateY('+(-yaw)+'rad)';
        }
      }
    };
  }

  const tour = $('.nf-tour'), screen = $('.nf-screen'), poster = $('.nf-poster');
  const modes = {before:t('قبل','Before'), split:t('مقارنة','Compare'), after:t('بعد','After')};
  const runLabel = t('دوران تلقائي','Auto-rotate'), stopLabel = t('إيقاف الدوران','Stop rotation');
  const fullLabel = t('ملء الشاشة','Full screen'), smallLabel = t('خروج من ملء الشاشة','Exit full screen');
  const hint = t('اسحب للنظر حولك أو استخدم أسهم لوحة المفاتيح','Drag to look around or use the arrow keys');
  const view = document.createElement('div');
  view.className = 'nf-viewer';
  view.hidden = true;
  view.innerHTML = '<div class="nf-stage" role="group" tabindex="0" aria-label="'+hint+'"></div>' +
    '<div class="nf-topbar"><div class="nf-modes">' +
    Object.entries(modes).map(([key,title]) => '<button type="button" data-mode="'+key+'">'+title+'</button>').join('') +
    '</div>'+button('full',fullLabel,expand)+'</div>' +
    '<div class="nf-angle" hidden><button type="button" data-angle="stairs">'+t('الدرج','Stairs')+'</button><button type="button" data-angle="arch">'+t('القوس','Arch')+'</button></div>' +
    '<div class="nf-seam" hidden><button type="button" role="slider" aria-label="'+t('فاصل المقارنة','Comparison position')+'" aria-valuemin="5" aria-valuemax="95">'+icon('M8 6l-6 6 6 6m8-12 6 6-6 6')+'</button></div>' +
    '<span class="nf-side">'+modes.before+'</span><span class="nf-side">'+modes.after+'</span>'+
    '<div class="nf-tools">'+button('play',runLabel,play)+
    button('plus',t('تقريب','Zoom in'),'M5 12h14M12 5v14')+button('minus',t('إبعاد','Zoom out'),'M5 12h14')+
    button('reset',t('استعادة زاوية البداية','Reset view'),'M3 5v6h6M3 11a9 9 0 1 1 2 7')+
    '</div><div class="nf-state" role="status" hidden></div>';
  const foot = document.createElement('div');
  foot.className = 'nf-foot';
  foot.hidden = true;
  foot.innerHTML = '<div><div><strong aria-live="polite"></strong><small>'+t('تصوّر تقريبي','Illustrative view')+'</small></div><span>'+t('اسحب لتدوير المشهد','Drag to look around')+'</span></div><div><button type="button" class="nf-guide" aria-pressed="false"></button><a>'+icon('M3 4h18v16H3zM3 16l6-6 5 6 3-3 4 4M15 8h1')+t('صور الموقع','Site photos')+'</a></div>';
  screen.append(view,foot);
  const stage = $('.nf-stage'), state = $('.nf-state'), seam = $('.nf-seam'), slider = $('button',seam);
  const ctrl = name => $('[data-control="'+name+'"]');
  const keys = new Map();
  let viewer, loader, room, model, serial = 0, usePanorama = false, busy = false;
  let mode = 'after', fraction = .5, angle = 'stairs', yaw = 0, pitch = 0, fov = 70;
  let visible = true, moving = false, frameId = 0, last = 0;
  const guide = $('.nf-guide');
  const sequence = ids.flatMap(id => id === 'interior-hall' ? [[id,'stairs'],[id,'arch']] : [[id,'stairs']]);
  const gentle = window.matchMedia('(prefers-reduced-motion: reduce)');
  let guided = false, elapsed = 0, stops = 0;
  function guideMode(on) {
    guided = on;
    pressed(guide,on);
    guide.innerHTML = on ? icon(pause)+t('إيقاف الجولة','Stop tour') : icon(play)+t('جولة تلقائية','Auto tour');
    elapsed = 0;
    stops = 0;
    last = performance.now();
    schedule();
  }
  guideMode(false);
  guide.onclick = () => { rotate(false); guideMode(!guided); };
  function render() {
    frameId = 0;
    if (!viewer || !model || busy || !visible || document.hidden) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    if (moving || guided) {
      const now = performance.now();
      const dt = Math.min(100,now - last);
      last = now;
      if (moving) yaw -= dt*.00016;
      if (guided) {
        elapsed += dt;
        if (!gentle.matches) yaw -= dt*.000054;
        if (elapsed >= 7000) {
          elapsed = 0;
          if (++stops === sequence.length) guideMode(false);
          else {
            const index = sequence.findIndex(([id,which]) => id === room && which === angle);
            const [next,which] = sequence[(index+1)%sequence.length];
            if (next === room) reset(which);
            else { select(next,mode,true); return; }
          }
        }
      }
      schedule();
    }
    viewer.draw({w,h,yaw,pitch,fov,fraction,mode,rtl});
  }
  function schedule() { if (!frameId) frameId = requestAnimationFrame(render); }
  function toggle(control, active, title, path) {
    pressed(control,active);
    control.setAttribute('aria-label',title);
    control.title = title;
    control.innerHTML = icon(path);
  }
  function rotate(active) {
    if (moving === active) return;
    moving = active;
    last = performance.now();
    toggle(ctrl('play'),active,active?stopLabel:runLabel,active?pause:play);
    schedule();
  }
  function divide(value) {
    fraction = clamp(value,.05,.95);
    seam.style.left = fraction*100+'%';
    all('.nf-side').forEach((tag,i) => { tag.hidden = (Boolean(i) === rtl ? fraction : 1 - fraction)*stage.clientWidth < 82; });
    slider.setAttribute('aria-valuenow',Math.round(fraction*100));
    schedule();
  }
  function reset(which) {
    if (!model) return;
    angle = which;
    yaw = which === 'arch' ? model.archYaw : model.yaw;
    pitch = which === 'arch' ? model.archPitch : model.pitch;
    fov = model.fov;
    all('[data-angle]').forEach(b => pressed(b,b.dataset.angle===angle));
    schedule();
  }
  async function init() {
    if (!usePanorama) {
      const canvas = document.createElement('canvas');
      try {
        if (canvas.getContext('webgl2',{antialias:true,powerPreference:'low-power'})) {
          const engine = await import('/assets/js/nafl-tour-v2.mjs?v=20261224a');
          const webgl = engine.createViewer(canvas);
          canvas.addEventListener('webglcontextlost', () => {
            if (viewer === webgl) fallback();
          },{once:true});
          stage.replaceChildren(canvas);
          return webgl;
        }
      } catch { /* A working panorama also covers browsers without module support. */ }
      usePanorama = true;
    }
    return panoramas(stage);
  }
  function fallback() {
    usePanorama = true;
    viewer?.dispose?.();
    viewer = loader = null;
    return select(room,mode);
  }
  async function select(id, next = mode, auto = false) {
    if (!auto && guided) guideMode(false);
    const token = ++serial;
    rotate(false);
    keys.clear();
    if (room !== id) model = null;
    room = id;
    mode = next;
    busy = true;
    poster.hidden = false;
    view.hidden = foot.hidden = false;
    state.hidden = false;
    state.textContent = t('جارٍ تجهيز المشهد…','Preparing the view…');
    const selected = rooms[ids.indexOf(id)];
    rooms.forEach(b => pressed(b,b === selected));
    all('[data-mode]').forEach(b => pressed(b,b.dataset.mode === mode));
    $('.nf-angle').hidden = id !== 'interior-hall';
    seam.hidden = mode !== 'split';
    $('strong',foot).textContent = selected.getAttribute('aria-label');
    $('a',foot).href = '#'+id;
    try {
      loader ||= init();
      const ready = await loader;
      if (token !== serial) return;
      viewer = ready;
      const scene = await viewer.select(id,mode);
      if (token !== serial) return;
      const fresh = !model;
      model = scene;
      if (fresh) { reset('stairs'); divide(.5); }
      busy = false;
      state.hidden = poster.hidden = true;
      schedule();
    } catch {
      if (token !== serial) return;
      if (!usePanorama) return fallback();
      busy = false;
      loader = null;
      guideMode(false);
      state.innerHTML = '<button type="button">'+t('تعذّر تحميل المشهد. أعد المحاولة','View unavailable. Try again')+'</button>';
      $('button', state).onclick = () => select(id,mode);
    }
  }
  tour.addEventListener('pointerdown', e => {
    if (guided && !guide.contains(e.target)) guideMode(false);
  },true);
  tour.addEventListener('keydown', e => {
    if (guided && !guide.contains(e.target)) guideMode(false);
  },true);
  $('.nf-room-list').hidden = false;
  rooms.forEach(b => b.onclick = () => select(b.dataset.room));
  $('.nf-start').onclick = e => { e.preventDefault(); select(ids[0]); stage.focus({preventScroll:true}); };
  for (const link of all('[data-tour-room], [data-tour-current]')) link.onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    select(link.dataset.tourRoom || featured, 'after');
    stage.focus({preventScroll:true});
    if (location.hash !== '#project-3d') history.pushState(null,'','#project-3d');
    tour.scrollIntoView({block:'start',behavior:gentle.matches?'instant':'smooth'});
  };
  all('[data-mode]').forEach(b => b.onclick = () => select(room,b.dataset.mode));
  all('[data-angle]').forEach(b => b.onclick = () => { rotate(false); reset(b.dataset.angle); });
  ctrl('play').onclick = () => rotate(!moving);
  ctrl('reset').onclick = () => { rotate(false); reset(angle); divide(.5); };
  function magnify(delta) { fov = clamp(fov + delta,34,96); schedule(); }
  ctrl('plus').onclick = () => magnify(-8);
  ctrl('minus').onclick = () => magnify(8);
  function displayFull(active) {
    tour.classList.toggle('nf-full', active);
    toggle(ctrl('full'),active,active?smallLabel:fullLabel,active?close:expand);
    schedule();
  }
  async function exit() {
    if (document.fullscreenElement === tour) await document.exitFullscreen();
    displayFull(false);
  }
  ctrl('full').onclick = async () => {
    if (tour.classList.contains('nf-full')) return exit();
    try { await tour.requestFullscreen(); }
    catch { displayFull(true); }
  };
  document.addEventListener('fullscreenchange', () => displayFull(document.fullscreenElement === tour));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && tour.classList.contains('nf-full')) exit();
  });
  $('a',foot).onclick = async e => {
    e.preventDefault();
    await exit();
    location.hash = room;
    document.getElementById(room).scrollIntoView();
  };
  function handle(e) {
    const box = stage.getBoundingClientRect();
    divide((e.clientX - box.left)/box.width);
  }
  slider.onpointerdown = e => { slider.setPointerCapture(e.pointerId); handle(e); };
  slider.onpointermove = e => { if (slider.hasPointerCapture(e.pointerId)) handle(e); };
  slider.onkeydown = e => {
    const positions = {ArrowLeft:fraction-.05,ArrowRight:fraction+.05,Home:.05,End:.95};
    if (e.key in positions) { e.preventDefault(); divide(positions[e.key]); }
  };
  function distance() {
    const [a,b] = keys.values();
    return Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY);
  }
  function pan(x,y) {
    rotate(false);
    yaw += x;
    pitch = clamp(pitch + y,-1.39,1.39);
    schedule();
  }
  stage.onpointerdown = e => {
    rotate(false);
    stage.setPointerCapture(e.pointerId);
    keys.set(e.pointerId,e);
  };
  stage.onpointermove = e => {
    const prev = keys.get(e.pointerId);
    if (!prev) return;
    const pinch = keys.size === 2 ? distance() : 0;
    keys.set(e.pointerId,e);
    const speed = fov*Math.PI/(180*stage.clientHeight);
    if (keys.size === 1) pan((e.clientX-prev.clientX)*speed,(e.clientY-prev.clientY)*speed);
    else if (pinch) magnify((pinch-distance())*.2);
  };
  stage.onpointerup = stage.onpointercancel = stage.onlostpointercapture = e => keys.delete(e.pointerId);
  stage.onkeydown = e => {
    const actions = {ArrowLeft:()=>pan(.1,0),ArrowRight:()=>pan(-.1,0),ArrowUp:()=>pan(0,.1),ArrowDown:()=>pan(0,-.1),
      '+':()=>magnify(-6),'-':()=>magnify(6), Home:()=>ctrl('reset').click()};
    if (Object.hasOwn(actions,e.key)) { e.preventDefault(); actions[e.key](); }
  };
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(stage);
  else window.addEventListener('resize',schedule);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    tour.classList.toggle('nf-in-frame',visible);
    if (visible) schedule();
  }).observe(stage);
  document.addEventListener('visibilitychange', schedule);
})();

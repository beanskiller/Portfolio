(() => {
  const desktop = document.getElementById('desktop');
  const wallpaper = desktop?.querySelector('.wallpaper');
  if (!wallpaper) return;
  const preference = matchMedia('(min-width: 701px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

  let scene, logo, pointer, frame = 0, preparing = false, idle;

  function paint() {
    frame = 0;
    if (!logo || !preference.matches || document.hidden) return;
    let x = 0, y = 0;
    if (pointer) {
      const rect = desktop.getBoundingClientRect();
      const axis = (p, start, size, limit) => size
        ? Math.max(-1, Math.min(1, (p - start) / size * 2 - 1)) * limit : 0;
      x = axis(pointer.x, rect.left, rect.width, 0.023);
      y = axis(pointer.y, rect.top, rect.height, 1.65);
    }
    logo.style.transform = `rotate(${y.toFixed(2)}deg) scale(${1 + x})`;
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function recenter() {
    clearTimeout(idle);
    pointer = null;
    queue();
  }
  function follow(event) {
    if (!logo || desktop.closest('.window-open')) return;
    if (event.pointerType !== 'mouse') return recenter();
    pointer = { x: event.clientX, y: event.clientY };
    clearTimeout(idle);
    idle = setTimeout(recenter, 420);
    queue();
  }
  function sync() {
    if (scene) scene.hidden = !preference.matches;
    if (logo) logo.style.transform = "none";
    if (!preference.matches) {
      desktop.removeEventListener('pointermove', follow);
      recenter();
      return;
    }
    desktop.addEventListener('pointermove', follow, { passive: true });
    if (scene || preparing) return;
    preparing = true;
    // Pre-rendered transparent layers work even when opening index.html from disk.
    // No browser permission to read pixels from a local image canvas is needed.
    const fixed = new Image();
    const chrome = new Image();
    fixed.alt = chrome.alt = '';
    chrome.className = 'wallpaper-emblem';
    fixed.src = 'assets/wallpaper-cleanup.png';
    chrome.src = 'assets/wallpaper-emblem.png';
    Promise.all([fixed.decode(), chrome.decode()]).then(() => {
      scene = document.createElement('div');
      scene.className = 'wallpaper-layers';
      scene.hidden = !preference.matches;
      logo = chrome;
      scene.append(fixed, logo);
      wallpaper.append(scene);
      queue();
    }).catch(() => { /* Keep the original fixed wallpaper if either layer is missing. */ })
      .finally(() => { preparing = false; });
  }

  document.addEventListener('visibilitychange', sync);
  desktop.addEventListener('pointerleave', recenter);
  desktop.addEventListener('pointercancel', recenter);
  window.addEventListener('blur', recenter);
  window.addEventListener('resize', recenter);
  preference.addEventListener('change', sync);
  sync();
})();

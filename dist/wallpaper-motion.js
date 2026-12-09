(() => {
  const desktop = document.getElementById('desktop');
  const wallpaper = desktop?.querySelector('.wallpaper');
  if (!wallpaper) return;

  const canMove = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  let frame = 0;
  let pointer = null;

  function paint() {
    frame = 0;
    let x = 0;
    let y = 0;
    if (pointer) {
      const rect = desktop.getBoundingClientRect();
      if (rect.width && rect.height) {
        const axis = (position, start, size, limit) =>
          Math.max(-1, Math.min(1, (position - start) / size * 2 - 1)) * Math.min(limit, size * 0.018);
        x = axis(pointer.x, rect.left, rect.width, 18);
        y = axis(pointer.y, rect.top, rect.height, 13);
      }
    }
    wallpaper.style.setProperty('--wallpaper-x', x.toFixed(2) + 'px');
    wallpaper.style.setProperty('--wallpaper-y', y.toFixed(2) + 'px');
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function recenter() {
    if (!pointer) return;
    pointer = null;
    queue();
  }

  function follow(event) {
    if (event.pointerType !== 'mouse') {
      recenter();
      return;
    }
    pointer = { x: event.clientX, y: event.clientY };
    queue();
  }

  function syncPreference() {
    const enabled = canMove.matches;
    wallpaper.classList.toggle('wallpaper-parallax', enabled);
    if (enabled) {
      desktop.addEventListener('pointermove', follow, { passive: true });
    } else {
      desktop.removeEventListener('pointermove', follow);
      recenter();
    }
  }

  desktop.addEventListener('pointerleave', recenter);
  desktop.addEventListener('pointercancel', recenter);
  window.addEventListener('blur', recenter);
  window.addEventListener('resize', recenter);
  canMove.addEventListener('change', syncPreference);
  syncPreference();
})();

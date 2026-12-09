(() => {
  const desktop = document.getElementById('desktop');
  const wallpaper = desktop?.querySelector('.wallpaper');
  if (!wallpaper) return;
  const preference = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');

  // Trace the edges and openings of the chrome in the original 1585 × 992 wallpaper.
  // The purple rays, surrounding glow and stars are intentionally outside the cutout.
  const contour = `
    M 681 326 H 906 Q 911 326 912 337 Q 915 350 936 351
    Q 940 352 937 361 L 938 554 Q 939 560 932 560
    Q 910 566 911 598 L 913 608 H 882 Q 868 609 860 619 L 852 633
    H 679 Q 679 615 655 608 Q 651 607 654 602 Q 659 592 657 581
    H 629 Q 625 581 628 572 L 629 392 Q 629 385 625 380
    Q 628 377 635 377 H 654 Q 657 370 654 354 Q 671 351 681 326 Z

    M 707 355 H 878 Q 881 358 881 367 Q 886 379 906 383
    L 907 520 Q 907 527 881 528 L 880 574 H 828 Q 813 573 808 561
    Q 805 552 795 552 H 759 Q 755 535 735 530 Q 732 523 733 507
    Q 731 502 705 504 L 705 482 Q 724 481 730 468 L 735 458
    H 754 L 754 516 Q 754 522 749 530 Q 751 534 761 533 H 829
    Q 850 533 858 509 Q 858 507 863 507 H 882 Q 888 506 884 498 L 884 453
    Q 883 433 856 428 L 855 408 Q 859 405 855 402 H 810 Q 806 386 783 377 H 755
    Q 752 378 755 383 Q 759 393 755 402 H 730 Q 727 403 730 408
    L 730 426 H 705 Q 702 426 703 435 L 703 451 H 683 Q 679 451 679 456
    L 680 520 Q 676 525 678 531 H 702 Q 707 540 703 553 Q 701 556 709 557
    H 729 L 728 577 H 684 L 684 556 Q 684 552 675 551 H 660 L 659 409
    Q 678 406 683 386 Q 684 382 691 382 H 705 Q 711 381 708 377
    Q 703 371 707 355 Z

    M 759 432 H 829 Q 832 432 832 439 L 831 451 Q 829 456 836 458
    L 856 459 L 856 478 H 833 Q 829 480 830 503 L 806 503
    Q 792 503 785 485 L 796 484 Q 809 484 810 472 L 808 456
    Q 809 451 803 451 H 756 Z

    M 711 582 H 775 Q 777 582 777 598 Q 777 601 773 601 H 710 Z
  `;

  const X = 610, Y = 310, W = 350, H = 340;
  let scene, logo, pointer, frame = 0, preparing = false;
  const makeCanvas = () => Object.assign(document.createElement('canvas'), { width: W, height: H });

  function makeLayers(source) {
    const mask = makeCanvas().getContext('2d');
    mask.translate(-X, -Y);
    const shape = new Path2D(contour);
    mask.fill(shape, 'evenodd');
    const stencil = mask.getImageData(0, 0, W, H).data;
    mask.lineWidth = 3.5; // Remove the original antialiased edge from the fixed layer as well.
    mask.lineJoin = 'round';
    mask.stroke(shape);
    const cleanup = mask.getImageData(0, 0, W, H).data;

    const fixed = makeCanvas();
    const ctx = fixed.getContext('2d');
    ctx.drawImage(source, X, Y, W, H, 0, 0, W, H);
    const original = ctx.getImageData(0, 0, W, H);
    const backdrop = ctx.createImageData(W, H);
    const chrome = ctx.createImageData(W, H);
    const directions = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        const alpha = cleanup[i + 3];
        if (!alpha) continue;
        chrome.data[i] = original.data[i];
        chrome.data[i + 1] = original.data[i + 1];
        chrome.data[i + 2] = original.data[i + 2];
        chrome.data[i + 3] = stencil[i + 3];

        // Reconstruct just the pixels hidden by the chrome from surrounding purple light.
        let r = 0, g = 0, b = 0, total = 0;
        for (const [dx, dy] of directions) {
          for (let step = 1; step <= 60; step++) {
            const sx = x + dx * step, sy = y + dy * step;
            if (sx < 0 || sx >= W || sy < 0 || sy >= H) break;
            const j = (sy * W + sx) * 4;
            if (cleanup[j + 3]) continue;
            const weight = 1 / (4 + step * step * (dx * dx + dy * dy));
            r += original.data[j] * weight;
            g += original.data[j + 1] * weight;
            b += original.data[j + 2] * weight;
            total += weight;
            break;
          }
        }
        if (!total) continue;
        backdrop.data[i] = r / total;
        backdrop.data[i + 1] = g / total;
        backdrop.data[i + 2] = b / total;
        backdrop.data[i + 3] = alpha;
      }
    }
    ctx.putImageData(backdrop, 0, 0);
    logo = makeCanvas();
    logo.getContext('2d').putImageData(chrome, 0, 0);
    logo.className = 'wallpaper-emblem';
    scene = document.createElement('div');
    scene.className = 'wallpaper-layers';
    scene.append(fixed, logo);
    wallpaper.append(scene);
    scene.hidden = !preference.matches;
  }

  function paint() {
    frame = 0;
    if (!logo) return;
    let x = 0, y = 0;
    if (pointer) {
      const rect = desktop.getBoundingClientRect();
      const axis = (p, start, size, limit) => size
        ? Math.max(-1, Math.min(1, (p - start) / size * 2 - 1)) * limit : 0;
      x = axis(pointer.x, rect.left, rect.width, 16);
      y = axis(pointer.y, rect.top, rect.height, 11);
    }
    logo.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function recenter() {
    pointer = null;
    queue();
  }
  function follow(event) {
    if (event.pointerType !== 'mouse') return recenter();
    pointer = { x: event.clientX, y: event.clientY };
    queue();
  }
  function sync() {
    if (scene) scene.hidden = !preference.matches;
    if (!preference.matches) {
      desktop.removeEventListener('pointermove', follow);
      recenter();
      return;
    }
    desktop.addEventListener('pointermove', follow, { passive: true });
    if (scene || preparing) return;
    preparing = true;
    const source = new Image();
    source.src = 'assets/wallpaper.webp';
    source.decode().then(() => {
      if ('Path2D' in window && source.naturalWidth === 1585 && source.naturalHeight === 992) {
        makeLayers(source);
        queue();
      }
    }).catch(() => { /* Keep the original fixed wallpaper if layering is unavailable. */ })
      .finally(() => { preparing = false; });
  }

  desktop.addEventListener('pointerleave', recenter);
  desktop.addEventListener('pointercancel', recenter);
  window.addEventListener('blur', recenter);
  window.addEventListener('resize', recenter);
  preference.addEventListener('change', sync);
  sync();
})();

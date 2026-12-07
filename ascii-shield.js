const width = 500;
const height = 560;
const outline = 'M250 14C310 64 398 91 471 91V260C471 387 374 488 250 548C126 488 29 387 29 260V91C102 91 190 64 250 14Z M250 50C190 95 118 115 58 116V260C58 371 143 464 250 517C357 464 442 371 442 260V116C382 115 310 95 250 50Z';
const monogram = 'M105 150H192L250 252L308 150H395V169L373 175V323L395 339V361H306V340L326 328V226L251 342H249L174 226V328L194 340V361H105V339L127 323V175L105 169Z';
const silver = ['#7e96b9', '#96add0', '#abc1de', '#c4d6ed', '#dce9f7', '#eef5ff', '#ffffff'];
const sideColors = ['#29456d', '#385781', '#4b6a95', '#6786ad'];
const font = 'ui-monospace, "Cascadia Mono", "Courier New", monospace';
const revealSeconds = 0.95;

function makeGlyphs(context, step) {
  const border = new Path2D(outline);
  const letter = new Path2D(monogram);
  const hits = (path, x, y) => context.isPointInPath(path, x, y, 'evenodd');
  const glyphs = [];

  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      const inLetter = hits(letter, x, y);
      const path = inLetter ? letter : border;
      if (!inLetter && !hits(path, x, y)) continue;
      const edge = !hits(path, x - step, y) || !hits(path, x + step, y)
        || !hits(path, x, y - step) || !hits(path, x, y + step);
      const light = ((x * 17 + y * 31) % 29) / 29;
      const revealAt = Math.max(0, y / height * 0.69 + light * 0.14 - 0.055);
      glyphs.push({ x: x - width / 2, y: y - height / 2, light, letter: inLetter, edge, revealAt });
    }
  }
  return glyphs;
}

export function mountAsciiShield(canvas) {
  if (!canvas || typeof Path2D === 'undefined' || typeof ResizeObserver === 'undefined'
    || typeof IntersectionObserver === 'undefined' || typeof window.matchMedia !== 'function') return null;
  const context = canvas.getContext('2d');
  if (!context) return null;

  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let glyphs = [];
  let boundary = [];
  let step = 0;
  let displayWidth = 0;
  let displayHeight = 0;
  let pixelRatio = 1;
  let scale = 1;
  let visible = true;
  let compact = false;
  let destroyed = false;
  let frame = 0;
  let previousTime = 0;
  let lastDraw = 0;
  let elapsed = 0;
  let entrance = 0.06;

  function draw(still) {
    if (!displayWidth || !displayHeight || !glyphs.length) return;
    const time = still ? 0 : elapsed;
    const yaw = 0.11 + Math.sin(time * 0.58) * 0.12 + (still ? 0 : pointer.x * 0.18);
    const pitch = -0.07 + (Math.cos(time * 0.51) - 1) * 0.046 + (still ? 0 : pointer.y * 0.11);
    const sineY = Math.sin(yaw);
    const cosineY = Math.cos(yaw);
    const sineX = Math.sin(pitch);
    const cosineX = Math.cos(pitch);
    const centerX = displayWidth / 2;
    const centerY = displayHeight / 2;
    const sweep = (time * 0.18 + 0.24) % 1.8 - 0.65;
    const revealing = !still && entrance < 1;

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, displayWidth, displayHeight);
    context.globalAlpha = 1;
    context.font = `700 ${step * scale * 1.39}px ${font}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    function paint(glyph, depth, character) {
      if (revealing) {
        const progress = Math.min(1, (entrance - glyph.revealAt) / 0.2);
        if (progress <= 0) return;
        context.globalAlpha = progress * progress * (3 - 2 * progress);
        if (progress < 0.38) character = glyph.light > 0.5 ? ':' : '·';
        else if (progress < 0.65) character = '+';
      }
      const yawX = glyph.x * cosineY + depth * sineY;
      const yawZ = depth * cosineY - glyph.x * sineY;
      const pitchY = glyph.y * cosineX - yawZ * sineX;
      const pitchZ = glyph.y * sineX + yawZ * cosineX;
      const perspective = 1100 / (1100 - pitchZ);
      context.fillText(character, centerX + yawX * perspective * scale, centerY + pitchY * perspective * scale);
    }

    for (const [layer, color] of sideColors.entries()) {
      context.fillStyle = color;
      for (const glyph of boundary) paint(glyph, -45 + layer * 10, layer < 2 ? '+' : '#');
    }

    for (const glyph of glyphs) {
      const diagonal = glyph.x / width + glyph.y / height * 0.46;
      const shine = Math.max(0, 1 - Math.abs(diagonal - sweep) * 6.4);
      const light = 3.2 - diagonal * 2.7 + shine * 1.65 + glyph.light * 0.9 + (glyph.letter ? 0.38 : 0);
      const shade = Math.min(silver.length - 1, Math.max(0, Math.round(light)));
      context.fillStyle = silver[shade];
      paint(glyph, glyph.letter ? 4 : 0, '#');
    }

    context.globalAlpha = 1;
    canvas.dataset.ready = 'true';
  }

  function canAnimate() {
    return !destroyed && visible && !document.hidden && !preference.matches && !compact && displayWidth >= 160 && displayHeight > 0;
  }

  function tick(now) {
    frame = 0;
    if (!canAnimate()) return;
    if (previousTime) {
      const delta = Math.min((now - previousTime) / 1000, 0.05);
      elapsed += delta;
      entrance = Math.min(1, entrance + delta / revealSeconds);
    }
    previousTime = now;
    if (now - lastDraw >= (displayWidth < 320 ? 41 : 32)) {
      pointer.x += (pointer.targetX - pointer.x) * 0.12;
      pointer.y += (pointer.targetY - pointer.y) * 0.12;
      draw(false);
      lastDraw = now;
    }
    frame = window.requestAnimationFrame(tick);
  }

  function synchronize() {
    if (canAnimate()) {
      if (!frame) frame = window.requestAnimationFrame(tick);
      return;
    }
    window.cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    if (preference.matches || compact || (displayWidth > 0 && displayWidth < 160)) {
      entrance = 1;
      draw(preference.matches);
    }
  }

  function resize(size) {
    if (destroyed) return;
    displayWidth = size.width;
    displayHeight = size.height;
    if (displayWidth > 0 && displayHeight > 0) {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      scale = Math.min(displayWidth / 525, displayHeight / 583);
      canvas.width = Math.round(displayWidth * pixelRatio);
      canvas.height = Math.round(displayHeight * pixelRatio);
      const spacing = displayWidth < 320 ? 10 : 7.5;
      if (spacing !== step) {
        step = spacing;
        glyphs = makeGlyphs(context, step);
        boundary = glyphs.filter(({ edge }) => edge);
      }
      draw(preference.matches);
    }
    synchronize();
  }

  function resetPointer() {
    pointer.targetX = 0;
    pointer.targetY = 0;
  }

  function followPointer(event) {
    if (!canAnimate() || event.pointerType === 'touch') return;
    // Pointer coordinates follow the visual bounds. The rendering buffer uses the layout size.
    const bounds = canvas.getBoundingClientRect();
    const localX = event.clientX - bounds.left;
    const localY = event.clientY - bounds.top;
    if (localX < 0 || localY < 0 || localX > bounds.width || localY > bounds.height || !bounds.width || !bounds.height) {
      resetPointer();
      return;
    }
    pointer.targetX = localX / bounds.width * 2 - 1;
    pointer.targetY = localY / bounds.height * 2 - 1;
  }

  const observer = new ResizeObserver(([entry]) => { if (entry) resize(entry.contentRect); });
  const intersection = new IntersectionObserver(([entry]) => {
    if (!entry || destroyed) return;
    visible = entry.isIntersecting;
    synchronize();
  });
  observer.observe(canvas);
  intersection.observe(canvas);
  window.addEventListener('pointermove', followPointer, { passive: true });
  document.documentElement.addEventListener('pointerleave', resetPointer);
  preference.addEventListener?.('change', synchronize);
  document.addEventListener('visibilitychange', synchronize);
  resize({ width: canvas.clientWidth, height: canvas.clientHeight });

  return {
    setCompact(next) {
      if (destroyed || Boolean(next) === compact) return;
      compact = Boolean(next);
      if (compact) resetPointer();
      synchronize();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      observer.disconnect();
      intersection.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', followPointer);
      document.documentElement.removeEventListener('pointerleave', resetPointer);
      preference.removeEventListener?.('change', synchronize);
      document.removeEventListener('visibilitychange', synchronize);
      delete canvas.dataset.ready;
    },
  };
}

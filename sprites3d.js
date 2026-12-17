/**
 * Kkoryong World — 3D Animated Sprite Sheet Engine (v29)
 * 0-KRW Local BRIA RMBG-1.4 Zero-Clipping 4-Brother 3D RGBA Sprite Strips
 * Supports: kkoryong, gwiryeong, ttungryong, naryong x (idle | walk | dance)
 */
(function () {
  const VERSION = "30";
  const CELL = 256;

  // Fallback static specs (instantly ready before manifest.json resolves, synced with manifest.json)
  const SPECS = {
    kkoryong: {
      idle:  { src: `./assets/sprites3d/kkoryong_idle.webp?v=${VERSION}`,  frames: 10, fps: 8,  pingPong: true,  footYRatio: 0.945 },
      walk:  { src: `./assets/sprites3d/kkoryong_walk.webp?v=${VERSION}`,  frames: 12, fps: 12, pingPong: false, footYRatio: 0.945 },
      dance: { src: `./assets/sprites3d/kkoryong_dance.webp?v=${VERSION}`, frames: 12, fps: 12, pingPong: true,  footYRatio: 0.945 },
    },
    gwiryeong: {
      idle:  { src: `./assets/sprites3d/gwiryeong_idle.webp?v=${VERSION}`,  frames: 10, fps: 8,  pingPong: true,  footYRatio: 0.945 },
      walk:  { src: `./assets/sprites3d/gwiryeong_walk.webp?v=${VERSION}`,  frames: 12, fps: 11, pingPong: true,  footYRatio: 0.945 },
      dance: { src: `./assets/sprites3d/gwiryeong_dance.webp?v=${VERSION}`, frames: 12, fps: 11, pingPong: true,  footYRatio: 0.945 },
    },
    ttungryong: {
      idle:  { src: `./assets/sprites3d/ttungryong_idle.webp?v=${VERSION}`,  frames: 10, fps: 8,  pingPong: true,  footYRatio: 0.945 },
      walk:  { src: `./assets/sprites3d/ttungryong_walk.webp?v=${VERSION}`,  frames: 12, fps: 10, pingPong: true,  footYRatio: 0.945 },
      dance: { src: `./assets/sprites3d/ttungryong_dance.webp?v=${VERSION}`, frames: 12, fps: 11, pingPong: true,  footYRatio: 0.945 },
    },
    naryong: {
      idle:  { src: `./assets/sprites3d/naryong_idle.webp?v=${VERSION}`,  frames: 10, fps: 7,  pingPong: true,  footYRatio: 0.945 },
      walk:  { src: `./assets/sprites3d/naryong_walk.webp?v=${VERSION}`,  frames: 12, fps: 10, pingPong: true,  footYRatio: 0.945 },
      dance: { src: `./assets/sprites3d/naryong_dance.webp?v=${VERSION}`, frames: 12, fps: 11, pingPong: true,  footYRatio: 0.945 },
    },
  };

  const imgs = {};

  function preloadAll() {
    Object.keys(SPECS).forEach((ch) => {
      imgs[ch] = {};
      Object.keys(SPECS[ch]).forEach((st) => {
        const im = new Image();
        im.decoding = "async";
        im.src = SPECS[ch][st].src;
        imgs[ch][st] = im;
      });
    });

    // Sync exact footYRatio/fps from manifest.json if available
    fetch(`./assets/sprites3d/manifest.json?v=${VERSION}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.characters) return;
        Object.keys(data.characters).forEach((ch) => {
          if (!SPECS[ch]) return;
          Object.keys(data.characters[ch]).forEach((st) => {
            if (!SPECS[ch][st]) return;
            const m = data.characters[ch][st];
            if (m.frames) SPECS[ch][st].frames = m.frames;
            if (m.fps) SPECS[ch][st].fps = m.fps;
            if (typeof m.pingPong === "boolean") SPECS[ch][st].pingPong = m.pingPong;
            if (m.footYRatio) SPECS[ch][st].footYRatio = m.footYRatio;
          });
        });
      })
      .catch(() => {});
  }

  function isReady(charId, state) {
    const ch = SPECS[charId] ? charId : "kkoryong";
    const st = SPECS[ch][state] ? state : "idle";
    const im = imgs[ch] && imgs[ch][st];
    return !!(im && im.complete && im.naturalWidth >= CELL && im.naturalHeight >= CELL);
  }

  function getFrameInfo(charId, state, t, speedMult) {
    const ch = SPECS[charId] ? charId : "kkoryong";
    const st = SPECS[ch][state] ? state : "idle";
    const spec = SPECS[ch][st];
    const im = imgs[ch] && imgs[ch][st];
    if (!im || !im.complete || im.naturalWidth < CELL) return null;

    const actualFrames = Math.max(1, Math.floor(im.naturalWidth / CELL));
    const n = Math.min(spec.frames, actualFrames);
    const fps = spec.fps * (speedMult || 1.0);
    const raw = Math.max(0, Math.floor((t || 0) * fps));

    let idx = 0;
    if (spec.pingPong && n > 2) {
      const span = 2 * (n - 1);
      const p = raw % span;
      idx = p < n ? p : span - p;
    } else {
      idx = raw % n;
    }

    return {
      img: im,
      sx: idx * CELL,
      sy: 0,
      sw: CELL,
      sh: CELL,
      frameIdx: idx,
      footYRatio: spec.footYRatio || 0.945,
    };
  }

  /**
   * Draw animated 3D sprite anchored at (cx, bottomY).
   * Returns true if drawn, false if still loading (caller can fallback to static PNG).
   */
  function draw(ctx, charId, state, t, cx, bottomY, size, opts) {
    const o = opts || {};
    const info = getFrameInfo(charId, state, t, o.speedMult || 1.0);
    if (!info) return false;

    const flipX = o.flipX === -1 || o.flipX === true ? -1 : 1;
    const scaleX = (o.scaleX || 1.0) * flipX;
    const scaleY = o.scaleY || 1.0;
    const rot = o.rotation || 0;
    const drawSize = size * (o.sizeBoost || 1.12); // Compensate for guaranteed 14px zero-clipping safety padding!

    ctx.save();
    ctx.translate(cx, bottomY);
    if (rot) ctx.rotate(rot);
    if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    if (o.shadowColor && o.shadowBlur) {
      ctx.shadowColor = o.shadowColor;
      ctx.shadowBlur = o.shadowBlur;
    }
    if (o.filter) ctx.filter = o.filter;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const drawY = -drawSize * info.footYRatio;
    ctx.drawImage(
      info.img,
      info.sx, info.sy, info.sw, info.sh,
      -drawSize * 0.5, drawY, drawSize, drawSize
    );
    ctx.restore();
    return true;
  }

  preloadAll();

  window.KkoryongSprites3D = {
    CELL,
    VERSION,
    isReady,
    getFrameInfo,
    draw,
  };
})();

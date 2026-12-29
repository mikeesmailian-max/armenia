// Walk Armenia — performance governor.
// Keeps the game smooth on laptop graphics chips (Adreno/Intel/Mali/Apple integrated):
// picks a lighter render mode on first run, caps the render resolution, scales it
// up and down with the real frame rate, and warms up shaders before you start walking
// so the game doesn't freeze the first time a new material comes into view.
(() => {
  "use strict";
  const frames = window.__gameClock || {
    request: callback => requestAnimationFrame(callback),
    cancel: id => cancelAnimationFrame(id)
  };
  const GFX_KEY = "walk-armenia-gfx-v1";
  const PERF_KEY = window.__lightGraphics ? "walk-armenia-lite-perf-v1" : "walk-armenia-perf-v1";

  // 1. Detect a weak / integrated GPU before render.js reads its saved mode.
  let gpu = "";
  try {
    const c = document.createElement("canvas").getContext("webgl2") || document.createElement("canvas").getContext("webgl");
    const d = c && c.getExtension("WEBGL_debug_renderer_info");
    gpu = d ? String(c.getParameter(d.UNMASKED_RENDERER_WEBGL)) : "";
  } catch {}
  const weak = /adreno|mali|intel|uhd|iris|powervr|apple|swiftshader|llvmpipe|radeon\(tm\) graphics|vega/i.test(gpu) || (navigator.hardwareConcurrency || 8) <= 4;
  try {
    if (weak && !localStorage.getItem(GFX_KEY)) localStorage.setItem(GFX_KEY, "balanced");
  } catch {}

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(PERF_KEY) || "{}") || {}; } catch {}

  function boot() {
    const G = window.__game;
    if (!G || !G._ext || !G._ext.renderer || !window.__hyper) { setTimeout(boot, 100); return; }
    const E = G._ext;
    const R = E.renderer;
    const dpr = window.devicePixelRatio || 1;
    // Resolution budget: weak GPUs start at ~1.0x, strong ones at up to 1.5x.
    const maxScale = Math.min(dpr, window.__lightGraphics ? 0.85 : weak ? 1.0 : 1.5);
    const minScale = 0.6;
    let scale = Math.max(minScale, Math.min(maxScale, saved.scale || maxScale));
    const apply = () => { try { if (Math.abs(R.getPixelRatio() - scale) > 0.01) R.setPixelRatio(scale); } catch {} };
    apply();

    // Lighter shadows on weak chips (2048 -> 1024 halves shadow cost).
    if ((weak || window.__lightGraphics) && E.sun && E.sun.shadow) {
      const fix = () => {
        if (E.sun.shadow.mapSize.x > 1024) {
          E.sun.shadow.mapSize.set(1024, 1024);
          if (E.sun.shadow.map) { E.sun.shadow.map.dispose(); E.sun.shadow.map = null; }
        }
      };
      fix(); setTimeout(fix, 3000); setTimeout(fix, 10000);
    }

    // 2. Dynamic resolution: watch real frame times, step resolution down when slow, back up when fast.
    let last = performance.now(), acc = 0, n = 0, slowWin = 0, fastWin = 0;
    function frame(t) {
      frames.request(frame);
      const dt = t - last; last = t;
      if (document.hidden || dt > 400 || !window.__ready) return; // ignore tab switches / loading
      acc += dt; n++;
      if (acc < 1500) return;
      const avg = acc / n; acc = 0; n = 0;
      if (avg > (frames.fallback ? 44 : 30)) { slowWin++; fastWin = 0; } else if (avg < 18) { fastWin++; slowWin = 0; } else { slowWin = fastWin = 0; }
      if (slowWin >= 2 && scale > minScale) { scale = Math.max(minScale, +(scale - 0.15).toFixed(2)); slowWin = 0; apply(); save(); }
      else if (fastWin >= 4 && scale < maxScale) { scale = Math.min(maxScale, +(scale + 0.1).toFixed(2)); fastWin = 0; apply(); save(); }
      // Other scripts (hyper.js) may reset the pixel ratio; keep ours.
      apply();
    }
    const save = () => { try { localStorage.setItem(PERF_KEY, JSON.stringify({ scale })); } catch {} };
    frames.request(frame);

    // 3. Warm up shaders once the world is built, so turning around doesn't hitch.
    let warmed = false;
    const warm = () => {
      if (warmed) return;
      if (!window.__ready) { setTimeout(warm, 500); return; }
      warmed = true;
      try {
        const cam = G.camera;
        if (R.compileAsync) R.compileAsync(E.scene, cam).catch(() => {});
        else R.compile(E.scene, cam);
      } catch {}
    };
    if (!weak && !window.__lightGraphics) setTimeout(warm, 1500);

    window.__perf = { gpu, weak, get scale() { return scale; }, set scale(v) { scale = v; apply(); } };
  }
  boot();
})();

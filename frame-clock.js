// Some embedded browser windows keep timers running normally but deliver
// animation frames only once a second. Share one clock between the renderer,
// camera, graphics governor and tour film so they never advance twice.
(() => {
  "use strict";
  const pending = new Set();
  let lastNative = performance.now();
  let lastPaint = -Infinity;
  let fallback = false;

  function draw(now) {
    if (document.hidden || !pending.size) return;
    lastPaint = now;
    const current = Array.from(pending);
    for (const callback of current) {
      if (!pending.delete(callback)) continue;
      try { callback(now); }
      catch (error) { window.reportError(error); }
    }
  }

  function nativeFrame() {
    requestAnimationFrame(nativeFrame);
    const now = performance.now();
    const gap = now - lastNative;
    lastNative = now;
    const wasFallback = fallback;
    if (gap < 85) fallback = false;
    if (!wasFallback || now - lastPaint >= 24) draw(now);
  }

  function checkFrames() {
    if (document.hidden || !window.__ready || !pending.size) return;
    const now = performance.now();
    if (now - lastNative > 180) fallback = true;
    if (fallback && now - lastPaint >= 24) draw(now);
  }

  document.addEventListener("visibilitychange", () => {
    lastNative = performance.now();
    fallback = false;
  });
  window.__gameClock = {
    request(callback) { pending.add(callback); return callback; },
    cancel(callback) { pending.delete(callback); },
    get fallback() { return fallback; }
  };
  requestAnimationFrame(nativeFrame);
  setInterval(checkFrames, 33);
})();

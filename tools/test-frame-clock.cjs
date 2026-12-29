// Run with node tools/test-frame-clock.cjs. No dependencies or wall-clock waits.
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const assert = require("node:assert/strict");
let now = 0, animation, tick, visibility, interval;
const window = { __ready: true, reportError(error) { throw error; } };
const document = { hidden: false, addEventListener(event, fn) { visibility = fn; } };
vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..","frame-clock.js"),"utf8"), {
  window, document, performance: { now: () => now },
  requestAnimationFrame(fn) { animation = fn; },
  setInterval(fn, ms) { tick = fn; interval = ms; }
});
const clock = window.__gameClock, frames = [];
function render(t) { frames.push(t); clock.request(render); }
function advance(ms, cadence) {
  const before = frames.length;
  for (let end = now + ms; now < end;) {
    ++now;
    if (now % cadence === 0) animation();
    if (now % interval === 0) tick();
  }
  return frames.length - before;
}
clock.request(render);
clock.cancel(clock.request(() => assert.fail("Cancelled callback ran")));
assert.equal(advance(1600,16),100);
assert.equal(clock.fallback,false);
assert.ok(advance(5000,1000) >= 140);
assert.equal(clock.fallback,true);
document.hidden = true;
visibility();
assert.equal(advance(2000,1000),0);
document.hidden = false;
visibility();
assert.equal(advance(1600,16),100);
assert.equal(clock.fallback,false);
assert.ok(frames.every((t,i) => !i || t > frames[i-1]));
console.log("Frame clock passed normal, throttled, hidden, restored and cancellation checks.");

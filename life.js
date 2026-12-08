// Walk Armenia — city life settings:
//  • Always daytime (Mike's rule): no night or dusk; N switches between bright day and golden afternoon.
//  • 1996 / Today switch: 1996 brings back the old Soviet-era traffic and a faded film look.
//  • Sign up to be a character: friends make their own Yerevantsi (name, look, clothes); they then walk
//    the streets with their name over their head. Share a link and the character appears in anyone's game.
(() => {
  "use strict";
  const ERA_KEY = "walk-armenia-era-v1";
  const PEOPLE_KEY = "walk-armenia-people-v1";

  function boot() {
    const G = window.__game;
    if (!G || !G._ext || !window.__ready) { setTimeout(boot, 200); return; }
    const E = G._ext, UI = E.ui, P = G.player;

    // ---------------- always daytime ----------------
    const DAY = ["day", "golden"];
    function keepDay() {
      if (G.INT && G.INT.on) return;
      if (G.SKY && !DAY.includes(G.SKY.mode)) { G.SKY.mode = "day"; try { G.skyRefresh(); } catch {} }
    }
    keepDay();
    setInterval(keepDay, 1500);
    window.addEventListener("keydown", (e) => {
      if (e.code !== "KeyN" || e.repeat || (G.ui && G.ui.open)) return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (G.INT && G.INT.on) return;
      G.SKY.mode = G.SKY.mode === "day" ? "golden" : "day";
      try { G.skyRefresh(); } catch {}
      UI.de(G.SKY.mode === "day" ? "Bright midday" : "Golden afternoon", "", "Yerevan stays in daylight. N switches the light.");
    }, true);

    // ---------------- 1996 / Today ----------------
    let era = "now";
    try { era = localStorage.getItem(ERA_KEY) === "y96" ? "y96" : "now"; } catch {}
    const OLD = { boxy: 1, niva: 1, van: 1, bus: 1 };
    const fleetW = G.FLEET.map((f) => f[0]);
    const filmCss = document.createElement("style");
    filmCss.textContent = `body.y96 #c{filter:sepia(.32) saturate(.72) contrast(1.06) brightness(.97)}
#grain96{position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0;mix-blend-mode:overlay;transition:opacity .6s}
body.y96 #grain96{opacity:.16}
#eraSw{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:4;display:flex;border-radius:999px;overflow:hidden;border:1px solid rgba(255,255,255,.25);background:rgba(14,17,24,.75);backdrop-filter:blur(8px)}
#eraSw button{border:0;border-radius:0;background:none;color:#cfc6b8;padding:6px 14px;font:700 12.5px system-ui,sans-serif;cursor:pointer}
#eraSw button.on{background:#f4b04a;color:#2a1610}`;
    document.head.appendChild(filmCss);
    const grain = document.createElement("canvas"); grain.id = "grain96"; grain.width = 256; grain.height = 256;
    { const x = grain.getContext("2d"), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }
    grain.style.width = "100%"; grain.style.height = "100%"; grain.style.imageRendering = "pixelated";
    document.body.appendChild(grain);
    const sw = document.createElement("div"); sw.id = "eraSw";
    sw.innerHTML = `<button data-e="y96" title="Yerevan in 1996">1996</button><button data-e="now" title="Yerevan today">Today</button>`;
    document.body.appendChild(sw);
    sw.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setEra(b.dataset.e, true); });
    function setEra(e, say) {
      era = e;
      try { localStorage.setItem(ERA_KEY, e); } catch {}
      document.body.classList.toggle("y96", e === "y96");
      sw.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.e === e));
      // traffic: weights for new cars, then swap the moving cars now on the road
      G.FLEET.forEach((f, i) => { f[0] = e === "y96" ? (OLD[f[2]] ? Math.max(4, fleetW[i]) * 3 : 0) : fleetW[i]; });
      const moving = G.cars.filter((c) => !c.parked && !c.mine && !c.taxi && c !== P.car);
      let n = 0;
      for (const c of moving) {
        if ((e === "y96") === !!OLD[c.type]) continue;
        if (c.mesh) E.scene.remove(c.mesh);
        const i = G.cars.indexOf(c); if (i >= 0) G.cars.splice(i, 1);
        n++;
      }
      if (n) try { G.spawnCars(n); } catch {}
      if (say) UI.de(e === "y96" ? "Yerevan, 1996" : "Yerevan, today", e === "y96" ? "Երևան, 1996" : "Երևան, այսօր",
        e === "y96" ? "Zhigulis, Nivas and old buses on the road, and the faded colours of the nineties." : "Back to today's city.");
    }
    setEra(era, false);

    // ---------------- sign up to be a character ----------------
    let people = [];
    try { people = JSON.parse(localStorage.getItem(PEOPLE_KEY) || "[]") || []; } catch {}
    const savePeople = () => { try { localStorage.setItem(PEOPLE_KEY, JSON.stringify(people)); } catch {} };
    const enc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, "");
    const dec = (s) => JSON.parse(decodeURIComponent(escape(atob(s))));
    // someone opened a share link: ?join=...
    try {
      const j = new URLSearchParams(location.search).get("join");
      if (j) {
        const p = dec(j);
        if (p && p.name && !people.find((q) => q.name === p.name)) {
          people.push({ name: String(p.name).slice(0, 24), hy: String(p.hy || "").slice(0, 24), male: !!p.male, shirt: p.shirt || "#2e4a6b", line: String(p.line || "").slice(0, 80) });
          savePeople();
          setTimeout(() => UI.de(p.name + " joined your Yerevan", p.hy || "", "Look for them on the streets. Their name is over their head."), 2500);
        }
      }
    } catch {}

    const css = document.createElement("style");
    css.textContent = `#joinBox{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(6,8,12,.6)}
#joinBox.on{display:flex}
#joinBox .card{width:min(420px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;background:#12151c;color:#f6efe4;border:1px solid rgba(255,255,255,.16);border-radius:16px;padding:18px 18px 14px;font:14px/1.4 system-ui,sans-serif}
#joinBox h3{margin:0 0 4px;font:600 20px Georgia,serif}
#joinBox label{display:block;margin:10px 0 4px;color:#c9bfb0;font-size:12.5px}
#joinBox input,#joinBox select{width:100%;padding:9px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;font:inherit}
#joinBox .sw{display:flex;gap:6px;flex-wrap:wrap}
#joinBox .sw i{width:28px;height:28px;border-radius:50%;cursor:pointer;border:2px solid transparent}
#joinBox .sw i.on{border-color:#f4b04a}
#joinBox .btns{display:flex;gap:8px;margin-top:14px}
#joinBox .btns button{flex:1}
#joinBox .go{background:#f4b04a;color:#2a1610;border:0}
#joinBox .list{margin-top:10px;font-size:13px;color:#c9bfb0}
#joinBox textarea{width:100%;height:58px;margin-top:6px;border-radius:8px;background:rgba(255,255,255,.06);color:#fff;border:1px solid rgba(255,255,255,.2);font:12px monospace}
.ptag{position:absolute;left:0;top:0;transform:translate(-9999px,-9999px);white-space:nowrap;font:700 12px system-ui,sans-serif;color:#fff;background:rgba(14,17,24,.7);border:1px solid rgba(244,176,74,.8);border-radius:999px;padding:2px 8px;pointer-events:none;z-index:2}`;
    document.head.appendChild(css);
    const SHIRTS = ["#2e4a6b", "#c0392b", "#ffffff", "#3a3a40", "#6f8f6a", "#d9a441", "#7a2b2b", "#9db7d1", "#e7b7c2"];
    const box = document.createElement("div"); box.id = "joinBox"; document.body.appendChild(box);
    let pick = SHIRTS[0];
    function openJoin() {
      try { document.exitPointerLock && document.exitPointerLock(); } catch {}
      if (G.ui.open && UI._e) UI._e();
      G.ui.open = "join";
      box.innerHTML = `<div class="card"><h3>Be a character in Walk Armenia</h3><div style="color:#c9bfb0;font-size:13px">Make your own Yerevantsi. They walk the streets with your name over their head, and anyone you send your link to gets you in their game too.</div>
<label>Name</label><input id="jn" maxlength="24" placeholder="e.g. Narek">
<label>Name in Armenian (optional)</label><input id="jh" maxlength="24" placeholder="e.g. Նարեկ">
<label>Body</label><select id="jm"><option value="1">Man</option><option value="0">Woman</option></select>
<label>Shirt colour</label><div class="sw">${SHIRTS.map((c) => `<i data-c="${c}" style="background:${c}" class="${c === pick ? "on" : ""}"></i>`).join("")}</div>
<label>What they say when you talk to them (optional)</label><input id="jl" maxlength="80" placeholder="e.g. Barev! Have you tried the khorovats on Saryan?">
<div class="btns"><button class="go" id="jgo">Add to the city</button><button id="jx">Close</button></div>
<div class="list">${people.length ? "In your city: " + people.map((p) => p.name).join(", ") : "Nobody has joined yet."}</div><div id="jshare"></div></div>`;
      box.classList.add("on");
      box.querySelector(".sw").onclick = (e) => { const i = e.target.closest("i"); if (!i) return; pick = i.dataset.c; box.querySelectorAll(".sw i").forEach((x) => x.classList.toggle("on", x === i)); };
      box.querySelector("#jx").onclick = closeJoin;
      box.querySelector("#jgo").onclick = () => {
        const name = box.querySelector("#jn").value.trim();
        if (!name) { box.querySelector("#jn").focus(); return; }
        const p = { name, hy: box.querySelector("#jh").value.trim(), male: box.querySelector("#jm").value === "1", shirt: pick, line: box.querySelector("#jl").value.trim() };
        people = people.filter((q) => q.name !== name); people.push(p); savePeople(); assign();
        const link = location.origin + location.pathname + "?join=" + enc(p);
        box.querySelector("#jshare").innerHTML = `<label>${name} is in the city now. Send this link so they appear in other people's games:</label><textarea readonly>${link}</textarea>`;
        const ta = box.querySelector("textarea"); ta.onclick = () => { ta.select(); try { navigator.clipboard.writeText(link); } catch {} };
      };
    }
    function closeJoin() { box.classList.remove("on"); if (G.ui.open === "join") G.ui.open = null; }
    window.addEventListener("keydown", (e) => {
      if (!box.classList.contains("on")) return;
      if (e.code === "Escape") closeJoin();
      e.stopImmediatePropagation();
    }, true);
    const row = document.querySelector("#side .row");
    if (row) { const b = document.createElement("button"); b.textContent = "👤 Join as a character"; b.onclick = openJoin; row.appendChild(b); }

    // give signed-up people a walker each (matching body), with their name, shirt and line
    const tags = new Map();
    const labels = document.getElementById("labels") || document.body;
    function assign() {
      const used = new Set();
      for (const p of people) {
        let w = G.walkers.find((x) => x.__person === p.name);
        if (!w) w = G.walkers.find((x) => !x.__person && !used.has(x) && x.male === p.male && x.state === "walk");
        if (!w) continue;
        used.add(w);
        w.__person = p.name; w.name = p.name; if (p.hy) w.hy = p.hy;
        w.tint = p.shirt;
        if (w.actor && w.actor.tint) try { w.actor.tint(p.shirt); } catch {}
        if (p.line) w.__line = p.line;
        if (!tags.has(w)) { const t = document.createElement("div"); t.className = "ptag"; labels.appendChild(t); tags.set(w, t); }
        tags.get(w).textContent = "★ " + p.name;
      }
    }
    assign();
    setInterval(assign, 5000);
    // name tags follow them on screen
    const v = new E.THREE.Vec3();
    const prev = window.__hyperTick;
    window.__hyperTick = function () {
      if (prev) prev.apply(this, arguments);
      const cam = G.camera, W = innerWidth, H = innerHeight;
      for (const [w, t] of tags) {
        const d = Math.hypot(w.x - P.x, w.z - P.z);
        if (!w.actor || d > 45 || (G.INT && G.INT.on)) { t.style.transform = "translate(-9999px,-9999px)"; continue; }
        v.set(w.x, 2.15, w.z).project(cam);
        if (v.z > 1) { t.style.transform = "translate(-9999px,-9999px)"; continue; }
        t.style.transform = `translate(${((v.x + 1) / 2) * W}px,${((1 - v.y) / 2) * H}px) translate(-50%,-100%)`;
      }
    };
    // when you talk to a signed-up person, they say their line
    const prevE = window.__hyperActE;
    window.__hyperActE = function () {
      const n = G.tgtNow && G.tgtNow();
      const w = n && n.w;
      if (w && w.__line && Math.hypot(w.x - P.x, w.z - P.z) < 2.6 && !w.__said) {
        w.__said = 1; setTimeout(() => (w.__said = 0), 8000);
        UI.de(w.name, w.hy || "", "“" + w.__line + "”");
      }
      return prevE ? prevE() : false;
    };

    window.__life = { setEra, get era() { return era; }, openJoin, people: () => people };
  }
  boot();
})();

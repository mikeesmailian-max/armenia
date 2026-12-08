// Walk Armenia — ride-hailing apps on your phone.
// Two made-up apps in the style of the ones people use in Yerevan:
//   "Hop"        — black-and-white, Uber-style
//   "Yeraz Go"   — yellow, Yandex Go-style
// Pick a destination and a class, see the fare, a real driver gets matched, their car drives
// through the streets to pick you up, you get in (F), ride across the city with the driver
// chatting in Armenian, then pay, tip and rate them.
(() => {
  "use strict";

  const APPS = {
    hop: {
      id: "hop", name: "Hop", tag: "Hop · rides in Yerevan", bg: "#0b0b0b", fg: "#ffffff", accent: "#ffffff", btnFg: "#0b0b0b",
      base: 300, perKm: 140, min: 700,
      classes: [
        { id: "x", name: "Hop X", note: "Affordable everyday rides", mult: 1, types: ["hatch", "sedan"], colors: ["#f2f2f0", "#c9ccd0", "#8e9499", "#17181a"] },
        { id: "comfort", name: "Comfort", note: "Newer cars, extra legroom", mult: 1.35, types: ["sedan", "ev"], colors: ["#f2f2f0", "#17181a", "#1f2d44"] },
        { id: "black", name: "Hop Black", note: "Premium black cars", mult: 2.2, types: ["lux", "suv"], colors: ["#17181a"] }
      ]
    },
    yeraz: {
      id: "yeraz", name: "Yeraz Go", tag: "Yeraz Go · Երազ Գո", bg: "#fff8dc", fg: "#1a1a1a", accent: "#ffd21f", btnFg: "#1a1a1a",
      base: 250, perKm: 120, min: 600,
      classes: [
        { id: "econom", name: "Econom", note: "Lowest price", mult: 1, types: ["hatch", "sedan", "boxy"], colors: ["#f2f2f0", "#e9e2cf", "#c9ccd0", "#b3261e"] },
        { id: "comfort", name: "Comfort", note: "Comfortable sedans", mult: 1.3, types: ["sedan", "ev"], colors: ["#f2f2f0", "#8e9499", "#1f2d44"] },
        { id: "comfortplus", name: "Comfort+", note: "Spacious, top-rated drivers", mult: 1.6, types: ["ev", "suv"], colors: ["#17181a", "#f2f2f0"] },
        { id: "business", name: "Business", note: "Executive cars", mult: 2.3, types: ["lux"], colors: ["#17181a", "#3b3f45"] }
      ]
    }
  };
  const MODELS = { hatch: "Hrazdan hatchback", sedan: "Araks sedan", ev: "Sevan E electric", lux: "Masis L", suv: "Aragats SUV", boxy: "classic 07", sport: "Ani S" };
  const COLOR_NAMES = { "#f2f2f0": "white", "#e9e2cf": "cream", "#c9ccd0": "silver", "#8e9499": "grey", "#17181a": "black", "#1f2d44": "dark blue", "#3b3f45": "graphite", "#b3261e": "red" };
  const DRIVERS = [
    ["Armen", "Արմեն"], ["Vardan", "Վարդան"], ["Tigran", "Տիգրան"], ["Gevorg", "Գևորգ"], ["Levon", "Լևոն"], ["Ashot", "Աշոտ"],
    ["Samvel", "Սամվել"], ["Karen", "Կարեն"], ["Hayk", "Հայկ"], ["Narek", "Նարեկ"], ["Davit", "Դավիթ"], ["Artur", "Արթուր"],
    ["Mher", "Մհեր"], ["Ruben", "Ռուբեն"], ["Anahit", "Անահիտ"], ["Lilit", "Լիլիթ"], ["Gor", "Գոռ"], ["Edgar", "Էդգար"]
  ];
  const CHAT = [
    ["Ռադիոն միացնե՞մ, ախպեր ջան։", "Radion miatsnem, akhper jan?", "Want me to put the radio on, brother?"],
    ["Էս խցանումները... Երևանը շատ է մեծացել։", "Es khtsanumnery... Yerevany shat e metsatsel.", "This traffic... Yerevan has really grown."],
    ["Դուք որտեղի՞ց եք։ Սփյուռքի՞ց։", "Duq vorteghits eq? Spyurqits?", "Where are you from? The diaspora?"],
    ["Այսօր Արարատը պարզ երևում է։", "Aysor Ararat parz yerevum e.", "Ararat is really clear today."],
    ["Ես քսան տարի տաքսի եմ քշում, ամեն փողոց գիտեմ։", "Yes qsan tari taqsi em qshum, amen poghots gitem.", "Twenty years driving a taxi, I know every street."],
    ["Կասկադի մոտ լավ սրճարան կա, անպայման գնացեք։", "Kaskadi mot lav srcharan ka, anpayman gnatseq.", "There's a great café by the Cascade, you should go."],
    ["Խորոված կերե՞լ եք արդեն։ Առանց դրա չի կարելի։", "Khorovats kerel eq arden? Arants dra chi kareli.", "Have you had khorovats yet? You can't leave without it."],
    ["Էս մեքենան նոր եմ վերցրել, լավն է չէ՞։", "Es meqenan nor em vertsrel, lavn e che?", "Just got this car. Nice, isn't it?"]
  ];

  function boot() {
    const G = window.__game;
    if (!G || !G._ext || !G.REAL || !window.__ready) { setTimeout(boot, 200); return; }
    const E = G._ext, T = E.THREE, P = G.player, UI = E.ui, W = E.world, scene = E.scene;
    const dram = (n) => (UI.Ie ? UI.Ie(n) : "֏" + n);
    const gs = () => G.G();

    // ---------------- destinations ----------------
    const FAMOUS = [
      ["Republic Square", "Հանրապետության հրապարակ", 98, 538],
      ["The Cascade", "Կասկադ", 344, -790],
      ["Northern Avenue", "Հյուսիսային պողոտա", 225, 61],
      ["Vernissage market", "Վերնիսաժ", 561, 724],
      ["Saryan Park", "Սարյանի այգի", 189, -637],
      ["Abovyan Street", "Աբովյան փողոց", 417, 39]
    ];
    function destinations() {
      const out = [];
      const gps = G.gpsState && G.gpsState();
      if (gps && gps.name) out.push([gps.name + " (your GPS pin)", "", gps.x, gps.z]);
      for (const d of FAMOUS) out.push(d);
      const near = (kind, label) => {
        let best = null, bd = 1e9;
        for (const p of G.places) {
          if (p.kind !== kind) continue;
          const d = Math.hypot(p.x - P.x, p.z - P.z);
          if (d > 120 && d < bd) { bd = d; best = p; }
        }
        if (best) out.push([label + (best.name ? ": " + best.name : ""), "", best.x, best.z]);
      };
      near("home", "Home");
      near("club", "Nightclub");
      near("r", "Restaurant");
      near("hookah", "Hookah lounge");
      return out.filter((d) => Math.hypot(d[2] - P.x, d[3] - P.z) > 70);
    }

    // ---------------- UI ----------------
    const css = document.createElement("style");
    css.textContent = `
#rideApp{position:fixed;right:16px;bottom:16px;z-index:30;width:min(360px,calc(100vw - 24px));max-height:calc(100vh - 32px);overflow:auto;border-radius:22px;box-shadow:0 12px 40px rgba(0,0,0,.55);font:500 14px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:none}
#rideApp.on{display:block}
#rideApp .hd{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 10px}
#rideApp .brand{font:800 22px/1 system-ui,sans-serif;letter-spacing:-.5px}
#rideApp .x{background:none;border:0;font-size:22px;cursor:pointer;color:inherit;opacity:.7}
#rideApp .bd{padding:4px 14px 16px}
#rideApp h3{margin:6px 4px 10px;font:700 18px/1.2 system-ui,sans-serif}
#rideApp .sub{opacity:.7;font-size:12.5px;margin:0 4px 10px}
#rideApp .it{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;padding:12px 12px;margin:0 0 6px;border-radius:12px;cursor:pointer;border:1px solid rgba(127,127,127,.25);background:rgba(127,127,127,.08);color:inherit;font:inherit}
#rideApp .it:hover{background:rgba(127,127,127,.18)}
#rideApp .it.sel{outline:2px solid var(--acc)}
#rideApp .it b{display:block;font-weight:700}
#rideApp .it small{display:block;opacity:.65;font-size:12px}
#rideApp .pr{font-weight:800;white-space:nowrap}
#rideApp .go{display:block;width:100%;padding:14px;border-radius:12px;border:0;font:800 16px system-ui,sans-serif;cursor:pointer;margin-top:8px;background:var(--acc);color:var(--btnfg)}
#rideApp .ghost{display:block;width:100%;padding:11px;border-radius:12px;border:1px solid rgba(127,127,127,.4);background:none;color:inherit;font:600 14px system-ui,sans-serif;cursor:pointer;margin-top:8px}
#rideApp .drv{display:flex;gap:12px;align-items:center;padding:12px;border-radius:14px;background:rgba(127,127,127,.1);margin:8px 0}
#rideApp .av{width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 20px system-ui;background:var(--acc);color:var(--btnfg);flex:none}
#rideApp .plate{display:inline-block;margin-top:4px;padding:2px 8px;border:2px solid #222;border-radius:5px;background:#fff;color:#111;font:800 14px/1.2 "Arial Narrow",Arial,sans-serif;letter-spacing:1px}
#rideApp .plate i{font-style:normal;font-size:9px;color:#1f4fa3;margin-right:5px;vertical-align:middle}
#rideApp .bar{height:6px;border-radius:3px;background:rgba(127,127,127,.25);overflow:hidden;margin:10px 0}
#rideApp .bar i{display:block;height:100%;background:var(--acc);transition:width .4s}
#rideApp .row{display:flex;gap:6px;flex-wrap:wrap}
#rideApp .row .it{flex:1;justify-content:center;margin:0}
#rideApp .stars{font-size:28px;letter-spacing:4px;cursor:pointer;text-align:center;margin:6px 0}
#rideApp .spin{width:28px;height:28px;border:3px solid rgba(127,127,127,.3);border-top-color:var(--acc);border-radius:50%;animation:rspin 1s linear infinite;margin:14px auto}
@keyframes rspin{to{transform:rotate(360deg)}}
#rideHint{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:6;padding:9px 14px;border-radius:12px;background:rgba(14,17,24,.85);color:#fff;font:600 14px system-ui,sans-serif;display:none;border:1px solid rgba(255,255,255,.2)}
#rideHint kbd{font:700 12px/1 system-ui;background:#f4b04a;color:#2a1610;border-radius:5px;padding:4px 7px;margin-right:6px}`;
    document.head.appendChild(css);
    const box = document.createElement("div"); box.id = "rideApp"; document.body.appendChild(box);
    const hint = document.createElement("div"); hint.id = "rideHint"; document.body.appendChild(hint);

    let app = null, modal = false;
    const ride = { state: "idle" }; // idle | choose | searching | coming | arrived | riding | pay
    function skin(a) {
      box.style.background = a.bg; box.style.color = a.fg;
      box.style.setProperty("--acc", a.accent === "#ffffff" ? "#ffffff" : a.accent);
      box.style.setProperty("--btnfg", a.btnFg);
    }
    function setModal(on) {
      modal = on;
      if (on) { try { document.exitPointerLock && document.exitPointerLock(); } catch {} if (!G.ui.open) G.ui.open = "ride"; }
      else if (G.ui.open === "ride") G.ui.open = null;
    }
    function show(html, isModal) {
      box.innerHTML = `<div class="hd"><span class="brand">${app.name}</span><button class="x" data-a="close" title="Close">×</button></div><div class="bd">${html}</div>`;
      box.classList.add("on");
      setModal(!!isModal);
    }
    function hide() { box.classList.remove("on"); setModal(false); }
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]");
      if (!b) return;
      e.stopPropagation();
      const a = b.dataset.a, v = b.dataset.v;
      handlers[a] && handlers[a](v, b);
    });
    window.addEventListener("keydown", (e) => {
      if (!box.classList.contains("on")) return;
      if (e.code === "Escape") { e.stopImmediatePropagation(); e.preventDefault(); handlers.close(); }
      else if (modal) e.stopImmediatePropagation();
    }, true);

    // ---------------- open app ----------------
    function open(id) {
      if (ride.state !== "idle" && ride.state !== "choose") { app = APPS[ride.app] || APPS[id]; skin(app); renderStatus(); return; }
      if (P.car) { UI.de("Get out of the car first", "", "Then open the app again."); return; }
      if (G.INT && G.INT.on) { UI.de("Go outside first", "", "The driver will meet you on the street."); return; }
      if (G.wanted > 0) { UI.de("No drivers available", "", "Nobody picks up while the police are after you."); return; }
      if (G.ui.open && G.ui.open !== "ride" && UI._e) UI._e();
      app = APPS[id]; skin(app);
      ride.state = "choose"; ride.app = id; ride.dest = null; ride.cls = null;
      renderDest();
    }
    function renderDest() {
      const list = destinations();
      ride.list = list;
      show(`<h3>Where to?</h3><div class="sub">${app.tag} · you have ${dram(gs().dram)}</div>` +
        list.map((d, i) => `<button class="it" data-a="dest" data-v="${i}"><span><b>${d[0]}</b><small>${d[1] || Math.round(Math.hypot(d[2] - P.x, d[3] - P.z) / 10) / 100 + " km away"}</small></span><span>›</span></button>`).join(""), true);
    }
    function fareFor(cls, d) {
      const km = Math.hypot(d[2] - P.x, d[3] - P.z) * 1.3 / 1000;
      return Math.max(app.min * cls.mult, Math.round(((app.base + app.perKm * km) * cls.mult * ride.surge) / 50) * 50);
    }
    function renderClasses() {
      const d = ride.dest;
      const km = Math.hypot(d[2] - P.x, d[3] - P.z) * 1.3 / 1000;
      const min = Math.max(3, Math.round(km / 0.45));
      show(`<h3>${d[0]}</h3><div class="sub">${km.toFixed(1)} km · about ${min} min${ride.surge > 1.05 ? ` · <b>High demand ×${ride.surge.toFixed(1)}</b>` : ""}</div>` +
        app.classes.map((c) => {
          const eta = 2 + Math.floor(Math.random() * 5);
          return `<button class="it${ride.cls === c ? " sel" : ""}" data-a="cls" data-v="${c.id}"><span><b>${c.name} <small style="display:inline;opacity:.7">· ${eta} min</small></b><small>${c.note}</small></span><span class="pr">${dram(Math.round(fareFor(c, d)))}</span></button>`;
        }).join("") +
        `<div class="sub" style="margin-top:8px">Pay with: <b>${ride.pay === "cash" ? "Cash" : "Card •••• 4417"}</b> · <a href="#" data-a="pay" style="color:inherit">change</a></div>` +
        `<button class="go" data-a="request">${ride.cls ? "Request " + ride.cls.name : "Choose a car"}</button><button class="ghost" data-a="back">Back</button>`, true);
    }

    // ---------------- driver + car ----------------
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function plate() {
      const L = "ABCEHKMOPTXY";
      const n2 = String(10 + Math.floor(Math.random() * 89));
      return [n2, L[Math.floor(Math.random() * L.length)] + L[Math.floor(Math.random() * L.length)], String(100 + Math.floor(Math.random() * 899))];
    }
    function makeCarMesh(type, hex) {
      let src = G.cars.find((c) => c.type === type && c.mesh) || G.cars.find((c) => c.mesh && c.type === "sedan") || G.cars.find((c) => c.mesh);
      if (!src) return null;
      const m = src.mesh.clone();
      const body = m.children[0];
      if (body && body.material) { body.material = body.material.clone(); if (body.material.color) body.material.color.set(hex); }
      m.userData.hex = hex;
      // roof sign (small, app colour)
      const sign = new T.Mesh(new T.Box(0.5, 0.14, 0.22), new T.StdMat({ color: app.id === "yeraz" ? 0xffd21f : 0x111111, emissive: app.id === "yeraz" ? 0x664c00 : 0x000000, roughness: 0.4 }));
      sign.position.set(0, 1.62, -0.2); m.add(sign);
      m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      return m;
    }
    const roadNear = (x, z, r) => {
      try { return W.Ta(x, z, r || 150, (h) => h.road && h.cls !== "service" && h.cls !== "trunk"); } catch { return null; }
    };
    function request() {
      const c = ride.cls, d = ride.dest;
      const fare = Math.round(fareFor(c, d));
      if (gs().dram < fare && ride.pay !== "cash") { UI.de("Card declined", "", "Not enough money for " + dram(fare) + ". Earn some dram first."); return; }
      ride.fare = fare;
      ride.state = "searching";
      ride.t0 = performance.now();
      show(`<h3>Finding your driver…</h3><div class="spin"></div><div class="sub" style="text-align:center">Matching you with a ${c.name} nearby</div><button class="ghost" data-a="cancel">Cancel</button>`, false);
      setTimeout(assign, 2200 + Math.random() * 2500);
    }
    function assign() {
      if (ride.state !== "searching") return;
      const c = ride.cls;
      const type = pick(c.types), hex = pick(c.colors);
      const dr = pick(DRIVERS);
      const pl = plate();
      ride.driver = { en: dr[0], hy: dr[1], rating: (4.72 + Math.random() * 0.26).toFixed(2), trips: 800 + Math.floor(Math.random() * 9000), type, hex, model: MODELS[type] || "sedan", color: COLOR_NAMES[hex] || "", plate: pl };
      // pickup spot: nearest road to the player
      const pk = roadNear(P.x, P.z, 120) || { x: P.x, z: P.z };
      // start ~200-280 m away on a road that can route to the pickup
      let path = null, sx = 0, sz = 0;
      for (let i = 0; i < 12 && !path; i++) {
        const ang = Math.random() * 6.283, dist = 190 + Math.random() * 90;
        const r = roadNear(pk.x + Math.sin(ang) * dist, pk.z + Math.cos(ang) * dist, 120);
        if (!r) continue;
        let p = null;
        try { p = W.zs(r.x, r.z, pk.x, pk.z, true); } catch {}
        if (p && p.length >= 2) { path = p; sx = r.x; sz = r.z; }
      }
      if (!path) { path = [[pk.x + 60, pk.z], [pk.x, pk.z]]; sx = pk.x + 60; sz = pk.z; }
      const mesh = makeCarMesh(type, hex);
      if (!mesh) { UI.de("No cars nearby", "", "Try again in a minute."); reset(); return; }
      scene.add(mesh);
      ride.car = { mesh, x: sx, z: sz, a: Math.atan2(path[1][0] - sx, path[1][1] - sz), v: 0, path, k: 1 };
      ride.pickup = { x: pk.x, z: pk.z };
      ride.state = "coming";
      try { G.setGPS(pk.x, pk.z, app.name + ": pickup point"); } catch {}
      if (G.SND && G.SND.cash) {} // silent
      renderStatus();
    }
    function remaining() {
      const c = ride.car; if (!c) return 0;
      let d = 0, px = c.x, pz = c.z;
      for (let i = c.k; i < c.path.length; i++) { d += Math.hypot(c.path[i][0] - px, c.path[i][1] - pz); px = c.path[i][0]; pz = c.path[i][1]; }
      return d;
    }
    function driverCard() {
      const d = ride.driver, p = d.plate;
      return `<div class="drv"><div class="av">${d.en[0]}</div><div><b>${d.en} · ${d.hy}</b><small style="display:block;opacity:.7">★ ${d.rating} · ${d.trips.toLocaleString()} trips</small><div>${d.color} ${d.model}</div><span class="plate"><i>AM</i>${p[0]} ${p[1]} ${p[2]}</span></div></div>`;
    }
    function renderStatus() {
      if (ride.state === "searching") return;
      if (ride.state === "coming") {
        const rem = remaining(), min = Math.max(1, Math.round(rem / 9 / 60 + 0.4));
        const pct = Math.max(4, Math.min(100, 100 - (rem / (ride.total0 || (ride.total0 = rem || 1))) * 100));
        show(`<h3>${ride.driver.en} is on the way · ${min} min</h3><div class="sub">Walk to the pickup pin on your map.</div><div class="bar"><i style="width:${pct}%"></i></div>${driverCard()}<div class="row"><button class="it" data-a="call">📞 Call</button><button class="it" data-a="msg">💬 Message</button></div><button class="ghost" data-a="cancel">Cancel ride</button>`, false);
      } else if (ride.state === "arrived") {
        show(`<h3>Your ${app.name} is here</h3><div class="sub">Look for the ${ride.driver.color} ${ride.driver.model}, plate ${ride.driver.plate.join(" ")}. Walk to it and press <b>F</b>.</div>${driverCard()}<button class="go" data-a="board">Get in</button><button class="ghost" data-a="cancel">Cancel ride</button>`, false);
      } else if (ride.state === "riding") {
        show(`<h3>On the way to ${ride.dest[0]}</h3><div class="sub">${ride.cls.name} · ${dram(ride.fare)} · press F to stop early</div>${driverCard()}`, false);
      }
    }

    // ---------------- ride loop ----------------
    let lastStatus = 0, chatT = 0;
    function tick(dt) {
      const c = ride.car;
      if (ride.state === "coming" && c) {
        const n = c.path[c.k];
        const dx = n[0] - c.x, dz = n[1] - c.z, d = Math.hypot(dx, dz);
        const last = c.k >= c.path.length - 1;
        // stop for the player standing in front
        const fx = Math.sin(c.a), fz = Math.cos(c.a), ox = P.x - c.x, oz = P.z - c.z;
        const ahead = ox * fx + oz * fz, side = Math.abs(ox * fz - oz * fx);
        const block = ahead > 0 && ahead < 7 && side < 2;
        const target = block ? 0 : last && d < 25 ? Math.max(2.5, d * 0.35) : 11;
        c.v += (target - c.v) * Math.min(1, dt * 1.4);
        const step = c.v * dt;
        if (d < step + 0.4) {
          if (last) { arrive(); }
          else c.k++;
        } else {
          c.x += (dx / d) * step; c.z += (dz / d) * step;
          c.a += wrap(Math.atan2(dx, dz) - c.a) * Math.min(1, dt * 4);
        }
        place(c);
        if (performance.now() - lastStatus > 2000) { lastStatus = performance.now(); if (!modal) renderStatus(); }
      } else if (ride.state === "arrived" && c) {
        const d = Math.hypot(P.x - c.x, P.z - c.z);
        hint.style.display = d < 6 && !P.car ? "block" : "none";
        hint.innerHTML = `<kbd>F</kbd>Get in ${ride.driver.en}'s ${ride.driver.model}`;
        c.wait = (c.wait || 0) + dt;
        if (c.wait > 150) { UI.de(ride.driver.en + " left", "", "You didn't come out. A no-show fee of " + dram(300) + " was charged."); charge(300); cleanupCar(); reset(); }
      } else if (ride.state === "riding") {
        const t = G.taxi && G.taxi();
        if (t) {
          ride.wasTaxi = true;
          if (t.c && t.c.mesh !== ride.car.mesh) swapMesh(t.c);
          chatT -= dt;
          if (chatT <= 0) { chatT = 14 + Math.random() * 10; const l = pick(CHAT); UI.de(ride.driver.en + ":", l[0], l[1] + " · " + l[2]); }
        } else if (ride.wasTaxi) {
          // ride is over (arrived or stopped early)
          finish();
        }
      } else hint.style.display = "none";
    }
    const wrap = (a) => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
    function place(c) { c.mesh.position.set(c.x, 0, c.z); c.mesh.rotation.y = c.a; }
    function arrive() {
      ride.state = "arrived";
      ride.car.v = 0;
      try { G.SND.horn(); } catch {}
      UI.de(app.name + ": your driver has arrived", "", ride.driver.en + " is waiting in a " + ride.driver.color + " " + ride.driver.model + ".");
      renderStatus();
    }
    function board() {
      if (ride.state !== "arrived") return;
      const c = ride.car;
      if (Math.hypot(P.x - c.x, P.z - c.z) > 8) { UI.de("Walk to the car first", "", "It's the " + ride.driver.color + " " + ride.driver.model + "."); return; }
      // hand the actual driving to the game's own taxi system, wearing our car
      P.x = c.x; P.z = c.z;
      const before = gs().dram;
      try { G.callTaxi(ride.dest[2], ride.dest[3], ride.dest[0], 0); } catch (e) {}
      gs().dram = before;
      const t = G.taxi && G.taxi();
      if (!t) { UI.de("The driver can't get there", "", "Pick another destination."); return; }
      ride.startX = c.x; ride.startZ = c.z;
      swapMesh(t.c);
      ride.state = "riding"; ride.wasTaxi = true; chatT = 6;
      hint.style.display = "none";
      try { W.Sn && W.Sn(); } catch {}
      renderStatus();
      setTimeout(() => { if (ride.state === "riding") hide(); }, 4000);
    }
    function swapMesh(tc) {
      if (!tc || !ride.car) return;
      if (tc.mesh && tc.mesh !== ride.car.mesh) scene.remove(tc.mesh);
      tc.mesh = ride.car.mesh;
      tc.type = ride.driver.type in { hatch: 1, sedan: 1, ev: 1, lux: 1, suv: 1, boxy: 1, sport: 1 } ? ride.driver.type : "sedan";
      tc.model = ride.driver.color + " " + ride.driver.model;
      place({ mesh: tc.mesh, x: tc.x, z: tc.z, a: tc.a });
    }
    function finish() {
      const d = ride.dest;
      const total = Math.hypot(d[2] - ride.startX, d[3] - ride.startZ) || 1;
      const left = Math.hypot(d[2] - P.x, d[3] - P.z);
      const done = left < 45 ? 1 : Math.max(0.3, Math.min(1, 1 - left / total));
      ride.final = Math.max(app.min, Math.round(ride.fare * done / 50) * 50);
      ride.state = "pay"; ride.tip = 0; ride.stars = 5;
      renderPay();
    }
    function renderPay() {
      const r = ride;
      show(`<h3>${r.final < r.fare ? "Ride ended early" : "You've arrived"}</h3><div class="sub">${r.dest[0]} · ${r.cls.name} with ${r.driver.en}</div>` +
        `<div class="it" style="cursor:default"><span><b>Fare</b><small>${r.pay === "cash" ? "Pay the driver in cash" : "Card •••• 4417"}</small></span><span class="pr">${dram(r.final)}</span></div>` +
        `<div class="sub">Add a tip for ${r.driver.en}</div><div class="row">${[0, 200, 500, 1000].map((t) => `<button class="it${r.tip === t ? " sel" : ""}" data-a="tip" data-v="${t}">${t ? dram(t) : "No tip"}</button>`).join("")}</div>` +
        `<div class="sub" style="margin-top:10px;text-align:center">Rate your ride</div><div class="stars">${[1, 2, 3, 4, 5].map((s) => `<span data-a="star" data-v="${s}">${s <= r.stars ? "★" : "☆"}</span>`).join("")}</div>` +
        `<button class="go" data-a="paydone">Pay ${dram(r.final + r.tip)}</button>`, true);
    }
    function charge(n) {
      const s = gs();
      s.dram = Math.max(0, s.dram - n);
      try { UI.gt(); UI.at(); } catch {}
      try { G.SND.cash(); } catch {}
    }
    function cleanupCar() {
      if (ride.car && ride.car.mesh && ride.state !== "riding" && ride.state !== "pay") scene.remove(ride.car.mesh);
    }
    function reset() {
      hint.style.display = "none";
      Object.keys(ride).forEach((k) => delete ride[k]);
      ride.state = "idle";
      hide();
    }

    const handlers = {
      close: () => {
        if (ride.state === "choose") { reset(); return; }
        if (ride.state === "pay") { handlers.paydone(); return; }
        hide(); // ride keeps going; reopen from the phone
      },
      dest: (v) => { ride.dest = ride.list[+v]; ride.surge = Math.random() < 0.3 ? 1.2 + Math.random() * 0.4 : 1; ride.pay = ride.pay || "card"; renderClasses(); },
      cls: (v) => { ride.cls = app.classes.find((c) => c.id === v); renderClasses(); },
      pay: () => { ride.pay = ride.pay === "cash" ? "card" : "cash"; renderClasses(); },
      back: () => renderDest(),
      request: () => { if (ride.cls) request(); },
      cancel: () => {
        const late = ride.state !== "searching" && performance.now() - ride.t0 > 60000;
        cleanupCar();
        if (late) { charge(300); UI.de("Ride cancelled", "", "A cancellation fee of " + dram(300) + " was charged."); }
        else UI.de("Ride cancelled", "", "No charge.");
        reset();
      },
      call: () => { const l = pick([["Բարև, գալիս եմ, երկու րոպեից այնտեղ եմ։", "Barev, galis em, yerku ropeits ayntegh em.", "Hi, I'm coming, two minutes."], ["Ալո՞, տեսնում եմ ձեզ քարտեզի վրա, գալիս եմ։", "Alo? Tesnum em dzez qartezi vra, galis em.", "Hello? I see you on the map, on my way."]]); UI.de(ride.driver.en + " on the phone", l[0], l[1] + " · " + l[2]); },
      msg: () => UI.de("Message sent", "", "\"I'm by the pin.\" " + ride.driver.en + ": 👍"),
      board: () => board(),
      tip: (v) => { ride.tip = +v; renderPay(); },
      star: (v) => { ride.stars = +v; renderPay(); },
      paydone: () => {
        charge(ride.final + (ride.tip || 0));
        UI.de("Thanks for riding with " + app.name, "Շնորհակալություն", "Paid " + dram(ride.final + (ride.tip || 0)) + " · you gave " + ride.driver.en + " " + "★".repeat(ride.stars || 5));
        reset();
      }
    };

    // F to get in when the car is waiting
    window.addEventListener("keydown", (e) => {
      if (e.code !== "KeyF" || e.repeat || ride.state !== "arrived" || P.car) return;
      const c = ride.car;
      if (c && Math.hypot(P.x - c.x, P.z - c.z) < 6) { e.stopImmediatePropagation(); e.preventDefault(); board(); }
    }, true);

    // ---------------- phone + HUD entries ----------------
    const origPhone = G.REAL.phone;
    G.REAL.phone = function () {
      const list = (origPhone && origPhone.apply(this, arguments)) || [];
      const busy = ride.state !== "idle" && ride.state !== "choose";
      list.unshift(
        { en: busy ? "Your ride: " + (ride.driver ? ride.driver.en + " · " : "") + ride.state : "Hop: order a ride (Uber-style)", hy: "Hop", tr: "", fn: () => { UI._e(); open(busy ? ride.app : "hop"); } },
        { en: "Yeraz Go: order a ride (Yandex-style)", hy: "Երազ Գո", tr: "Yeraz Go", fn: () => { UI._e(); open("yeraz"); } }
      );
      return list;
    };
    const row = document.querySelector("#side .row");
    if (row) {
      const b1 = document.createElement("button"); b1.textContent = "🚘 Hop"; b1.title = "Order a ride (Uber-style)"; b1.onclick = () => open("hop");
      const b2 = document.createElement("button"); b2.textContent = "🟡 Yeraz Go"; b2.title = "Order a ride (Yandex Go-style)"; b2.onclick = () => open("yeraz");
      row.insertBefore(b2, row.firstChild); row.insertBefore(b1, row.firstChild);
    }

    // run every frame
    const prev = window.__hyperTick;
    let lastT = performance.now();
    window.__hyperTick = function () {
      if (prev) prev.apply(this, arguments);
      const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      try { tick(dt); } catch (err) { console.warn("rides", err); }
    };

    window.__rides = { open, ride, APPS, board, handlers };
  }
  boot();
})();

// Walk Armenia — the Cascade you can climb.
// A full-size travertine Cascade rises north from Isahakyan Street: five tiers of stairs,
// terraces with fountains, flower beds and cypresses, up to the top plaza and the obelisk.
// Walk to the foot of the stairs and press E to climb (W up, S down, Shift to hurry).
// At the top press E for the viewpoint: the whole city with Mount Ararat behind it.
(() => {
  "use strict";
  const AX = 344;            // stair axis (x)
  const Z0 = -850;           // foot of the stairs
  const TIERS = 5, RUN = 44, LAND = 16, RISE = 20; // per tier
  const LEN = TIERS * (RUN + LAND);                 // 300 m
  const TOPY = TIERS * RISE;                        // 100 m
  const ZT = Z0 - LEN;                              // top plaza z

  // height of the walking line at a given z (stairs then landing, repeated)
  function hAt(z) {
    let d = Z0 - z; // distance up the stairs
    if (d <= 0) return 0;
    if (d >= LEN) return TOPY;
    const tier = Math.floor(d / (RUN + LAND));
    const r = d - tier * (RUN + LAND);
    return tier * RISE + (r < RUN ? (r / RUN) * RISE : RISE);
  }

  function boot() {
    const G = window.__game;
    if (!G || !G._ext || !window.__ready) { setTimeout(boot, 200); return; }
    const E = G._ext, T = E.THREE, P = G.player, UI = E.ui, scene = E.scene;
    const loader = T.TexLoader;
    const tex = (url, rx, ry, srgb) => {
      const t = loader.load(url);
      t.wrapS = t.wrapT = E.world.Repeat; t.repeat.set(rx, ry);
      if (srgb) t.colorSpace = T.SRGB;
      t.anisotropy = 8;
      return t;
    };
    const trav = (rx, ry) => new T.StdMat({ map: tex("real_4k/travertine_c.jpg", rx, ry, true), normalMap: tex("real_4k/travertine_n.jpg", rx, ry), roughness: 0.82, metalness: 0, color: 0xf3ece0 });
    const g = new T.Group(); g.name = "Cascade";

    // ---- hillside (Kanaker slope) behind the city ----
    {
      const geo = new T.BufGeo();
      const xs = [-700, -60, 60, 700], zs = [Z0 + 8, Z0 - 40, ZT - 10, ZT - 260, ZT - 900];
      const ys = (x, z) => {
        const base = z >= Z0 ? 0 : z <= ZT ? TOPY + Math.min(25, (ZT - z) * 0.04) : (Z0 - z) / LEN * TOPY;
        return Math.max(-0.2, base - (Math.abs(x) <= 60 ? 14 : 0.6) - Math.abs(x) * 0.012);
      };
      const pos = [], uv = [], idx = [];
      for (let j = 0; j < zs.length; j++) for (let i = 0; i < xs.length; i++) { pos.push(AX + xs[i], ys(xs[i], zs[j]), zs[j]); uv.push(xs[i] / 30, zs[j] / 30); }
      for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
        const a = j * xs.length + i, b = a + 1, c = a + xs.length, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
      geo.setAttribute("position", new T.F32Attr(new Float32Array(pos), 3));
      geo.setAttribute("uv", new T.F32Attr(new Float32Array(uv), 2));
      geo.setIndex(idx); geo.computeVertexNormals();
      const hill = new T.Mesh(geo, new T.StdMat({ color: 0x7d8457, roughness: 1, metalness: 0, side: T.DoubleSide }));
      hill.receiveShadow = true; g.add(hill);
    }

    // ---- stairs (instanced solid steps) ----
    const STEP_R = 0.18, STEP_D = RUN / (RISE / STEP_R);
    const nPer = Math.round(RISE / STEP_R);
    const stepGeo = new T.Box(1, 1, 1);
    const stepMat = new T.StdMat({ color: 0xe6dccb, roughness: 0.78, metalness: 0 });
    const steps = new T.Instanced(stepGeo, stepMat, nPer * TIERS);
    const m4 = new T.Mat4(), q = new T.Quat(), v3 = new T.Vec3(), sc = new T.Vec3();
    let k = 0;
    for (let t = 0; t < TIERS; t++) {
      const zStart = Z0 - t * (RUN + LAND), y0 = t * RISE;
      for (let s = 0; s < nPer; s++) {
        const top = y0 + (s + 1) * STEP_R;
        const zc = zStart - (s + 0.5) * STEP_D;
        sc.set(14, top - y0 + 0.4, STEP_D + 0.01);
        v3.set(AX, (top + y0 - 0.4) / 2, zc);
        m4.compose(v3, q, sc); steps.setMatrixAt(k++, m4);
      }
    }
    steps.castShadow = true; steps.receiveShadow = true; g.add(steps);

    // ---- landings, terraces, side blocks, facades ----
    const landMat = trav(6, 3), wallMat = trav(8, 2);
    const darkMat = new T.StdMat({ color: 0x2b2a28, roughness: 0.4, metalness: 0.2 });
    const glass = new T.StdMat({ color: 0x3d4c58, roughness: 0.08, metalness: 0.6 });
    const hedge = new T.StdMat({ color: 0x3f5f2a, roughness: 0.95 });
    const flowersA = new T.StdMat({ color: 0xc0392b, roughness: 0.9 }), flowersB = new T.StdMat({ color: 0xe8b630, roughness: 0.9 });
    const waterMat = new T.StdMat({ color: 0x6fa3b8, roughness: 0.05, metalness: 0.3, map: tex("real_4k/water_ripples_c.jpg", 2, 2, true), normalMap: tex("real_4k/water_ripples_n.jpg", 2, 2), transparent: true, opacity: 0.92 });
    const box = (w, h, d, mat, x, y, z, shadow = true) => {
      const m = new T.Mesh(new T.Box(w, h, d), mat); m.position.set(x, y, z);
      m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m;
    };
    const fountains = [];
    for (let t = 0; t < TIERS; t++) {
      const zs = Z0 - t * (RUN + LAND), y0 = t * RISE, yTop = y0 + RISE;
      const zl = zs - RUN; // landing start
      // landing slab across the full width
      box(62, 0.6, LAND, landMat, AX, yTop - 0.3, zl - LAND / 2, false);
      // side terraces: solid travertine blocks either side of the stairs, rising with the tier
      for (const side of [-1, 1]) {
        const xc = AX + side * 19;
        // stepped side mass under the slope (3 chunks so it follows the stairs)
        for (let c = 0; c < 3; c++) {
          const h = y0 + RISE * (c + 1) / 3;
          const d = RUN / 3, zc = zs - d * (c + 0.5);
          const b0 = Math.max(0, y0 - 6);
          box(24, h - b0, d, wallMat, xc, (h + b0) / 2, zc);
        }
        // arched facade on the front of each tier block (glass + dark frames)
        for (let a = 0; a < 4; a++) {
          const ax = xc - 9 + a * 6;
          box(3.6, RISE * 0.42, 0.3, glass, ax, y0 + RISE * 0.3, zs - 0.6, false);
          box(4.4, 0.4, 0.5, darkMat, ax, y0 + RISE * 0.53, zs - 0.55, false);
        }
        // hedges and flower beds on the landing
        box(18, 0.9, 1.2, hedge, xc, yTop + 0.45, zl - 2);
        box(18, 0.9, 1.2, hedge, xc, yTop + 0.45, zl - LAND + 2);
        box(7, 0.35, 5, side < 0 ? flowersA : flowersB, xc - 5, yTop + 0.18, zl - LAND / 2, false);
        box(7, 0.35, 5, side < 0 ? flowersB : flowersA, xc + 5, yTop + 0.18, zl - LAND / 2, false);
        // cypresses
        for (const cz of [zl - 3, zl - LAND + 3]) {
          const cy = new T.Mesh(new T.Sph(1, 10, 8), hedge);
          cy.scale.set(1.1, 4.2, 1.1); cy.position.set(xc + side * 11, yTop + 4, cz); cy.castShadow = true; g.add(cy);
        }
      }
      // central fountain pool on each landing
      const pool = box(10, 0.7, 7, wallMat, AX + 19 * (t % 2 ? 1 : -1), yTop + 0.35, zl - LAND / 2 + 0.01);
      const wat = new T.Mesh(new T.Plane(9.2, 6.2), waterMat); wat.rotation.x = -Math.PI / 2;
      wat.position.set(pool.position.x, yTop + 0.72, pool.position.z); g.add(wat);
      const jet = new T.Mesh(new T.Cyl(0.06, 0.18, 2.6, 8, 1, true), new T.StdMat({ color: 0xdff4ff, transparent: true, opacity: 0.55, roughness: 0.1 }));
      jet.position.set(pool.position.x, yTop + 2, pool.position.z); g.add(jet); fountains.push(jet);
      // bronze sculptures along the stairs
      const bronze = new T.StdMat({ color: 0x3b2b1c, roughness: 0.35, metalness: 0.85 });
      const s1 = new T.Mesh(new T.Sph(1, 18, 14), bronze); s1.scale.set(1.4, 1.1, 1.8);
      s1.position.set(AX + (t % 2 ? -10 : 10), yTop + 1.6, zl - 4); s1.castShadow = true; g.add(s1);
      box(1.6, 0.8, 2.2, wallMat, s1.position.x, yTop + 0.4, zl - 4);
    }
    // stair-side balustrades
    for (let t = 0; t < TIERS; t++) {
      const zs = Z0 - t * (RUN + LAND), y0 = t * RISE;
      for (const side of [-1, 1]) {
        const len = Math.hypot(RUN, RISE);
        const rail = new T.Mesh(new T.Box(0.5, 1.1, len), wallMat);
        rail.position.set(AX + side * 7.2, y0 + RISE / 2 + 0.55, zs - RUN / 2);
        rail.rotation.x = Math.atan2(RISE, RUN);
        rail.castShadow = true; g.add(rail);
      }
    }
    // top plaza, unfinished upper level and the obelisk
    box(120, 1, 70, landMat, AX, TOPY - 0.5, ZT - 35, false);
    box(60, 14, 30, new T.StdMat({ color: 0x9a968e, roughness: 0.95 }), AX, TOPY + 7, ZT - 55);
    {
      const ob = new T.Mesh(new T.Cyl(0.6, 2.6, 50, 4), new T.StdMat({ color: 0x8d8478, roughness: 0.7 }));
      ob.position.set(AX, TOPY + 25, ZT - 95); ob.castShadow = true; g.add(ob);
      box(16, 3, 16, wallMat, AX, TOPY + 1.5, ZT - 95);
    }
    // railing at the top edge (where the view is)
    box(40, 1.1, 0.4, darkMat, AX, TOPY + 0.55, ZT + 0.6, false);
    scene.add(g);

    // ---- label above the foot ----
    const label = document.createElement("div");
    label.style.cssText = "position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:6;padding:9px 14px;border-radius:12px;background:rgba(14,17,24,.85);color:#fff;font:600 14px system-ui,sans-serif;display:none;border:1px solid rgba(255,255,255,.2)";
    document.body.appendChild(label);
    const kbd = (k) => `<kbd style="font:700 12px/1 system-ui;background:#f4b04a;color:#2a1610;border-radius:5px;padding:4px 7px;margin-right:6px">${k}</kbd>`;

    // ---- climbing ----
    const C = { on: false, z: Z0, view: false, vt: 0, keys: {}, camY: 0, said: {} };
    function nearFoot() { return !P.car && !(G.INT && G.INT.on) && Math.abs(P.x - AX) < 9 && P.z < Z0 + 14 && P.z > Z0 - 4; }
    function startClimb() {
      C.on = true; C.view = false; C.z = Math.min(P.z, Z0); C.keys = {}; C.said = {};
      UI.de("Կասկադ · The Cascade", "Kaskad", "572 travertine steps, five terraces. W to climb, S to go down, Shift to hurry. E at the top for the view.");
    }
    function stopClimb(toFoot) {
      C.on = false; C.view = false;
      if (toFoot || C.z > ZT + 2) { P.x = AX; P.z = Z0 + 6; }
      else { P.x = AX; P.z = Z0 + 6; UI.de("Back down", "", "You take the escalators inside the Cascade back down to the street."); }
      if (P.actor) P.actor.g.position.y = 0;
    }
    function startView() {
      C.view = true; C.vt = 0;
      try { UI.Jt && UI.Jt("view"); } catch {}
      UI.de("Արարատ · Ararat", "Ararat", "The whole of Yerevan below you and Mount Ararat on the horizon. Move the mouse or A/D to look around. E or S to leave the viewpoint.");
    }
    window.addEventListener("keydown", (e) => {
      if (!C.on || (G.ui && G.ui.open)) return;
      const c = e.code;
      if (["KeyW", "KeyS", "KeyA", "KeyD", "ShiftLeft", "ShiftRight", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(c)) {
        C.keys[c] = true; e.stopImmediatePropagation(); e.preventDefault();
        if (C.view && (c === "KeyS" || c === "ArrowDown")) C.view = false;
      } else if (c === "KeyE") {
        e.stopImmediatePropagation(); e.preventDefault();
        if (C.z <= ZT + 3) { if (C.view) C.view = false; else startView(); }
      } else if (c === "Escape" || c === "KeyF") {
        e.stopImmediatePropagation(); stopClimb();
      }
    }, true);
    window.addEventListener("keyup", (e) => { if (C.keys[e.code]) { C.keys[e.code] = false; } }, true);

    const prevE = window.__hyperActE;
    window.__hyperActE = function () {
      if (!C.on && nearFoot()) { startClimb(); return true; }
      return prevE ? prevE() : false;
    };

    // ---- per-frame ----
    const SAY = [
      [Z0 - RUN - 4, "First terrace", "Fountains and flower beds. Keep going, there are four more."],
      [Z0 - 2 * (RUN + LAND) - 4, "Halfway up", "Turn around: Northern Avenue and the Opera are right below you."],
      [Z0 - 4 * (RUN + LAND) + 10, "Last flight", "The view opens up at the top."],
      [ZT + 2, "Top of the Cascade", "Press E for the viewpoint over the city and Ararat."]
    ];
    const cam = G.camera;
    const look = new T.Vec3();
    let yaw = 0, lastT = performance.now(), splash = 0;
    const prev = window.__hyperTick;
    window.__hyperTick = function () {
      if (prev) prev.apply(this, arguments);
      const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      splash += dt;
      for (const j of fountains) { const s = 0.9 + Math.sin(splash * 9 + j.position.z) * 0.1; j.scale.set(s, 1, s); }
      if (!C.on) {
        label.style.display = nearFoot() && !(G.ui && G.ui.open) ? "block" : "none";
        label.innerHTML = kbd("E") + "Climb the Cascade";
        return;
      }
      label.style.display = "none";
      const k = C.keys, run = k.ShiftLeft || k.ShiftRight;
      if (!C.view) {
        const fwd = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
        const speed = run ? 3.6 : 1.9;
        C.z = Math.max(ZT, Math.min(Z0 + 6, C.z - fwd * speed * dt));
        if (C.z > Z0 + 5 && fwd < 0) { stopClimb(true); return; }
        P.x = AX + Math.sin(now / 900) * 0.05; P.z = C.z; P.a = fwd < 0 ? 0 : Math.PI;
        P.v = fwd ? (run ? 4.6 : 1.8) * Math.sign(1) : 0;
        P.energy = Math.max(0, P.energy - (fwd > 0 ? (run ? 0.35 : 0.12) : 0) * dt);
        for (const s of SAY) if (C.z <= s[0] && !C.said[s[1]]) { C.said[s[1]] = 1; UI.de(s[1], "", s[2]); }
      } else {
        P.v = 0;
        C.vt += dt;
        const turn = (k.KeyA || k.ArrowLeft ? 1 : 0) - (k.KeyD || k.ArrowRight ? 1 : 0);
        yaw += turn * dt * 0.6;
      }
      const y = hAt(C.z);
      if (P.actor) { P.actor.g.position.set(P.x, y, P.z); P.actor.g.rotation.y = P.a; P.actor.g.visible = true; }
      // camera
      if (C.view) {
        const ar = E.araratDir || [-0.28, 0.96];
        const base = Math.atan2(ar[0], ar[1]) + yaw + Math.sin(C.vt * 0.12) * 0.35;
        cam.position.set(AX - Math.sin(base) * 4, TOPY + 3.2, ZT - Math.cos(base) * 4 + 1);
        look.set(cam.position.x + Math.sin(base) * 100, TOPY - 12, cam.position.z + Math.cos(base) * 100);
      } else {
        const back = P.a === 0 ? -1 : 1; // camera behind the direction of travel
        C.camY += ((y + 3.0) - C.camY) * Math.min(1, dt * 5);
        cam.position.set(AX + 1.2, C.camY + (back > 0 ? 1.2 : 2.5), C.z + back * 6.5);
        look.set(AX, y + 1.4 + (back > 0 ? 1.6 : -1), C.z - back * 6);
      }
      cam.lookAt(look);
      cam.updateMatrixWorld();
    };

    window.__cascade = { C, hAt, startClimb, stopClimb, startView, AX, Z0, ZT, TOPY };
  }
  boot();
})();

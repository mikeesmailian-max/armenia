// Walk Armenia — street fighting moves: a proper right cross (R), an open-hand slap (X when someone is
// in front of you) and a front kick (Z when you're not holding a gun). Hits leave a bit of blood:
// a short spray and a few drops on the pavement that fade away.
// Moves are posed live on the character's own skeleton, so they work with every character model.
(() => {
  "use strict";

  function boot() {
    const G = window.__game;
    if (!G || !G._ext || !G.player || !G.player.actor || !window.__ready) { setTimeout(boot, 150); return; }
    const E = G._ext, T = E.THREE, P = G.player, UI = E.ui;
    const scene = E.scene;

    // ---------- pose helpers ----------
    const V = () => new T.Vec3(), Q = () => new T.Quat();
    const tmpA = V(), tmpB = V(), qA = Q(), qB = Q(), qC = Q(), qI = Q();
    let rigFor = null, rig = null;
    function getRig() {
      const a = P.actor;
      if (!a || !a.inner) return null;
      if (rigFor === a.inner && rig) return rig;
      const b = {};
      a.inner.traverse((o) => {
        if (!o.isBone) return;
        const n = o.name.replace(/^mixamorig:?/, "");
        b[n] = o;
      });
      rigFor = a.inner;
      rig = {
        rArm: b.RightArm, rFore: b.RightForeArm, rHand: b.RightHand,
        lArm: b.LeftArm, lFore: b.LeftForeArm, lHand: b.LeftHand,
        rUp: b.RightUpLeg, rLeg: b.RightLeg, rFoot: b.RightFoot,
        spine: b.Spine02 || b.Spine || b.Spine1, chest: b.Spine || b.Spine2 || b.Spine01
      };
      return rig;
    }
    // Rotate bone so the direction bone->child points along worldDir (blend w).
    function aim(bone, child, worldDir, w) {
      if (!bone || !child || w <= 0.001) return;
      bone.updateMatrixWorld(true);
      bone.getWorldPosition(tmpA);
      child.getWorldPosition(tmpB);
      const cur = tmpB.sub(tmpA);
      if (cur.lengthSq() < 1e-8) return;
      cur.normalize();
      qA.setFromUnitVectors(cur, worldDir.clone().normalize());
      qA.slerp(qI, 1 - w);
      bone.getWorldQuaternion(qB);
      qB.premultiply(qA);
      bone.parent.getWorldQuaternion(qC);
      bone.quaternion.copy(qC.invert().multiply(qB));
      bone.updateMatrixWorld(true);
    }
    function twist(bone, ang) {
      if (!bone || Math.abs(ang) < 1e-4) return;
      bone.updateMatrixWorld(true);
      bone.getWorldQuaternion(qB);
      qA.setFromAxisAngle(new T.Vec3(0, 1, 0), ang);
      qB.premultiply(qA);
      bone.parent.getWorldQuaternion(qC);
      bone.quaternion.copy(qC.invert().multiply(qB));
      bone.updateMatrixWorld(true);
    }
    const ss = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    // keyframes: [t, {limb: [f, r, u]}]; returns interpolated pose at time t
    function sample(keys, t) {
      let i = 0;
      while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
      const a = keys[i], b = keys[i + 1];
      const k = ss((t - a[0]) / Math.max(1e-4, b[0] - a[0]));
      const out = {};
      for (const name in b[1]) {
        const va = a[1][name] || b[1][name], vb = b[1][name];
        if (typeof vb === "number") out[name] = va + (vb - va) * k;
        else out[name] = [va[0] + (vb[0] - va[0]) * k, va[1] + (vb[1] - va[1]) * k, va[2] + (vb[2] - va[2]) * k];
      }
      return out;
    }

    // Directions are [forward, right, up] in the fighter's own frame.
    const GUARD = { rArm: [0.35, 0.25, -0.75], rFore: [0.55, -0.35, 0.75], lArm: [0.35, -0.25, -0.75], lFore: [0.55, 0.35, 0.75] };
    const MOVES = {
      punch: {
        dur: 0.5, hitAt: 0.2, reach: 2.0, dmg: 34, sound: "punch",
        keys: [
          [0.0, { ...GUARD, tw: 0 }],
          [0.12, { rArm: [-0.15, 0.45, -0.65], rFore: [0.45, -0.2, 0.85], lArm: GUARD.lArm, lFore: GUARD.lFore, tw: 0.25 }],
          [0.22, { rArm: [1, -0.12, 0.05], rFore: [1, -0.08, 0.06], lArm: GUARD.lArm, lFore: GUARD.lFore, tw: -0.45 }],
          [0.32, { rArm: [0.95, -0.1, 0.02], rFore: [1, -0.05, 0.05], lArm: GUARD.lArm, lFore: GUARD.lFore, tw: -0.4 }],
          [0.5, { ...GUARD, tw: 0 }]
        ]
      },
      slap: {
        dur: 0.55, hitAt: 0.26, reach: 1.8, dmg: 14, sound: "slap",
        keys: [
          [0.0, { rArm: [0.1, 0.3, -0.9], rFore: [0.3, 0.1, -0.9], tw: 0 }],
          [0.16, { rArm: [-0.25, 0.9, 0.3], rFore: [-0.1, 0.5, 0.85], tw: 0.35 }],
          [0.27, { rArm: [0.95, -0.15, 0.2], rFore: [0.55, -0.85, 0.15], tw: -0.5 }],
          [0.38, { rArm: [0.55, -0.6, 0.0], rFore: [0.1, -0.95, -0.1], tw: -0.55 }],
          [0.55, { rArm: [0.1, 0.3, -0.9], rFore: [0.3, 0.1, -0.9], tw: 0 }]
        ]
      },
      kick: {
        dur: 0.7, hitAt: 0.3, reach: 2.3, dmg: 58, sound: "kick",
        keys: [
          [0.0, { ...GUARD, rUp: [0.0, 0.05, -1], rLeg: [0.0, 0.0, -1], tw: 0, lean: 0 }],
          [0.18, { ...GUARD, rUp: [0.85, 0.05, -0.35], rLeg: [-0.15, 0.0, -1], tw: 0.1, lean: 0.1 }],
          [0.3, { ...GUARD, rUp: [0.95, 0.0, 0.05], rLeg: [1, 0.0, 0.15], tw: 0.15, lean: 0.2 }],
          [0.42, { ...GUARD, rUp: [0.9, 0.0, 0.0], rLeg: [0.95, 0.0, 0.1], tw: 0.1, lean: 0.18 }],
          [0.56, { ...GUARD, rUp: [0.75, 0.05, -0.5], rLeg: [-0.1, 0.0, -1], tw: 0.05, lean: 0.08 }],
          [0.7, { ...GUARD, rUp: [0.0, 0.05, -1], rLeg: [0.0, 0.0, -1], tw: 0, lean: 0 }]
        ]
      }
    };

    let cur = null; // {m, t, hit, target}
    function frameDir(arr, f, r) {
      return new T.Vec3(f.x * arr[0] + r.x * arr[1], arr[2], f.z * arr[0] + r.z * arr[1]);
    }
    function applyPose(dt) {
      if (!cur) return;
      cur.t = window.__fightHold != null ? window.__fightHold : cur.t + dt;
      if (window.__fightHold != null) cur.hit = true;
      const m = MOVES[cur.m];
      if (cur.t >= m.dur) { cur = null; return; }
      const R = getRig();
      if (!R || !P.actor || !P.actor.g.visible) return;
      const pose = sample(m.keys, cur.t);
      // blend in over first 60ms, out over last 100ms
      const w = Math.min(1, cur.t / 0.06, (m.dur - cur.t) / 0.1);
      const f = new T.Vec3(Math.sin(P.a), 0, Math.cos(P.a));
      const r = new T.Vec3(-Math.cos(P.a), 0, Math.sin(P.a));
      // body rotation is in the character's facing; "right" is screen-right when seen from behind
      if (pose.tw) twist(R.spine, pose.tw * w);
      if (pose.lean && R.spine) {
        R.spine.updateMatrixWorld(true);
        R.spine.getWorldQuaternion(qB);
        qA.setFromAxisAngle(r, -pose.lean * w);
        qB.premultiply(qA);
        R.spine.parent.getWorldQuaternion(qC);
        R.spine.quaternion.copy(qC.invert().multiply(qB));
      }
      if (pose.rArm) aim(R.rArm, R.rFore, frameDir(pose.rArm, f, r), w);
      if (pose.rFore) aim(R.rFore, R.rHand, frameDir(pose.rFore, f, r), w);
      if (pose.lArm) aim(R.lArm, R.lFore, frameDir(pose.lArm, f, r), w);
      if (pose.lFore) aim(R.lFore, R.lHand, frameDir(pose.lFore, f, r), w);
      if (pose.rUp) aim(R.rUp, R.rLeg, frameDir(pose.rUp, f, r), w);
      if (pose.rLeg) aim(R.rLeg, R.rFoot, frameDir(pose.rLeg, f, r), w);
      if (!cur.hit && cur.t >= m.hitAt) { cur.hit = true; landHit(m); }
    }

    // ---------- sound ----------
    function sfx(kind) {
      const ctx = E.audio && E.audio.ctx;
      if (!ctx) { if (G.SND && G.SND.punch) G.SND.punch(); return; }
      try {
        const now = ctx.currentTime, dest = E.audio.sfx || ctx.destination;
        const len = Math.floor(ctx.sampleRate * (kind === "slap" ? 0.09 : 0.16));
        const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, kind === "slap" ? 4 : 2.2);
        const src = ctx.createBufferSource(); src.buffer = buf;
        const fl = ctx.createBiquadFilter(); fl.type = kind === "slap" ? "highpass" : "lowpass";
        fl.frequency.value = kind === "slap" ? 1800 : kind === "kick" ? 420 : 700;
        const g = ctx.createGain(); g.gain.value = kind === "slap" ? 0.9 : 0.75;
        src.connect(fl); fl.connect(g); g.connect(dest); src.start(now);
        if (kind !== "slap") {
          const o = ctx.createOscillator(), og = ctx.createGain();
          o.frequency.setValueAtTime(kind === "kick" ? 120 : 160, now);
          o.frequency.exponentialRampToValueAtTime(40, now + 0.12);
          og.gain.setValueAtTime(0.6, now); og.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
          o.connect(og); og.connect(dest); o.start(now); o.stop(now + 0.15);
        }
      } catch {}
    }
    function whoosh() { if (G.SND && G.SND.whoosh) try { G.SND.whoosh(); } catch {} }

    // ---------- blood ----------
    const dropGeo = new T.Sph(0.035, 6, 4);
    const dropMat = new T.StdMat({ color: 0x7a0610, roughness: 0.35, metalness: 0.0 });
    const splatTex = (() => {
      const c = document.createElement("canvas"); c.width = c.height = 64;
      const x = c.getContext("2d");
      for (let i = 0; i < 9; i++) {
        const r = 6 + Math.random() * 14, px = 32 + (Math.random() - 0.5) * 22, py = 32 + (Math.random() - 0.5) * 22;
        const g = x.createRadialGradient(px, py, 0, px, py, r);
        g.addColorStop(0, "rgba(110,4,12,0.95)"); g.addColorStop(0.7, "rgba(90,2,10,0.8)"); g.addColorStop(1, "rgba(80,0,8,0)");
        x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
      }
      const t = new T.CanvasTex(c); t.colorSpace = T.SRGB; return t;
    })();
    const splatGeo = new T.Plane(1, 1); splatGeo.rotateX(-Math.PI / 2);
    const drops = [], splats = [];
    function bleed(x, y, z, dirX, dirZ, amount) {
      for (let i = 0; i < amount; i++) {
        const m = new T.Mesh(dropGeo, dropMat);
        m.position.set(x, y, z);
        const s = 0.6 + Math.random() * 0.9; m.scale.setScalar(s);
        scene.add(m);
        drops.push({ m, vx: dirX * (1.2 + Math.random() * 2) + (Math.random() - 0.5) * 1.4, vy: 0.6 + Math.random() * 2.2, vz: dirZ * (1.2 + Math.random() * 2) + (Math.random() - 0.5) * 1.4, life: 2 });
      }
    }
    function splat(x, z, size) {
      const mat = new T.StdMat({ map: splatTex, transparent: true, depthWrite: false, roughness: 0.25, color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -2 });
      const m = new T.Mesh(splatGeo, mat);
      m.position.set(x, 0.025, z); m.rotation.y = Math.random() * 6.28; m.scale.setScalar(size);
      m.renderOrder = 2; scene.add(m);
      splats.push({ m, t: 25 });
      if (splats.length > 40) { const o = splats.shift(); scene.remove(o.m); o.m.material.dispose(); }
    }
    function tickBlood(dt) {
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy -= 9.8 * dt;
        d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += d.vz * dt;
        d.life -= dt;
        if (d.m.position.y <= 0.03 || d.life <= 0) {
          if (d.m.position.y <= 0.05 && Math.random() < 0.35) splat(d.m.position.x, d.m.position.z, 0.12 + Math.random() * 0.22);
          scene.remove(d.m); drops.splice(i, 1);
        }
      }
      for (let i = splats.length - 1; i >= 0; i--) {
        const s = splats[i]; s.t -= dt;
        if (s.t < 5) s.m.material.opacity = Math.max(0, s.t / 5);
        if (s.t <= 0) { scene.remove(s.m); s.m.material.dispose(); splats.splice(i, 1); }
      }
    }
    // red flash on screen when you get hit
    const flash = document.createElement("div");
    flash.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:4;background:radial-gradient(ellipse at center,rgba(150,0,0,0) 45%,rgba(150,0,0,.55) 100%);opacity:0;transition:opacity .35s";
    document.body.appendChild(flash);
    let lastEnergy = P.energy;

    // ---------- hits ----------
    function target(reach) {
      const n = G.tgtNow && G.tgtNow();
      const w = n && n.w;
      if (w && Math.hypot(w.x - P.x, w.z - P.z) < reach) return w;
      // fallback: nearest walker in front
      let best = null, bd = reach;
      const fx = Math.sin(P.a), fz = Math.cos(P.a);
      for (const k of G.walkers) {
        if (!k.actor || k.state === "down") continue;
        const dx = k.x - P.x, dz = k.z - P.z, d = Math.hypot(dx, dz);
        if (d < bd && (dx * fx + dz * fz) / (d || 1) > 0.5) { bd = d; best = k; }
      }
      return best;
    }
    const LINES = {
      slap: [["Ա՜խ, ինչ ես անում։", "Akh, inch es anum?", "Ow! What are you doing?"], ["Դու գժվե՞լ ես։", "Du gzhvel es?", "Have you lost your mind?"], ["Էդ ի՞նչ էր։", "Ed inch er?", "What was that?!"]],
      kick: [["Վա՜յ, ոտքս։", "Vay, votqs!", "Ow, my leg!"], ["Հերիք է, ախպեր։", "Heriq e, akhper!", "Enough, brother!"]]
    };
    function landHit(m) {
      const w = target(m.reach);
      if (!w) return;
      sfx(m.sound);
      // game logic (damage, stars, they fight back or run) through the game's own hit
      if (m.dmg !== 34) w.hp = (w.hp == null ? 100 : w.hp) + (34 - m.dmg);
      try { G.hitWalker(w); } catch {}
      if (m.sound === "kick") { // knock back further
        const fx = Math.sin(P.a), fz = Math.cos(P.a);
        if (!G.blocked(w.x + fx * 0.9, w.z + fz * 0.9, 0.3)) { w.x += fx * 0.9; w.z += fz * 0.9; }
      }
      const fx = Math.sin(P.a), fz = Math.cos(P.a);
      const hy = m.sound === "kick" ? 1.0 : 1.55;
      bleed(w.x - fx * 0.15, hy, w.z - fz * 0.15, fx, fz, m.sound === "slap" ? 3 : m.sound === "kick" ? 9 : 7);
      if (Math.random() < 0.7) splat(w.x + fx * 0.4, w.z + fz * 0.4, 0.25 + Math.random() * 0.25);
      if (m.sound !== "punch" && w.state !== "down" && UI.Er) {
        const l = LINES[m.sound][Math.floor(Math.random() * LINES[m.sound].length)];
        try { UI.Er(w, l[0], l[1], l[2], 2.2); } catch {}
      }
    }

    function start(kind) {
      if (cur || P.car || (G.ui && G.ui.open) || (G.INT && G.INT.on && kind !== "punch")) return false;
      if ((P.cd || 0) > 0) return false;
      cur = { m: kind, t: 0, hit: false };
      P.cd = MOVES[kind].dur * 0.9;
      whoosh();
      return true;
    }

    // keys: R punch (replaces the old punch animation), X slap when someone is in front, Z kick when unarmed
    window.addEventListener("keydown", (e) => {
      if (e.repeat || (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;
      if (G.ui && G.ui.open) return;
      if (P.car) return;
      const armed = !!(window.__streetLife && window.__streetLife.getState && window.__streetLife.getState().equipped);
      if (e.code === "KeyR") {
        e.stopImmediatePropagation(); e.preventDefault();
        start("punch");
      } else if (e.code === "KeyX" && target(2.2)) {
        e.stopImmediatePropagation(); e.preventDefault();
        start("slap");
      } else if (e.code === "KeyZ" && !armed) {
        e.stopImmediatePropagation(); e.preventDefault();
        start("kick");
      }
    }, true);

    // run after the game has animated the skeleton, before it renders
    const prev = window.__hyperTick;
    let lastT = performance.now();
    window.__hyperTick = function (dt, paused) {
      if (prev) prev.apply(this, arguments);
      const now = performance.now();
      const d = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      try { applyPose(d); tickBlood(d); } catch (err) { cur = null; }
      // hurt flash + a few drops when the player loses energy in a fight
      if (P.energy < lastEnergy - 6 && !P.car) {
        flash.style.opacity = "1"; setTimeout(() => (flash.style.opacity = "0"), 160);
        bleed(P.x, 1.5, P.z, -Math.sin(P.a), -Math.cos(P.a), 4);
      }
      lastEnergy = P.energy;
    };

    window.__fights = { start, MOVES, bleed, splat, get cur() { return cur; } };
  }
  boot();
})();

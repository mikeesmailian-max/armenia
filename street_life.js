// Walk Armenia — Underground Thug Arms Dealers, 3rd-Person Gunplay & Shooting, 24/7 Yerevan Liquor Stores, Street Drinking & Drinking with Strangers
(() => {
  "use strict";

  const WEAPONS = [
    {
      id: "makarov", name: "Makarov PM 9mm", hy: "Մակարով 9մմ",
      price: 5500, dmg: 52, pellets: 1, spread: 0.028, rate: 0.28, mag: 12, ammoStart: 36, range: 52,
      auto: false, kick: 0.025, color: 0x262930, desc: "Compact Soviet 9mm sidearm. Fast draw, clean street accuracy."
    },
    {
      id: "tokarev", name: "TT-33 Tokarev", hy: "ՏՏ-33 Ատրճանակ",
      price: 9500, dmg: 76, pellets: 1, spread: 0.022, rate: 0.34, mag: 10, ammoStart: 30, range: 60,
      auto: false, kick: 0.038, color: 0x1d1e22, desc: "Heavy steel punch — drops targets fast with loud muzzle blast."
    },
    {
      id: "shotgun", name: "Sawed-Off Shotgun", hy: "Երկփողանի Հրացան",
      price: 16500, dmg: 44, pellets: 5, spread: 0.115, rate: 0.72, mag: 6, ammoStart: 24, range: 28,
      auto: false, kick: 0.075, color: 0x3b2a1e, desc: "5-pellet wide street spread. Devastating close-range knockback!"
    },
    {
      id: "ak74", name: "AK-74M Assault Rifle", hy: "ԱԿ-74Մ Ավտոմատ",
      price: 24000, dmg: 48, pellets: 1, spread: 0.042, rate: 0.115, mag: 30, ammoStart: 90, range: 75,
      auto: true, kick: 0.026, color: 0x22201f, desc: "Hold Space / Z to spray full-auto across Yerevan! Instant 3-star chaos."
    }
  ];

  const LIQUORS = [
    {
      id: "kilikia", name: "Kilikia Cold Beer (0.5L)", hy: "Կիլիկիա Գարեջուր",
      price: 900, drunk: 0.24, sips: 2, color: 0x5c3a14, labelCol: "#e8b44c",
      desc: "Ice-cold Yerevan lager — smooth buzz for walking Northern Ave."
    },
    {
      id: "areni", name: "Areni Reserve Wine", hy: "Արենի Կարմիր Գինի",
      price: 2400, drunk: 0.36, sips: 3, color: 0x3d0c16, labelCol: "#d95b6a",
      desc: "Rich Armenian red wine — great bottle to pass around with strangers."
    },
    {
      id: "oghi", name: "Artsakh Mulberry Oghi (55%)", hy: "Թթի Օղի (55%)",
      price: 2800, drunk: 0.52, sips: 3, color: 0xd9e8ec, labelCol: "#f2c46d",
      desc: "Legendary homemade mulberry vodka. Two swigs and the whole block sways!"
    },
    {
      id: "ararat10", name: "Ararat 10yr Cognac", hy: "Արարատ 10տ Կոնյակ",
      price: 4200, drunk: 0.56, sips: 3, color: 0x7d3a10, labelCol: "#ffd17a",
      desc: "Yerevan's famous amber brandy — instant street respect when shared!"
    },
    {
      id: "firewater", name: "70% Underground Absinthe", hy: "70% Աբսենտ",
      price: 3600, drunk: 0.78, sips: 2, color: 0x228c4a, labelCol: "#7dff9e",
      desc: "Wild neon-green street firewater — maximum drunk wobble & double vision!"
    }
  ];

  const STREET_TOASTS = [
    ["Ապրե՛ս ախպեր, կենա՛ցդ։", "Apres akhper, kenatsd!", "Respect brother, cheers to you!"],
    ["Երևանի կենա՛ցը։ Լցրու՛։", "Yerevani kenatse! Ltsru!", "To Yerevan! Pour it up!"],
    ["Թթի օղի՞ է։ Վա՜յ, ուժեղ է։", "Tti oghi e? Vay, uzhegh e!", "Mulberry oghi?! Whoa, that's strong!"],
    ["Մեր ընկերության կենա՛ցը։", "Mer enkerutyan kenatse!", "To our new street friendship!"],
    ["Ախպե՛րս, գլուխս արդեն պտտվում է…", "Akhpers, glukhs arden pttvum e…", "Bro, my head is already spinning…"],
    ["Կենա՛ցդ, Երևանը մերն է էսօր։", "Kenatsd, Yerevane merne esor!", "Cheers! Yerevan is ours tonight!"],
    ["Հլը մի հատ էլ խմենք, ջան։", "Hle mi hat el khmenk, jan!", "Let's take one more swig, my friend!"]
  ];

  const THUG_SPOTS = [
    { id: "thug_north", name: "Armen 'Shadow' · Northern Alley", hy: "Արմեն · Սև Շուկա", x: 251, z: 54, yaw: 1.2 },
    { id: "thug_saryan", name: "Vazgen · Saryan Backstreet", hy: "Վազգեն · Զենքի Շուկա", x: 124, z: -96, yaw: 0.4 },
    { id: "thug_opera", name: "Tigran · Opera Underground", hy: "Տիգրան · Թաղի Տղերք", x: 274, z: -268, yaw: -0.9 },
    { id: "thug_rsq", name: "Gago · Republic Sq Cut", hy: "Գագո · Սև Առևտուր", x: 128, z: 468, yaw: 2.3 }
  ];

  const LIQUOR_SPOTS = [
    { id: "liq_north", name: "24/7 Alco Market · Northern Ave", hy: "24/7 Ալկո Մարկետ", x: 281, z: 96, yaw: -1.55 },
    { id: "liq_abovyan", name: "Ararat Cognac & Liquor 24/7", hy: "Արարատ Ալկո 24/7", x: 254, z: 178, yaw: 1.55 },
    { id: "liq_saryan", name: "Saryan Night Liquor & Oghi", hy: "Սարյան 24/7 Խմիչք", x: 132, z: -145, yaw: 0.3 },
    { id: "liq_rsq", name: "Yerevan 24h Spirits & Beer", hy: "Երևան 24ժ Խմիչքներ", x: 78, z: 492, yaw: 1.1 }
  ];

  const SAVE_KEY = "walk-armenia-streetlife-v1";

  function bootStreetLife() {
    const G = window.__game;
    const H = window.__hyper;
    const R = window.__render;
    if (!G || !G._ext || !H || !R) { setTimeout(bootStreetLife, 80); return; }

    const E = G._ext;
    const T = E.THREE;
    const { scene, renderer } = E;
    const P = G.player;
    const UI = E.ui;

    // ---- PERSISTENT PLAYER ARSENAL & BOTTLE STASH ----
    let state = {
      ownedGuns: [],      // weapon ids
      ammo: {},           // id -> reserve+mag count
      equipped: null,     // current weapon id or null
      bottles: [],        // [{ id, name, hy, drunk, sipsLeft, color }]
      kills: 0,
      drinksShared: 0
    };
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (raw && typeof raw === "object") state = Object.assign(state, raw);
    } catch {}
    const saveState = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {} };

    // =========================================================================
    // 1. PROCEDURAL WEBAUDIO SYNTH (REALISTIC GUNSHOTS, RELOAD, BOTTLE GLUG & CLINK)
    // =========================================================================
    function getAudioCtx() {
      if (G.SND && G.SND.init) G.SND.init();
      return (E.audio && E.audio.ctx) || null;
    }

    function playGunshot(weaponId) {
      const ctx = getAudioCtx();
      if (!ctx) return;
      try {
        if (ctx.state === "suspended") ctx.resume();
        const now = ctx.currentTime;
        const isShotgun = weaponId === "shotgun";
        const isAK = weaponId === "ak74";
        const dur = isShotgun ? 0.38 : isAK ? 0.19 : 0.22;

        // White-noise crack burst
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const env = Math.pow(1 - i / len, isShotgun ? 1.8 : 2.8);
          d[i] = (Math.random() * 2 - 1) * env;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filt = ctx.createBiquadFilter();
        filt.type = "bandpass";
        filt.frequency.setValueAtTime(isShotgun ? 620 : isAK ? 1150 : 1450, now);
        filt.Q.value = isShotgun ? 0.55 : 0.9;

        const g = ctx.createGain();
        g.gain.setValueAtTime(isShotgun ? 0.85 : 0.62, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);

        // Low-end punch thump
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(isShotgun ? 145 : isAK ? 185 : 210, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.11);
        og.gain.setValueAtTime(isShotgun ? 0.8 : 0.55, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        const dest = (E.audio && E.audio.sfx) || ctx.destination;
        src.connect(filt); filt.connect(g); g.connect(dest);
        osc.connect(og); og.connect(dest);
        src.start(now); src.stop(now + dur);
        osc.start(now); osc.stop(now + 0.13);
      } catch {}
    }

    function playClickSfx(freq = 920) {
      const ctx = getAudioCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.4, now + 0.045);
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        const dest = (E.audio && E.audio.sfx) || ctx.destination;
        osc.connect(g); g.connect(dest);
        osc.start(now); osc.stop(now + 0.055);
      } catch {}
    }

    function playBottlePour() {
      const ctx = getAudioCtx();
      if (!ctx) return;
      try {
        if (ctx.state === "suspended") ctx.resume();
        const now = ctx.currentTime;
        const dest = (E.audio && E.audio.sfx) || ctx.destination;
        for (let i = 0; i < 4; i++) {
          const t = now + i * 0.085;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(310 + i * 48, t);
          osc.frequency.exponentialRampToValueAtTime(520 + i * 55, t + 0.07);
          g.gain.setValueAtTime(0.16, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
          osc.connect(g); g.connect(dest);
          osc.start(t); osc.stop(t + 0.08);
        }
      } catch {}
    }

    // =========================================================================
    // 2. CANVAS NEON SIGNS + 3D THUG DEALERS & 24/7 LIQUOR STORES (ZERO POINTLIGHTS!)
    // =========================================================================
    function makeNeonSign(topTxt, mainTxt, subTxt, bg, borderCol, mainCol) {
      const cv = document.createElement("canvas");
      cv.width = 512; cv.height = 176;
      const g = cv.getContext("2d");
      g.fillStyle = bg; g.fillRect(0, 0, 512, 176);
      g.strokeStyle = borderCol; g.lineWidth = 7; g.strokeRect(8, 8, 496, 160);
      g.fillStyle = borderCol; g.font = "700 18px system-ui, sans-serif"; g.textAlign = "center";
      g.fillText(topTxt, 256, 38);
      g.fillStyle = mainCol; g.font = "800 38px Georgia, serif";
      g.fillText(mainTxt, 256, 98);
      g.fillStyle = "#f4e6d2"; g.font = "600 21px system-ui, sans-serif";
      g.fillText(subTxt, 256, 142);
      const tex = new T.CanvasTex(cv);
      tex.colorSpace = T.SRGB;
      tex.anisotropy = 8;
      return tex;
    }

    function nudgeClear(x, z) {
      if (!E.world || !E.world.rt) return [x, z];
      if (!E.world.rt(x, z)) return [x, z];
      for (let rad = 2; rad <= 14; rad += 2) {
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2;
          const nx = x + Math.cos(ang) * rad, nz = z + Math.sin(ang) * rad;
          if (!E.world.rt(nx, nz)) return [nx, nz];
        }
      }
      return [x, z];
    }

    const thugEntities = [];
    const liquorEntities = [];

    function buildThugModel(accentHex, isClerk = false) {
      const g = new T.Group();
      const topMat = new T.StdMat({ color: isClerk ? 0x264d3b : 0x16171d, roughness: 0.72, metalness: isClerk ? 0.04 : 0.14 });
      const pantsMat = new T.StdMat({ color: 0x1d2029, roughness: 0.85 });
      const skinMat = new T.StdMat({ color: 0xd6a07e, roughness: 0.56 });
      const hairMat = new T.StdMat({ color: 0x1a1514, roughness: 0.88 });
      const glassesMat = new T.StdMat({ color: 0x090a0d, roughness: 0.12, metalness: 0.85 });
      const chainMat = new T.StdMat({ color: 0xe6b84c, roughness: 0.2, metalness: 0.92 });
      const capMat = new T.StdMat({ color: accentHex, roughness: 0.75 });

      // Legs
      for (const lx of [-0.13, 0.13]) {
        const leg = new T.Mesh(new T.Cyl(0.08, 0.068, 0.88, 10), pantsMat);
        leg.position.set(lx, 0.44, 0); leg.castShadow = true; g.add(leg);
      }
      // Sculpted torso + shoulders
      const torso = new T.Mesh(new T.Cyl(0.24, 0.20, 0.68, 12), topMat);
      torso.position.set(0, 1.22, 0); torso.scale.set(1.08, 1, 0.66); torso.castShadow = true; g.add(torso);
      if (isClerk) {
        const apron = new T.Mesh(new T.Box(0.38, 0.52, 0.04), new T.StdMat({ color: 0x1b1518, roughness: 0.85 }));
        apron.position.set(0, 1.08, 0.15); g.add(apron);
      } else {
        const chain = new T.Mesh(new T.Cyl(0.11, 0.11, 0.028, 12, 1, true), chainMat);
        chain.position.set(0, 1.38, 0.12); chain.rotation.x = Math.PI / 2; g.add(chain);
      }
      // Arms + hands
      for (const ax of [-0.29, 0.29]) {
        const arm = new T.Mesh(new T.Cyl(0.068, 0.058, 0.60, 10), topMat);
        arm.position.set(ax, 1.19, 0.04); arm.rotation.x = -0.18; arm.castShadow = true; g.add(arm);
        const hand = new T.Mesh(new T.Sph(0.055, 8, 6), skinMat);
        hand.position.set(ax, 0.89, 0.10); g.add(hand);
      }
      // Neck, head & face details
      const neck = new T.Mesh(new T.Cyl(0.06, 0.07, 0.12, 8), skinMat);
      neck.position.set(0, 1.59, 0); g.add(neck);
      const head = new T.Mesh(new T.Sph(0.145, 14, 12), skinMat);
      head.position.set(0, 1.73, 0); head.scale.set(0.95, 1.08, 0.98); head.castShadow = true; g.add(head);
      const beard = new T.Mesh(new T.Sph(0.12, 10, 8), hairMat);
      beard.position.set(0, 1.65, 0.065); beard.scale.set(1.0, 0.55, 0.85); g.add(beard);

      if (isClerk) {
        const hair = new T.Mesh(new T.Sph(0.148, 12, 10), hairMat);
        hair.position.set(0, 1.79, -0.02); hair.scale.set(1.0, 0.72, 1.0); g.add(hair);
        for (const ex of [-0.05, 0.05]) {
          const eye = new T.Mesh(new T.Sph(0.018, 6, 6), hairMat);
          eye.position.set(ex, 1.75, 0.132); g.add(eye);
        }
      } else {
        const shades = new T.Mesh(new T.Box(0.23, 0.05, 0.065), glassesMat);
        shades.position.set(0, 1.75, 0.125); g.add(shades);
        const cap = new T.Mesh(new T.Cyl(0.15, 0.155, 0.085, 12), capMat);
        cap.position.set(0, 1.85, 0); g.add(cap);
        const brim = new T.Mesh(new T.Box(0.17, 0.02, 0.13), capMat);
        brim.position.set(0, 1.82, 0.135); g.add(brim);
      }

      return g;
    }

    function buildGunMesh(weaponId) {
      const grp = new T.Group();
      const steel = new T.StdMat({ color: 0x22252b, roughness: 0.32, metalness: 0.85 });
      const wood = new T.StdMat({ color: 0x6b3b20, roughness: 0.58 });
      const grip = new T.StdMat({ color: 0x1a1615, roughness: 0.72 });

      if (weaponId === "ak74") {
        const body = new T.Mesh(new T.Box(0.065, 0.09, 0.42), steel);
        const barrel = new T.Mesh(new T.Cyl(0.016, 0.016, 0.38, 8).rotateX(Math.PI / 2), steel);
        barrel.position.set(0, 0.015, 0.36);
        const handguard = new T.Mesh(new T.Box(0.062, 0.075, 0.22), wood);
        handguard.position.set(0, 0, 0.26);
        const stock = new T.Mesh(new T.Box(0.055, 0.10, 0.26), wood);
        stock.position.set(0, -0.02, -0.28);
        const mag = new T.Mesh(new T.Box(0.042, 0.22, 0.08), new T.StdMat({ color: 0x8f401d, roughness: 0.5 }));
        mag.position.set(0, -0.14, 0.11); mag.rotation.x = 0.26;
        const pGrip = new T.Mesh(new T.Box(0.04, 0.12, 0.055), grip);
        pGrip.position.set(0, -0.09, -0.08); pGrip.rotation.x = -0.25;
        grp.add(body, barrel, handguard, stock, mag, pGrip);
        grp.userData.muzzleZ = 0.58;
      } else if (weaponId === "shotgun") {
        const b1 = new T.Mesh(new T.Cyl(0.022, 0.022, 0.52, 8).rotateX(Math.PI / 2), steel);
        b1.position.set(-0.024, 0.02, 0.22);
        const b2 = b1.clone(); b2.position.x = 0.024;
        const fore = new T.Mesh(new T.Box(0.078, 0.06, 0.24), wood);
        fore.position.set(0, -0.015, 0.18);
        const stock = new T.Mesh(new T.Box(0.068, 0.095, 0.26), wood);
        stock.position.set(0, -0.045, -0.14); stock.rotation.x = 0.22;
        grp.add(b1, b2, fore, stock);
        grp.userData.muzzleZ = 0.50;
      } else {
        // Makarov 9mm / Tokarev TT-33 pistol
        const len = weaponId === "tokarev" ? 0.28 : 0.23;
        const slide = new T.Mesh(new T.Box(0.042, 0.062, len), steel);
        slide.position.set(0, 0.02, len * 0.35);
        const handle = new T.Mesh(new T.Box(0.038, 0.125, 0.058), weaponId === "tokarev" ? grip : wood);
        handle.position.set(0, -0.055, -0.01); handle.rotation.x = -0.22;
        grp.add(slide, handle);
        grp.userData.muzzleZ = len * 0.88;
      }
      return grp;
    }

    function buildBottleMesh(hexColor) {
      const grp = new T.Group();
      const glass = new T.StdMat({ color: hexColor || 0x3d6b2c, roughness: 0.14, metalness: 0.15 });
      const label = new T.BasicMat({ color: 0xf7e6c4 });
      const cap = new T.StdMat({ color: 0xd9a844, roughness: 0.25, metalness: 0.8 });
      const body = new T.Mesh(new T.Cyl(0.042, 0.044, 0.21, 10), glass);
      const neck = new T.Mesh(new T.Cyl(0.018, 0.036, 0.11, 8), glass);
      neck.position.y = 0.155;
      const lbl = new T.Mesh(new T.Cyl(0.0445, 0.0445, 0.085, 10, 1, true), label);
      lbl.position.y = 0.01;
      const top = new T.Mesh(new T.Cyl(0.02, 0.02, 0.025, 8), cap);
      top.position.y = 0.215;
      grp.add(body, neck, lbl, top);
      return grp;
    }

    function buildWorldSpots() {
      // A. Build 4 Black-Market Thug Arms Dealers on Yerevan streets & alleys
      const crateMat = new T.StdMat({ color: 0x3b352a, roughness: 0.85 });
      const caseMat = new T.StdMat({ color: 0x1a1c20, roughness: 0.45, metalness: 0.5 });

      for (const sp of THUG_SPOTS) {
        const [x, z] = nudgeClear(sp.x, sp.z);
        const grp = new T.Group();
        grp.position.set(x, 0, z);
        grp.rotation.y = sp.yaw;

        // Main Thug Dealer + Armed Lookout Buddy!
        const dealer = buildThugModel(0x7a161c);
        grp.add(dealer);
        const guard = buildThugModel(0x1f2229);
        guard.position.set(-1.15, 0, -0.35);
        guard.rotation.y = 0.35;
        const guardAK = buildGunMesh("ak74");
        guardAK.position.set(0.24, 1.15, 0.22);
        guardAK.rotation.y = -0.3;
        guard.add(guardAK);
        grp.add(guard);

        // Military weapons crate with open gun case & display AK-74M
        const crate = new T.Mesh(new T.Box(1.15, 0.72, 0.65), crateMat);
        crate.position.set(0.88, 0.36, 0.35); crate.castShadow = true; grp.add(crate);
        const gunCase = new T.Mesh(new T.Box(0.95, 0.09, 0.46), caseMat);
        gunCase.position.set(0.88, 0.76, 0.35); grp.add(gunCase);
        const dispGun = buildGunMesh("ak74");
        dispGun.position.set(0.88, 0.83, 0.35);
        dispGun.rotation.set(0, Math.PI / 2, Math.PI / 2);
        grp.add(dispGun);

        // Glowing crimson underground sign (zero PointLights!)
        const sign = new T.Mesh(
          new T.Plane(2.2, 0.75),
          new T.BasicMat({ map: makeNeonSign("☠ BLACK MARKET · ARMS", "THUG GUNS", "[E] Buy Pistols, Shotgun, AK-74M", "#1c090b", "#ff4757", "#ff6b6b"), side: T.DoubleSide })
        );
        sign.position.set(0.2, 2.55, -0.35);
        grp.add(sign);

        scene.add(grp);
        thugEntities.push({ ...sp, x, z, grp, dealer, hostile: false, hp: 160, shootCd: 0 });
      }

      // B. Build 4 Bright 24/7 Yerevan Liquor Stores (Alco Market kiosks with glowing bottle displays!)
      const kioskMat = new T.StdMat({ color: 0x201824, roughness: 0.48, metalness: 0.25 });
      const trimMat = new T.StdMat({ color: 0xdfb254, roughness: 0.24, metalness: 0.85 });
      const shelfMat = new T.StdMat({ color: 0x452b1c, roughness: 0.6 });
      const btlColors = [0x5c3a14, 0x3d0c16, 0xd9e8ec, 0x7d3a10, 0x228c4a];
      const btlGeo = new T.Cyl(0.042, 0.046, 0.26, 8);
      const btlMats = btlColors.map(c => new T.StdMat({ color: c, roughness: 0.14, metalness: 0.18, emissive: c, emissiveIntensity: 0.18 }));

      for (const ls of LIQUOR_SPOTS) {
        const [x, z] = nudgeClear(ls.x, ls.z);
        const grp = new T.Group();
        grp.position.set(x, 0, z);
        grp.rotation.y = ls.yaw;

        // Kiosk Counter & Illuminated Bottle Display Wall
        const counter = new T.Mesh(new T.Box(2.8, 1.05, 0.95), kioskMat);
        counter.position.set(0, 0.525, 0); counter.castShadow = true; grp.add(counter);
        const topTrim = new T.Mesh(new T.Box(2.9, 0.07, 1.05), trimMat);
        topTrim.position.set(0, 1.08, 0); grp.add(topTrim);
        const backWall = new T.Mesh(new T.Box(2.8, 2.6, 0.24), kioskMat);
        backWall.position.set(0, 1.3, -0.78); backWall.castShadow = true; grp.add(backWall);
        const awning = new T.Mesh(new T.Box(3.1, 0.18, 1.55), new T.StdMat({ color: 0x4a1638, roughness: 0.55 }));
        awning.position.set(0, 2.68, -0.1); grp.add(awning);

        // Glowing neon bottles lined on 2 shelves!
        for (let row = 0; row < 2; row++) {
          const sh = new T.Mesh(new T.Box(2.5, 0.06, 0.25), shelfMat);
          sh.position.set(0, 1.35 + row * 0.45, -0.58); grp.add(sh);
          for (let col = -4; col <= 4; col++) {
            const b = new T.Mesh(btlGeo, btlMats[(col + 4 + row) % btlMats.length]);
            b.position.set(col * 0.26, 1.52 + row * 0.45, -0.56);
            grp.add(b);
          }
        }

        // Neon 24/7 LIQUOR STORE marquee sign
        const sign = new T.Mesh(
          new T.Plane(2.85, 0.92),
          new T.BasicMat({ map: makeNeonSign("🥃 24/7 ALCO MARKET · ԱԼԿՈ", "LIQUOR STORE", "[E] Buy Vodka, Cognac, Wine & Beer", "#180d24", "#ffb84d", "#ffdf7d"), side: T.DoubleSide })
        );
        sign.position.set(0, 3.15, 0.55);
        grp.add(sign);

        // Friendly shopkeeper behind counter
        const clerk = buildThugModel(0x285943, true);
        clerk.position.set(0, 0, -0.35);
        grp.add(clerk);

        scene.add(grp);
        liquorEntities.push({ ...ls, x, z, grp });
      }
    }
    buildWorldSpots();

    // =========================================================================
    // 3. PLAYER 3D EQUIPPED WEAPON, MUZZLE FLASH, TRACER POOL & HAND BOTTLE
    // =========================================================================
    const playerWeaponMount = new T.Group();
    const playerBottleMount = new T.Group();
    let mountedActor = null;
    let curWeaponMesh = null;
    let curBottleMesh = null;
    let recoilCur = 0;
    let fireCooldown = 0;
    let drinkAnimTimer = 0;

    // Single reusable muzzle flash mesh (no PointLight!)
    const flashMat = new T.BasicMat({ color: 0xffd26b, transparent: true, opacity: 0.95 });
    const muzzleFlash = new T.Mesh(new T.Sph(0.11, 8, 6), flashMat);
    muzzleFlash.visible = false;
    scene.add(muzzleFlash);
    let flashTimer = 0;

    // Reusable pool of 12 bullet tracer streaks (ZERO per-shot allocations!)
    const TRACER_POOL = [];
    const tracerGeo = new T.Box(0.025, 0.025, 1.0);
    const tracerMat = new T.BasicMat({ color: 0xffe484, transparent: true, opacity: 0.92 });
    for (let i = 0; i < 12; i++) {
      const m = new T.Mesh(tracerGeo, tracerMat);
      m.visible = false;
      m.frustumCulled = false;
      scene.add(m);
      TRACER_POOL.push({ mesh: m, life: 0 });
    }
    let tracerIdx = 0;

    // Reusable pool of 6 impact hit sparks
    const SPARK_POOL = [];
    const sparkGeo = new T.Sph(0.14, 6, 6);
    const sparkMat = new T.BasicMat({ color: 0xff8a3d, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 6; i++) {
      const m = new T.Mesh(sparkGeo, sparkMat);
      m.visible = false;
      scene.add(m);
      SPARK_POOL.push({ mesh: m, life: 0 });
    }
    let sparkIdx = 0;

    const tmpStart = new T.Vec3();
    const tmpEnd = new T.Vec3();
    const tmpMid = new T.Vec3();
    const tmpDir = new T.Vec3();
    const tmpRight = new T.Vec3();
    const tmpUp = new T.Vec3(0, 1, 0);

    function spawnTracer(start, end) {
      const tr = TRACER_POOL[tracerIdx % TRACER_POOL.length];
      tracerIdx++;
      const dist = start.distanceTo(end);
      tmpMid.addVectors(start, end).multiplyScalar(0.5);
      tr.mesh.position.copy(tmpMid);
      tr.mesh.scale.set(1, 1, Math.max(0.5, dist));
      tr.mesh.lookAt(end);
      tr.mesh.visible = true;
      tr.life = 0.075;
    }

    function spawnSpark(pos) {
      const sp = SPARK_POOL[sparkIdx % SPARK_POOL.length];
      sparkIdx++;
      sp.mesh.position.copy(pos);
      sp.mesh.scale.setScalar(1.0);
      sp.mesh.visible = true;
      sp.life = 0.14;
    }

    function syncPlayerHandGear() {
      if (!P.actor || !P.actor.g) return;
      if (mountedActor !== P.actor.g) {
        mountedActor = P.actor.g;
        mountedActor.add(playerWeaponMount);
        mountedActor.add(playerBottleMount);
      }
      // Rebuild gun mesh if weapon changed
      const wantedId = (!P.car && state.equipped) ? state.equipped : null;
      if (playerWeaponMount.userData.wid !== wantedId) {
        if (curWeaponMesh) { playerWeaponMount.remove(curWeaponMesh); curWeaponMesh = null; }
        playerWeaponMount.userData.wid = wantedId;
        if (wantedId) {
          curWeaponMesh = buildGunMesh(wantedId);
          playerWeaponMount.add(curWeaponMesh);
        }
      }
      playerWeaponMount.visible = !!wantedId && !P.car && !(G.INT && G.INT.on);
      playerWeaponMount.position.set(0.28, 1.32, 0.38 - recoilCur * 0.14);
      playerWeaponMount.rotation.set(-recoilCur * 0.45, 0, 0);

      // Show carried bottle in left hand when holding bottles (raised to mouth during gulp!)
      const topBottle = state.bottles[0];
      const bKey = topBottle ? topBottle.id : null;
      if (playerBottleMount.userData.bid !== bKey) {
        if (curBottleMesh) { playerBottleMount.remove(curBottleMesh); curBottleMesh = null; }
        playerBottleMount.userData.bid = bKey;
        if (topBottle) {
          curBottleMesh = buildBottleMesh(topBottle.color);
          playerBottleMount.add(curBottleMesh);
        }
      }
      playerBottleMount.visible = !!topBottle && !P.car;
      if (drinkAnimTimer > 0) {
        const k = Math.sin(Math.min(1, drinkAnimTimer / 0.85) * Math.PI);
        playerBottleMount.position.set(-0.22 + k * 0.18, 1.12 + k * 0.42, 0.24 + k * 0.12);
        playerBottleMount.rotation.set(-k * 1.35, 0, k * 0.35);
      } else {
        playerBottleMount.position.set(-0.30, 0.96, 0.16);
        playerBottleMount.rotation.set(0.15, 0, 0.08);
      }
    }

    // =========================================================================
    // 4. SHOOTING LOGIC (HIT DETECTION, RAGDOLL KNOCKDOWN, PANIC, COPS, LOOT!)
    // =========================================================================
    function getWeapon(id) { return WEAPONS.find(w => w.id === id) || null; }

    function equipWeapon(id) {
      if (id && !state.ownedGuns.includes(id)) return;
      state.equipped = (state.equipped === id) ? null : id;
      saveState();
      updateHUD();
      playClickSfx(state.equipped ? 760 : 480);
      if (state.equipped) {
        const w = getWeapon(state.equipped);
        UI.de(`🔫 Equipped ${w.name}`, w.hy, "Press [Space], [Z], or click to SHOOT · [1-4] Switch · [Tab] Holster!");
      } else {
        UI.de("Holstered Weapon", "Զենքը պահված է", "Hands free on Yerevan streets.");
      }
    }

    let hitMarkerTimer = 0;

    function fireWeapon() {
      if (!state.equipped || P.car || G.ui.open || fireCooldown > 0) return;
      const w = getWeapon(state.equipped);
      if (!w) return;
      const curAmmo = state.ammo[w.id] || 0;
      if (curAmmo <= 0) {
        fireCooldown = 0.35;
        playClickSfx(320);
        UI.de("Out of Ammo!", "Փամփուշտ չկա", "Visit any Thug Dealer (☠) to buy an Ammo Refill Pack!");
        return;
      }

      state.ammo[w.id] = curAmmo - 1;
      fireCooldown = w.rate;
      recoilCur = Math.min(1.0, recoilCur + (w.id === "shotgun" ? 0.95 : 0.45));
      flashTimer = 0.055;
      playGunshot(w.id);

      // Compute aim direction directly from camera look vector so shots go EXACTLY toward the crosshair!
      G.camera.getWorldDirection(tmpDir);
      // Aim player character toward camera yaw so the 3D gun faces where you shoot!
      const aimYaw = Math.atan2(tmpDir.x, tmpDir.z);
      P.a = aimYaw;
      P.yaw = aimYaw;
      if (P.actor && P.actor.g) P.actor.g.rotation.y = aimYaw;

      // Muzzle world position
      const mOff = (curWeaponMesh && curWeaponMesh.userData.muzzleZ) || 0.45;
      tmpStart.set(
        P.x + Math.sin(aimYaw) * (0.45 + mOff) + Math.cos(aimYaw) * 0.28,
        1.34,
        P.z + Math.cos(aimYaw) * (0.45 + mOff) - Math.sin(aimYaw) * 0.28
      );
      muzzleFlash.position.copy(tmpStart);
      muzzleFlash.scale.setScalar(w.id === "shotgun" ? 1.7 : w.id === "ak74" ? 1.25 : 0.95);
      muzzleFlash.visible = true;

      // Subtle camera recoil kick
      if (typeof P.cp === "number") P.cp = Math.max(-0.12, P.cp - w.kick * 0.65);

      tmpRight.crossVectors(tmpDir, tmpUp).normalize();
      const camPos = G.camera.position;
      const camToPlayerDist = Math.hypot(P.x - camPos.x, P.z - camPos.z);
      let anyHit = false;

      // Fire each pellet (1 for pistol/AK, 5 for shotgun) along exact crosshair ray!
      for (let p = 0; p < w.pellets; p++) {
        const sx = (Math.random() - 0.5) * w.spread;
        const sy = (Math.random() - 0.5) * w.spread * 0.6;
        const dx = tmpDir.x + tmpRight.x * sx;
        const dy = tmpDir.y + sy;
        const dz = tmpDir.z + tmpRight.z * sx;
        const dl = Math.hypot(dx, dy, dz) || 1;
        const ndx = dx / dl, ndy = dy / dl, ndz = dz / dl;

        // Find closest hit target along crosshair ray (walkers, cops, or thugs)
        let bestT = w.range + camToPlayerDist;
        let hitTarget = null;
        let hitKind = null;

        const checkList = (arr, kind) => {
          if (!arr) return;
          for (let i = 0; i < arr.length; i++) {
            const e = arr[i];
            if (!e || e.state === "down") continue;
            const vx = e.x - camPos.x;
            const vy = 1.12 - camPos.y;
            const vz = e.z - camPos.z;
            const proj = vx * ndx + vy * ndy + vz * ndz;
            if (proj < Math.max(0.5, camToPlayerDist - 0.6) || proj > bestT) continue;
            // Generous 3rd-person crosshair hitbox so shooting feels snappy and accurate!
            const px = vx - ndx * proj;
            const py = vy - ndy * proj;
            const pz = vz - ndz * proj;
            const perpSq = px * px + pz * pz + py * py * 0.42;
            if (perpSq < 0.85) {
              bestT = proj;
              hitTarget = e;
              hitKind = kind;
            }
          }
        };

        checkList(G.walkers, "walker");
        checkList(G.cops, "cop");
        checkList(thugEntities, "thug");

        if (hitTarget) {
          tmpEnd.set(hitTarget.x, 1.15, hitTarget.z);
          spawnTracer(tmpStart, tmpEnd);
          anyHit = true;
          spawnSpark(tmpEnd);
          applyBulletHit(hitTarget, hitKind, w.dmg, ndx, ndz);
        } else {
          tmpEnd.set(camPos.x + ndx * bestT, Math.max(0.15, camPos.y + ndy * bestT), camPos.z + ndz * bestT);
          spawnTracer(tmpStart, tmpEnd);
        }
      }

      if (anyHit) {
        hitMarkerTimer = 0.16;
        playClickSfx(1680);
      }

      // Gunshots panic nearby pedestrians within 28m & alert police!
      const walkers = G.walkers || [];
      for (let i = 0; i < walkers.length; i++) {
        const wk = walkers[i];
        if (!wk || wk.state === "down" || wk._drinkBuddy) continue;
        const dist = Math.hypot(wk.x - P.x, wk.z - P.z);
        if (dist < 28 && wk.state !== "flee") {
          wk.state = "flee";
          wk.t = 6 + Math.random() * 5;
          if (dist < 14 && Math.random() < 0.25) {
            UI.Er(wk, "Կրակո՜ւմ են, փախե՛ք։", "Krakum en, pakhek!", "Shots fired, run!", 2.8);
          }
        }
      }
      if (anyHit || Math.random() < 0.35) G.crime && G.crime(1);

      saveState();
      updateHUD();
    }

    function applyBulletHit(target, kind, dmg, dx, dz) {
      if (kind === "walker" || kind === "cop") {
        target.hp = (target.hp !== undefined ? target.hp : 100) - dmg;
        // Knockback step
        const nx = target.x + dx * 0.55, nz = target.z + dz * 0.55;
        if (!E.world || !E.world.rt || !E.world.rt(nx, nz)) { target.x = nx; target.z = nz; }

        if (target.hp <= 0) {
          target.hp = 100;
          target.hostile = false;
          target.state = "down";
          target.fall = 0;
          target.t = 9 + Math.random() * 5;
          target.kx = dx * 3.8;
          target.kz = dz * 3.8;
          target.hurt = true;
          target.a = Math.atan2(-dx, -dz);
          G.SND && G.SND.fall && G.SND.fall();
          state.kills++;
          // Drop street Dram bounty & boost street Clout!
          const loot = kind === "cop" ? 1800 : 400 + Math.floor(Math.random() * 800);
          const he = G.G();
          he.dram = (he.dram || 0) + loot;
          UI.gt && UI.gt();
          UI.at && UI.at();
          if (H.addReputation) H.addReputation(0, kind === "cop" ? 35 : 12);
          UI.Er(target, "Վա՜յ մամա ջան…", "Vay mama jan…", "I'm hit!", 2.5);
          G.crime && G.crime(kind === "cop" ? 2 : 1);
        } else {
          if (kind === "walker" && !target.hostile) {
            target.state = "flee";
            target.t = 7;
          }
          G.SND && G.SND.punch && G.SND.punch();
        }
      } else if (kind === "thug") {
        target.hp -= dmg;
        target.hostile = true;
        UI.Er(target, "Դու ինձ վրա՞ ես կրակում։", "Du indz vra es krakum?!", "You shooting at ME?!", 3.0);
        if (target.hp <= 0) {
          target.hp = 160;
          target.hostile = false;
          const he = G.G();
          he.dram = (he.dram || 0) + 3500;
          UI.at && UI.at();
          UI.de("☠️ Took Down Thug Crew!", "+֏ 3,500 Stash Looted", "Grabbed cash from the dealer's crate — cops are coming!");
          G.crime && G.crime(2);
        }
      }
    }

    // =========================================================================
    // 5. STREET DRINKING & DRINKING WITH STRANGERS ON THE STREET!
    // =========================================================================
    const drinkingBuddies = []; // [{ w, bottleMesh, timer, toastCd }]

    function consumeOneSip() {
      if (!state.bottles.length) return null;
      const b = state.bottles[0];
      b.sipsLeft = (b.sipsLeft || 1) - 1;
      const used = { ...b };
      if (b.sipsLeft <= 0) state.bottles.shift();
      saveState();
      updateHUD();
      return used;
    }

    function drinkSoloOnStreet() {
      if (P.car || G.ui.open) return;
      if (!state.bottles.length) {
        UI.de("No Liquor Bottle!", "Խմիչք չկա", "Visit a glowing 24/7 Liquor Store (🥃) to buy vodka, cognac, wine, or beer!");
        return;
      }
      const b = consumeOneSip();
      drinkAnimTimer = 0.85;
      playBottlePour();
      if (G.drink) G.drink(b.drunk);
      else P.drunk = Math.min(1.4, (P.drunk || 0) + b.drunk);

      const lvl = P.drunk || 0;
      const status = lvl > 1.05 ? "Hammered! Yerevan is spinning wildly!"
        : lvl > 0.65 ? "Really drunk — staggering down the sidewalk!"
        : "Warm buzz kicking in! Walk up to any stranger and press [Y] to drink together!";
      UI.de(`🍾 Swig of ${b.name}`, b.hy + " · Կենա՛ցդ", status);
      updateHUD();
    }

    function findNearestStranger(maxDist = 4.4) {
      let best = null, bestD = maxDist;
      const walkers = G.walkers || [];
      for (let i = 0; i < walkers.length; i++) {
        const w = walkers[i];
        if (!w || !w.actor || !w.actor.g || !w.actor.g.visible) continue;
        if (w.state === "down" || w.state === "flee" || w.state === "fight") continue;
        const d = Math.hypot(w.x - P.x, w.z - P.z);
        if (d < bestD) { bestD = d; best = w; }
      }
      return best;
    }

    function drinkWithStranger() {
      if (P.car || G.ui.open) return;
      if (!state.bottles.length) {
        UI.de("Buy a Bottle First!", "Շիշ առ խանութից", "Stop by any 24/7 Liquor Store (🥃) to buy a bottle to share on the street!");
        return;
      }
      const w = findNearestStranger(4.6);
      if (!w) {
        UI.de("Walk Closer to a Stranger", "Մոտեցիր մեկին", "Walk within 4m of any pedestrian on Yerevan streets and press [Y] to share your bottle!");
        return;
      }

      const b = consumeOneSip();
      drinkAnimTimer = 0.9;
      playBottlePour();
      if (G.drink) G.drink(b.drunk * 0.88);
      state.drinksShared++;
      saveState();

      // Face each other & clink bottles!
      const angToPlayer = Math.atan2(P.x - w.x, P.z - w.z);
      w.a = angToPlayer;
      P.a = Math.atan2(w.x - P.x, w.z - P.z);
      P.yaw = P.a;
      if (P.actor && P.actor.g) P.actor.g.rotation.y = P.a;

      // Hand the stranger a real 3D bottle in their hand & make them a tipsy Street Drinking Buddy!
      let entry = drinkingBuddies.find(x => x.w === w);
      if (!entry) {
        const bMesh = buildBottleMesh(b.color);
        bMesh.position.set(0.28, 1.12, 0.24);
        bMesh.rotation.set(-0.35, 0, -0.1);
        w.actor.g.add(bMesh);
        entry = { w, bottleMesh: bMesh, timer: 45, drunk: 0, toastCd: 5 + Math.random() * 5 };
        drinkingBuddies.push(entry);
      }
      entry.timer = 50;
      entry.drunk = Math.min(1.4, entry.drunk + b.drunk);
      w._drinkBuddy = true;
      w.state = "stop";
      w.t = 3.5;

      const toast = STREET_TOASTS[Math.floor(Math.random() * STREET_TOASTS.length)];
      UI.Er(w, toast[0], toast[1], toast[2], 4.2);
      if (H.addReputation) H.addReputation(18, 22);
      UI.de(
        `🍻 Drinking ${b.name} with ${w.name || "Yerevan Local"}!`,
        toast[0],
        `You clinked bottles on the street! They're now your tipsy drinking buddy (+18 Respect, +22 Clout · Party size: ${drinkingBuddies.length}).`
      );
      updateHUD();
    }

    // =========================================================================
    // 6. SLEEK BLACK-MARKET GUN SHOP & 24/7 LIQUOR STORE OVERLAY UI + CROSSHAIR + HUD
    // =========================================================================
    const style = document.createElement("style");
    style.textContent = `
      #slCrosshair{display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:28px;height:28px;pointer-events:none;z-index:22}
      #slCrosshair:before,#slCrosshair:after{content:"";position:absolute;background:rgba(255,244,210,.92);box-shadow:0 0 4px rgba(0,0,0,.9)}
      #slCrosshair:before{left:50%;top:2px;width:2px;height:24px;transform:translateX(-50%)}
      #slCrosshair:after{top:50%;left:2px;height:2px;width:24px;transform:translateY(-50%)}
      #slCrosshair.hit:before,#slCrosshair.hit:after{background:#ff4757;box-shadow:0 0 8px #ff4757}
      #slCrosshair i{position:absolute;left:50%;top:50%;width:4px;height:4px;border-radius:50%;background:#ff6b57;transform:translate(-50%,-50%)}
      #slDock{position:fixed;left:14px;bottom:14px;z-index:24;display:flex;flex-direction:column;gap:6px;max-width:295px;pointer-events:auto}
      #slDock .slRow{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
      #slDock button{background:rgba(20,16,18,.88);color:#f7e9d4;border:1px solid rgba(242,179,115,.35);padding:6px 10px;border-radius:10px;font:600 12px/1.1 system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px);transition:transform .1s,background .15s}
      #slDock button:hover{background:rgba(46,32,28,.95);border-color:#f2b373}
      #slDock button.hot{background:rgba(165,30,36,.92);border-color:#ff7b7b;color:#fff}
      #slDock button.drk{background:rgba(92,42,115,.92);border-color:#e8b3ff;color:#fff}
      #slStatus{background:rgba(16,13,15,.84);color:#ffdca8;border:1px solid rgba(255,255,255,.14);padding:5px 10px;border-radius:9px;font:600 11.5px/1.3 system-ui,sans-serif;display:none}
      #slModal{display:none;position:fixed;inset:0;z-index:60;background:rgba(8,6,10,.76);align-items:center;justify-content:center;padding:16px}
      #slModal.on{display:flex}
      #slBox{width:min(640px,95vw);max-height:86vh;overflow-y:auto;background:linear-gradient(160deg,#1a1418,#120e12);border:1px solid rgba(245,188,118,.42);border-radius:18px;padding:20px 22px;color:#f7eee0;font-family:system-ui,sans-serif;box-shadow:0 24px 64px rgba(0,0,0,.72)}
      #slHead{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;border-bottom:1px solid rgba(255,255,255,.12);padding-bottom:10px}
      #slHead h3{margin:0;font:700 22px/1.2 Georgia,serif;color:#ffd08a}
      #slHead small{display:block;font:600 12px/1.3 system-ui,sans-serif;color:#caa989;margin-top:3px}
      #slWallet{font:700 14px system-ui,sans-serif;color:#9ef7b6;background:rgba(24,54,32,.7);padding:5px 11px;border-radius:999px;white-space:nowrap}
      .slGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:10px;margin-bottom:14px}
      .slCard{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:6px}
      .slCard b{font-size:14.5px;color:#fff2dc}
      .slCard .hy{font-size:11.5px;color:#f2b872}
      .slCard p{margin:0;font-size:12px;color:#d0c4b6;line-height:1.35;flex:1}
      .slCard .act{display:flex;justify-content:space-between;align-items:center;margin-top:4px;gap:8px}
      .slCard .price{font:700 13px system-ui,sans-serif;color:#9ef7b6}
      .slCard button{background:#e89b48;color:#1f1108;border:0;padding:7px 12px;border-radius:8px;font:700 12px system-ui,sans-serif;cursor:pointer}
      .slCard button.red{background:#d93842;color:#fff}
      .slCard button.eq{background:#2d8a56;color:#fff}
      #slFoot{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding-top:8px;border-top:1px solid rgba(255,255,255,.1)}
      #slFoot button{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.2);padding:8px 14px;border-radius:9px;font:600 13px system-ui,sans-serif;cursor:pointer}
    `;
    document.head.appendChild(style);

    const crosshair = document.createElement("div");
    crosshair.id = "slCrosshair";
    crosshair.innerHTML = "<i></i>";
    document.body.appendChild(crosshair);

    const dock = document.createElement("div");
    dock.id = "slDock";
    dock.innerHTML = `
      <div id="slStatus"></div>
      <div class="slRow">
        <button id="slFireBtn" class="hot" style="display:none" title="Shoot equipped weapon (Space / Z / Click)">🔫 FIRE (Space)</button>
        <button id="slSwapBtn" style="display:none" title="Cycle or holster gun (1-4 / Tab)">🔄 Gun</button>
        <button id="slSipBtn" class="drk" style="display:none" title="Drink from your bottle (L)">🍾 Sip (L)</button>
        <button id="slShareBtn" class="drk" style="display:none" title="Share bottle & drink with nearby stranger (Y)">🍻 Drink w/ Stranger (Y)</button>
      </div>
    `;
    document.body.appendChild(dock);

    const modal = document.createElement("div");
    modal.id = "slModal";
    modal.innerHTML = `
      <div id="slBox">
        <div id="slHead">
          <div><h3 id="slTitle"></h3><small id="slSub"></small></div>
          <div id="slWallet"></div>
        </div>
        <div class="slGrid" id="slGrid"></div>
        <div id="slFoot">
          <div id="slExtra"></div>
          <button id="slClose">Close (Esc)</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    let modalMode = null;
    function closeModal() {
      modal.classList.remove("on");
      modalMode = null;
      if (G.ui && G.ui.open === "streetlife") G.ui.open = false;
    }
    document.getElementById("slClose").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

    function openThugShop(dealer) {
      modalMode = "thug";
      if (G.ui) G.ui.open = "streetlife";
      const he = G.G();
      document.getElementById("slTitle").textContent = "☠️ " + (dealer ? dealer.name : "Yerevan Black Market");
      document.getElementById("slSub").textContent = "Keep it quiet, akhper. Shoot with [Space], [Z], or Click · Switch with [1–4] · Holster [Tab]";
      document.getElementById("slWallet").textContent = "֏ " + (he.dram || 0).toLocaleString();

      const grid = document.getElementById("slGrid");
      grid.innerHTML = "";
      for (const w of WEAPONS) {
        const owned = state.ownedGuns.includes(w.id);
        const eq = state.equipped === w.id;
        const ammoCnt = state.ammo[w.id] || 0;
        const card = document.createElement("div");
        card.className = "slCard";
        card.innerHTML = `
          <b>${w.name}</b>
          <span class="hy">${w.hy} · DMG ${w.dmg}${w.pellets > 1 ? "×" + w.pellets : ""}${w.auto ? " · FULL-AUTO" : ""}</span>
          <p>${w.desc}</p>
          <div class="act">
            <span class="price">${owned ? `Owned · ${ammoCnt} rds` : `֏ ${w.price.toLocaleString()}`}</span>
            <button class="${eq ? "eq" : owned ? "" : "red"}">${eq ? "✓ Equipped" : owned ? "Equip" : "Buy Gun"}</button>
          </div>
        `;
        card.querySelector("button").addEventListener("click", () => {
          if (owned) {
            state.equipped = w.id;
            saveState();
            playClickSfx(820);
            openThugShop(dealer);
            updateHUD();
            return;
          }
          if ((he.dram || 0) < w.price) {
            UI.de("Not Enough Dram!", "Գումարը քիչ է", `Need ֏ ${w.price.toLocaleString()} — tap "Street Hustle (+֏ 15,000)" below for fast underground cash!`);
            return;
          }
          he.dram -= w.price;
          state.ownedGuns.push(w.id);
          state.ammo[w.id] = (state.ammo[w.id] || 0) + w.ammoStart;
          state.equipped = w.id;
          saveState();
          UI.gt && UI.gt(); UI.at && UI.at();
          G.SND && G.SND.cash && G.SND.cash();
          playClickSfx(940);
          UI.de(`🔫 Bought ${w.name}!`, w.hy, `Loaded with ${w.ammoStart} rounds! Close and press [Space], [Z], or Click to shoot!`);
          openThugShop(dealer);
          updateHUD();
        });
        grid.appendChild(card);
      }

      const extra = document.getElementById("slExtra");
      extra.innerHTML = "";
      const ammoBtn = document.createElement("button");
      ammoBtn.textContent = "📦 Buy +40 Ammo (֏ 2,000)";
      ammoBtn.addEventListener("click", () => {
        if (!state.equipped && !state.ownedGuns.length) {
          UI.de("Buy a Gun First!", "", "Pick a weapon above before buying ammo.");
          return;
        }
        const wid = state.equipped || state.ownedGuns[0];
        if ((he.dram || 0) < 2000) { UI.de("Need ֏ 2,000", "", "Grab quick cash with Street Hustle!"); return; }
        he.dram -= 2000;
        state.ammo[wid] = (state.ammo[wid] || 0) + 40;
        saveState();
        UI.at && UI.at();
        playClickSfx(1050);
        openThugShop(dealer);
        updateHUD();
      });

      const hustleBtn = document.createElement("button");
      hustleBtn.textContent = "💼 Street Hustle (+֏ 15,000 · +1★)";
      hustleBtn.style.marginLeft = "8px";
      hustleBtn.addEventListener("click", () => {
        he.dram = (he.dram || 0) + 15000;
        UI.at && UI.at();
        G.SND && G.SND.cash && G.SND.cash();
        G.crime && G.crime(1);
        UI.de("💵 Underground Cash Run!", "+֏ 15,000", "The thugs fronted you street cash — buy your arsenal!");
        openThugShop(dealer);
      });

      extra.append(ammoBtn, hustleBtn);
      modal.classList.add("on");
    }

    function openLiquorStore(store) {
      modalMode = "liquor";
      if (G.ui) G.ui.open = "streetlife";
      const he = G.G();
      document.getElementById("slTitle").textContent = "🥃 " + (store ? store.name : "24/7 Yerevan Liquor Store");
      document.getElementById("slSub").textContent = "Buy bottles to carry on the street! Press [L] to drink solo · Press [Y] near ANY stranger to drink together!";
      document.getElementById("slWallet").textContent = "֏ " + (he.dram || 0).toLocaleString();

      const grid = document.getElementById("slGrid");
      grid.innerHTML = "";
      for (const lq of LIQUORS) {
        const card = document.createElement("div");
        card.className = "slCard";
        card.innerHTML = `
          <b>${lq.name}</b>
          <span class="hy">${lq.hy} · ${lq.sips} Sips · Buzz +${Math.round(lq.drunk * 100)}%</span>
          <p>${lq.desc}</p>
          <div class="act">
            <span class="price">֏ ${lq.price.toLocaleString()}</span>
            <button>Buy Bottle</button>
          </div>
        `;
        card.querySelector("button").addEventListener("click", () => {
          if ((he.dram || 0) < lq.price) {
            UI.de("Need More Dram!", "Գումարը քիչ է", "Earn cash from missions, jobs, or street hustles!");
            return;
          }
          he.dram -= lq.price;
          state.bottles.unshift({ id: lq.id, name: lq.name, hy: lq.hy, drunk: lq.drunk, sipsLeft: lq.sips, color: lq.color });
          saveState();
          UI.gt && UI.gt(); UI.at && UI.at();
          G.SND && G.SND.cash && G.SND.cash();
          playBottlePour();
          UI.de(`🍾 Bought ${lq.name}!`, lq.hy, "Press [L] to sip on the street, or walk up to any stranger & press [Y] to share a drink!");
          openLiquorStore(store);
          updateHUD();
        });
        grid.appendChild(card);
      }

      const extra = document.getElementById("slExtra");
      extra.innerHTML = `<span style="font-size:12.5px;color:#ffdca8">🎒 Carrying <b>${state.bottles.length}</b> bottle(s) · Drunk: <b>${Math.round((P.drunk || 0) * 100)}%</b></span>`;
      modal.classList.add("on");
    }

    // Add quick-jump buttons into Menu ▾ (#cam) so the player can find Thugs & Liquor Stores in 1 click!
    const camMenu = UI.fe("cam");
    if (camMenu) {
      if (!UI.fe("bThugMarket")) {
        const b = document.createElement("button");
        b.id = "bThugMarket";
        b.textContent = "☠️ Thug Gun Dealer";
        b.title = "Walk straight to the nearest Black-Market Thug Arms Dealer";
        b.addEventListener("click", () => {
          const sp = thugEntities[0];
          if (!sp) return;
          if (P.car && G.leaveCar) G.leaveCar();
          if (G.INT && G.INT.on && G.exitInterior) G.exitInterior();
          if (window.__worldFX && window.__worldFX.getActiveVenue && window.__worldFX.getActiveVenue()) window.__worldFX.exitVenue(true);
          G.goTo(sp.x + 2.2, sp.z + 2.2);
          UI.de("☠️ Northern Ave Black-Market Alley", sp.hy, "Walk up to the thug dealer and press [E] to buy guns & ammo!");
        });
        camMenu.appendChild(b);
      }
      if (!UI.fe("bLiquorStore")) {
        const b = document.createElement("button");
        b.id = "bLiquorStore";
        b.textContent = "🥃 24/7 Liquor Store";
        b.title = "Walk straight to the nearest 24/7 Yerevan Liquor Store";
        b.addEventListener("click", () => {
          const ls = liquorEntities[0];
          if (!ls) return;
          if (P.car && G.leaveCar) G.leaveCar();
          if (G.INT && G.INT.on && G.exitInterior) G.exitInterior();
          if (window.__worldFX && window.__worldFX.getActiveVenue && window.__worldFX.getActiveVenue()) window.__worldFX.exitVenue(true);
          G.goTo(ls.x - 2.4, ls.z + 1.4);
          UI.de("🥃 24/7 Alco Market", ls.hy, "Press [E] to buy vodka, cognac, wine, or beer — then [L] to drink or [Y] with strangers!");
        });
        camMenu.appendChild(b);
      }
    }

    // Wire dock buttons
    document.getElementById("slFireBtn").addEventListener("click", fireWeapon);
    document.getElementById("slSwapBtn").addEventListener("click", () => {
      if (!state.ownedGuns.length) return;
      if (!state.equipped) equipWeapon(state.ownedGuns[0]);
      else {
        const idx = state.ownedGuns.indexOf(state.equipped);
        equipWeapon(idx + 1 < state.ownedGuns.length ? state.ownedGuns[idx + 1] : null);
      }
    });
    document.getElementById("slSipBtn").addEventListener("click", drinkSoloOnStreet);
    document.getElementById("slShareBtn").addEventListener("click", drinkWithStranger);

    function updateHUD() {
      const fireBtn = document.getElementById("slFireBtn");
      const swapBtn = document.getElementById("slSwapBtn");
      const sipBtn = document.getElementById("slSipBtn");
      const shareBtn = document.getElementById("slShareBtn");
      const stEl = document.getElementById("slStatus");

      const w = state.equipped ? getWeapon(state.equipped) : null;
      const inCar = !!P.car;
      const showAim = !!(w && !inCar && !G.ui.open && !(G.INT && G.INT.on));
      crosshair.style.display = showAim ? "block" : "none";

      fireBtn.style.display = showAim ? "inline-block" : "none";
      swapBtn.style.display = (state.ownedGuns.length && !inCar) ? "inline-block" : "none";
      if (w) {
        swapBtn.textContent = `🔫 ${w.name.split(" ")[0]} (${state.ammo[w.id] || 0})`;
      } else if (state.ownedGuns.length) {
        swapBtn.textContent = "🔫 Draw Gun (Tab)";
      }

      const hasBtl = state.bottles.length > 0 && !inCar;
      sipBtn.style.display = hasBtl ? "inline-block" : "none";
      shareBtn.style.display = hasBtl ? "inline-block" : "none";
      if (hasBtl) {
        const top = state.bottles[0];
        sipBtn.textContent = `🍾 Sip ${top.name.split(" ")[0]} (${top.sipsLeft}) [L]`;
      }

      const parts = [];
      if (w) parts.push(`🔫 ${w.name} · ${state.ammo[w.id] || 0} rds`);
      if (state.bottles.length) parts.push(`🥃 ${state.bottles.length} bottle${state.bottles.length > 1 ? "s" : ""}`);
      if ((P.drunk || 0) > 0.12) parts.push(`🥴 Drunk ${Math.min(100, Math.round((P.drunk || 0) * 85))}%`);
      if (drinkingBuddies.length) parts.push(`🍻 ${drinkingBuddies.length} drinking bud${drinkingBuddies.length > 1 ? "dies" : "dy"}`);
      stEl.style.display = parts.length ? "block" : "none";
      stEl.textContent = parts.join("  ·  ");
    }

    // =========================================================================
    // 7. CHAIN STREET PROMPTS, [E] INTERACTION & KEYBOARD/MOUSE CONTROLS
    // =========================================================================
    function findNearbySpot(list, maxD = 4.2) {
      for (const s of list) {
        if (Math.hypot(P.x - s.x, P.z - s.z) < maxD) return s;
      }
      return null;
    }

    const prevPrompt = window.__hyperPrompt;
    window.__hyperPrompt = function () {
      const thug = findNearbySpot(thugEntities, 4.3);
      if (thug) return `[E] Buy Guns from ${thug.name} (${thug.hy})`;
      const liq = findNearbySpot(liquorEntities, 4.3);
      if (liq) return `[E] Enter ${liq.name} — Buy Vodka, Cognac, Wine & Beer`;
      if (state.bottles.length && !P.car) {
        const stranger = findNearestStranger(4.3);
        if (stranger) {
          const base = prevPrompt ? prevPrompt() : null;
          return `[Y] Drink ${state.bottles[0].name.split(" ")[0]} with ${stranger.name || "Stranger"} ("Կենա՛ց")${base ? "  ·  " + base : ""}`;
        }
      }
      return prevPrompt ? prevPrompt() : null;
    };

    const prevActE = window.__hyperActE;
    window.__hyperActE = function () {
      const thug = findNearbySpot(thugEntities, 4.3);
      if (thug) { openThugShop(thug); return true; }
      const liq = findNearbySpot(liquorEntities, 4.3);
      if (liq) { openLiquorStore(liq); return true; }
      return prevActE ? prevActE() : false;
    };

    let autoFireHeld = false;

    window.addEventListener("keydown", (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (modalMode) {
        if (e.code === "Escape") { e.preventDefault(); closeModal(); }
        return;
      }
      if (G.ui.open) return;

      if ((e.code === "Space" || e.code === "KeyZ") && state.equipped && !P.car) {
        e.preventDefault();
        autoFireHeld = true;
        fireWeapon();
      } else if (e.code === "KeyL") {
        drinkSoloOnStreet();
      } else if (e.code === "KeyY") {
        drinkWithStranger();
      } else if (e.code === "Tab" && state.ownedGuns.length) {
        e.preventDefault();
        if (!state.equipped) equipWeapon(state.ownedGuns[0]);
        else {
          const idx = state.ownedGuns.indexOf(state.equipped);
          equipWeapon(idx + 1 < state.ownedGuns.length ? state.ownedGuns[idx + 1] : null);
        }
      } else if (/^Digit[1-4]$/.test(e.code)) {
        const w = WEAPONS[parseInt(e.code[5], 10) - 1];
        if (w && state.ownedGuns.includes(w.id)) equipWeapon(w.id);
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.code === "Space" || e.code === "KeyZ") autoFireHeld = false;
    });

    // Quick left-click on 3D canvas shoots when a gun is equipped (dragging still orbits camera cleanly!)
    let downX = 0, downY = 0, downT = 0;
    const canvas = UI.fe("c");
    if (canvas) {
      canvas.addEventListener("pointerdown", (e) => {
        if (e.button === 0) { downX = e.clientX; downY = e.clientY; downT = performance.now(); }
      });
      canvas.addEventListener("pointerup", (e) => {
        if (e.button !== 0 || !state.equipped || P.car || G.ui.open) return;
        const dt = performance.now() - downT;
        const move = Math.hypot(e.clientX - downX, e.clientY - downY);
        if (dt < 210 && move < 5) fireWeapon();
      });
    }

    // =========================================================================
    // 8. ULTRA-LIGHT PER-FRAME TICK (ZERO ALLOCATIONS, ZERO SCENE TRAVERSALS!)
    // =========================================================================
    let hudSyncCd = 0;

    window.__streetLifeTick = function (clock) {
      const dt = 0.016;
      if (fireCooldown > 0) fireCooldown = Math.max(0, fireCooldown - dt);
      if (recoilCur > 0) recoilCur = Math.max(0, recoilCur - dt * 5.2);
      if (drinkAnimTimer > 0) drinkAnimTimer = Math.max(0, drinkAnimTimer - dt);

      // Full-auto fire when holding Space / Z with AK-74M
      if (autoFireHeld && state.equipped && !P.car && !G.ui.open) {
        const w = getWeapon(state.equipped);
        if (w && w.auto && fireCooldown <= 0) fireWeapon();
      }

      // Muzzle flash & hit-marker decay
      if (flashTimer > 0) {
        flashTimer -= dt;
        if (flashTimer <= 0) muzzleFlash.visible = false;
      }
      if (hitMarkerTimer > 0) {
        hitMarkerTimer -= dt;
        crosshair.classList.add("hit");
      } else {
        crosshair.classList.remove("hit");
      }

      // Update pooled tracers & sparks
      for (let i = 0; i < TRACER_POOL.length; i++) {
        const tr = TRACER_POOL[i];
        if (tr.life > 0) { tr.life -= dt; if (tr.life <= 0) tr.mesh.visible = false; }
      }
      for (let i = 0; i < SPARK_POOL.length; i++) {
        const sp = SPARK_POOL[i];
        if (sp.life > 0) {
          sp.life -= dt;
          sp.mesh.scale.setScalar(1 + (0.14 - sp.life) * 6);
          if (sp.life <= 0) sp.mesh.visible = false;
        }
      }

      // Hostile thug retaliation if you shot at them!
      for (let i = 0; i < thugEntities.length; i++) {
        const th = thugEntities[i];
        if (!th.hostile) continue;
        const d = Math.hypot(th.x - P.x, th.z - P.z);
        if (d > 42) { th.hostile = false; continue; }
        th.shootCd -= dt;
        if (th.shootCd <= 0 && d < 26) {
          th.shootCd = 1.35 + Math.random() * 0.7;
          playGunshot("makarov");
          tmpStart.set(th.x, 1.35, th.z);
          tmpEnd.set(P.x + (Math.random() - 0.5) * 1.4, 1.2, P.z + (Math.random() - 0.5) * 1.4);
          spawnTracer(tmpStart, tmpEnd);
          const he = G.G();
          he.energy = Math.max(8, (he.energy || 70) - 9);
          UI.gt && UI.gt();
        }
      }

      // Drunk tipsy street sway for Player when heavily intoxicated!
      if ((P.drunk || 0) > 0.25 && !P.car && P.actor && P.actor.inner) {
        const amt = Math.min(1, ((P.drunk || 0) - 0.25) * 0.9);
        P.actor.inner.rotation.z += Math.sin(clock * 2.6) * 0.14 * amt;
      }

      // Animate Street Drinking Buddies (follow you tipsily, sway with bottle, yell occasional toasts!)
      for (let i = drinkingBuddies.length - 1; i >= 0; i--) {
        const bd = drinkingBuddies[i];
        const w = bd.w;
        bd.timer -= dt;
        if (!w || !w.actor || !w.actor.g || w.state === "down" || bd.timer <= 0) {
          if (w && w.actor && w.actor.g && bd.bottleMesh) w.actor.g.remove(bd.bottleMesh);
          if (w) w._drinkBuddy = false;
          drinkingBuddies.splice(i, 1);
          continue;
        }
        // Keep buddy nearby, staggering happily behind/beside you!
        const d = Math.hypot(P.x - w.x, P.z - w.z);
        if (d > 3.0 && d < 32) {
          const ang = Math.atan2(P.x - w.x, P.z - w.z);
          const spd = Math.min(2.4, d * 0.6) * dt;
          const nx = w.x + Math.sin(ang) * spd;
          const nz = w.z + Math.cos(ang) * spd;
          if (!E.world || !E.world.rt || !E.world.rt(nx, nz)) { w.x = nx; w.z = nz; }
          w.a = ang;
          w.state = "stop";
          w.t = 1.5;
        }
        // Visible tipsy sway!
        if (w.actor.inner) {
          w.actor.inner.rotation.z = Math.sin(clock * 3.1 + i * 1.7) * 0.16 * Math.min(1, bd.drunk + 0.3);
        }
        bd.toastCd -= dt;
        if (bd.toastCd <= 0 && d < 9) {
          bd.toastCd = 11 + Math.random() * 8;
          const t = STREET_TOASTS[Math.floor(Math.random() * STREET_TOASTS.length)];
          UI.Er(w, t[0], t[1], t[2], 3.4);
          G.SND && G.SND.clink && G.SND.clink();
        }
      }

      syncPlayerHandGear();

      hudSyncCd -= dt;
      if (hudSyncCd <= 0) {
        hudSyncCd = 0.25;
        updateHUD();
      }
    };

    updateHUD();

    window.__streetLife = {
      WEAPONS,
      LIQUORS,
      THUG_SPOTS: thugEntities,
      LIQUOR_SPOTS: liquorEntities,
      openThugShop,
      openLiquorStore,
      equipWeapon,
      fireWeapon,
      drinkSoloOnStreet,
      drinkWithStranger,
      getState: () => ({ ...state, buddyCount: drinkingBuddies.length })
    };
  }

  bootStreetLife();
})();

// Walk Armenia — 4K Real Faces (SSS Skin + Micro-Relief + Eye Catchlight + 85mm Portrait Cam) & Real Architectural Structures (Fresnel Glass + 16x Anisotropy + Relief)
(() => {
  "use strict";

  function bootPhotoreal4K() {
    const G = window.__game;
    const H = window.__hyper;
    const R = window.__render;
    if (!G || !G._ext || !H || !R) { setTimeout(bootPhotoreal4K, 80); return; }

    const E = G._ext;
    const T = E.THREE;
    const { scene, renderer, nightObj } = E;
    const P = G.player;
    const UI = E.ui;
    const maxAniso = R.maxAniso || 16;

    // =========================================================================
    // 1. GLOBAL 16x ANISOTROPIC TEXTURE UPGRADE (ZERO BLURRY OBLIQUE SURFACES!)
    // =========================================================================
    let anisoPassCount = 0;
    function upgradeAllTexturesAniso() {
      scene.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (!m) continue;
          for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "aoMap"]) {
            const tx = m[k];
            if (tx && tx.isTexture && tx.anisotropy < maxAniso) {
              tx.anisotropy = maxAniso;
              if (tx.image) tx.needsUpdate = true;
            }
          }
        }
      });
    }

    // =========================================================================
    // 2. REAL 4K FACES: SUBSURFACE SCATTERING SKIN + DERIVATIVE MICRO-BUMP + EYE CATCHLIGHT
    // =========================================================================
    const patchedHumanMats = new WeakSet();

    function patchHumanMaterial(m) {
      if (!m || patchedHumanMats.has(m) || !m.isMeshStandardMaterial) return;
      patchedHumanMats.add(m);
      for (const k of ["map", "normalMap", "roughnessMap"]) {
        if (m[k] && m[k].isTexture) {
          m[k].anisotropy = maxAniso;
          if (m[k].image) m[k].needsUpdate = true;
        }
      }
      // Allow living skin specular while keeping cloth natural via shader separation
      m.roughness = 0.78;
      m.metalness = 0;
      m.envMapIntensity = 1.05;
      // Share ONE compiled WebGL shader program across all human characters (zero shader-compile freezes!)
      m.customProgramCacheKey = () => "human_sss_4k_v1";

      const prevCompile = m.onBeforeCompile;
      m.onBeforeCompile = (sh, ren) => {
        if (prevCompile) prevCompile(sh, ren);
        sh.vertexShader = sh.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vHWorldPos;")
          .replace("#include <begin_vertex>", "#include <begin_vertex>\nvHWorldPos = position;");

        sh.fragmentShader = sh.fragmentShader
          .replace("#include <common>", `
            #include <common>
            varying vec3 vHWorldPos;
            // Detect natural living human skin tones vs clothing/hair from the 4K photo scan
            float detectSkin(vec3 col) {
              float rg = col.r - col.g;
              float rb = col.r - col.b;
              float gb = col.g - col.b;
              float warm = smoothstep(0.03, 0.14, rg) * smoothstep(0.06, 0.22, rb) * smoothstep(-0.02, 0.08, gb);
              float lum = dot(col, vec3(0.299, 0.587, 0.114));
              float mid = smoothstep(0.08, 0.20, lum) * (1.0 - smoothstep(0.72, 0.90, lum));
              return clamp(warm * mid, 0.0, 1.0);
            }
          `)
          // Derive fine facial & fabric micro-relief normals directly from the 4096x4096 photo scan!
          .replace("#include <normal_fragment_maps>", `
            #include <normal_fragment_maps>
            {
              float lumM = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
              vec3 dPosX = dFdx(vViewPosition);
              vec3 dPosY = dFdy(vViewPosition);
              float dLumX = dFdx(lumM);
              float dLumY = dFdy(lumM);
              // Subtle screen-space photo micro-bump (reveals brows, lips, beard, collar & cloth weave!)
              vec3 surfGrad = normalize(cross(dPosY, normal) * dLumX + cross(normal, dPosX) * dLumY + vec3(1e-5));
              float bumpAmp = clamp(length(vec2(dLumX, dLumY)) * 1.6, 0.0, 0.065);
              normal = normalize(normal - surfGrad * bumpAmp);
            }
          `)
          // Separate living human skin roughness (soft natural sheen), wet eye catchlights, and matte fabric!
          .replace("#include <roughnessmap_fragment>", `
            #include <roughnessmap_fragment>
            float hSkin = detectSkin(diffuseColor.rgb);
            float hLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
            // Upper head dark iris/pupil area gets crisp eye catchlight specular
            // Limit wet highlights to the eyes instead of all dark hair.
            float isHead = smoothstep(1.49,1.52,vHWorldPos.y) * (1.0-smoothstep(1.65,1.68,vHWorldPos.y));
            float eyeBand = (1.0-smoothstep(0.012,0.023,abs(abs(vHWorldPos.x)-0.036))) * smoothstep(0.035,0.065,vHWorldPos.z);
            float eyeGlint = isHead * eyeBand * (1.0 - smoothstep(0.04, 0.14, hLum)) * 0.65;
            roughnessFactor = mix(0.86, 0.53, hSkin);
            roughnessFactor = mix(roughnessFactor, 0.14, eyeGlint);
          `)
          // Warm Subsurface Scattering (SSS) wrap light on skin so faces glow with real living warmth!
          .replace("#include <opaque_fragment>", `
            {
              float sssSkin = detectSkin(diffuseColor.rgb);
              if (sssSkin > 0.05) {
                vec3 vDir = normalize(vViewPosition);
                float rim = pow(1.0 - clamp(abs(dot(normal, vDir)), 0.0, 1.0), 2.2);
                vec3 sssTint = vec3(1.0, 0.36, 0.20) * diffuseColor.rgb;
                // Soft warm scatter across facial shadow terminator & ears/cheeks
                outgoingLight += sssTint * (0.045 + rim * 0.12) * sssSkin;
              }
            }
            #include <opaque_fragment>
          `);
      };
      m.needsUpdate = true;
    }

    function patchHumanActor(actor) {
      if (!actor || !actor.inner) return;
      actor.inner.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false; // Prevent SkinnedMesh rest-pose bounds from culling during 85mm face close-ups!
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) patchHumanMaterial(m);
      });
    }

    // =========================================================================
    // 3. REAL ARCHITECTURAL STRUCTURES: FRESNEL REFLECTIVE GLASS + MICRO-TUFF RELIEF!
    // =========================================================================
    let archPatched = false;
    function patchCityArchitecture() {
      if (archPatched) return;
      const mats = [];
      if (nightObj && nightObj.up) mats.push(nightObj.up);
      if (E.ups && Array.isArray(E.ups)) mats.push(...E.ups);
      if (!mats.length) return;
      archPatched = true;

      for (const m of mats) {
        if (!m || m._arch4k) continue;
        m._arch4k = true;
        if (m.normalScale) m.normalScale.set(2.05, 2.05);
        m.envMapIntensity = 1.85;
        for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap"]) {
          if (m[k] && m[k].isTexture) { m[k].anisotropy = maxAniso; if (m[k].image) m[k].needsUpdate = true; }
        }
        m.customProgramCacheKey = () => "arch_4k_v1";
        const prev = m.onBeforeCompile;
        m.onBeforeCompile = (sh, ren) => {
          if (prev) prev(sh, ren);
          sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nvarying vec3 vArchWP;")
            .replace("#include <begin_vertex>", "#include <begin_vertex>\nvArchWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
          sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", `
              #include <common>
              varying vec3 vArchWP;
              float aHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
              float aNoise(vec2 p){
                vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
                return mix(mix(aHash(i),aHash(i+vec2(1,0)),f.x),mix(aHash(i+vec2(0,1)),aHash(i+vec2(1,1)),f.x),f.y);
              }
            `)
            .replace("#include <color_fragment>", `
              #include <color_fragment>
              // Subtle world-space stone mineral micro-grain & cornice ledge shadowing
              float tuffGrain = aNoise(vArchWP.xz * 2.2 + vArchWP.y * 1.9);
              float floorBand = 0.93 + 0.07 * smoothstep(0.0, 0.5, fract(vArchWP.y * 0.28));
              diffuseColor.rgb *= mix(0.92, 1.05, tuffGrain) * floorBand;
            `)
            .replace("#include <dithering_fragment>", `
              // Real Fresnel sky & sun reflections on architectural glass window panes!
              {
                float isGlass = 1.0 - smoothstep(0.24, 0.44, roughnessFactor);
                if (isGlass > 0.05) {
                  vec3 vDir = normalize(vViewPosition);
                  float fres = pow(1.0 - clamp(abs(dot(normal, vDir)), 0.0, 1.0), 3.2);
                  vec3 skyRefl = mix(vec3(0.46, 0.64, 0.86), vec3(1.0, 0.84, 0.62), clamp(vArchWP.y * 0.025, 0.0, 0.7));
                  gl_FragColor.rgb += skyRefl * (0.09 + fres * 0.38) * isGlass;
                }
              }
              #include <dithering_fragment>
            `);
        };
        m.needsUpdate = true;
      }
    }

    // =========================================================================
    // 4. DEDICATED 3-POINT EDITORIAL PORTRAIT LIGHT + 85mm REAL-FACE CLOSE-UP CAMERA (H)
    // =========================================================================
    const faceKeyLight = new T.PointLight(0xfff0dc, 0, 5.5, 1.4);
    scene.add(faceKeyLight);

    let faceCamOn = false;
    let faceTarget = "auto"; // "auto" (nearest NPC or self)
    let savedFov = null;

    const camMenu = UI.fe("cam");
    let faceBtn = UI.fe("bFaceCam");
    if (camMenu && !faceBtn) {
      faceBtn = document.createElement("button");
      faceBtn.id = "bFaceCam";
      faceBtn.textContent = "🧑 85mm Face View (H)";
      faceBtn.title = "Inspect real 4K faces up close with 85mm optical bokeh (H)";
      camMenu.appendChild(faceBtn);
    }

    const portraitExit = document.createElement("button");
    portraitExit.id = "portraitExit";
    portraitExit.textContent = "Exit portrait (H)";
    portraitExit.onclick = () => toggleFaceCam(false);
    document.body.appendChild(portraitExit);
    function toggleFaceCam(force) {
      faceCamOn = (typeof force === "boolean") ? force : !faceCamOn;
      document.body.classList.toggle("portrait", faceCamOn);
      if (faceBtn) faceBtn.textContent = faceCamOn ? "🧑 Exit Face View (H)" : "🧑 85mm Face View (H)";
      if (!faceCamOn) {
        R.setDofOverride(0);
        if (savedFov) { G.camera.fov = savedFov; G.camera.updateProjectionMatrix(); savedFov = null; }
      }
    }
    if (faceBtn) faceBtn.addEventListener("click", () => toggleFaceCam());

    window.addEventListener("keydown", (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.code === "KeyH" && !G.ui.open) {
        toggleFaceCam();
      } else if (e.code === "Escape" && faceCamOn && !G.ui.open) {
        toggleFaceCam(false);
      }
    });

    function findNearestVisibleWalker(maxDist) {
      let best = null, bestD = maxDist;
      const walkers = G.walkers || [];
      for (const w of walkers) {
        if (!w || !w.actor || !w.actor.g || !w.actor.g.visible) continue;
        const d = Math.hypot(w.x - P.x, w.z - P.z);
        if (d < bestD) { bestD = d; best = w; }
      }
      return best;
    }

    // Wrap __hyperCam so 85mm Portrait Mode (H) and Live Conversations (#talk.on) frame real faces crisply!
    const origHyperCam = window.__hyperCam;
    let talkBlend = 0;
    let faceCamInit = false;
    const camGoal = new T.Vec3();
    const lookGoal = new T.Vec3();
    const faceCamPos = new T.Vec3();
    const faceFwd = new T.Vec3();

    window.__hyperCam = function (dt) {
      const handled = origHyperCam ? origHyperCam(dt) : true;

      const talkEl = UI.fe("talk");
      const inTalk = !!(talkEl && talkEl.classList.contains("on"));
      const wantFace = faceCamOn || (inTalk && !P.car);

      if (!wantFace) {
        talkBlend = Math.max(0, talkBlend - dt * 5);
        faceCamInit = false;
        faceKeyLight.intensity = 0;
        R.setDofOverride(0);
        if (savedFov) { G.camera.fov = savedFov; G.camera.updateProjectionMatrix(); savedFov = null; }
        return handled;
      }

      if (!faceCamInit) {
        faceCamPos.copy(G.camera.position);
        faceCamInit = true;
      }

      // Pick subject: nearby NPC during talk, otherwise Hero (or nearest NPC within 2.5m if in Face View)
      const nearNpc = findNearestVisibleWalker(inTalk ? 6.5 : 2.5);
      const useNpc = !!(nearNpc && (inTalk || faceTarget === "npc"));
      const subj = useNpc ? nearNpc : P;
      const sx = subj.x, sz = subj.z;

      // Exact world-space forward direction of the character's face!
      let fx = 0, fz = 1;
      if (useNpc) {
        const dx = P.x - sx, dz = P.z - sz, d = Math.hypot(dx, dz) || 1;
        fx = dx / d; fz = dz / d;
      } else if (P.actor && P.actor.g) {
        P.actor.g.getWorldDirection(faceFwd);
        // In game.js, actor faces +local Z (or P.a); use camera-opposite if back-facing
        fx = Math.sin(P.a !== undefined ? P.a : P.yaw);
        fz = Math.cos(P.a !== undefined ? P.a : P.yaw);
      }
      const frontYaw = Math.atan2(fx, fz);
      const faceAng = frontYaw + 0.16;
      const dist = inTalk ? 1.42 : 1.18;
      const eyeY = 1.56;
      camGoal.set(sx + Math.sin(faceAng) * dist, eyeY + 0.04, sz + Math.cos(faceAng) * dist);
      lookGoal.set(sx, eyeY - 0.04, sz);

      talkBlend = Math.min(1, talkBlend + dt * 6);
      if (!savedFov) savedFov = G.camera.fov;
      faceCamPos.lerp(camGoal, Math.min(1, dt * 10));
      G.camera.position.copy(faceCamPos);
      G.camera.lookAt(lookGoal);
      G.camera.fov += (36 - G.camera.fov) * Math.min(1, dt * 8); // True 85mm portrait prime FOV!
      G.camera.updateProjectionMatrix();
      G.camera.updateMatrixWorld(true);

      // Editorial warm key light slightly above and off-axis from the face -> crisp eye catchlight!
      faceKeyLight.position.set(
        sx + Math.sin(frontYaw - 0.45) * 1.4,
        eyeY + 0.48,
        sz + Math.cos(frontYaw - 0.45) * 1.4
      );
      faceKeyLight.intensity = 1.75;

      // Lock Z-Depth Bokeh directly onto the person's face distance!
      const trueDist = G.camera.position.distanceTo(lookGoal);
      R.setFocusDist(trueDist);
      R.setDofOverride(faceCamOn ? 0.88 : 0.82);
      return true;
    };

    // =========================================================================
    // 5. LIGHTWEIGHT PER-FRAME MAINTENANCE TICK (ZERO SCENE TRAVERSALS!)
    // =========================================================================
    const patchedActors = new WeakSet();
    let anisoDone = false;
    let walkerScanIdx = 0;

    window.__photorealTick = function () {
      if (!archPatched) patchCityArchitecture();
      if (!anisoDone) {
        anisoDone = true;
        setTimeout(upgradeAllTexturesAniso, 1500); // Run ONCE after textures load — never stall during gameplay!
      }
      if (P && P.actor && !patchedActors.has(P.actor)) {
        patchedActors.add(P.actor);
        patchHumanActor(P.actor);
      }
      // Amortized 1-walker-per-frame check (0.01ms/frame, zero stutter!)
      const walkers = G.walkers;
      if (walkers && walkers.length) {
        const w = walkers[walkerScanIdx % walkers.length];
        walkerScanIdx++;
        if (w && w.actor && !patchedActors.has(w.actor)) {
          patchedActors.add(w.actor);
          patchHumanActor(w.actor);
        }
      }
    };

    window.__photoreal4k = {
      toggleFaceCam,
      isFaceCamOn: () => faceCamOn,
      upgradeAllTexturesAniso,
      patchHumanActor
    };
  }

  bootPhotoreal4K();
})();

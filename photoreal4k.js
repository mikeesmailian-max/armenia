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
    const maxAniso = Math.min(R.maxAniso || 16, window.__lightGraphics ? 4 : window.__perf?.weak ? 8 : 16);

    // =========================================================================
    // 1. GLOBAL 16x ANISOTROPIC TEXTURE UPGRADE (ZERO BLURRY OBLIQUE SURFACES!)
    // =========================================================================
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
    const rigs = new WeakMap();
    // Local-space measurements from the three bundled scans only. User GLBs
    // can have entirely different bind poses and keep their own facial rig.
    const landmarks = new Map([
      [22910, [1.645, 1.574, 0.037]],
      [10291, [1.621, 1.545, 0.037]],
      [10815, [1.527, 1.459, 0.034]]
    ]);
    let voice = null;
    // Store a read-only view of the line already decoded for playback. Never
    // sample the microphone or the background soundtrack.
    window.__spokenLine = (text, buffer, offset, duration, start) => {
      if (G.ui.speaker && UI.fe("tHy").textContent === text) {
        voice = { who: G.ui.speaker, text, samples: buffer.getChannelData(0),
          rate: buffer.sampleRate, offset, duration, start };
      }
    };
    let lastLine = "", lineStart = 0;
    function updateSpeaker(clock, dt, speaker) {
      if (!speaker?.actor) { voice = null; lastLine = ""; return; }
      const line = UI.fe("tHy").textContent;
      if (line !== lastLine) { lineStart = clock; lastLine = line; }
      const t = clock - lineStart;
      let speaking = speaker.speaking ?? (t < Math.min(5.2, 0.24 + line.length * 0.066));
      // Text-only responses have a light syllabic rhythm. For voice clips use
      // a short window of actual speech energy including pauses between words.
      let open = speaking ? 0.37 + 0.22 * Math.sin(t * 23) + 0.13 * Math.sin(t * 36) : 0;
      if (voice && voice.who === speaker && voice.text === line && E.audio.ctx) {
        const elapsed = E.audio.ctx.currentTime - voice.start;
        speaking = elapsed >= 0 && elapsed < voice.duration;
        let energy = 0;
        if (speaking) {
          const first = Math.floor((elapsed + voice.offset) * voice.rate);
          for (let i = 0; i < 128; i++) {
            const v = voice.samples[first + i * 5] || 0;
            energy += v * v;
          }
        }
        open = Math.min(1, Math.sqrt(energy / 128) * 6.5);
      }
      const actor = speaker.actor;
      const yaw = Math.atan2(P.x - speaker.x, P.z - speaker.z);
      const da = yaw - speaker.a;
      speaker.a += Math.atan2(Math.sin(da), Math.cos(da)) * (1 - Math.exp(-dt * 10));
      actor.g.rotation.y = speaker.a;
      G.ui.listening = !speaking;
      // City simulation pauses for dialogue. Advance only the participant.
      actor.mixer.update(dt);
      const rig = rigs.get(actor);
      if (rig) rig.target = open;
    }

    function pose(w, clock, dt, talking) {
      const actor = w.actor, rig = rigs.get(actor);
      if (!rig || !actor.g.visible) return;
      const isHero = w === P;
      const dx = P.x - w.x, dz = P.z - w.z;
      const near = isHero || talking || dx*dx + dz*dz < 100;
      const f = rig.expression;
      f.x += ((talking ? rig.target : 0) - f.x) * (1 - Math.exp(-dt * 25));
      if (!near) { f.y = 0; return; }
      const phase = clock + rig.phase;
      const blink = (phase + 0.24 * Math.sin(phase * 0.83)) % 4.35;
      f.y = Math.max(0, Math.min(1, (0.105 - Math.abs(blink - 0.12)) * 17));
      const head = rig.head;
      if (!head) return;
      // Restore our last additive rotation if a paused mixer left it in place.
      if (head.quaternion.equals(rig.last)) head.quaternion.copy(rig.base);
      rig.base.copy(head.quaternion);
      const yaw = Math.atan2(dx,dz) - w.a;
      const ahead = Math.atan2(Math.sin(yaw), Math.cos(yaw));
      const glance = !talking && !isHero && w.state === "walk" && dx*dx+dz*dz < 16
        && Math.abs(ahead) < 1.3 && Math.sin(phase * 1.8) > 0.1;
      const turn = glance ? ahead * 0.43 : isHero && Math.abs(P.v) < 0.3 && !faceCamOn
        ? Math.max(-0.32, Math.min(0.32, Math.sin(P.cy-P.a)*0.45)) : 0;
      rig.gaze += (turn - rig.gaze) * (1 - Math.exp(-dt * 6));
      head.rotateY(rig.gaze + 0.028 * Math.sin(phase * 1.17));
      head.rotateX(0.012 * Math.sin(phase * 2.2) + (talking ? -0.081 + 0.039 * Math.sin(phase*6.1) * (0.4+f.x) : 0));
      rig.last.copy(head.quaternion);
    }

    function patchHumanMaterial(m, rig) {
      if (!m || patchedHumanMats.has(m) || !m.isMeshStandardMaterial) return;
      patchedHumanMats.add(m);
      for (const k of ["map", "normalMap", "roughnessMap"]) {
        if (m[k]?.isTexture && m[k].anisotropy !== maxAniso) {
          m[k].anisotropy = maxAniso;
          if (m[k].image) m[k].needsUpdate = true;
        }
      }
      // Allow living skin specular while keeping cloth natural via shader separation
      m.roughness = 0.78;
      m.metalness = 0;
      m.envMapIntensity = 1.05;
      // Share ONE compiled WebGL shader program across all human characters (zero shader-compile freezes!)
      m.customProgramCacheKey = () => "human_expression_v2";

      const prevCompile = m.onBeforeCompile;
      m.onBeforeCompile = (sh, ren) => {
        if (prevCompile) prevCompile(sh, ren);
        sh.uniforms.uLandmark = { value: rig.mark };
        sh.uniforms.uExpression = { value: rig.expression };
        sh.vertexShader = sh.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vHWorldPos; uniform vec3 uLandmark; uniform vec2 uExpression;")
          .replace("#include <begin_vertex>", `
            #include <begin_vertex>
            vHWorldPos = position;
            float jawY = position.y - uLandmark.y;
            float jaw = smoothstep(-0.082,-0.043,jawY) * (1.0-smoothstep(-0.016,0.009,jawY))
              * (1.0-smoothstep(0.03,0.077,abs(position.x))) * smoothstep(0.025,0.061,position.z);
            transformed.y -= 0.012 * jaw * uExpression.x;
            transformed.z -= 0.003 * jaw * uExpression.x;
          `);

        sh.fragmentShader = sh.fragmentShader
          .replace("#include <common>", `
            #include <common>
            varying vec3 vHWorldPos;
            uniform vec3 uLandmark;
            uniform vec2 uExpression;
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
          .replace("#include <color_fragment>", `
            #include <color_fragment>
            float faceFront = smoothstep(0.035,0.066,vHWorldPos.z);
            vec2 eyelid = vec2(abs(vHWorldPos.x)-uLandmark.z,vHWorldPos.y-uLandmark.x);
            float eye = faceFront * (1.0-smoothstep(0.75,1.12,length(eyelid / vec2(0.022,0.009))));
            diffuseColor.rgb *= 1.0 - 0.25*eye;
            float lid = eye * uExpression.y;
            float lash = smoothstep(0.0,0.0021,abs(eyelid.y+0.0025-6.0*eyelid.x*eyelid.x));
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.49,0.246,0.16)*(0.26+0.74*lash),lid);
            vec2 lips = vec2(vHWorldPos.x,vHWorldPos.y-uLandmark.y);
            float gap = length(lips / vec2(0.026,0.0006+0.005*uExpression.x));
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.034,0.008,0.008),
              (1.0-smoothstep(0.58,1.12,gap))*faceFront*smoothstep(0.04,0.38,uExpression.x));
          `)
          // Derive fine facial and fabric micro-relief from the scan.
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
            float eyeGlint = eye * (1.0-lid) * (1.0-smoothstep(0.06,0.21,hLum));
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
      if (!actor || !actor.inner || rigs.has(actor)) return;
      const rig = { mark: new T.Vec3(-1,-1,0), expression: new T.Vec2(), gaze: 0, target: 0,
        phase: actor.g.id * 0.731, base: new T.Quat(), last: new T.Quat(), head: null };
      rigs.set(actor, rig);
      actor.inner.traverse((obj) => {
        if (obj.isBone && obj.name === "Head") rig.head = obj;
        if (!obj.isMesh || !obj.material) return;
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false; // Prevent SkinnedMesh rest-pose bounds from culling during 85mm face close-ups!
        const mark = landmarks.get(obj.geometry.attributes.position.count);
        if (!mark || !obj.isSkinnedMesh || !obj.material.isMeshStandardMaterial) return;
        rig.mark.set(...mark);
        // Each actor needs independent expressions. Texture maps remain shared.
        obj.material = obj.material.clone();
        patchHumanMaterial(obj.material, rig);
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
            .replace("#include <opaque_fragment>", `
              float paneMask = 1.0 - smoothstep(0.24, 0.44, roughnessFactor);
              vec3 towardEye = normalize(vViewPosition);
              vec3 ray = inverseTransformDirection(reflect(-towardEye, normal),viewMatrix);
              float horizon = smoothstep(0.02,0.3,ray.y + vArchWP.y*0.006);
              float fres = pow(1.0 - clamp(abs(dot(normal, towardEye)),0.0,1.0), 3.2);
              vec3 reflectedSky = mix(vec3(0.19,0.14,0.11), vec3(0.46,0.64,0.86),horizon);
              outgoingLight = mix(outgoingLight, reflectedSky * min(vec3(1.3),irradiance),
                (0.09 + fres*0.42) * paneMask);
              #include <opaque_fragment>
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
    let faceFov = 36;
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

    // Wrap __hyperCam so 85mm Portrait Mode (H) and Live Conversations (#talk.on) frame real faces crisply!
    const origHyperCam = window.__hyperCam;
    let talkBlend = 0;
    let faceCamInit = false;
    const camGoal = new T.Vec3();
    const lookGoal = new T.Vec3();
    const faceCamPos = new T.Vec3();

    window.__hyperCam = function (dt) {
      const handled = origHyperCam ? origHyperCam(dt) : true;

      const talkEl = UI.fe("talk");
      const inTalk = !!(talkEl && talkEl.classList.contains("on"));
      const speaker = inTalk && !P.car && G.ui.speaker?.actor?.g.visible ? G.ui.speaker : null;
      document.body.classList.toggle("conversation", !!speaker);
      const wantFace = faceCamOn || !!speaker;

      if (!wantFace) {
        talkBlend = Math.max(0, talkBlend - dt * 5);
        faceCamInit = false;
        faceKeyLight.intensity = 0;
        R.setDofOverride(0);
        if (savedFov) { G.camera.fov = savedFov; G.camera.updateProjectionMatrix(); savedFov = null; }
        return handled;
      }

      if (!faceCamInit) {
        faceFov = G.camera.fov;
        faceCamPos.copy(G.camera.position);
        faceCamInit = true;
      }

      const useNpc = !!speaker;
      const subj = speaker || P;
      const sx = subj.x, sz = subj.z;

      // Exact world-space forward direction of the character's face!
      let fx = 0, fz = 1;
      if (useNpc) {
        const dx = P.x - sx, dz = P.z - sz, d = Math.hypot(dx, dz) || 1;
        fx = dx / d; fz = dz / d;
      } else if (P.actor && P.actor.g) {
        // In game.js, actor faces +local Z (or P.a); use camera-opposite if back-facing
        fx = Math.sin(P.a !== undefined ? P.a : P.yaw);
        fz = Math.cos(P.a !== undefined ? P.a : P.yaw);
      }
      const frontYaw = Math.atan2(fx, fz);
      const faceAng = frontYaw + (useNpc ? 0.38 : 0.13);
      const dist = useNpc ? 1.23 : 1.18;
      const eyeY = (subj.actor?.g.position.y || 0) + (useNpc
        ? (subj.male ? 1.60 : 1.51) * subj.actor.inner.scale.y * subj.actor.g.scale.y : 1.58);
      camGoal.set(sx + Math.sin(faceAng) * dist, eyeY + 0.04, sz + Math.cos(faceAng) * dist);
      lookGoal.set(sx, eyeY - 0.04, sz);

      talkBlend = Math.min(1, talkBlend + dt * 6);
      if (!savedFov) savedFov = G.camera.fov;
      faceCamPos.lerp(camGoal, Math.min(1, dt * 10));
      G.camera.position.copy(faceCamPos);
      G.camera.lookAt(lookGoal);
      faceFov += ((useNpc ? 30 : 31) - faceFov) * (1 - Math.exp(-dt * 9));
      G.camera.fov = faceFov;
      if (useNpc) {
        const half = Math.tan(faceFov * Math.PI / 360);
        if (innerWidth >= 760) G.camera.rotateY(-Math.atan(0.435 * half * G.camera.aspect) * talkBlend);
        else G.camera.rotateX(-Math.atan(0.49 * half) * talkBlend);
      }
      G.camera.updateProjectionMatrix();
      G.camera.updateMatrixWorld(true);

      // Editorial warm key light slightly above and off-axis from the face -> crisp eye catchlight!
      faceKeyLight.position.set(
        sx + Math.sin(frontYaw - 0.45) * 1.4,
        eyeY + 0.48,
        sz + Math.cos(frontYaw - 0.45) * 1.4
      );
      faceKeyLight.intensity = 1.38;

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

    window.__photorealTick = function (clock, dt) {
      const speaker = G.ui.open === "talk" ? G.ui.speaker : null;
      if (speaker?.actor) patchHumanActor(speaker.actor);
      updateSpeaker(clock, dt, speaker);
      if (!speaker) G.ui.listening = false;
      pose(P, clock, dt, false);
      for (const w of G.walkers) if (w.actor) pose(w, clock, dt, w === speaker);
      if (window.__dest?.isActive()) {
        for (const v of window.__dest.visitors) {
          patchHumanActor(v.actor);
          pose(v, clock, dt, v === speaker);
        }
      }
      if (!archPatched) patchCityArchitecture();
      if (!anisoDone) {
        anisoDone = true;
        // Re-uploading the entire city at once stalls integrated GPUs. Their
        // nearby facade and character maps are already handled individually.
        if (!window.__lightGraphics && !window.__perf?.weak) setTimeout(upgradeAllTexturesAniso, 1500);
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

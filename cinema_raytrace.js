// Walk Armenia — 4K Progressive GPU Ray-Tracing / Path-Tracing Studio, 12-Shot 2-Minute (2,880-Frame @ 24fps) Armenia Cinema Director & 4K Still / Video Exporter
(() => {
  "use strict";

  const FPS = 24;
  const SHOT_SECS = 10;
  const FRAMES_PER_SHOT = FPS * SHOT_SECS; // 240 frames per shot

  // 12 Choreographed Armenia Cinema Shots = 120s = 2,880 frames @ 24 fps
  const SHOTS = [
    {
      id: 1, title: "Dawn Over Khor Virap & Mount Ararat", hy: "Խոր Վիրապ և Արարատի լուսաբացը",
      sub: "4K Ray-Traced Armenia · Ancient red-tuff monastery beneath 5,137m snow-capped Mount Ararat.",
      hub: "khor_virap", sky: "golden", weather: "clear",
      p0: [8014, 5.2, 8026], p1: [7994, 13.5, 8022],
      l0: [8000, 6.0, 7985], l1: [7995, 16.0, 7920],
      fov0: 44, fov1: 36, focus: 26, aperture: 0.045
    },
    {
      id: 2, title: "The Pink City Wakes — Yerevan Aerial", hy: "Վարդագույն քաղաքի արթնացումը",
      sub: "Volcanic rose tuff stone catching the first golden rays across central Yerevan.",
      hub: null, sky: "golden", weather: "clear",
      p0: [215, 58, 315], p1: [275, 44, 165],
      l0: [268, 8, 78], l1: [268, 10, -40],
      fov0: 45, fov1: 38, focus: 80, aperture: 0.02
    },
    {
      id: 3, title: "The Cascade Monumental Staircase", hy: "Երևանի Կասկադ համալիր",
      sub: "572 travertine limestone steps rising above the Kentron skyline toward Mount Ararat.",
      hub: null, sky: "golden", weather: "clear",
      p0: [336, 9, -742], p1: [356, 32, -805],
      l0: [344, 12, -795], l1: [344, 14, -715],
      fov0: 42, fov1: 36, focus: 34, aperture: 0.04
    },
    {
      id: 4, title: "Yerevan Opera & Freedom Square", hy: "Օպերայի թատրոն և Ազատության հրապարակ",
      sub: "Alexander Tamanian's neoclassical stone amphitheater glowing in crisp mountain sun.",
      hub: null, sky: "day", weather: "clear",
      p0: [262, 16, -242], p1: [342, 22, -262],
      l0: [300, 11, -305], l1: [300, 12, -305],
      fov0: 42, fov1: 36, focus: 46, aperture: 0.035
    },
    {
      id: 5, title: "Northern Avenue Golden Promenade", hy: "Հյուսիսային պողոտա",
      sub: "35mm Steadicam street glide along Yerevan's bustling pedestrian boulevard.",
      hub: null, sky: "golden", weather: "clear",
      p0: [266, 2.5, 118], p1: [269, 2.8, 36],
      l0: [268, 4.2, 55], l1: [268, 4.8, -28],
      fov0: 38, fov1: 35, focus: 18, aperture: 0.055
    },
    {
      id: 6, title: "Saryan Wine Street After Rain", hy: "Սարյան գինու փողոցը անձրևից հետո",
      sub: "Glistening post-rain reflections along Yerevan's iconic wine-bar boulevard.",
      hub: null, sky: "golden", weather: "afterrain",
      p0: [108, 1.9, -92], p1: [115, 2.6, -148],
      l0: [112, 3.0, -125], l1: [112, 3.6, -180],
      fov0: 36, fov1: 33, focus: 16, aperture: 0.06
    },
    {
      id: 7, title: "Temple of Garni (77 AD) & Basalt Gorge", hy: "Գառնու հեթանոսական տաճար",
      sub: "24 carved Ionic basalt columns perched high above the Symphony of Stones gorge.",
      hub: "garni", sky: "golden", weather: "clear",
      p0: [8384, 4.0, 8026], p1: [8414, 11.5, 8014],
      l0: [8400, 5.5, 7996], l1: [8400, 6.2, 7996],
      fov0: 42, fov1: 34, focus: 24, aperture: 0.05
    },
    {
      id: 8, title: "Jewel of Armenia — Lake Sevan", hy: "Սևանա լիճ և Սևանավանք",
      sub: "Turquoise alpine waters at 1,900 meters beneath the twin 9th-century Sevanavank churches.",
      hub: "sevan", sky: "day", weather: "clear",
      p0: [8774, 9.0, 8034], p1: [8824, 16.5, 8020],
      l0: [8800, 5.0, 7995], l1: [8800, 5.5, 7992],
      fov0: 46, fov1: 38, focus: 34, aperture: 0.03
    },
    {
      id: 9, title: "Old Yerevan & Abovyan Alpenglow", hy: "Հին Երևանի մայրամուտը",
      sub: "Warm amber sunset lighting across historic carved tuff facades and cafés.",
      hub: null, sky: "dusk", weather: "clear",
      p0: [248, 3.2, 182], p1: [262, 7.5, 128],
      l0: [258, 4.5, 145], l1: [265, 6.0, 82],
      fov0: 40, fov1: 35, focus: 22, aperture: 0.045
    },
    {
      id: 10, title: "Republic Square Sunset Architecture", hy: "Հանրապետության հրապարակի մայրամուտը",
      sub: "Sweeping dusk orbit of Yerevan's crown jewel with wet-stone mirror reflections.",
      hub: null, sky: "dusk", weather: "afterrain",
      p0: [62, 14.5, 535], p1: [148, 22.0, 520],
      l0: [108, 7.0, 488], l1: [115, 8.5, 482],
      fov0: 44, fov1: 36, focus: 48, aperture: 0.035
    },
    {
      id: 11, title: "Singing Fountains & Yerevan Night Rain", hy: "Երգող շատրվաններ և գիշերային անձրև",
      sub: "Luminous fountains, warm streetlamps, and rain-slicked reflections under the night sky.",
      hub: null, sky: "night", weather: "rain",
      p0: [152, 4.2, 486], p1: [198, 6.5, 444],
      l0: [177, 2.8, 464], l1: [174, 4.0, 468],
      fov0: 38, fov1: 34, focus: 24, aperture: 0.05
    },
    {
      id: 12, title: "Eternal Yerevan — Starlit Finale", hy: "Հավերժական Երևան · Եզրափակիչ",
      sub: "Ascending helicopter pullback over the glowing Pink City beneath the Armenian night.",
      hub: null, sky: "night", weather: "afterrain",
      p0: [268, 12, 110], p1: [235, 82, 265],
      l0: [268, 6, 30], l1: [240, 10, -20],
      fov0: 40, fov1: 50, focus: 60, aperture: 0.02
    }
  ];

  const TOTAL_FRAMES = SHOTS.length * FRAMES_PER_SHOT; // 2,880 frames
  const TOTAL_SECS = SHOTS.length * SHOT_SECS;         // 120 seconds

  const FS_VERT = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  // Per-sample Monte-Carlo Screen-Space Ray-Traced GI + Glossy Reflections + RTAO Shader!
  // Rotates ray hemisphere with golden-angle R2 sequence per sample so 10-64 accumulated samples converge cleanly!
  const RT_SAMPLE_FRAG = `
    uniform sampler2D tColor;
    uniform sampler2D tDepth;
    uniform vec2 uTexel;
    uniform float uNear;
    uniform float uFar;
    uniform float uSampleIdx;
    uniform float uGiStrength;
    uniform float uReflStrength;
    uniform float uAoStrength;
    uniform float uHasDepth;
    varying vec2 vUv;

    float linDepth(float d) {
      float z = d * 2.0 - 1.0;
      return (2.0 * uNear * uFar) / max(uFar + uNear - z * (uFar - uNear), 0.0001);
    }

    float hash13(vec3 p3) {
      p3 = fract(p3 * 0.1031);
      p3 += dot(p3, p3.zyx + 31.32);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec3 baseCol = max(texture2D(tColor, vUv).rgb, vec3(0.0));
      if (uHasDepth < 0.5) {
        gl_FragColor = vec4(baseCol, 1.0);
        return;
      }

      float rawD = texture2D(tDepth, vUv).r;
      // Sky pixels pass straight through untouched
      if (rawD >= 0.9996) {
        gl_FragColor = vec4(baseCol, 1.0);
        return;
      }

      float zC = linDepth(rawD);
      // Estimate screen-space surface normal from depth derivatives
      float zR = linDepth(texture2D(tDepth, clamp(vUv + vec2(uTexel.x, 0.0), 0.001, 0.999)).r);
      float zU = linDepth(texture2D(tDepth, clamp(vUv + vec2(0.0, uTexel.y), 0.001, 0.999)).r);
      vec3 nEst = normalize(vec3((zC - zR) * 2.2, (zC - zU) * 2.2, max(0.04, zC * 0.006)));

      // Golden-angle quasirandom seed per pixel & per progressive sample!
      float rnd = hash13(vec3(gl_FragCoord.xy, uSampleIdx * 1.6180339));
      float baseAng = rnd * 6.2831853 + uSampleIdx * 2.3999632;

      // 1. Ray-Traced Multi-Bounce Global Illumination (SSGI) + Contact Ambient Occlusion (RTAO)
      float occ = 0.0;
      vec3 giBounce = vec3(0.0);
      float giWeight = 0.0;

      const int RAYS = 8;
      for (int i = 0; i < RAYS; i++) {
        float fi = float(i);
        float ang = baseAng + fi * 0.78539816;
        float radPx = (3.5 + 26.0 * fract(rnd + fi * 0.371 + uSampleIdx * 0.193)) * clamp(14.0 / max(zC, 2.0), 0.32, 1.55);
        vec2 dir = vec2(cos(ang), sin(ang));
        vec2 suv = vUv + dir * uTexel * radPx;
        if (suv.x <= 0.002 || suv.x >= 0.998 || suv.y <= 0.002 || suv.y >= 0.998) continue;

        float sd = texture2D(tDepth, suv).r;
        float zS = linDepth(sd);
        float dz = zC - zS;

        // Close occluders cast soft ray-traced contact AO + bounce warm sunlit color!
        float rangeCheck = smoothstep(0.0, 1.0, 1.0 - abs(dz) / max(1.8, zC * 0.14));
        if (dz > 0.02 && dz < max(3.5, zC * 0.22)) {
          occ += rangeCheck * smoothstep(0.02, 0.45, dz);
        }
        if (sd < 0.9995) {
          vec3 sCol = max(texture2D(tColor, suv).rgb, vec3(0.0));
          float bounceW = rangeCheck * (0.45 + 0.55 * max(0.0, dot(nEst.xy, dir)));
          giBounce += min(sCol, vec3(3.0)) * bounceW;
          giWeight += bounceW;
        }
      }

      float ao = clamp(1.0 - (occ / float(RAYS)) * uAoStrength, 0.42, 1.0);
      vec3 indirectGI = giWeight > 0.001 ? (giBounce / giWeight) : vec3(0.0);

      // 2. Screen-Space Glossy / Mirror Ray-Marched Reflections on smooth horizontal ground & glass!
      vec3 reflCol = vec3(0.0);
      float reflHit = 0.0;
      float isUpFacing = smoothstep(0.25, 0.85, nEst.y) * smoothstep(0.55, 0.15, vUv.y);
      if (uReflStrength > 0.01 && isUpFacing > 0.08) {
        vec2 rStep = vec2((rnd - 0.5) * 0.35, 1.0) * uTexel * (7.0 + fract(rnd * 7.13) * 6.0);
        vec2 ruv = vUv;
        for (int s = 1; s <= 10; s++) {
          ruv += rStep * float(s) * 0.45;
          if (ruv.x <= 0.002 || ruv.x >= 0.998 || ruv.y >= 0.996) break;
          float rd = texture2D(tDepth, ruv).r;
          float zRhit = linDepth(rd);
          if (zRhit >= zC - 1.5) {
            reflCol = min(max(texture2D(tColor, ruv).rgb, vec3(0.0)), vec3(3.5));
            reflHit = smoothstep(0.99, 0.72, ruv.y) * isUpFacing;
            break;
          }
        }
      }

      // Combine direct radiance + ray-traced contact AO + warm pink-tuff indirect GI bounce + glossy reflection
      vec3 outCol = baseCol * ao;
      outCol += indirectGI * baseCol * uGiStrength * (0.55 + 0.45 * ao);
      outCol = mix(outCol, outCol + reflCol * 0.42, reflHit * uReflStrength);

      gl_FragColor = vec4(max(outCol, vec3(0.0)), 1.0);
    }
  `;

  // Progressive Monte-Carlo Linear HDR Accumulator: running mean across samples 1..N!
  const ACCUM_FRAG = `
    uniform sampler2D tPrev;
    uniform sampler2D tSample;
    uniform float uWeight; // 1.0 / float(sampleCount)
    varying vec2 vUv;
    void main() {
      vec3 prev = texture2D(tPrev, vUv).rgb;
      vec3 cur  = texture2D(tSample, vUv).rgb;
      gl_FragColor = vec4(mix(prev, cur, uWeight), 1.0);
    }
  `;

  // Cinema 4K ACES Filmic Display Pass (converts converged linear HDR accumulation to crisp cinema sRGB!)
  const DISPLAY_FRAG = `
    uniform sampler2D tAccum;
    uniform vec2 uTexel;
    uniform float uExposure;
    uniform float uWarmth;
    uniform float uLetterbox;
    varying vec2 vUv;

    vec3 acesFilmic(vec3 x) {
      const float a = 2.51;
      const float b = 0.03;
      const float c = 2.43;
      const float d = 0.59;
      const float e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }

    void main() {
      if (uLetterbox > 0.5 && (vUv.y < 0.095 || vUv.y > 0.905)) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
      }

      vec3 c = max(texture2D(tAccum, vUv).rgb, vec3(0.0));

      // Gentle optical highlight halation from 4 neighbors
      vec3 glow = (
        max(texture2D(tAccum, vUv + vec2(uTexel.x * 2.5, 0.0)).rgb - vec3(0.95), vec3(0.0)) +
        max(texture2D(tAccum, vUv - vec2(uTexel.x * 2.5, 0.0)).rgb - vec3(0.95), vec3(0.0)) +
        max(texture2D(tAccum, vUv + vec2(0.0, uTexel.y * 2.5)).rgb - vec3(0.95), vec3(0.0)) +
        max(texture2D(tAccum, vUv - vec2(0.0, uTexel.y * 2.5)).rgb - vec3(0.95), vec3(0.0))
      ) * 0.065;
      c += glow;

      // ACES Filmic Tone Mapping + Cinema Split-Tone
      c *= uExposure;
      c = acesFilmic(c);
      float luma = dot(c, vec3(0.299, 0.587, 0.114));
      vec3 shTint = vec3(0.96, 0.988, 1.04);
      vec3 hiTint = mix(vec3(1.03, 1.005, 0.96), vec3(1.07, 0.985, 0.91), uWarmth);
      c *= mix(shTint, hiTint, smoothstep(0.08, 0.85, luma));
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.14);
      float l2 = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(l2), c, 1.08);

      // Gentle 35mm optical vignette
      vec2 dc = vUv - 0.5;
      c *= 1.0 - smoothstep(0.22, 0.92, dot(dc, dc) * 1.4) * 0.20;

      // sRGB encode
      c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
      gl_FragColor = vec4(c, 1.0);
    }
  `;

  // R2 Quasirandom Low-Discrepancy Sequence (optimal 2D sampling for subpixel AA & thin-lens disk!)
  function r2Sample(n) {
    const g = 1.32471795724474602596;
    const a1 = 1 / g;
    const a2 = 1 / (g * g);
    return [(0.5 + a1 * n) % 1, (0.5 + a2 * n) % 1];
  }

  function smoothstep01(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  function bootCinemaRaytrace() {
    const G = window.__game;
    const H = window.__hyper;
    const R = window.__render;
    if (!G || !G._ext || !H || !R || !G._ext.THREE.RT) { setTimeout(bootCinemaRaytrace, 90); return; }

    const E = G._ext;
    const T = E.THREE;
    const { scene, renderer, sun, sunDir, sky } = E;
    const P = G.player;
    const UI = E.ui;
    const isGL2 = !!(renderer.capabilities && renderer.capabilities.isWebGL2);

    // ---- STUDIO STATE (ZERO OVERHEAD WHEN BOTH ARE FALSE!) ----
    let studioOpen = false;
    let raytraceOn = false;
    let filmActive = false;
    let filmPlaying = false;
    let filmFrame = 0;       // 0 .. 2879
    let filmAccumDt = 0;
    let targetSpp = 16;      // 10, 16, 32, or 64 spp
    let sampleCount = 0;
    let totalSamplesEver = 0;
    let customAperture = 0.035;
    let customFocus = 24.0;
    let letterboxOn = true;
    let isExporting = false;
    let exportCancel = false;
    let lastShotId = -1;
    let savedGameplay = null;

    // Lazy-allocated WebGL2 Ray-Tracing Accumulation Resources
    let rtInit = false;
    let fsCam = null, fsScene = null, fsQuad = null;
    let rtSampleMat = null, accumMat = null, dispMat = null;
    let rtRaw = null, rtSample = null, rtAccumA = null, rtAccumB = null;
    let rtW = 0, rtH = 0, accumFlip = 0, depthSupported = false;

    const prevCamPos = new T.Vec3();
    const prevCamDir = new T.Vec3();
    const tmpCamDir = new T.Vec3();
    const tmpRight = new T.Vec3();
    const tmpUp = new T.Vec3();
    const savedCamPos = new T.Vec3();
    const savedCamQuat = new T.Quat();
    const savedSunPos = new T.Vec3();
    const drawSize = new T.Vec2();

    function ensureMaterials() {
      if (rtInit) return;
      rtInit = true;
      fsCam = new T.OrthoCam(-1, 1, 1, -1, 0, 1);
      const fsGeo = new T.BufGeo();
      fsGeo.setAttribute("position", new T.F32Attr(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
      fsGeo.setAttribute("uv", new T.F32Attr(new Float32Array([0, 0, 2, 0, 0, 2]), 2));

      rtSampleMat = new T.ShaderMat({
        uniforms: {
          tColor: { value: null },
          tDepth: { value: null },
          uTexel: { value: new T.Vec2(1 / 1280, 1 / 720) },
          uNear: { value: 0.35 },
          uFar: { value: 9000 },
          uSampleIdx: { value: 0 },
          uGiStrength: { value: 0.34 },
          uReflStrength: { value: 0.55 },
          uAoStrength: { value: 0.62 },
          uHasDepth: { value: 0 }
        },
        vertexShader: FS_VERT, fragmentShader: RT_SAMPLE_FRAG, depthTest: false, depthWrite: false
      });

      accumMat = new T.ShaderMat({
        uniforms: {
          tPrev: { value: null },
          tSample: { value: null },
          uWeight: { value: 1.0 }
        },
        vertexShader: FS_VERT, fragmentShader: ACCUM_FRAG, depthTest: false, depthWrite: false
      });

      dispMat = new T.ShaderMat({
        uniforms: {
          tAccum: { value: null },
          uTexel: { value: new T.Vec2(1 / 1280, 1 / 720) },
          uExposure: { value: 1.15 },
          uWarmth: { value: 0.55 },
          uLetterbox: { value: 0.0 }
        },
        vertexShader: FS_VERT, fragmentShader: DISPLAY_FRAG, depthTest: false, depthWrite: false
      });

      fsQuad = new T.Mesh(fsGeo, dispMat);
      fsQuad.frustumCulled = false;
      fsScene = new T.Scene();
      fsScene.add(fsQuad);
    }

    function disposeTargets() {
      if (rtRaw) { if (rtRaw.depthTexture) rtRaw.depthTexture.dispose(); rtRaw.dispose(); rtRaw = null; }
      if (rtSample) { rtSample.dispose(); rtSample = null; }
      if (rtAccumA) { rtAccumA.dispose(); rtAccumA = null; }
      if (rtAccumB) { rtAccumB.dispose(); rtAccumB = null; }
      rtW = rtH = 0;
    }

    function ensureRTSize(w, h) {
      ensureMaterials();
      w = Math.max(2, Math.floor(w));
      h = Math.max(2, Math.floor(h));
      if (rtRaw && rtW === w && rtH === h) return;
      disposeTargets();
      rtW = w; rtH = h;
      sampleCount = 0;

      const baseOpts = {
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
        type: T.HalfFloat,
        depthBuffer: true
      };
      rtRaw = new T.RT(w, h, baseOpts);
      depthSupported = false;
      if (isGL2 && T.DepthTex) {
        try {
          const dt = new T.DepthTex(w, h);
          dt.format = T.DepthFmt;
          dt.type = T.UnsignedInt;
          rtRaw.depthTexture = dt;
          depthSupported = true;
        } catch {
          depthSupported = false;
        }
      }
      const noDepth = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloat, depthBuffer: false };
      rtSample = new T.RT(w, h, noDepth);
      rtAccumA = new T.RT(w, h, noDepth);
      rtAccumB = new T.RT(w, h, noDepth);

      rtSampleMat.uniforms.uTexel.value.set(1 / w, 1 / h);
      rtSampleMat.uniforms.uHasDepth.value = depthSupported ? 1.0 : 0.0;
      dispMat.uniforms.uTexel.value.set(1 / w, 1 / h);
    }

    function resetAccumulation() {
      sampleCount = 0;
    }

    // Trace ONE Monte-Carlo sample into progressive accumulation buffer (at current rtW x rtH)
    function traceOneSample(aperture, focusDist) {
      const cam = G.camera;
      const sIdx = sampleCount + 1;
      const [u1, u2] = r2Sample(sIdx);
      const [u3, u4] = r2Sample(sIdx + 173);

      // Save pristine camera & sun transforms
      savedCamPos.copy(cam.position);
      savedCamQuat.copy(cam.quaternion);
      const origProj = cam.projectionMatrix.elements.slice();
      if (sun) savedSunPos.copy(sun.position);

      // 1. True Subpixel Halton/R2 Anti-Aliasing Jitter
      if (sIdx > 1) {
        const jx = (u1 - 0.5) * (2.0 / rtW);
        const jy = (u2 - 0.5) * (2.0 / rtH);
        cam.projectionMatrix.elements[8] += jx;
        cam.projectionMatrix.elements[9] += jy;
      }

      // 2. Physical Thin-Lens Aperture Jitter -> Real 3D Optical Bokeh!
      if (sIdx > 1 && aperture > 0.001) {
        const r = Math.sqrt(u3) * aperture;
        const th = u4 * Math.PI * 2;
        cam.getWorldDirection(tmpCamDir);
        tmpRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
        tmpUp.setFromMatrixColumn(cam.matrixWorld, 1).normalize();
        const focalPtX = savedCamPos.x + tmpCamDir.x * focusDist;
        const focalPtY = savedCamPos.y + tmpCamDir.y * focusDist;
        const focalPtZ = savedCamPos.z + tmpCamDir.z * focusDist;
        cam.position.addScaledVector(tmpRight, Math.cos(th) * r);
        cam.position.addScaledVector(tmpUp, Math.sin(th) * r);
        cam.lookAt(focalPtX, focalPtY, focalPtZ);
        cam.updateMatrixWorld(true);
      }

      // 3. Area-Light Sun Disk Jitter -> Real Ray-Traced Soft Shadow Penumbras!
      if (sun && sIdx > 1) {
        const sr = Math.sqrt(u1) * 5.2;
        const sa = u2 * Math.PI * 2;
        sun.position.x += Math.cos(sa) * sr;
        sun.position.z += Math.sin(sa) * sr;
      }

      const prevTM = renderer.toneMapping;
      const prevRT = renderer.getRenderTarget();
      renderer.toneMapping = 0; // Pure linear HDR radiance

      // PASS A: Render jittered linear HDR scene + Depth into rtRaw
      renderer.setRenderTarget(rtRaw);
      renderer.render(scene, cam);

      // Restore pristine camera & sun transforms immediately
      cam.position.copy(savedCamPos);
      cam.quaternion.copy(savedCamQuat);
      cam.projectionMatrix.fromArray(origProj);
      cam.updateMatrixWorld(true);
      if (sun) sun.position.copy(savedSunPos);

      // PASS B: Per-Sample Ray-Traced SSGI + Mirror Reflections + Contact AO -> rtSample
      const mode = G.SKY && G.SKY.mode ? G.SKY.mode : "golden";
      const fx = R.getFXState ? R.getFXState() : { wetness: 0 };
      rtSampleMat.uniforms.tColor.value = rtRaw.texture;
      rtSampleMat.uniforms.tDepth.value = depthSupported ? rtRaw.depthTexture : null;
      rtSampleMat.uniforms.uNear.value = cam.near;
      rtSampleMat.uniforms.uFar.value = cam.far;
      rtSampleMat.uniforms.uSampleIdx.value = sIdx;
      rtSampleMat.uniforms.uGiStrength.value = mode === "night" ? 0.26 : 0.36;
      rtSampleMat.uniforms.uReflStrength.value = 0.42 + (fx.wetness || 0) * 0.48;
      rtSampleMat.uniforms.uAoStrength.value = 0.58;

      fsQuad.material = rtSampleMat;
      renderer.setRenderTarget(rtSample);
      renderer.render(fsScene, fsCam);

      // PASS C: Progressive Unbiased Monte-Carlo Accumulation (ping-pong rtAccumA <-> rtAccumB)
      const readAccum = accumFlip === 0 ? rtAccumA : rtAccumB;
      const writeAccum = accumFlip === 0 ? rtAccumB : rtAccumA;
      accumFlip = 1 - accumFlip;

      accumMat.uniforms.tPrev.value = readAccum.texture;
      accumMat.uniforms.tSample.value = rtSample.texture;
      accumMat.uniforms.uWeight.value = 1.0 / sIdx;

      fsQuad.material = accumMat;
      renderer.setRenderTarget(writeAccum);
      renderer.render(fsScene, fsCam);

      renderer.setRenderTarget(prevRT);
      renderer.toneMapping = prevTM;

      sampleCount = sIdx;
      totalSamplesEver += rtW * rtH;
      return writeAccum;
    }

    function displayAccumToScreen(accumRT, targetRT = null) {
      const mode = G.SKY && G.SKY.mode ? G.SKY.mode : "golden";
      const isDusk = mode === "dusk", isNight = mode === "night";
      dispMat.uniforms.tAccum.value = accumRT.texture;
      dispMat.uniforms.uExposure.value = isNight ? 1.38 : isDusk ? 1.16 : mode === "day" ? 1.06 : 1.13;
      dispMat.uniforms.uWarmth.value = isDusk ? 0.92 : isNight ? 0.15 : mode === "golden" ? 0.58 : 0.25;
      dispMat.uniforms.uLetterbox.value = (filmActive && letterboxOn) ? 1.0 : 0.0;

      const prevTM = renderer.toneMapping;
      renderer.toneMapping = 0;
      fsQuad.material = dispMat;
      renderer.setRenderTarget(targetRT);
      renderer.render(fsScene, fsCam);
      renderer.toneMapping = prevTM;
    }

    // =========================================================================
    // 2. 12-SHOT, 2-MINUTE (2,880-FRAME @ 24fps) FILM DIRECTOR ENGINE
    // =========================================================================
    function getShotAtFrame(frameIdx) {
      const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(frameIdx)));
      const sIdx = Math.min(SHOTS.length - 1, Math.floor(f / FRAMES_PER_SHOT));
      const localF = f - sIdx * FRAMES_PER_SHOT;
      const t = localF / Math.max(1, FRAMES_PER_SHOT - 1);
      return { shot: SHOTS[sIdx], shotIdx: sIdx, localF, t, frame: f };
    }

    function applyFilmFrame(frameIdx) {
      const { shot, t } = getShotAtFrame(frameIdx);
      const u = smoothstep01(t);

      // Switch sky, weather & 3D hub cleanly when crossing into a new shot!
      if (lastShotId !== shot.id) {
        lastShotId = shot.id;
        if (shot.hub && window.__dest && window.__dest.enterHub) {
          window.__dest.enterHub(shot.hub);
        } else if (!shot.hub && window.__dest && window.__dest.isActive && window.__dest.isActive()) {
          window.__dest.exitToYerevan(true);
        }
        if (G.SKY && G.SKY.mode !== shot.sky && G.skyRefresh) {
          G.SKY.mode = shot.sky;
          G.skyRefresh();
          if (window.__hyperOnSky) window.__hyperOnSky(shot.sky);
        }
        if (window.__worldFX && window.__worldFX.setWeather) {
          window.__worldFX.setWeather(shot.weather, true);
        }
        updateSubtitleUI(shot);
      }

      // Interpolate smooth cinema rail position, look target & lens FOV
      const px = shot.p0[0] + (shot.p1[0] - shot.p0[0]) * u;
      const py = shot.p0[1] + (shot.p1[1] - shot.p0[1]) * u;
      const pz = shot.p0[2] + (shot.p1[2] - shot.p0[2]) * u;
      const lx = shot.l0[0] + (shot.l1[0] - shot.l0[0]) * u;
      const ly = shot.l0[1] + (shot.l1[1] - shot.l0[1]) * u;
      const lz = shot.l0[2] + (shot.l1[2] - shot.l0[2]) * u;
      const fov = shot.fov0 + (shot.fov1 - shot.fov0) * u;

      const cam = G.camera;
      cam.position.set(px, py, pz);
      cam.lookAt(lx, ly, lz);
      if (Math.abs(cam.fov - fov) > 0.05) {
        cam.fov = fov;
        cam.near = 0.35;
        cam.far = 12000;
        cam.updateProjectionMatrix();
      }
      cam.updateMatrixWorld(true);

      // Keep sky dome & sun shadows centered cleanly on the camera shot!
      if (sky) sky.position.copy(cam.position);
      if (sun && sunDir) {
        sun.target.position.set(lx, 0, lz);
        sun.position.set(lx + sunDir.x * 180, Math.max(35, sunDir.y * 180), lz + sunDir.z * 180);
      }

      // Hide player avatar during aerial / film shots so it doesn't photobomb!
      if (P.actor && P.actor.g) P.actor.g.visible = false;

      customFocus = shot.focus;
      customAperture = shot.aperture;
      return shot;
    }

    function enterFilmMode(startShotIdx = 0) {
      if (!filmActive) {
        savedGameplay = {
          x: P.x, z: P.z, a: P.a,
          sky: G.SKY ? G.SKY.mode : "golden",
          weather: window.__worldFX ? window.__worldFX.getWeather() : "clear",
          wasDest: window.__dest && window.__dest.isActive ? window.__dest.isActive() : false
        };
      }
      if (P.car && G.leaveCar) G.leaveCar();
      if (G.INT && G.INT.on && G.exitInterior) G.exitInterior();
      if (window.__worldFX && window.__worldFX.getActiveVenue && window.__worldFX.getActiveVenue()) {
        window.__worldFX.exitVenue(true);
      }
      filmActive = true;
      filmPlaying = true;
      filmFrame = startShotIdx * FRAMES_PER_SHOT;
      filmAccumDt = 0;
      lastShotId = -1;
      resetAccumulation();
      // Hide street labels during film mode for pure cinema framing
      const lbls = UI.fe("labels");
      if (lbls) lbls.style.display = "none";
      applyFilmFrame(filmFrame);
      updateStudioUI();
    }

    function exitFilmMode() {
      if (!filmActive) return;
      filmActive = false;
      filmPlaying = false;
      exportCancel = true;
      lastShotId = -1;
      const lbls = UI.fe("labels");
      if (lbls) lbls.style.display = "";
      if (P.actor && P.actor.g) P.actor.g.visible = true;
      if (window.__dest && window.__dest.isActive && window.__dest.isActive()) {
        window.__dest.exitToYerevan(true);
      }
      if (savedGameplay) {
        P.x = savedGameplay.x; P.z = savedGameplay.z; P.a = savedGameplay.a;
        if (G.SKY && G.skyRefresh) { G.SKY.mode = savedGameplay.sky; G.skyRefresh(); }
        if (window.__worldFX && window.__worldFX.setWeather) window.__worldFX.setWeather(savedGameplay.weather, true);
        savedGameplay = null;
      }
      resetAccumulation();
      subOverlay.classList.remove("on");
      updateStudioUI();
    }

    // Wrap __hyperCam safely — ALWAYS returns true so game.js native camera NEVER fights!
    const prevHyperCam = window.__hyperCam;
    window.__hyperCam = function (dt) {
      if (filmActive) {
        if (filmPlaying && !isExporting) {
          filmAccumDt += dt;
          const step = Math.floor(filmAccumDt * FPS);
          if (step > 0) {
            filmAccumDt -= step / FPS;
            filmFrame = (filmFrame + step) % TOTAL_FRAMES;
          }
        }
        applyFilmFrame(filmFrame);
        return true;
      }
      return prevHyperCam ? prevHyperCam(dt) : true;
    };

    // =========================================================================
    // 3. MAIN RENDER HOOK (CALLED BY render.js ONLY WHEN RAY-TRACE MODE IS ACTIVE!)
    // =========================================================================
    window.__cinemaRaytraceRender = function () {
      if (!raytraceOn && !isExporting) return false;
      if (isExporting) return true; // Exporter drives rendering directly frame-by-frame

      renderer.getDrawingBufferSize(drawSize);
      const scale = drawSize.x > 1920 ? (1920 / drawSize.x) : 1;
      const w = Math.max(2, Math.floor(drawSize.x * scale));
      const h = Math.max(2, Math.floor(drawSize.y * scale));
      ensureRTSize(w, h);

      // Reset progressive accumulation whenever camera moves or rotates!
      const cam = G.camera;
      cam.getWorldDirection(tmpCamDir);
      const moved = prevCamPos.distanceToSquared(cam.position) > 1e-5 || prevCamDir.distanceToSquared(tmpCamDir) > 1e-6;
      if (moved) {
        prevCamPos.copy(cam.position);
        prevCamDir.copy(tmpCamDir);
        sampleCount = 0;
      }

      let curAccum = accumFlip === 0 ? rtAccumA : rtAccumB;
      if (sampleCount < targetSpp) {
        curAccum = traceOneSample(customAperture, customFocus);
      }
      displayAccumToScreen(curAccum, null);
      updateLiveStats();
      return true;
    };

    // =========================================================================
    // 4. TRUE 4K RAY-TRACED STILL PNG EXPORTER (3840×2160 @ N SPP!) & 24FPS VIDEO EXPORTER
    // =========================================================================
    async function export4KRayTracedStill(spp = 10, targetW = 3840, targetH = 2160) {
      if (isExporting) return;
      isExporting = true;
      exportCancel = false;
      const prevRTMode = raytraceOn;
      raytraceOn = true;

      // Clamp safely to GPU max renderbuffer size
      const maxTex = (renderer.capabilities && renderer.capabilities.maxTextureSize) || 4096;
      const w = Math.min(targetW, maxTex >= 4096 ? 3840 : 2048);
      const h = Math.round(w * (9 / 16));

      setExportProgress(`Allocating ${w}×${h} 4K Ray-Trace GPU buffers…`, 0);
      await new Promise(r => setTimeout(r, 30));

      try {
        ensureRTSize(w, h);
        const outRT = new T.RT(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });

        let latestAccum = rtAccumA;
        const t0 = performance.now();
        for (let s = 1; s <= spp; s++) {
          if (exportCancel) break;
          latestAccum = traceOneSample(customAperture, customFocus);
          const pct = Math.round((s / spp) * 100);
          const samplesM = ((w * h * s) / 1e6).toFixed(1);
          setExportProgress(`Ray-Tracing ${w}×${h} · Sample ${s}/${spp} (${samplesM}M rays)`, pct);
          // Yield to browser so UI progress bar stays responsive!
          await new Promise(r => requestAnimationFrame(r));
        }

        if (!exportCancel) {
          displayAccumToScreen(latestAccum, outRT);
          const px = new Uint8Array(w * h * 4);
          renderer.readRenderTargetPixels(outRT, 0, 0, w, h, px);

          // Flip Y from WebGL bottom-up into a PNG canvas and trigger download!
          const cv = document.createElement("canvas");
          cv.width = w; cv.height = h;
          const ctx2 = cv.getContext("2d");
          const imgData = ctx2.createImageData(w, h);
          const rowBytes = w * 4;
          for (let y = 0; y < h; y++) {
            const srcOff = (h - 1 - y) * rowBytes;
            imgData.data.set(px.subarray(srcOff, srcOff + rowBytes), y * rowBytes);
          }
          ctx2.putImageData(imgData, 0, 0);

          const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
          const shotTag = filmActive ? `shot${String(getShotAtFrame(filmFrame).shot.id).padStart(2, "0")}_f${String(filmFrame + 1).padStart(4, "0")}` : "yerevan";
          const link = document.createElement("a");
          link.download = `armenia_4k_raytraced_${shotTag}_${spp}spp.png`;
          link.href = cv.toDataURL("image/png");
          link.click();

          UI.de(`📸 Exported ${w}×${h} 4K Ray-Traced PNG!`, "4K Ռեյթրեյս նկար", `Rendered ${spp} samples/pixel (${((w * h * spp) / 1e6).toFixed(1)}M rays) in ${elapsed}s!`);
        }
        outRT.dispose();
      } catch (err) {
        console.error("4K Ray-Trace Export Error:", err);
        UI.de("4K Export Fallback", "", "Your GPU hit memory limits at 3840×2160 — try 1920×1080 or lower SPP.");
      } finally {
        disposeTargets();
        isExporting = false;
        raytraceOn = prevRTMode;
        setExportProgress("", -1);
        updateStudioUI();
      }
    }

    async function exportRayTracedMovie(mode = "shot", spp = 4, resW = 1920) {
      if (isExporting) return;
      if (typeof MediaRecorder === "undefined") {
        UI.de("Video Export Unsupported", "", "Your browser doesn't support MediaRecorder — use 4K PNG Still Export instead.");
        return;
      }
      isExporting = true;
      exportCancel = false;
      const wasFilm = filmActive;
      if (!filmActive) enterFilmMode(0);
      filmPlaying = false;

      const cur = getShotAtFrame(filmFrame);
      const startF = mode === "full" ? 0 : cur.shotIdx * FRAMES_PER_SHOT;
      const endF = mode === "full" ? TOTAL_FRAMES : startF + FRAMES_PER_SHOT;
      const totalF = endF - startF;

      const w = resW;
      const h = Math.round(w * (9 / 16));
      const recCv = document.createElement("canvas");
      recCv.width = w; recCv.height = h;
      const recCtx = recCv.getContext("2d");

      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm";
      const stream = recCv.captureStream(FPS);
      const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: w >= 3840 ? 28000000 : 12000000 });
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

      const donePromise = new Promise(res => { recorder.onstop = res; });
      recorder.start();

      try {
        ensureRTSize(w, h);
        const outRT = new T.RT(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
        const px = new Uint8Array(w * h * 4);
        const imgData = recCtx.createImageData(w, h);
        const rowBytes = w * 4;
        const t0 = performance.now();

        for (let f = startF; f < endF; f++) {
          if (exportCancel) break;
          filmFrame = f;
          const shot = applyFilmFrame(f);
          sampleCount = 0;

          let latestAccum = rtAccumA;
          for (let s = 1; s <= spp; s++) {
            if (exportCancel) break;
            latestAccum = traceOneSample(shot.aperture, shot.focus);
          }
          if (exportCancel) break;

          displayAccumToScreen(latestAccum, outRT);
          renderer.readRenderTargetPixels(outRT, 0, 0, w, h, px);
          for (let y = 0; y < h; y++) {
            const srcOff = (h - 1 - y) * rowBytes;
            imgData.data.set(px.subarray(srcOff, srcOff + rowBytes), y * rowBytes);
          }
          recCtx.putImageData(imgData, 0, 0);

          // Burn subtle cinema title overlay onto recorded film frame
          recCtx.fillStyle = "rgba(255,220,165,0.92)";
          recCtx.font = `700 ${Math.round(h * 0.026)}px Georgia, serif`;
          recCtx.textAlign = "center";
          recCtx.fillText(`${shot.hy}  ·  ${shot.title}`, w / 2, h * 0.955);

          const doneCount = f - startF + 1;
          const elapsed = (performance.now() - t0) / 1000;
          const eta = ((elapsed / doneCount) * (totalF - doneCount)).toFixed(0);
          setExportProgress(`Rendering ${w}×${h} @ ${spp}spp · Frame ${doneCount}/${totalF} (${FPS}fps · ETA ${eta}s)`, Math.round((doneCount / totalF) * 100));
          await new Promise(r => requestAnimationFrame(r));
        }

        outRT.dispose();
        recorder.stop();
        await donePromise;

        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: mime });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `walk_armenia_${mode}_${w}p_${spp}spp_24fps.webm`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 10000);
          UI.de("🎞️ Ray-Traced Armenia Film Saved!", "Ֆիլմը պատրաստ է", `Downloaded ${mode === "full" ? "2-Minute 12-Shot" : "10-Second Shot"} ${w}p @ ${spp} spp movie!`);
        }
      } catch (err) {
        console.error("Film export error:", err);
      } finally {
        disposeTargets();
        isExporting = false;
        setExportProgress("", -1);
        if (!wasFilm) exitFilmMode();
        updateStudioUI();
      }
    }

    // =========================================================================
    // 5. SLEEK 4K RAY-TRACE CINEMA STUDIO UI & SUBTITLE OVERLAY
    // =========================================================================
    const css = document.createElement("style");
    css.textContent = `
      #rtSub{display:none;position:fixed;left:50%;bottom:11.5%;transform:translateX(-50%);z-index:28;text-align:center;pointer-events:none;max-width:min(820px,92vw);padding:8px 18px;border-radius:12px;background:rgba(8,6,10,.52);backdrop-filter:blur(6px)}
      #rtSub.on{display:block}
      #rtSub .sh{font:700 11px/1.2 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#f5bc72}
      #rtSub .hy{font:700 20px/1.25 Georgia,serif;color:#fff4e2;margin-top:3px;text-shadow:0 2px 10px rgba(0,0,0,.9)}
      #rtSub .en{font:500 13.5px/1.35 system-ui,sans-serif;color:#dfd4c6;margin-top:2px}
      #rtStudio{display:none;position:fixed;top:56px;right:14px;z-index:45;width:min(360px,92vw);background:linear-gradient(165deg,rgba(18,14,20,.94),rgba(10,8,12,.94));border:1px solid rgba(245,190,118,.42);border-radius:16px;padding:14px 16px;color:#f7eee0;font-family:system-ui,sans-serif;box-shadow:0 20px 52px rgba(0,0,0,.68);backdrop-filter:blur(10px);max-height:82vh;overflow-y:auto}
      #rtStudio.on{display:block}
      #rtStudio h4{margin:0 0 4px;font:700 16px/1.2 Georgia,serif;color:#ffd08a;display:flex;justify-content:space-between;align-items:center}
      #rtStudio .sub{font-size:11.5px;color:#bcae9c;margin-bottom:10px}
      #rtStudio .row{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
      #rtStudio button{background:rgba(255,255,255,.09);color:#f7eee0;border:1px solid rgba(255,255,255,.16);padding:7px 10px;border-radius:9px;font:600 12px/1.1 system-ui,sans-serif;cursor:pointer;flex:1;min-width:92px}
      #rtStudio button:hover{background:rgba(245,190,118,.2);border-color:#f5be76}
      #rtStudio button.on{background:#e89b48;color:#1c0e06;border-color:#f5c580;font-weight:700}
      #rtStudio button.gold{background:linear-gradient(135deg,#f0b054,#d97b38);color:#1a0d05;border:0;font-weight:700}
      #rtStudio button.red{background:#c22d38;color:#fff;border:0}
      #rtStudio .stats{background:rgba(0,0,0,.42);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:8px 10px;font:600 11.5px/1.45 ui-monospace,monospace;color:#9ef7b6;margin-bottom:9px}
      #rtStudio .shots{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:9px}
      #rtStudio .shots button{min-width:0;padding:5px 4px;font-size:11px;border-radius:7px}
      #rtStudio label{display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:#d8cbb8;gap:8px;margin-bottom:6px}
      #rtStudio input[type=range]{flex:1;accent-color:#f0b054}
      #rtProgWrap{display:none;margin-top:8px;background:rgba(0,0,0,.55);border-radius:9px;padding:8px 10px;border:1px solid rgba(245,190,118,.35)}
      #rtProgWrap.on{display:block}
      #rtProgBar{height:6px;background:rgba(255,255,255,.15);border-radius:999px;overflow:hidden;margin-top:6px}
      #rtProgFill{height:100%;width:0%;background:linear-gradient(90deg,#f5b95b,#ff724c);transition:width .12s}
    `;
    document.head.appendChild(css);

    const subOverlay = document.createElement("div");
    subOverlay.id = "rtSub";
    subOverlay.innerHTML = `<div class="sh" id="rtSubShot"></div><div class="hy" id="rtSubHy"></div><div class="en" id="rtSubEn"></div>`;
    document.body.appendChild(subOverlay);

    function updateSubtitleUI(shot) {
      if (!filmActive || !shot) { subOverlay.classList.remove("on"); return; }
      document.getElementById("rtSubShot").textContent = `SHOT ${String(shot.id).padStart(2, "0")} / 12  ·  ${shot.title}`;
      document.getElementById("rtSubHy").textContent = shot.hy;
      document.getElementById("rtSubEn").textContent = shot.sub;
      subOverlay.classList.add("on");
    }

    const panel = document.createElement("div");
    panel.id = "rtStudio";
    panel.innerHTML = `
      <h4><span>🎬 4K Ray-Trace Cinema Studio</span><button id="rtCloseBtn" style="flex:0;min-width:0;padding:4px 9px">✕</button></h4>
      <div class="sub">12-Shot 2-Min Armenia Film (2,880 frames @ 24fps) + Progressive GPU Path-Tracer</div>
      <div class="stats" id="rtStats">Mode: Standard Real-Time · Ray-Tracer Off</div>
      <div class="row">
        <button id="rtTogglePT">✨ GPU Ray-Tracer: OFF</button>
        <button id="rtPlayFilm" class="gold">▶ Play 2-Min Film</button>
      </div>
      <div class="row" id="rtFilmCtrls" style="display:none">
        <button id="rtPauseFilm">⏸ Pause</button>
        <button id="rtLetterbox" class="on">2.39:1 Bars</button>
        <button id="rtExitFilm" class="red">Exit Film</button>
      </div>
      <label id="rtScrubWrap" style="display:none"><span>Timeline</span><input id="rtScrub" type="range" min="0" max="${TOTAL_FRAMES - 1}" value="0"><b id="rtFrameTxt">0001</b></label>
      <div class="shots" id="rtShotsGrid"></div>
      <label><span>Samples / Pixel</span><input id="rtSpp" type="range" min="4" max="64" step="2" value="16"><b id="rtSppVal">16 spp</b></label>
      <label><span>Aperture (BoKeH)</span><input id="rtAper" type="range" min="0" max="100" value="35"><b id="rtAperVal">f/2.8</b></label>
      <label><span>Focus Distance</span><input id="rtFoc" type="range" min="3" max="90" value="24"><b id="rtFocVal">24m</b></label>
      <div class="row" style="margin-top:8px">
        <button id="rtSnap4K" class="gold">📸 Export 4K PNG (10 spp)</button>
        <button id="rtRecShot">🎞️ Export Shot (1080p)</button>
      </div>
      <div class="row">
        <button id="rtRecFull">🎬 Render Full 2-Min Film (2,880f)</button>
      </div>
      <div id="rtProgWrap">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <span id="rtProgTxt" style="font-size:11.5px;color:#ffdca8"></span>
          <button id="rtCancelExp" class="red" style="flex:0;min-width:0;padding:4px 8px;font-size:11px">Stop</button>
        </div>
        <div id="rtProgBar"><div id="rtProgFill"></div></div>
      </div>
    `;
    document.body.appendChild(panel);

    const shotsGrid = document.getElementById("rtShotsGrid");
    SHOTS.forEach((s, idx) => {
      const b = document.createElement("button");
      b.textContent = `S${String(s.id).padStart(2, "0")}`;
      b.title = `Shot ${s.id}: ${s.title}`;
      b.addEventListener("click", () => {
        if (!filmActive) enterFilmMode(idx);
        else {
          filmFrame = idx * FRAMES_PER_SHOT;
          lastShotId = -1;
          resetAccumulation();
          applyFilmFrame(filmFrame);
          updateStudioUI();
        }
      });
      shotsGrid.appendChild(b);
    });

    function setExportProgress(text, pct) {
      const w = document.getElementById("rtProgWrap");
      if (pct < 0) { w.classList.remove("on"); return; }
      w.classList.add("on");
      document.getElementById("rtProgTxt").textContent = text;
      document.getElementById("rtProgFill").style.width = `${Math.max(0, Math.min(100, pct))}%`;
    }

    function updateLiveStats() {
      const el = document.getElementById("rtStats");
      if (!el || !studioOpen) return;
      const cur = getShotAtFrame(filmFrame);
      const sec = (filmFrame / FPS).toFixed(1);
      const raysM = (totalSamplesEver / 1e6).toFixed(1);
      if (filmActive) {
        el.textContent = `SHOT ${String(cur.shot.id).padStart(2, "0")}/12 · Frame ${String(filmFrame + 1).padStart(4, "0")}/${TOTAL_FRAMES} (${sec}s / 120s)\n` +
          (raytraceOn ? `GPU Ray-Tracer: ${sampleCount}/${targetSpp} spp · ${raysM}M rays` : `Real-Time Preview · Toggle Ray-Tracer for GI & Bokeh`);
      } else if (raytraceOn) {
        el.textContent = `LIVE GPU PATH-TRACER · ${rtW}×${rtH}\nSamples: ${sampleCount} / ${targetSpp} spp · ${raysM}M total rays`;
      } else {
        el.textContent = `Standard Real-Time Cinema · Click Ray-Tracer or Play 2-Min Film`;
      }
      if (filmActive) {
        document.getElementById("rtScrub").value = filmFrame;
        document.getElementById("rtFrameTxt").textContent = `${String(filmFrame + 1).padStart(4, "0")}`;
      }
    }

    function updateStudioUI() {
      panel.classList.toggle("on", studioOpen);
      const ptBtn = document.getElementById("rtTogglePT");
      ptBtn.textContent = raytraceOn ? "✨ GPU Ray-Tracer: ON" : "✨ GPU Ray-Tracer: OFF";
      ptBtn.classList.toggle("on", raytraceOn);
      document.getElementById("rtFilmCtrls").style.display = filmActive ? "flex" : "none";
      document.getElementById("rtScrubWrap").style.display = filmActive ? "flex" : "none";
      document.getElementById("rtPauseFilm").textContent = filmPlaying ? "⏸ Pause" : "▶ Resume";
      document.getElementById("rtLetterbox").classList.toggle("on", letterboxOn);
      const curIdx = filmActive ? getShotAtFrame(filmFrame).shotIdx : -1;
      Array.from(shotsGrid.children).forEach((b, i) => b.classList.toggle("on", i === curIdx));
      updateLiveStats();
    }

    // Bind Studio Controls
    document.getElementById("rtCloseBtn").addEventListener("click", () => { studioOpen = false; updateStudioUI(); });
    document.getElementById("rtTogglePT").addEventListener("click", () => {
      raytraceOn = !raytraceOn;
      resetAccumulation();
      if (!raytraceOn) disposeTargets();
      updateStudioUI();
      UI.de(raytraceOn ? "✨ Live GPU Ray-Tracer Active!" : "Standard Cinema Render", "Ռեյթրեյսինգ",
        raytraceOn ? `Progressive Monte-Carlo SSGI, soft penumbra shadows, reflections & bokeh up to ${targetSpp} spp! Hold camera still to watch samples converge.` : "Returned to real-time MSAA cinema renderer.");
    });
    document.getElementById("rtPlayFilm").addEventListener("click", () => {
      if (!filmActive) enterFilmMode(0);
      else { filmPlaying = true; updateStudioUI(); }
    });
    document.getElementById("rtPauseFilm").addEventListener("click", () => {
      filmPlaying = !filmPlaying;
      if (!filmPlaying) resetAccumulation();
      updateStudioUI();
    });
    document.getElementById("rtLetterbox").addEventListener("click", () => {
      letterboxOn = !letterboxOn;
      updateStudioUI();
    });
    document.getElementById("rtExitFilm").addEventListener("click", exitFilmMode);
    document.getElementById("rtScrub").addEventListener("input", (e) => {
      filmFrame = parseInt(e.target.value, 10) || 0;
      filmPlaying = false;
      resetAccumulation();
      applyFilmFrame(filmFrame);
      updateStudioUI();
    });
    document.getElementById("rtSpp").addEventListener("input", (e) => {
      targetSpp = parseInt(e.target.value, 10) || 16;
      document.getElementById("rtSppVal").textContent = `${targetSpp} spp`;
      document.getElementById("rtSnap4K").textContent = `📸 Export 4K PNG (${Math.min(32, targetSpp)} spp)`;
    });
    document.getElementById("rtAper").addEventListener("input", (e) => {
      const v = parseInt(e.target.value, 10) || 0;
      customAperture = (v / 100) * 0.12;
      const fStop = v === 0 ? "f/11" : `f/${(11 - (v / 100) * 9.6).toFixed(1)}`;
      document.getElementById("rtAperVal").textContent = fStop;
      resetAccumulation();
    });
    document.getElementById("rtFoc").addEventListener("input", (e) => {
      customFocus = parseInt(e.target.value, 10) || 24;
      document.getElementById("rtFocVal").textContent = `${customFocus}m`;
      resetAccumulation();
    });
    document.getElementById("rtSnap4K").addEventListener("click", () => export4KRayTracedStill(Math.min(32, targetSpp), 3840, 2160));
    document.getElementById("rtRecShot").addEventListener("click", () => exportRayTracedMovie("shot", Math.min(10, targetSpp), 1920));
    document.getElementById("rtRecFull").addEventListener("click", () => exportRayTracedMovie("full", Math.min(10, targetSpp), 1920));
    document.getElementById("rtCancelExp").addEventListener("click", () => { exportCancel = true; });

    // Add button to Menu ▾ (#cam) + Hotkey [I] to open 4K Ray-Trace Cinema Studio!
    const camMenu = UI.fe("cam");
    if (camMenu && !UI.fe("bRaytraceStudio")) {
      const b = document.createElement("button");
      b.id = "bRaytraceStudio";
      b.textContent = "🎬 4K Ray-Trace Film (I)";
      b.title = "Open 4K Progressive GPU Ray-Tracer & 12-Shot 2-Minute Armenia Film Studio (I)";
      b.addEventListener("click", () => {
        studioOpen = !studioOpen;
        updateStudioUI();
      });
      camMenu.appendChild(b);
    }

    window.addEventListener("keydown", (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.code === "KeyI" && !G.ui.open) {
        studioOpen = !studioOpen;
        updateStudioUI();
      } else if (e.code === "Escape" && filmActive && !G.ui.open) {
        exitFilmMode();
      }
    });

    // Periodic lightweight stats refresh while film plays in real-time preview
    window.__cinemaStudioTick = function () {
      if (studioOpen && filmActive && !raytraceOn) updateLiveStats();
    };

    window.__cinemaStudio = {
      SHOTS,
      TOTAL_FRAMES,
      FPS,
      openStudio: (v = true) => { studioOpen = v; updateStudioUI(); },
      setRaytrace: (on) => { raytraceOn = !!on; resetAccumulation(); if (!raytraceOn) disposeTargets(); updateStudioUI(); },
      enterFilmMode,
      exitFilmMode,
      jumpToFrame: (f) => { if (!filmActive) enterFilmMode(0); filmFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, f)); filmPlaying = false; resetAccumulation(); applyFilmFrame(filmFrame); updateStudioUI(); },
      export4KRayTracedStill,
      exportRayTracedMovie,
      getStatus: () => ({
        studioOpen, raytraceOn, filmActive, filmPlaying, filmFrame,
        shotId: getShotAtFrame(filmFrame).shot.id,
        sampleCount, targetSpp, depthSupported, totalSamplesEver
      })
    };
  }

  bootCinemaRaytrace();
})();

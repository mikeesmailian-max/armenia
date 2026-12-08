import * as THREE from 'three';
import { MapControls } from './lib/jsm/controls/MapControls.js';
import { GLTFLoader } from './lib/jsm/loaders/GLTFLoader.js';
import * as SU from './lib/jsm/utils/SkeletonUtils.js';

const $ = id => document.getElementById(id);
const R = (a, b) => a + (b - a) * Math.random();
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- projection (same as Walk Armenia) ----------
const UA = .32261480016214966, OM = 512 * Math.pow(2, 17.5);
const lm = (lon, lat) => { const r = Math.sin(lat * Math.PI / 180); return [(lon + 180) / 360 * OM, (.5 - Math.log((1 + r) / (1 - r)) / (4 * Math.PI)) * OM]; };
const U0 = lm(44.5115, 40.1825);
const P = (lon, lat) => { const a = lm(lon, lat); return [(a[0] - U0[0]) * UA, (a[1] - U0[1]) * UA]; };

// ---------- loading progress ----------
let loaded = 0, total = 1;
const prog = () => { $('bar').firstChild.style.width = (100 * loaded / total).toFixed(0) + '%'; };
const track = p => { total++; prog(); return p.finally(() => { loaded++; prog(); }); };

// ---------- renderer / scene ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const HAZE = new THREE.Color(0xa9bccb);
scene.background = HAZE;
scene.fog = new THREE.Fog(HAZE, 1e5, 2e6);
const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 3e7);
const controls = new MapControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.09;
controls.zoomToCursor = true; controls.screenSpacePanning = false;
controls.minDistance = 24; controls.maxDistance = 4.5e6;
controls.zoomSpeed = 1.4;

// Sun from the south-east, matching the shadows baked into the satellite photo
const SUN = new THREE.Vector3(0.62, 0.62, 0.48).normalize();
const sun = new THREE.DirectionalLight(0xfff1dc, 3.0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);
scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x6b6150, 1.1));
const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.42, depthWrite: false }));
shadowPlane.receiveShadow = true; shadowPlane.renderOrder = 5; shadowPlane.position.y = 0.02;
scene.add(shadowPlane);

const tl = new THREE.TextureLoader();
const tex = url => track(new Promise(res => tl.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); res(t); }, undefined, () => res(null))));

// ---------- satellite ground pyramid ----------
const layers = [];
function addLayer(files, order, maxH, detail) {
  const L = { meshes: [], maxH }; layers.push(L);
  for (const f of files) tex('tiles/' + f.n).then(t => {
    if (!t) return;
    const m = new THREE.MeshBasicMaterial({ map: t, depthWrite: false, fog: true });
    if (detail) addDetail(m);
    const me = new THREE.Mesh(new THREE.PlaneGeometry(f.w, f.h).rotateX(-Math.PI / 2), m);
    me.position.set(f.x, 0, f.z); me.renderOrder = order; me.frustumCulled = true;
    L.meshes.push(me); scene.add(me);
  });
}
let detailTex = null;
function addDetail(m) {
  // fine paving grain close to the camera so street level isn't blurry
  m.onBeforeCompile = s => {
    s.uniforms.dMap = { value: detailTex };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D dMap;varying vec3 vWP;').replace('#include <map_fragment>', `#include <map_fragment>
      float dd=distance(vWP,cameraPosition);
      float g=texture2D(dMap,vWP.xz*.29).g*.6+texture2D(dMap,vWP.zx*.071+.3).g*.4;
      diffuseColor.rgb*=mix(.86+.28*g,1.,smoothstep(10.,90.,dd));`);
  };
}
function buildGround() {
  const hw = [
    { id: 2, z: 13.5, c: 2, r: 2, ll: [44.5115, 40.1825], o: 4, h: 6e4 },
    { id: 1, z: 11.5, c: 1, r: 1, ll: [44.5115, 40.1825], o: 3, h: 1.5e5 },
    { id: 'B', z: 10.5, c: 2, r: 2, ll: [44.5115, 40.1825], o: 2, h: 4e5 },
    { id: 'A', z: 9.2, c: 4, r: 4, ll: [45, 40.07], o: 1, h: 1e9 },
    { id: 'R', z: 6.3, c: 2, r: 2, ll: [45, 40.07], o: 0, h: 1e9 },
    { id: 'W', z: 4.2, c: 2, r: 2, ll: [45, 40.07], o: -1, h: 1e9 }];
  for (const t of hw) {
    const r = Math.pow(2, 17.5 - t.z), a = 1280 * r * UA, n = 720 * r * UA, c = P(t.ll[0], t.ll[1]), fs = [];
    for (let s = 0; s < t.r; s++) for (let o = 0; o < t.c; o++) fs.push({ n: `L${t.id}_${o}_${s}.jpg`, w: a, h: n, x: c[0] + (o - t.c / 2 + .5) * a, z: c[1] + (s - t.r / 2 + .5) * n });
    addLayer(fs, t.o, t.h);
  }
  const Rs = 5120 * UA, Ps = 2880 * UA, fs3 = [];
  for (let e = 0; e < 4; e++) for (let t = 0; t < 3; t++) fs3.push({ n: `L3_${t}_${e}.jpg`, w: Rs, h: Ps, x: (t - 1) * Rs, z: (e - 1.5) * Ps });
  addLayer(fs3, 5, 2e4);
  const gm = 1280 * UA, vm = 720 * UA, fs4 = [];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 5; i++) fs4.push({ n: `L4_${i}_${j}.jpg`, w: gm, h: vm, x: (i - 2) * gm, z: (j - 3.5) * vm });
  addLayer(fs4, 6, 5000, true);
}

// ---------- city data: walkways, roads, places ----------
let DATA = null;
const walks = [], roads = [];
const GRID = 40, wGrid = new Map(), rGrid = new Map();
const key = (x, z) => Math.floor(x / GRID) + ',' + Math.floor(z / GRID);
function poly(pts) { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, cum, len: cum[cum.length - 1] }; }
function offset(pts, d) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    out.push([pts[i][0] - dz * d, pts[i][1] + dx * d]);
  }
  return out;
}
function index(grid, p, i) {
  for (let k = 0; k < p.pts.length; k++) { const kk = key(p.pts[k][0], p.pts[k][1]); if (!grid.has(kk)) grid.set(kk, new Set()); grid.get(kk).add(i); }
}
function near(grid, list, x, z, r) {
  const out = new Set();
  for (let i = Math.floor((x - r) / GRID); i <= Math.floor((x + r) / GRID); i++) for (let j = Math.floor((z - r) / GRID); j <= Math.floor((z + r) / GRID); j++) { const s = grid.get(i + ',' + j); if (s) s.forEach(v => out.add(v)); }
  return [...out].map(i => list[i]);
}
function at(p, s) {
  s = clamp(s, 0, p.len); let i = 1; while (i < p.cum.length - 1 && p.cum[i] < s) i++;
  const a = p.pts[i - 1], b = p.pts[i], seg = (p.cum[i] - p.cum[i - 1]) || 1, t = (s - p.cum[i - 1]) / seg;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1])];
}
const NAVE = [[301, -335], [288, -188], [280, -66], [252, 273]]; // Northern Avenue axis
function buildNet() {
  for (const p of DATA.paths) if (p.length > 1) { const q = poly(p); if (q.len > 4) { q.id = walks.length; walks.push(q); index(wGrid, q, q.id); } }
  for (const [c, h, p] of DATA.roads) {
    if (p.length < 2) continue;
    for (const s of [-1, 1]) { const q = poly(offset(p, s * (h + 1.8))); if (q.len > 4) { q.id = walks.length; walks.push(q); index(wGrid, q, q.id); } }
    if (c !== 'service') { const q = poly(p); if (q.len > 8) { q.id = roads.length; q.h = h; q.cls = c; roads.push(q); index(rGrid, q, q.id); } }
  }
  for (let k = -2; k <= 2; k++) { const q = poly(NAVE.map(([x, z]) => [x + k * 4, z])); q.id = walks.length; q.ave = 1; walks.push(q); index(wGrid, q, q.id); }
}

// ---------- people ----------
const gltfL = new GLTFLoader();
const loadGLB = name => track(new Promise((res, rej) => {
  const sc = document.createElement('script'); sc.src = 'models/' + name + '.js';
  sc.onload = () => { try { const s = atob(window.MDL[name]); window.MDL[name] = null; const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); gltfL.parse(u.buffer, '', res, rej); } catch (e) { rej(e); } };
  sc.onerror = () => rej(new Error('model ' + name)); document.head.appendChild(sc);
}));
const BMAP = { Spine02: 'Spine', Spine01: 'Spine1', Spine: 'Spine2', neck: 'Neck' };
function retarget(src, tgt, clips) {
  const sb = {}; src.scene.traverse(o => { if (o.isBone) sb[o.name.replace(/^mixamorig:?/, '')] = o; });
  const tbones = []; tgt.traverse(o => { if (o.isBone) tbones.push(o); });
  const sn = b => BMAP[b.name] || b.name;
  src.scene.updateMatrixWorld(true); tgt.updateMatrixWorld(true);
  const sRestQ = {}, sRestP = {}; for (const k in sb) { sRestQ[k] = sb[k].getWorldQuaternion(new THREE.Quaternion()); sRestP[k] = sb[k].getWorldPosition(new THREE.Vector3()); }
  const tRestQ = new Map(), tRestP = new Map(), tLocQ = new Map(), C = new Map();
  tgt.traverse(o => { tRestQ.set(o, o.getWorldQuaternion(new THREE.Quaternion())); tRestP.set(o, o.getWorldPosition(new THREE.Vector3())); tLocQ.set(o, o.quaternion.clone()); });
  const mapped = tbones.filter(b => sb[sn(b)]);
  for (const b of mapped) {
    const n = sn(b), ch = b.children.find(c => c.isBone && sb[sn(c)]), q = new THREE.Quaternion();
    if (ch && !/^(Hips|Spine\d?|Neck|Head|\w+Shoulder)$/.test(n)) {
      const td = tRestP.get(ch).clone().sub(tRestP.get(b)), sd = sRestP[sn(ch)].clone().sub(sRestP[n]);
      if (td.lengthSq() > 1e-10 && sd.lengthSq() > 1e-10) q.setFromUnitVectors(td.normalize(), sd.normalize());
    } else if (C.has(b.parent)) q.copy(C.get(b.parent));
    C.set(b, q);
  }
  const hipsT = mapped.find(b => sn(b) === 'Hips');
  let minY = 1e9; for (const k in sRestP) minY = Math.min(minY, sRestP[k].y);
  let tMinY = 1e9; for (const b of tbones) tMinY = Math.min(tMinY, tRestP.get(b).y);
  const hScale = (tRestP.get(hipsT).y - tMinY) / ((sRestP.Hips.y - minY) || 1);
  const mixer = new THREE.AnimationMixer(src.scene), out = {};
  for (const name of clips) {
    const clip = src.animations.find(a => a.name === name); if (!clip) continue;
    mixer.stopAllAction(); mixer.clipAction(clip).play();
    const FPS = 30, N = Math.max(2, Math.ceil(clip.duration * FPS) + 1), times = new Float32Array(N);
    const qv = new Map(mapped.map(b => [b, new Float32Array(N * 4)])), pv = new Float32Array(N * 3);
    let x0 = null;
    for (let f = 0; f < N; f++) {
      const t = Math.min(clip.duration - 1e-4, f / FPS); times[f] = f / FPS;
      mixer.setTime(t); src.scene.updateMatrixWorld(true);
      const W = new Map();
      tgt.traverse(o => {
        const pw = o.parent ? (W.get(o.parent) || tRestQ.get(o.parent)) : new THREE.Quaternion();
        let w;
        if (qv.has(o)) {
          const n = sn(o);
          w = sb[n].getWorldQuaternion(new THREE.Quaternion()).multiply(sRestQ[n].clone().invert()).multiply(C.get(o)).multiply(tRestQ.get(o));
          const l = pw.clone().invert().multiply(w); qv.get(o).set([l.x, l.y, l.z, l.w], f * 4);
        } else w = pw.clone().multiply(tLocQ.get(o));
        W.set(o, w);
      });
      const hp = sb.Hips.getWorldPosition(new THREE.Vector3());
      const p = tRestP.get(hipsT).clone(); p.y += (hp.y - sRestP.Hips.y) * hScale;
      hipsT.parent.worldToLocal(p); pv.set([p.x, p.y, p.z], f * 3);
    }
    const tracks = [new THREE.VectorKeyframeTrack(hipsT.name + '.position', times, pv)];
    for (const [b, v] of qv) tracks.push(new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', times, v));
    out[name] = new THREE.AnimationClip(name, clip.duration, tracks);
  }
  return out;
}

const FIRST_M = ['Aram', 'Armen', 'Davit', 'Gor', 'Hayk', 'Karen', 'Levon', 'Narek', 'Samvel', 'Tigran', 'Vahe', 'Ashot', 'Gagik', 'Arsen', 'Edgar', 'Ruben', 'Vardan', 'Artur'];
const FIRST_F = ['Anahit', 'Ani', 'Armine', 'Gayane', 'Lilit', 'Mariam', 'Nare', 'Sona', 'Tatev', 'Zara', 'Lusine', 'Hasmik', 'Ruzanna', 'Siranush', 'Astghik', 'Nune'];
const CAT = { r: 'restaurant', c: 'café', f: 'snack bar', b: 'bar', k: 'bakery', m: 'grocery', sh: 'shop', cl: 'clothes shop', ph: 'pharmacy', bk: 'bank', bo: 'bookshop', fl: 'flower shop', be: 'salon', el: 'phone shop', cu: 'gallery', park: 'park', metro: 'metro', bus: 'bus stop', ho: 'hotel', hookah: 'hookah lounge', club: 'club' };
const ERRAND96 = ['to queue for bread', 'to the market for vegetables', 'to fetch water from the courtyard tap', 'to sell cigarettes on the corner', 'home before the power cuts out', 'to the bus stop', 'to see a cousin about a job'];
const TALK = ['Chatting about family', 'Arguing about football', 'Catching up with a neighbour', 'Haggling over a price', 'Discussing the news', 'Sharing a joke'];
const TALK96 = ['Talking about the electricity schedule', 'Trading news from relatives in Russia', 'Haggling over a price', 'Discussing the elections', 'Arguing about who is next in line'];

let models = {}, CL = {}, people = [], me = null;
const tmpV = new THREE.Vector3();
function fitModel(root, h) {
  const box = new THREE.Box3().setFromObject(root); const s = h / (box.max.y - box.min.y);
  root.scale.setScalar(s); root.updateMatrixWorld(true);
  return s;
}
function makePerson(kind, isMe) {
  const g = models[kind];
  const root = SU.clone(g.scene); const holder = new THREE.Group(); holder.add(root);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material = o.material.clone(); o.material.envMapIntensity = .6; if (!isMe) shirtShader(o.material, kind); } });
  const s = g.userData.baseScale * (isMe ? 1 : R(.94, 1.06)); root.scale.setScalar(s);
  const mixer = new THREE.AnimationMixer(root);
  const acts = {}; for (const k in CL[kind]) acts[k] = mixer.clipAction(CL[kind][k]);
  scene.add(holder);
  const p = { holder, root, mixer, acts, kind, cur: null, isMe, x: 0, z: 0, yaw: 0, mats: [] };
  root.traverse(o => { if (o.isMesh) p.mats.push(o.material); });
  p.shirtNow = pick(SHIRT_NOW); p.shirt96 = pick(SHIRT_96);
  return p;
}
const SHIRT_NOW = [0xf2f0ea, 0xf2f0ea, 0x161616, 0x161616, 0x8c8f93, 0x1d2a44, 0xc9b79a, 0x7a1a1a, 0x55603a, 0x9cb8d6, 0xc9a23a, 0x3b3f8f, 0xe8e2d0];
const SHIRT_96 = [0x5a5650, 0x3e3a35, 0x2b2f3a, 0x4f3a2a, 0x1c1c1c, 0x5b4b3a, 0x6b6e66, 0x4a2a28, 0x8a8170, 0x2f3d2e];
function shirtShader(m, kind) {
  const u = { value: new THREE.Color(0xffffff) }; m.userData.shirt = u;
  const test = kind === 'am' ? 'smoothstep(.45,.7,sat)*step(c.r*2.2,c.b)*step(c.g*1.4,c.b)' : 'smoothstep(.35,.6,sat)*step(c.r*2.,c.g)*step(c.b*1.15,c.g)';
  const ref = kind === 'am' ? '.075' : '.06';
  m.onBeforeCompile = sh => {
    sh.uniforms.uShirt = u;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uShirt;').replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c=diffuseColor.rgb; float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)); float sat=(mx-mn)/(mx+1e-4);
        float w=${test}; float l=dot(c,vec3(.2126,.7152,.0722))/${ref};
        diffuseColor.rgb=mix(c,uShirt*clamp(l,.25,1.6),w); }`);
  };
  m.customProgramCacheKey = () => 'shirt' + kind;
}
function play(p, name, ts = 1) {
  const a = p.acts[name] || p.acts.idle; if (!a) return;
  a.timeScale = ts;
  if (p.cur === a) return;
  a.reset().play(); a.time = Math.random() * a.getClip().duration;
  if (p.cur) p.cur.crossFadeTo(a, .35, false); p.cur = a;
}

// ---------- cars ----------
const carMats = {};
function paint(hex) { return carMats[hex] || (carMats[hex] = new THREE.MeshPhysicalMaterial({ color: hex, metalness: .55, roughness: .32, clearcoat: 1, clearcoatRoughness: .08 })); }
const glass = new THREE.MeshPhysicalMaterial({ color: 0x0b0f14, metalness: .9, roughness: .05 });
const tyre = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: .9 });
const chrome = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 1, roughness: .2 });
const lampF = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x666655, roughness: .2 });
const lampR = new THREE.MeshStandardMaterial({ color: 0x9a1010, emissive: 0x330000, roughness: .3 });
function ext(profile, width, bevel) {
  const s = new THREE.Shape(); s.moveTo(profile[0][0], profile[0][1]); for (const p of profile.slice(1)) s.lineTo(p[0], p[1]);
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(width - bevel * 2) / 2); return g;
}
const CAR = {
  // side profiles, x along length (front at +x), y up, metres
  sedan: { L: 4.8, W: 1.85, body: [[-2.4, .32], [2.4, .32], [2.42, .62], [2.15, .82], [.95, .9], [-1.9, .9], [-2.42, .8]], cab: [[1.05, .86], [.2, 1.43], [-1.15, 1.43], [-1.9, .9]], wb: 1.45, r: .34 },
  suv: { L: 4.75, W: 1.95, body: [[-2.37, .38], [2.37, .38], [2.4, .8], [2.05, 1.02], [-2.37, 1.05]], cab: [[1.3, 1.0], [.6, 1.68], [-2.2, 1.68], [-2.32, 1.02]], wb: 1.45, r: .38 },
  hatch: { L: 4.1, W: 1.78, body: [[-2.0, .3], [2.05, .3], [2.07, .64], [1.75, .82], [-2.0, .85]], cab: [[.95, .8], [.05, 1.42], [-1.75, 1.42], [-2.0, .85]], wb: 1.3, r: .31 },
  lada: { L: 4.1, W: 1.62, body: [[-2.05, .3], [2.05, .3], [2.05, .78], [-2.05, .78]], cab: [[.85, .76], [.45, 1.38], [-1.25, 1.38], [-1.55, .76]], wb: 1.24, r: .3, box: 1 },
  volga: { L: 4.75, W: 1.8, body: [[-2.37, .32], [2.37, .32], [2.37, .8], [-2.37, .8]], cab: [[.9, .78], [.45, 1.42], [-1.3, 1.42], [-1.75, .78]], wb: 1.45, r: .33, box: 1 },
  raf: { L: 4.9, W: 1.95, body: [[-2.45, .32], [2.45, .32], [2.45, .95], [2.2, 1.95], [-2.45, 1.95]], cab: [[2.25, 1.15], [2.2, 1.82], [-2.3, 1.82], [-2.3, 1.15]], wb: 1.45, r: .33, box: 1 }
};
const geoCache = {};
function carGeo(k) {
  if (geoCache[k]) return geoCache[k];
  const c = CAR[k], bev = c.box ? .03 : .09;
  const body = ext(c.body, c.W, bev), cab = ext(c.cab, c.W - .14, c.box ? .02 : .07);
  const wheel = new THREE.CylinderGeometry(c.r, c.r, .24, 18).rotateX(Math.PI / 2);
  const lamp = new THREE.BoxGeometry(.06, .12, c.box ? .36 : .42);
  return geoCache[k] = { body, cab, wheel, lamp };
}
function makeCar(k, col) {
  const c = CAR[k], g = carGeo(k), car = new THREE.Group(), inner = new THREE.Group(); car.add(inner);
  const b = new THREE.Mesh(g.body, paint(col)); b.castShadow = true; inner.add(b);
  const cab = new THREE.Mesh(g.cab, k === 'raf' ? glass : glass); cab.castShadow = true; inner.add(cab);
  if (k !== 'raf') { const roof = new THREE.Mesh(g.cab, paint(col)); roof.scale.set(.86, 1.015, .9); roof.position.x = -.05; roof.castShadow = true; inner.add(roof); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Mesh(g.wheel, tyre); w.position.set(sx * c.wb, c.r, sz * (c.W / 2 - .12)); inner.add(w); }
  for (const sz of [-1, 1]) { const f = new THREE.Mesh(g.lamp, lampF); f.position.set(c.L / 2 - .01, .62, sz * (c.W / 2 - .3)); inner.add(f); const r = new THREE.Mesh(g.lamp, lampR); r.position.set(-c.L / 2 + .01, .7, sz * (c.W / 2 - .3)); inner.add(r); }
  if (c.box) { const bump = new THREE.Mesh(new THREE.BoxGeometry(.08, .1, c.W - .1), chrome); bump.position.set(c.L / 2 + .02, .38, 0); inner.add(bump); const b2 = bump.clone(); b2.position.x = -c.L / 2 - .02; inner.add(b2); }
  inner.rotation.y = -Math.PI / 2; // front now faces +z
  scene.add(car); return car;
}
const FLEET = {
  now: { kinds: ['sedan', 'sedan', 'suv', 'suv', 'hatch', 'sedan', 'lada'], cols: [0xf2f2f2, 0xf2f2f2, 0x111111, 0x111111, 0x8d9399, 0xc0c4c8, 0x23364f, 0x6a0f12, 0xffffff, 0x2a2a2a] , n: 46 },
  y96: { kinds: ['lada', 'lada', 'lada', 'volga', 'volga', 'raf'], cols: [0xe9e4d6, 0xb8b2a0, 0x7a1d17, 0x2c4a6b, 0x3d5a3a, 0xd9c48f, 0x5b5f61, 0x9a6b3c], n: 16 }
};
let cars = [];

// ---------- state ----------
let era = 'now', follow = null, selected = null, ready = false, intro = null;
const target = () => controls.target;
const camH = () => camera.position.y;

function spawnCars() {
  for (const c of cars) scene.remove(c.obj);
  cars = [];
  const F = FLEET[era];
  for (let i = 0; i < F.n; i++) { const k = pick(F.kinds); cars.push({ obj: makeCar(k, pick(F.cols)), k, road: null, s: 0, dir: 1, v: R(7, 12) }); }
}
function placeCar(c, cx, cz, r) {
  const cand = near(rGrid, roads, cx + R(-r, r), cz + R(-r, r), 60).filter(q => q.len > 20);
  if (!cand.length) { c.road = null; c.obj.visible = false; return; }
  c.road = pick(cand); c.dir = Math.random() < .5 ? 1 : -1; c.s = R(0, c.road.len); c.v = R(7, 12) * (era === 'y96' ? .85 : 1); c.obj.visible = true;
}
function stepCar(c, dt, cx, cz, r) {
  if (!c.road) { placeCar(c, cx, cz, r); return; }
  // keep distance to the car ahead in the same lane
  let lim = c.v;
  for (const o of cars) if (o !== c && o.road === c.road && o.dir === c.dir) { const d = (o.s - c.s) * c.dir; if (d > 0 && d < 9) lim = Math.min(lim, Math.max(0, (d - 5.5) * 2)); }
  c.cv = (c.cv ?? lim) + (lim - (c.cv ?? lim)) * Math.min(1, dt * 2);
  c.s += c.dir * c.cv * dt;
  if (c.s < 0 || c.s > c.road.len) {
    const end = c.s > c.road.len ? c.road.pts[c.road.pts.length - 1] : c.road.pts[0];
    const nx = near(rGrid, roads, end[0], end[1], 12).filter(q => q !== c.road).map(q => {
      const a = q.pts[0], b = q.pts[q.pts.length - 1];
      return Math.hypot(a[0] - end[0], a[1] - end[1]) < 10 ? [q, 1, 0] : Math.hypot(b[0] - end[0], b[1] - end[1]) < 10 ? [q, -1, q.len] : null;
    }).filter(Boolean);
    if (nx.length) { const [q, d, s] = pick(nx); c.road = q; c.dir = d; c.s = s; } else { placeCar(c, cx, cz, r); return; }
  }
  const [x, z, a] = at(c.road, c.s), yaw = c.dir > 0 ? a : a + Math.PI;
  const off = Math.max(1.6, c.road.h * .45);
  // right-hand traffic: shift to the right of travel
  c.obj.position.set(x - Math.cos(yaw) * off, 0, z + Math.sin(yaw) * off);
  c.obj.rotation.y = yaw;
  if (Math.hypot(x - cx, z - cz) > r * 1.4) placeCar(c, cx, cz, r);
}

// ---------- people behaviour ----------
function nearestPoi(x, z, cats) {
  let best = null, bd = 1e9;
  for (const q of DATA.poi) { if (cats && !cats.includes(q[1])) continue; const d = Math.hypot(q[2] - x, q[3] - z); if (d < bd && d > 25) { bd = d; best = q; } }
  return best;
}
function assign(p, cx, cz, r) {
  const y96 = era === 'y96';
  const roll = Math.random();
  p.name = pick(p.kind === 'af' ? FIRST_F : FIRST_M);
  p.age = Math.round(R(18, 74));
  // pick a walkway near the camera
  const cand = near(wGrid, walks, cx + R(-r, r), cz + R(-r, r), 50);
  if (!cand.length) { p.holder.visible = false; p.mode = 'off'; return; }
  const w = pick(cand); p.walk = w; p.s = R(0, w.len); p.dir = Math.random() < .5 ? 1 : -1;
  p.holder.visible = true;
  if (roll < (y96 ? .26 : .18)) { p.mode = 'talk'; p.what = pick(y96 ? TALK96 : TALK); p.v = 0; }
  else if (roll < .22 && !y96) { p.mode = 'wait'; p.what = pick(['Waiting for a friend', 'Waiting for the bus', 'Taking a break in the sun']); p.v = 0; }
  else if (roll < .24) { p.mode = 'run'; p.v = R(2.6, 3.4); p.what = y96 ? 'Running to catch the marshrutka' : 'Out for a run'; }
  else {
    p.mode = 'walk'; p.v = R(1.1, 1.55) * (p.age > 62 ? .75 : 1);
    if (y96) p.what = 'Walking ' + pick(ERRAND96);
    else { const [x, z] = at(w, p.s), q = nearestPoi(x, z); p.what = q ? `Walking to ${q[0]} (${CAT[q[1]] || 'shop'})` : 'Out for a walk'; }
  }
  const [x, z, a] = at(w, p.s); p.x = x; p.z = z; p.yaw = p.dir > 0 ? a : a + Math.PI;
  if (p.mode === 'talk' || p.mode === 'wait') p.yaw += R(-1.2, 1.2);
  for (const m of p.mats) if (m.userData.shirt) m.userData.shirt.value.set(y96 ? p.shirt96 : p.shirtNow);
}
function stepPerson(p, dt, cx, cz, r) {
  if (p.mode === 'off') return;
  if (p.mode === 'walk' || p.mode === 'run') {
    p.s += p.dir * p.v * dt;
    if (p.s < 0 || p.s > p.walk.len) {
      const end = p.s > p.walk.len ? p.walk.pts[p.walk.pts.length - 1] : p.walk.pts[0];
      const nx = near(wGrid, walks, end[0], end[1], 8).filter(q => q !== p.walk).map(q => {
        const a = q.pts[0], b = q.pts[q.pts.length - 1];
        return Math.hypot(a[0] - end[0], a[1] - end[1]) < 6 ? [q, 1, 0] : Math.hypot(b[0] - end[0], b[1] - end[1]) < 6 ? [q, -1, q.len] : null;
      }).filter(Boolean);
      if (nx.length) { const [q, d, s] = pick(nx); p.walk = q; p.dir = d; p.s = s; } else { p.dir *= -1; p.s = clamp(p.s, 0, p.walk.len); }
    }
    const [x, z, a] = at(p.walk, p.s); p.x = x; p.z = z;
    const ty = p.dir > 0 ? a : a + Math.PI; let d = ty - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * Math.min(1, dt * 6);
    play(p, p.mode === 'run' ? 'run' : 'walk', p.mode === 'run' ? p.v / 3.2 : p.v / 1.3);
  } else if (p.mode === 'talk') {
    p.tt = (p.tt || 0) - dt;
    if (p.tt <= 0) { p.tt = R(2, 6); play(p, pick(['agree', 'headShake', 'idle', 'idle', 'agree'])); }
  } else play(p, 'idle');
  p.holder.position.set(p.x, 0, p.z); p.holder.rotation.y = p.yaw;
  if (!p.isMe && Math.hypot(p.x - cx, p.z - cz) > r * 1.35 && p !== follow) assign(p, cx, cz, r);
}
function stepMe(dt) {
  const w = me.walk; me.s += me.dir * 1.3 * dt;
  if (me.s > w.len || me.s < 0) { me.dir *= -1; me.s = clamp(me.s, 0, w.len); }
  const [x, z, a] = at(w, me.s); me.x = x; me.z = z;
  const ty = me.dir > 0 ? a : a + Math.PI; let d = ty - me.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); me.yaw += d * Math.min(1, dt * 4);
  play(me, 'walk', 1);
  me.holder.position.set(x, 0, z); me.holder.rotation.y = me.yaw;
}

// ---------- labels ----------
const PLACES = [['Yerevan', 'Երևան', 44.5126, 40.1772, 9e3, 6e5], ['Gyumri', 'Գյումրի', 43.8453, 40.7894, 3e4, 4e6], ['Vanadzor', 'Վանաձոր', 44.4889, 40.8128, 3e4, 4e6], ['Dilijan', 'Դիլիջան', 44.8636, 40.7417, 3e4, 4e6], ['Lake Sevan', 'Սևանա լիճ', 44.9533, 40.5639, 2e4, 4e6], ['Garni', 'Գառնի', 44.7306, 40.1125, 3e4, 1e6], ['Khor Virap', 'Խոր Վիրապ', 44.5761, 39.8783, 3e4, 1e6], ['Mount Ararat', 'Մասիս', 44.2983, 39.7019, 3e4, 4e6], ['Mount Aragats', 'Արագած', 44.1944, 40.5236, 3e4, 4e6], ['Tatev', 'Տաթև', 46.25, 39.3794, 3e4, 4e6], ['Goris', 'Գորիս', 46.3403, 39.5111, 6e4, 4e6], ['Kapan', 'Կապան', 46.4058, 39.2075, 6e4, 4e6], ['Tbilisi', '', 44.8271, 41.7151, 1.5e5, 8e6], ['Armenia', 'Հայաստան', 45, 40.15, 6e5, 2e7]];
const SPOTS = [['Republic Square', 44.5126, 40.1777], ['Northern Avenue', 44.5143, 40.1808], ['Opera', 44.5146, 40.1863], ['Cascade', 44.5156, 40.1885], ['Swan Lake', 44.5191, 40.1852], ['Vernissage', 44.5180, 40.1770], ['Blue Mosque', 44.5068, 40.1786], ['Saryan Street', 44.5090, 40.1846], ['Abovyan Street', 44.5191, 40.1820]];
const labels = $('labels'), lblEls = [];
function mkLabel(html, cls) { const e = document.createElement('div'); e.className = 'lb ' + cls; e.innerHTML = html; labels.appendChild(e); return e; }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
const proj = new THREE.Vector3();
function place(el, x, y, z, show) {
  if (!show) { el.style.display = 'none'; return; }
  proj.set(x, y, z).project(camera);
  if (proj.z > 1 || Math.abs(proj.x) > 1.1 || Math.abs(proj.y) > 1.1) { el.style.display = 'none'; return; }
  el.style.display = 'block'; el.style.left = ((proj.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - proj.y) / 2 * innerHeight) + 'px';
}
let meLbl, selLbl;
function initLabels() {
  for (const p of PLACES) { const [x, z] = P(p[2], p[3]); lblEls.push({ el: mkLabel(esc(p[0]) + (p[1] ? `<i>${esc(p[1])}</i>` : ''), 'place'), x, z, min: p[4], max: p[5] }); }
  for (const s of SPOTS) { const [x, z] = P(s[1], s[2]); lblEls.push({ el: mkLabel(esc(s[0]), 'place'), x, z, min: 250, max: 4000 }); }
  meLbl = mkLabel('You', 'me'); selLbl = mkLabel('', 'sel');
  const sel = $('jump');
  for (const s of SPOTS) { const o = document.createElement('option'); o.value = s[0]; o.textContent = s[0]; sel.appendChild(o); }
  for (const s of ['Armenia', 'Lake Sevan', 'Mount Ararat', 'Garni']) { const o = document.createElement('option'); o.value = s; o.textContent = s + ' (from above)'; sel.appendChild(o); }
}

// ---------- camera moves ----------
function flyTo(x, z, h, dur = 2.4, tilt = 0.75, done) {
  const from = { t: target().clone(), c: camera.position.clone() };
  const az = Math.atan2(camera.position.x - target().x, camera.position.z - target().z) || 0;
  const to = new THREE.Vector3(x, 0, z), cto = new THREE.Vector3(x + Math.sin(az) * h * Math.tan(tilt), h, z + Math.cos(az) * h * Math.tan(tilt));
  intro = { from, to, cto, t: 0, dur, done, peak: Math.max(from.c.y, h, from.t.distanceTo(to) * 0.9) };
}
function stepFly(dt) {
  const f = intro; f.t = Math.min(1, f.t + dt / f.dur);
  const e = f.t < .5 ? 4 * f.t ** 3 : 1 - (-2 * f.t + 2) ** 3 / 2;
  target().lerpVectors(f.from.t, f.to, e);
  camera.position.lerpVectors(f.from.c, f.cto, e);
  // log-height interpolation feels like a real zoom
  const h0 = Math.log(f.from.c.y), h1 = Math.log(f.cto.y), hp = Math.log(f.peak);
  const hy = Math.exp((1 - e) * (1 - e) * h0 + 2 * (1 - e) * e * hp + e * e * h1);
  const k = hy / Math.max(1, camera.position.y); camera.position.sub(target()).multiplyScalar(k).add(target()); camera.position.y = hy;
  if (f.t >= 1) { intro = null; f.done && f.done(); }
}

// ---------- UI ----------
function setEra(e) {
  era = e; document.body.classList.toggle('y96', e === 'y96');
  $('e96').setAttribute('aria-pressed', e === 'y96'); $('eNow').setAttribute('aria-pressed', e === 'now');
  if (!ready) return;
  spawnCars();
  const cx = target().x, cz = target().z, r = radius();
  for (const p of people) assign(p, cx, cz, r);
  if (selected) showCard(selected);
}
$('e96').onclick = () => setEra('y96'); $('eNow').onclick = () => setEra('now');
function zoomBy(f) { const t = target(); camera.position.sub(t).multiplyScalar(f).add(t); camera.position.y = Math.max(22, camera.position.y); }
$('zin').onclick = () => zoomBy(.5); $('zout').onclick = () => zoomBy(2);
$('zme').onclick = () => { if (me) { selected = me; showCard(me); startFollow(me); } };
$('jump').onchange = e => {
  const v = e.target.value; e.target.value = ''; if (!v) return;
  const s = SPOTS.find(q => q[0] === v); stopFollow();
  if (s) { const [x, z] = P(s[1], s[2]); flyTo(x, z, 90, 3); return; }
  const p = PLACES.find(q => q[0] === v); if (p) { const [x, z] = P(p[2], p[3]); flyTo(x, z, v === 'Armenia' ? 5.5e5 : 6e4, 3, .3); }
};
function showCard(p) {
  $('card').classList.add('on');
  $('cn').textContent = p.isMe ? 'You' : `${p.name}, ${p.age}`;
  $('cm').textContent = p.isMe ? 'Northern Avenue' : (era === 'y96' ? 'Yerevan, 1996' : 'Yerevan, today');
  $('cw').textContent = p.isMe ? 'Walking down Northern Avenue' : p.what;
  $('cf').classList.toggle('on', follow === p); $('cf').textContent = follow === p ? 'Following' : 'Follow';
}
function startFollow(p) {
  follow = p; showCard(p);
  if (camH() > 60) flyTo(p.x, p.z, 34, 2.2, .9);
}
function stopFollow() { follow = null; if (selected) showCard(selected); }
$('cf').onclick = () => follow === selected ? stopFollow() : startFollow(selected);
$('cx').onclick = () => { selected = null; follow = null; $('card').classList.remove('on'); };
let down = null;
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; if (intro && intro.skippable) { intro = null; } });
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !ready) return;
  let best = null, bd = 34;
  for (const p of [...people, me]) {
    if (!p || !p.holder.visible) continue;
    proj.set(p.x, 1, p.z).project(camera); if (proj.z > 1) continue;
    const d = Math.hypot((proj.x + 1) / 2 * innerWidth - e.clientX, (1 - proj.y) / 2 * innerHeight - e.clientY);
    if (d < bd) { bd = d; best = p; }
  }
  if (best) { selected = best; showCard(best); }
});
controls.addEventListener('start', () => { if (intro) intro = null; $('hint').style.opacity = 0; });

function clock() {
  const d = new Date(Date.now() + 4 * 3600e3);
  const t = d.getUTCHours().toString().padStart(2, '0') + ':' + d.getUTCMinutes().toString().padStart(2, '0');
  $('clock').textContent = (era === 'y96' ? 'Yerevan · 1996 · ' : 'Yerevan · live · ') + t;
}
setInterval(clock, 5000);

// film grain for 1996
const gc = $('grain'), gx = gc.getContext('2d');
function grain() {
  gc.width = 256; gc.height = 256; gc.style.width = '100%'; gc.style.height = '100%';
  const im = gx.createImageData(256, 256);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  gx.putImageData(im, 0, 0);
}

// ---------- main loop ----------
const radius = () => clamp(camH() * 2.4, 150, 340);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const clockT = new THREE.Clock();
let gT = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, clockT.getDelta());
  if (intro) stepFly(dt);
  const h = camH();
  // tilt allowance shrinks as you climb, like a map app
  const tilt = h < 120 ? 1.05 : h < 1500 ? 1.05 - (Math.log(h / 120) / Math.log(1500 / 120)) * .45 : h < 6e4 ? .6 - (Math.log(h / 1500) / Math.log(4e1)) * .45 : .15;
  controls.maxPolarAngle = tilt;
  controls.panSpeed = 1;
  if (!intro) {
    if (follow) { const t = target(); const dx = follow.x - t.x, dz = follow.z - t.z, k = Math.min(1, dt * 3); t.x += dx * k; t.z += dz * k; camera.position.x += dx * k; camera.position.z += dz * k; }
    controls.update();
  } else camera.lookAt(target());
  camera.near = Math.max(.3, h / 200); camera.far = Math.max(5e4, h * 60); camera.updateProjectionMatrix();
  scene.fog.near = Math.max(4e3, h * 3); scene.fog.far = Math.max(2e4, h * 25);
  for (const L of layers) for (const m of L.meshes) m.visible = h < L.maxH;
  const cx = target().x, cz = target().z, r = radius();
  const live = ready && h < 900;
  // sun + shadow box follow the view
  const sb = clamp(h * 1.6, 60, 420);
  sun.position.set(cx + SUN.x * 400, SUN.y * 400, cz + SUN.z * 400); sun.target.position.set(cx, 0, cz);
  const sc = sun.shadow.camera; sc.left = -sb; sc.right = sb; sc.top = sb; sc.bottom = -sb; sc.near = 10; sc.far = 1200; sc.updateProjectionMatrix();
  shadowPlane.scale.set(sb * 2.4, 1, sb * 2.4); shadowPlane.position.set(cx, .02, cz); shadowPlane.visible = live;
  if (ready) {
    for (const p of people) { p.holder.visible = live && p.mode !== 'off'; if (live) { stepPerson(p, dt, cx, cz, r); p.mixer.update(dt); } }
    for (const c of cars) { if (live) stepCar(c, dt, cx, cz, r); c.obj.visible = live && !!c.road; }
    if (me) { stepMe(dt); me.mixer.update(dt); me.holder.visible = h < 900; }
    for (const l of lblEls) place(l.el, l.x, 0, l.z, h > l.min && h < l.max);
    if (me) place(meLbl, me.x, 2.3, me.z, h < 3000 && selected !== me);
    if (selected && selected !== me) { selLbl.textContent = selected.name; place(selLbl, selected.x, 2.3, selected.z, h < 600); } else selLbl.style.display = 'none';
    gT += dt; if (era === 'y96' && gT > .08) { gT = 0; gc.style.transform = `translate(${R(-20, 0)}px,${R(-20, 0)}px) scale(1.1)`; }
  }
  renderer.render(scene, camera);
}

// ---------- boot ----------
async function boot() {
  camera.position.set(0, 2.2e6, 1e5); target().set(0, 0, 0); camera.lookAt(0, 0, 0);
  detailTex = await tex('img/pave_c.jpg'); if (detailTex) { detailTex.wrapS = detailTex.wrapT = THREE.RepeatWrapping; detailTex.colorSpace = THREE.NoColorSpace; }
  buildGround();
  const envT = await tex('img/env_day.jpg');
  if (envT) { envT.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(envT).texture; }
  const [dj, am, af, mm, an] = await Promise.all([track(fetch('data.json').then(r => r.json())), loadGLB('am'), loadGLB('af'), loadGLB('me'), loadGLB('anim')]);
  DATA = dj; buildNet();
  $('lmsg').textContent = 'Waking everyone up…';
  await new Promise(r => setTimeout(r, 30));
  models = { am, af, me: mm };
  for (const k in models) {
    const g = models[k]; g.animations = [];
    const box = new THREE.Box3().setFromObject(g.scene); g.userData.baseScale = (k === 'af' ? 1.64 : k === 'me' ? 1.8 : 1.76) / (box.max.y - box.min.y);
    CL[k] = retarget(an, g.scene, ['walk', 'idle', 'agree', 'headShake', 'run']);
  }
  const N = innerWidth < 700 ? 60 : 95;
  for (let i = 0; i < N; i++) people.push(makePerson(Math.random() < .5 ? 'am' : 'af'));
  me = makePerson('me', true); me.walk = walks.find(w => w.ave) || walks[0]; me.s = me.walk.len * .4; me.dir = 1; me.yaw = 0; me.name = 'You';
  initLabels(); grain(); clock();
  ready = true; setEra(era);
  const [sx, sz] = at(me.walk, me.s);
  $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 900);
  camera.position.set(sx, 2.2e6, sz + 2e5); target().set(sx, 0, sz);
  flyTo(sx + 30, sz - 40, 70, 7, .8);
  window.__app = { camera, controls, people, me, cars, flyTo, setEra, P, walks, roads, get intro() { return intro; } };
}
boot().catch(e => { $('lmsg').textContent = 'Something failed to load: ' + e.message; console.error(e); });
frame();

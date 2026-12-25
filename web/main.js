import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { TOTAL, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => {
  const d = new Uint8Array([95, 95, 95, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });

// Custom Canvas2D textures for Indonesian daily life
function makeSignCanvas(lines, bg, fg, border, w = 512, h = 256, sub = null) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lh = sub ? h * 0.28 : h * 0.36;
  const y0 = h * (sub ? 0.36 : 0.5) - ((lines.length - 1) * lh) / 2;
  lines.forEach((t, i) => {
    g.font = `900 ${Math.round(h * 0.25)}px Arial Black, Arial, sans-serif`;
    g.fillText(t, w / 2, y0 + i * lh);
  });
  if (sub) {
    g.font = `bold ${Math.round(h * 0.14)}px Arial, sans-serif`;
    g.fillStyle = border || fg;
    g.fillText(sub, w / 2, h * 0.78);
  }
  return c;
}
function makeWarkopBackdrop() {
  // Fake printed photo of a warkop with duct tape on corners!
  const c = document.createElement('canvas'); c.width = 768; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#3c2b1e'; g.fillRect(0, 0, 768, 512);
  // warm wood slats
  for (let i = 0; i < 12; i++) {
    g.fillStyle = i % 2 ? '#593d28' : '#4d3522';
    g.fillRect(i * 64, 150, 62, 362);
  }
  // awning stripe
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? '#d93d35' : '#f7f3e8';
    g.fillRect(i * 48, 0, 48, 95);
  }
  // glowing fake hanging bulbs
  for (const bx of [160, 384, 608]) {
    g.strokeStyle = '#1d1a16'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(bx, 95); g.lineTo(bx, 175); g.stroke();
    g.fillStyle = '#ffe580'; g.beginPath(); g.arc(bx, 190, 22, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,220,100,0.22)'; g.beginPath(); g.arc(bx, 190, 72, 0, 7); g.fill();
  }
  // banner text
  g.fillStyle = '#ffd166'; g.fillRect(140, 108, 488, 72);
  g.strokeStyle = '#7a2e1d'; g.lineWidth = 6; g.strokeRect(140, 108, 488, 72);
  g.fillStyle = '#7a2e1d'; g.font = '900 44px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('WARKOP 24 JAM', 384, 144);
  // fake shelves & cups
  g.fillStyle = '#7b5535'; g.fillRect(120, 330, 528, 22);
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i % 2 ? '#e76f51' : '#f4f1de';
    g.fillRect(150 + i * 82, 275, 42, 55);
  }
  // white border like a cheap printed poster
  g.strokeStyle = '#f8f9fa'; g.lineWidth = 18; g.strokeRect(9, 9, 750, 494);
  // beige masking tape strips on top corners!
  g.save(); g.translate(45, 32); g.rotate(-0.55); g.fillStyle = 'rgba(235,218,170,0.92)'; g.fillRect(-55, -16, 110, 32); g.restore();
  g.save(); g.translate(723, 32); g.rotate(0.5); g.fillStyle = 'rgba(235,218,170,0.92)'; g.fillRect(-55, -16, 110, 32); g.restore();
  return c;
}
function makePhoneScreen(title, line1, line2, accent = '#25d366') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 896;
  const g = c.getContext('2d');
  g.fillStyle = '#111820'; g.fillRect(0, 0, 512, 896);
  // header bar
  g.fillStyle = accent; g.fillRect(0, 0, 512, 130);
  g.fillStyle = '#ffffff'; g.font = '900 44px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(title, 256, 72);
  // chat bubbles
  g.fillStyle = '#1f2c34'; g.beginPath(); g.roundRect(38, 200, 390, 150, 28); g.fill();
  g.fillStyle = '#f1f5f9'; g.font = 'bold 42px Arial'; g.textAlign = 'left';
  g.fillText(line1, 68, 282);
  if (line2) {
    g.fillStyle = '#005c4b'; g.beginPath(); g.roundRect(84, 410, 390, 150, 28); g.fill();
    g.fillStyle = '#ffffff'; g.fillText(line2, 114, 492);
  }
  // big green call button at bottom
  g.fillStyle = '#25d366'; g.beginPath(); g.arc(256, 740, 74, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 32px Arial Black'; g.textAlign = 'center';
  g.fillText('CALL', 256, 742);
  return c;
}
function makeTileFloor(colA = '#d9e3e8', colB = '#b8c8d4') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 ? colA : colB;
    g.fillRect(x * 64, y * 64, 64, 64);
    g.strokeStyle = 'rgba(40,55,70,0.22)'; g.lineWidth = 2; g.strokeRect(x * 64, y * 64, 64, 64);
  }
  return c;
}
function makeRoadTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#2f323b'; g.fillRect(0, 0, 512, 512);
  const r = P.rng(7);
  for (let i = 0; i < 600; i++) {
    g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
    g.fillRect(r() * 512, r() * 512, 6, 4);
  }
  g.fillStyle = '#f2c94c';
  for (let y = 20; y < 512; y += 128) g.fillRect(244, y, 24, 72);
  return c;
}

const M = {
  plank: texM(P.planks(1), 2, 2),
  plaster: texM(P.plaster(8, 38), 1, 1),
  plasterBlue: texM(P.plaster(12, 205), 1, 1),
  plasterCream: texM(P.plaster(14, 42), 1, 1),
  plasterMint: texM(P.plaster(19, 145), 1, 1),
  bathTile: texM(makeTileFloor('#dff1f7', '#b5dae6'), 3, 3),
  porchTile: texM(makeTileFloor('#d9c8b4', '#bfa891'), 4, 4),
  road: texM(makeRoadTex(), 1, 6),
  stone: texM(P.stone(4), 2, 2),
  wood: toon({ color: '#7a5233' }),
  woodDark: toon({ color: '#4f331e' }),
  sheet: toon({ color: '#4a7ea8' }),
  sheetRed: toon({ color: '#b84b44' }),
  pillow: toon({ color: '#f2efe9' }),
  dark: toon({ color: '#1c2029' }),
  metal: toon({ color: '#8f9aa8' }),
  red: toon({ color: '#d93d35' }),
  yellow: toon({ color: '#ffd166' }),
  green: toon({ color: '#2ecc71' }),
  cup: toon({ color: '#f6f2ea' }),
  lampGlow: new THREE.MeshBasicMaterial({ color: '#ffe899' }),
  lampRed: new THREE.MeshBasicMaterial({ color: '#ff4b4b' }),
  lampOff: new THREE.MeshBasicMaterial({ color: '#3b2e2e' }),
  mirror: new THREE.MeshBasicMaterial({ color: '#9cd6eb' }),
  warkopSign: new THREE.MeshBasicMaterial({ map: P.tex(makeSignCanvas(['WARKOP KOPI'], '#ffd166', '#7a2e1d', '#7a2e1d', 512, 192, 'BUKA 24 JAM')) }),
  gangSign: new THREE.MeshBasicMaterial({ map: P.tex(makeSignCanvas(['GANG RT 04'], '#1b7a4a', '#ffffff', '#ffffff', 512, 160, 'PELAN-PELAN')) }),
  otwSign: new THREE.MeshBasicMaterial({ map: P.tex(makeSignCanvas(['"OTW"'], '#d93d35', '#ffffff', '#ffd166', 512, 192, 'ILUSI NASIONAL')) }),
  fakeWarkop: new THREE.MeshBasicMaterial({ map: P.tex(makeWarkopBackdrop()), side: THREE.DoubleSide }),
  phoneRing: new THREE.MeshBasicMaterial({ map: P.tex(makePhoneScreen('VIDEO CALL', 'DANI', 'Connecting...', '#128c7e')) }),
  phoneChat: new THREE.MeshBasicMaterial({ map: P.tex(makePhoneScreen('DANI', 'Bro, di mana?', 'OTW nih!', '#075e54')) }),
};

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = opts.receive ?? true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#101628', 25, 160);

// Practical local lights per zone
const lampA = new THREE.PointLight('#ffcf78', 3.2, 18); lampA.position.set(1.8, 2.3, -1.6); scene.add(lampA);
const lampB = new THREE.PointLight('#c7f0ff', 3.0, 14); lampB.position.set(40, 2.8, -0.5); scene.add(lampB);
const lampC = new THREE.PointLight('#ff4b4b', 3.8, 16); lampC.position.set(82.5, 4.6, -5.5); scene.add(lampC);
const lampD = new THREE.PointLight('#ffd27d', 4.5, 22); lampD.position.set(0, 3.3, -50); scene.add(lampD);
const lampE = new THREE.PointLight('#ffcb77', 3.2, 18); lampE.position.set(-45, 3.6, -1.5); scene.add(lampE);
const lampF = new THREE.PointLight('#ffe09e', 4.0, 16); lampF.position.set(45, 2.9, -48.5); scene.add(lampF);

// ---------- 6 DISTINCT ZONES ----------
const world = new THREE.Group(); scene.add(world);
const ground = add(new THREE.PlaneGeometry(400, 400), toon({ color: '#1b202b' }), 20, -0.03, -20, world, { cast: false });
ground.rotation.x = -Math.PI / 2;

// === ZONE A: Kamar Tidur Riko (0, 0, 0) ===
const zA = new THREE.Group(); zA.position.set(0, 0, 0); world.add(zA);
add(tbox(10, 0.1, 10, 2), M.plank, 0, -0.05, 0, zA, { cast: false });
add(tbox(10, 4.8, 0.3, 2.5), M.plasterBlue, 0, 2.4, -4.5, zA);
add(tbox(0.3, 4.8, 10, 2.5), M.plasterBlue, -4.8, 2.4, 0, zA);
add(tbox(0.3, 4.8, 10, 2.5), M.plasterBlue, 4.8, 2.4, 0, zA);
// Bed
add(tbox(2.8, 0.55, 3.6, 1.5), M.wood, -1.8, 0.28, -2.0, zA);
add(tbox(2.6, 0.38, 3.4, 1.5), M.sheet, -1.8, 0.7, -2.0, zA);
add(tbox(1.1, 0.22, 0.65, 1), M.pillow, -1.8, 0.98, -3.2, zA);
add(tbox(2.6, 1.2, 0.22, 1.5), M.woodDark, -1.8, 0.85, -3.75, zA);
// Nightstand + glowing lamp
add(tbox(1.0, 0.9, 0.9, 1), M.woodDark, 1.6, 0.45, -3.4, zA);
add(new THREE.CylinderGeometry(0.18, 0.28, 0.45, 12), M.metal, 1.6, 1.12, -3.4, zA);
const aBulb = add(new THREE.ConeGeometry(0.45, 0.55, 16, 1, true), M.lampGlow, 1.6, 1.55, -3.4, zA, { cast: false });
// Wardrobe
add(tbox(1.6, 3.1, 0.9, 1.5), M.wood, 3.5, 1.55, -3.8, zA);
// Messy clothes piles on floor
for (const [cx, cz, col] of [[0.6, -1.1, '#d94d4d'], [1.5, -0.4, '#3a86ff'], [2.4, -1.2, '#ffd166'], [-0.3, 0.6, '#5f6f7f']]) {
  const p = add(new THREE.SphereGeometry(0.32, 10, 8), toon({ color: col }), cx, 0.14, cz, zA);
  p.scale.set(1.4, 0.42, 1.1);
}
// Window looking out at night
add(box(2.1, 1.6, 0.15), toon({ color: '#13213d' }), 1.2, 2.5, -4.32, zA, { cast: false });
add(box(2.25, 0.12, 0.2), M.woodDark, 1.2, 1.7, -4.3, zA);
add(box(0.12, 1.7, 0.2), M.woodDark, 1.2, 2.5, -4.3, zA);
// Door frame on right
add(tbox(0.15, 2.8, 1.4, 1), M.woodDark, 4.6, 1.4, 1.2, zA);
// Panic red beacon bulb (hidden until panic_on)
const panicBulb = add(new THREE.SphereGeometry(0.28, 12, 10), M.lampRed, 0, 3.8, -1.0, zA, { cast: false });
panicBulb.visible = false;

// === ZONE B: Sudut Wastafel / Kamar Mandi (40, 0, 0) ===
const zB = new THREE.Group(); zB.position.set(40, 0, 0); world.add(zB);
add(tbox(9, 0.1, 9, 2), M.bathTile, 0, -0.05, 0, zB, { cast: false });
add(tbox(9, 4.6, 0.3, 2), M.bathTile, 0, 2.3, -3.5, zB);
add(tbox(0.3, 4.6, 9, 2), M.bathTile, -4.2, 2.3, 0, zB);
// Sink & vanity
add(tbox(2.4, 1.0, 1.1, 1), toon({ color: '#f4f7f9' }), 0, 0.9, -2.7, zB);
add(tbox(1.9, 0.2, 0.85, 1), toon({ color: '#c4dfe8' }), 0, 1.42, -2.7, zB);
add(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 8), M.metal, 0, 1.6, -3.05, zB);
// Mirror
add(box(2.2, 1.6, 0.1), M.woodDark, 0, 2.55, -3.32, zB);
add(box(2.0, 1.4, 0.12), M.mirror, 0, 2.55, -3.3, zB, { cast: false });
// Perfume bottle on counter
add(new THREE.CylinderGeometry(0.12, 0.14, 0.35, 12), M.yellow, 0.85, 1.58, -2.6, zB);
// Bath overhead neon strip
add(box(2.6, 0.14, 0.24), M.lampGlow, 0, 3.65, -2.5, zB, { cast: false });

// === ZONE C: Jalanan Malam & Simpang Lampu Merah (80, 0, 0) ===
const zC = new THREE.Group(); zC.position.set(80, 0, 0); world.add(zC);
const roadC = add(new THREE.PlaneGeometry(10, 44), M.road, 0, 0.01, -4, zC, { cast: false });
roadC.rotation.x = -Math.PI / 2;
// Sidewalks
for (const s of [-1, 1]) add(tbox(4, 0.22, 44, 2), M.stone, s * 6.8, 0.11, -4, zC, { cast: false });
// Buildings lining the street
for (let i = 0; i < 4; i++) {
  const bz = -14 + i * 7.5;
  add(tbox(5, 6 + (i % 2) * 2.5, 6.2, 2.5), i % 2 ? M.plaster : M.plasterCream, -10.5, 3, bz, zC);
  add(tbox(5, 5.5 + ((i + 1) % 2) * 3, 6.2, 2.5), i % 2 ? M.plasterBlue : M.plaster, 10.5, 2.8, bz, zC);
}
// Traffic light pole
add(new THREE.CylinderGeometry(0.12, 0.15, 5.6, 10), M.dark, 3.9, 2.8, -5.5, zC);
add(box(2.6, 0.18, 0.18), M.dark, 2.6, 5.4, -5.5, zC);
add(box(0.55, 1.35, 0.45), M.dark, 1.6, 4.9, -5.5, zC);
const tlRed = add(new THREE.SphereGeometry(0.18, 12, 10), M.lampRed, 1.6, 5.25, -5.25, zC, { cast: false });
const tlYel = add(new THREE.SphereGeometry(0.18, 12, 10), M.lampOff, 1.6, 4.9, -5.25, zC, { cast: false });
const tlGrn = add(new THREE.SphereGeometry(0.18, 12, 10), M.lampOff, 1.6, 4.55, -5.25, zC, { cast: false });
// Comic "OTW" billboard hovering at the intersection for the hook shot
add(box(3.2, 1.25, 0.12), M.otwSign, -0.5, 3.6, -5.8, zC, { cast: false });
// Streetlamp glow spheres
for (const lz of [-10, -2, 6]) {
  add(new THREE.CylinderGeometry(0.08, 0.1, 4.8, 8), M.dark, -4.6, 2.4, lz, zC);
  add(new THREE.SphereGeometry(0.24, 10, 8), M.lampGlow, -4.6, 4.8, lz, zC, { cast: false });
}

// === ZONE D: Warkop Malam (0, 0, -50) ===
const zD = new THREE.Group(); zD.position.set(0, 0, -50); world.add(zD);
add(tbox(14, 0.1, 14, 2), M.porchTile, 0, -0.05, 0, zD, { cast: false });
// Back wall + counter
add(tbox(12, 4.2, 0.35, 2.5), M.plasterCream, 0, 2.1, -5.2, zD);
add(tbox(0.35, 4.2, 10, 2.5), M.plasterCream, -5.8, 2.1, -0.5, zD);
add(tbox(0.35, 4.2, 10, 2.5), M.plasterCream, 5.8, 2.1, -0.5, zD);
// Awning roof + WARKOP sign
add(tbox(12.6, 0.35, 7.5, 2), M.red, 0, 4.35, -1.6, zD);
add(box(4.8, 1.7, 0.16), M.warkopSign, 0, 4.75, 2.15, zD, { cast: false });
// Wooden counter
add(tbox(6.8, 1.15, 1.1, 1.5), M.wood, 0, 0.58, -3.5, zD);
// Hero empty wooden table + 2 empty chairs in center
add(tbox(2.2, 0.14, 1.25, 1), M.wood, 0, 0.92, -0.3, zD);
for (const lx of [-0.95, 0.95]) for (const lz of [-0.5, 0.5]) add(box(0.12, 0.9, 0.12), M.woodDark, lx, 0.45, -0.3 + lz, zD);
for (const cx of [-1.45, 1.45]) {
  add(tbox(0.65, 0.1, 0.65, 1), M.wood, cx, 0.52, -0.3, zD);
  add(box(0.65, 0.65, 0.1), M.woodDark, cx, 0.85, -0.6, zD);
  for (const dx of [-0.25, 0.25]) for (const dz of [-0.25, 0.25]) add(box(0.08, 0.5, 0.08), M.woodDark, cx + dx, 0.25, -0.3 + dz, zD);
}
// Hanging warm bulbs inside warkop
const wBulbs = [];
for (const bx of [-2.4, 0, 2.4]) {
  add(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), M.dark, bx, 3.85, -0.4, zD, { cast: false });
  wBulbs.push(add(new THREE.SphereGeometry(0.22, 12, 10), M.lampGlow, bx, 3.25, -0.4, zD, { cast: false }));
}
// Giant close-up phone prop for shot 16 (`videocall_ring`)
const giantPhone = new THREE.Group(); giantPhone.position.set(0, 1.45, 0.6); zD.add(giantPhone); giantPhone.visible = false;
add(tbox(1.15, 2.0, 0.12, 1), M.dark, 0, 0, 0, giantPhone);
add(new THREE.PlaneGeometry(1.02, 1.82), M.phoneRing, 0, 0, 0.07, giantPhone, { cast: false });

// === ZONE E: Teras Rumah & Gerbang Gang RT 04 (-45, 0, 0) ===
const zE = new THREE.Group(); zE.position.set(-45, 0, 0); world.add(zE);
add(tbox(14, 0.12, 18, 2), M.porchTile, 0, -0.06, -1, zE, { cast: false });
add(tbox(10, 4.4, 0.35, 2.5), M.plasterMint, 0, 2.2, -5.5, zE);
add(tbox(10.5, 0.3, 4.2, 2), M.woodDark, 0, 3.6, -3.5, zE);
// Alleyway walls flanking left and right
for (const s of [-1, 1]) {
  add(tbox(1.2, 3.0, 16, 2), M.plasterCream, s * 5.2, 1.5, 2.5, zE);
}
// Front archway sign "GANG RT 04"
for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.14, 0.14, 4.0, 10), M.metal, s * 3.6, 2.0, 6.2, zE);
add(box(4.2, 1.25, 0.18), M.gangSign, 0, 3.9, 6.2, zE, { cast: false });
// Cute boxy scooter ("motor matic") on terrace
const scooter = new THREE.Group(); scooter.position.set(-0.3, 0, -2.0); zE.add(scooter);
add(tbox(0.55, 0.65, 1.8, 1), M.red, 0, 0.68, 0, scooter);
add(tbox(0.58, 0.2, 0.95, 1), M.dark, 0, 1.05, -0.35, scooter);
add(box(0.14, 0.72, 0.18), M.dark, 0, 1.25, 0.68, scooter);
add(box(0.95, 0.1, 0.1), M.metal, 0, 1.58, 0.65, scooter);
for (const wz of [-0.72, 0.72]) {
  const wh = add(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 16), M.dark, 0, 0.32, wz, scooter);
  wh.rotation.z = Math.PI / 2;
}
add(new THREE.CylinderGeometry(0.06, 0.06, 0.65, 8), M.metal, 0.36, 0.42, -0.82, scooter).rotation.x = Math.PI / 2;

// === ZONE F: Kamar Tidur Dani + FAKE WARKOP PHOTO BACKDROP (45, 0, -50) ===
const zF = new THREE.Group(); zF.position.set(45, 0, -50); world.add(zF);
add(tbox(10, 0.1, 10, 2), M.plank, 0, -0.05, 0, zF, { cast: false });
add(tbox(10, 4.6, 0.3, 2.5), M.plaster, 0, 2.3, -4.4, zF);
add(tbox(0.3, 4.6, 10, 2.5), M.plaster, -4.8, 2.3, 0, zF);
add(tbox(0.3, 4.6, 10, 2.5), M.plaster, 4.8, 2.3, 0, zF);
// Dani's bed
add(tbox(2.9, 0.55, 3.4, 1.5), M.wood, 0, 0.28, -1.7, zF);
add(tbox(2.7, 0.38, 3.2, 1.5), M.sheetRed, 0, 0.7, -1.7, zF);
add(tbox(1.3, 0.25, 0.7, 1), M.pillow, 0, 1.0, -2.9, zF);
// FAKE WARKOP POSTER TAPED CROOKED ON THE WALL BEHIND HIM!
const fakeWall = add(new THREE.PlaneGeometry(4.2, 2.85), M.fakeWarkop, 0.08, 2.45, -3.55, zF, { cast: false });
fakeWall.rotation.z = -0.085; // crooked!
// Cute bedside ring-light stand slightly visible to sell the "video call" illusion
add(new THREE.CylinderGeometry(0.05, 0.08, 2.0, 8), M.dark, 2.6, 1.0, -1.5, zF);
add(new THREE.TorusGeometry(0.35, 0.05, 8, 24), M.lampGlow, 2.6, 2.1, -1.5, zF, { cast: false });

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.55));
class Card {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = CW; this.c.height = CH; this.g = this.c.getContext('2d');
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = {
  col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.8 },
  sat: { value: 1.1 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 },
};
const inkScene = fs(new THREE.ShaderMaterial({
  uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(100., 360., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }`
}));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({
  uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }`
}));
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 40); sun.target.position.copy(focus);
  const ext = L.shadowExt || 18, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 100; sc.updateProjectionMatrix();
}
function worldState(W_, f) {
  // flickering practical lights
  lampA.intensity = W_.panic ? (Math.sin(f * 0.9) > 0 ? 5.5 : 1.5) : 3.2 + 0.18 * Math.sin(f * 0.17);
  lampA.color.set(W_.panic ? '#ff4444' : '#ffcf78');
  panicBulb.visible = !!W_.panic;
  lampD.intensity = W_.warkopDim ? 2.2 : 4.5 + 0.2 * Math.sin(f * 0.22);
  giantPhone.visible = !!W_.showPhone;
  if (W_.showPhone) giantPhone.rotation.z = Math.sin(f * 1.1) * 0.08;
  // traffic light blink
  tlRed.material = (Math.floor(f / 20) % 2 === 0 || W_.tlForceRed) ? M.lampRed : M.lampOff;
  // scooter shake while warming up
  scooter.rotation.z = W_.scooterRev ? Math.sin(f * 1.6) * 0.025 : 0;
  // Dani's fake warkop backdrop slips more crooked on punchline!
  fakeWall.rotation.z = W_.backdropSlip ? -0.085 - W_.backdropSlip * 0.14 : -0.085;
}
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? 0) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}
const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  const D = dofAt(f);
  inkU.px.value = 2.4; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;

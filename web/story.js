// Shot plan & animation for "Ilusi OTW — Warkop Malam"
// 100% Phrase-locked to voice.wav (77.33 s @ 30 fps, TOTAL = 2320)
import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2320;
export const SHOTS = [
  { id: 'hook_open',      a: 0,    b: 114,  light: 'night' },
  { id: 'hook_meaning',   a: 115,  b: 249,  light: 'warm_room' },
  { id: 'setting_warkop', a: 250,  b: 388,  light: 'warkop' },
  { id: 'scroll_chat',    a: 389,  b: 475,  light: 'warm_room' },
  { id: 'otw_reply',      a: 476,  b: 611,  light: 'warm_room' },
  { id: 'reality_bed',    a: 612,  b: 822,  light: 'warm_room' },
  { id: 'panic_on',       a: 823,  b: 899,  light: 'panic' },
  { id: 'wash_spray',     a: 900,  b: 1068, light: 'bath' },
  { id: 'sock_hop',       a: 1069, b: 1256, light: 'warm_room' },
  { id: 'terrace_motor',  a: 1257, b: 1423, light: 'night_porch' },
  { id: 'still_in_alley', a: 1424, b: 1548, light: 'night_porch' },
  { id: 'ride_rush',      a: 1549, b: 1627, light: 'night' },
  { id: 'arrive_melas',   a: 1628, b: 1728, light: 'warkop' },
  { id: 'empty_table',    a: 1729, b: 1808, light: 'warkop_dim' },
  { id: 'where_chat',     a: 1809, b: 1893, light: 'warkop' },
  { id: 'videocall_ring', a: 1894, b: 1970, light: 'warkop' },
  { id: 'dani_reveal',    a: 1971, b: 2196, light: 'dani_fake' },
  { id: 'punchline',      a: 2197, b: 2319, light: 'dani_fake' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lighting presets ----------
export const LIGHTS = {
  night:       { az: 120, el: 30, sky: '#243456', ground: '#1c1d26', hemi: 1.0, sun: '#9dbdff', sunI: 1.1, fog: '#141d30', fogNear: 20, fogFar: 130, skyTop: '#0b1124', skyHor: '#233152', sat: 1.1, vig: 0.28, shadowExt: 22 },
  warm_room:   { az: 55,  el: 48, sky: '#ffdfb0', ground: '#4a3d33', hemi: 1.1, sun: '#ffd392', sunI: 1.4, fog: '#26202a', fogNear: 18, fogFar: 90, skyTop: '#16152b', skyHor: '#3a2d40', sat: 1.12, gain: '#fff5e6', vig: 0.24, shadowExt: 14 },
  panic:       { az: 70,  el: 40, sky: '#ff9e9e', ground: '#3b1e24', hemi: 1.15, sun: '#ff5c5c', sunI: 2.0, fog: '#2d1218', fogNear: 14, fogFar: 80, skyTop: '#210a0f', skyHor: '#5a1e26', sat: 1.22, gain: '#ffe5e5', vig: 0.34, shadowExt: 14 },
  bath:        { az: 100, el: 58, sky: '#dcf6ff', ground: '#64808f', hemi: 1.35, sun: '#ffffff', sunI: 1.5, fog: '#c4e4ee', fogNear: 24, fogFar: 110, skyTop: '#7cb7cc', skyHor: '#dff3fa', sat: 1.08, vig: 0.16, shadowExt: 14 },
  warkop:      { az: 130, el: 40, sky: '#ffdfa8', ground: '#3f2e20', hemi: 1.15, sun: '#ffd088', sunI: 1.5, fog: '#1c1824', fogNear: 20, fogFar: 110, skyTop: '#0d1020', skyHor: '#2c2230', sat: 1.14, gain: '#fff4df', vig: 0.22, shadowExt: 18 },
  warkop_dim:  { az: 130, el: 30, sky: '#7082a8', ground: '#24202a', hemi: 0.78, sun: '#9cb2d9', sunI: 0.9, fog: '#121520', fogNear: 14, fogFar: 75, skyTop: '#0a0d17', skyHor: '#1c2030', sat: 0.85, vig: 0.38, shadowExt: 14 },
  night_porch: { az: 60,  el: 35, sky: '#8ea8d6', ground: '#383028', hemi: 0.95, sun: '#ffd08a', sunI: 1.3, fog: '#141a2b', fogNear: 18, fogFar: 110, skyTop: '#0c1224', skyHor: '#25314d', sat: 1.1, vig: 0.26, shadowExt: 18 },
  dani_fake:   { az: 110, el: 50, sky: '#fff0d4', ground: '#4f3c32', hemi: 1.25, sun: '#ffe1a8', sunI: 1.6, fog: '#241f28', fogNear: 18, fogFar: 90, skyTop: '#161424', skyHor: '#3a2c38', sat: 1.15, gain: '#fff8ec', vig: 0.2, shadowExt: 14 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const CAMS = {
  // Zone C (80, 0, 0)
  hook_open: [
    { f: 0,   pos: [79.8, 3.8, 12.5], look: [80.1, 3.6, -5.5], fov: 48 },
    { f: 65,  pos: [80.1, 3.7, 9.2],  look: [80.1, 3.7, -5.5], fov: 44 },
    { f: 114, pos: [80.2, 3.7, 7.6],  look: [80.1, 3.8, -5.5], fov: 42 },
  ],
  // Zone A (0, 0, 0)
  hook_meaning: [
    { f: 115, pos: [0.4, 1.5, 2.9],   look: [-1.5, 1.75, -1.6], fov: 46 },
    { f: 185, pos: [0.0, 1.6, 2.3],   look: [-1.5, 1.78, -1.6], fov: 42, roll: -2.0 },
    { f: 249, pos: [-0.2, 1.62, 2.0], look: [-1.5, 1.78, -1.6], fov: 40, roll: -2.5 },
  ],
  // Zone D (0, 0, -50)
  setting_warkop: [
    { f: 250, pos: [-2.8, 2.8, -36.2], look: [0, 2.5, -50.2], fov: 50 },
    { f: 325, pos: [1.8, 2.5, -37.2],  look: [0, 2.4, -50.2], fov: 48, path: [[-0.6, 2.7, -36.5]] },
    { f: 388, pos: [2.4, 2.4, -38.0],  look: [0, 2.3, -50.2], fov: 46 },
  ],
  // Zone A
  scroll_chat: [
    { f: 389, pos: [-0.2, 1.85, 1.8],  look: [-1.5, 1.82, -1.75], fov: 40 },
    { f: 475, pos: [-0.5, 1.82, 1.4],  look: [-1.5, 1.84, -1.75], fov: 38 },
  ],
  otw_reply: [
    { f: 476, pos: [-0.6, 1.86, 1.15], look: [-1.5, 1.85, -1.75], fov: 36, roll: 1.5 },
    { f: 550, pos: [-0.75, 1.86, 0.9], look: [-1.5, 1.88, -1.75], fov: 34, roll: 2.5 },
    { f: 611, pos: [-0.82, 1.86, 0.8], look: [-1.5, 1.88, -1.75], fov: 33, roll: 2.5 },
  ],
  reality_bed: [
    { f: 612, pos: [-0.6, 1.85, 0.4], look: [-1.2, 1.35, -1.8], fov: 34 },
    { f: 730, pos: [2.4, 2.8, 3.8],   look: [-0.3, 1.0, -1.8],  fov: 48, path: [[1.2, 2.4, 2.2]] },
    { f: 822, pos: [2.9, 2.6, 4.1],   look: [0.2, 0.9, -1.5],   fov: 46 },
  ],
  panic_on: [
    { f: 823, pos: [1.6, 1.5, 2.6],  look: [-1.1, 1.4, -1.5], fov: 44 },
    { f: 855, pos: [0.2, 1.4, 0.9],  look: [-1.2, 1.5, -1.6], fov: 32, roll: -5, ease: 'easeOut' },
    { f: 899, pos: [-0.1, 1.45, 0.7], look: [-1.2, 1.5, -1.6], fov: 30, roll: 4 },
  ],
  // Zone B (40, 0, 0)
  wash_spray: [
    { f: 900,  pos: [38.6, 1.85, 2.2], look: [40.0, 1.55, -2.0], fov: 44 },
    { f: 985,  pos: [41.1, 1.82, 2.0], look: [40.0, 1.55, -2.0], fov: 42, path: [[39.9, 1.9, 2.6]] },
    { f: 1068, pos: [41.3, 1.8, 1.6],  look: [40.0, 1.55, -2.0], fov: 40 },
  ],
  // Zone A (doorway side)
  sock_hop: [
    { f: 1069, pos: [0.2, 0.95, 2.5],  look: [1.8, 1.25, -0.4], fov: 44 },
    { f: 1170, pos: [2.8, 1.15, 2.8],  look: [2.2, 1.25, -0.4], fov: 40, path: [[1.5, 1.0, 3.0]] },
    { f: 1256, pos: [3.1, 1.2, 2.5],   look: [2.3, 1.28, -0.4], fov: 38 },
  ],
  // Zone E (-45, 0, 0)
  terrace_motor: [
    { f: 1257, pos: [-41.2, 2.0, 2.5],  look: [-45.2, 1.3, -1.8], fov: 44 },
    { f: 1350, pos: [-43.0, 1.65, 1.2], look: [-45.2, 1.35, -1.8], fov: 36, path: [[-41.9, 1.8, 1.9]] },
    { f: 1423, pos: [-43.4, 1.6, 0.9],  look: [-45.2, 1.35, -1.8], fov: 34 },
  ],
  still_in_alley: [
    { f: 1424, pos: [-43.5, 1.7, 1.2],  look: [-45.0, 1.5, -1.8], fov: 38 },
    { f: 1500, pos: [-44.5, 3.8, 12.2], look: [-45.0, 2.0, -1.0], fov: 50, path: [[-43.8, 2.8, 7.0]] },
    { f: 1548, pos: [-44.6, 4.0, 13.0], look: [-45.0, 2.0, -1.0], fov: 48 },
  ],
  // Zone C (80, 0, 0)
  ride_rush: [
    { f: 1549, pos: [74.5, 1.65, 5.5],  look: [79.8, 1.25, 2.5], fov: 42 },
    { f: 1627, pos: [74.8, 1.65, -2.5], look: [80.0, 1.25, -5.5], fov: 42 },
  ],
  // Zone D (0, 0, -50)
  arrive_melas: [
    { f: 1628, pos: [-1.2, 1.55, -52.2], look: [0.0, 1.35, -47.2], fov: 40 },
    { f: 1728, pos: [-0.6, 1.5, -51.4],  look: [0.0, 1.4, -47.5], fov: 34 },
  ],
  empty_table: [
    { f: 1729, pos: [-2.0, 2.15, -45.2], look: [0.0, 0.85, -50.3], fov: 46 },
    { f: 1765, pos: [-0.9, 1.95, -45.8], look: [0.0, 0.82, -50.3], fov: 42, roll: -2.5, ease: 'easeOut' },
    { f: 1808, pos: [-0.6, 1.9, -46.2],  look: [0.0, 0.8, -50.3],  fov: 40, roll: -3.5 },
  ],
  where_chat: [
    { f: 1809, pos: [-0.8, 1.62, -46.4], look: [0.0, 1.48, -48.5], fov: 31 },
    { f: 1893, pos: [-0.35, 1.6, -46.8], look: [0.0, 1.48, -48.5], fov: 28 },
  ],
  videocall_ring: [
    { f: 1894, pos: [0.15, 1.55, -46.6], look: [0.0, 1.45, -49.4], fov: 36 },
    { f: 1970, pos: [0.0, 1.48, -47.9],  look: [0.0, 1.45, -49.4], fov: 30, ease: 'easeOut' },
  ],
  // Zone F (45, 0, -50)
  dani_reveal: [
    { f: 1971, pos: [45.0, 1.95, -46.2], look: [45.0, 1.9, -51.6], fov: 44 },
    { f: 2100, pos: [43.8, 2.15, -45.5], look: [45.0, 1.95, -51.8], fov: 48, path: [[44.4, 2.05, -46.0]] },
    { f: 2196, pos: [46.0, 2.1, -45.8],  look: [45.0, 1.95, -51.8], fov: 46, path: [[45.0, 2.15, -45.4]] },
  ],
  punchline: [
    { f: 2197, pos: [45.4, 1.9, -46.2], look: [45.0, 1.9, -51.5], fov: 42, roll: 1.5 },
    { f: 2260, pos: [44.9, 1.88, -46.8], look: [45.0, 1.92, -51.5], fov: 38, roll: -2.0 },
    { f: 2319, pos: [44.9, 1.88, -47.1], look: [45.0, 1.92, -51.5], fov: 36, roll: -2.5 },
  ],
};

const KICKS = [
  { f: 825, a: 0.05 }, // panic on
  { f: 985, a: 0.025 }, { f: 1002, a: 0.025 }, { f: 1018, a: 0.025 }, { f: 1034, a: 0.025 }, { f: 1050, a: 0.025 }, // 5x perfume
  { f: 1731, a: 0.05 }, // empty table sting
  { f: 1898, a: 0.03 }, // video call ring
  { f: 2285, a: 0.04 }, // final punchline kick
];
const FLASH_AT = [115, 250, 389, 900, 1069, 1257, 1549, 1628, 1729, 1971];

export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { kicks: KICKS, creep: 0.001 });
  let fl = 0;
  for (const fa of FLASH_AT) { if (f >= fa && f < fa + 4) fl = Math.max(fl, (1 - (f - fa) / 4) * 0.72); }
  c.flash = fl;
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (['hook_open', 'setting_warkop', 'reality_bed', 'still_in_alley', 'ride_rush'].includes(S.id)) return { focus: 10, cinf: 0 };
  return { focus: dist(C.pos, C.look), cinf: 4.5, near: 0.8 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  return {
    panic: S.id === 'panic_on',
    warkopDim: S.id === 'empty_table',
    showPhone: S.id === 'videocall_ring',
    tlForceRed: S.id === 'hook_open',
    scooterRev: S.id === 'terrace_motor' || S.id === 'still_in_alley',
    backdropSlip: S.id === 'punchline' ? M.smooth(ramp(f, 2240, 2319)) : 0,
  };
};

// ---------- actors & FX ----------
const R = (T, who, o, pos, extra = {}) => ({
  key: who + JSON.stringify(o),
  draw: (p) => T.romanFront(p, who, o),
  x: pos[0], y: pos[1], z: pos[2], ...extra,
});
const FX = (key, fn, pos, extra = {}) => ({
  key, draw: fn, x: pos[0], y: pos[1], z: pos[2], shadow: false, blob: false, ...extra,
});

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const idR = idle(f, 3), idD = idle(f, 7);
  const bR = blinkAt(f, 3), bD = blinkAt(f, 7);
  const wv = q(Math.sin(f * 0.45), 1);

  switch (S.id) {
    case 'hook_meaning':
      out.push(R(T, 'riko_kolor', { seed: 3, expr: f < 175 ? 'shock' : 'melas', L: 'facepalm', R: 'hang', blink: bR, bob: q(idR.bob + (f < 140 ? 0.04 : 0), 2), headTilt: q(idR.headTilt, 1), look: 0.2 }, [-1.6, 0.89, -1.6], { s: 0.88, ground: 0.89, tint: '#ffe9cc' }));
      break;
    case 'scroll_chat':
      out.push(R(T, 'riko_kolor', { seed: 3, expr: f < 440 ? 'deadpan' : 'shock', L: 'phone', R: 'hang', blink: bR, bob: q(idR.bob, 2), headTilt: q(idR.headTilt, 1), look: 0.3 }, [-1.6, 0.89, -1.75], { s: 0.88, ground: 0.89, tint: '#d9eeff' }));
      break;
    case 'otw_reply':
      out.push(R(T, 'riko_kolor', { seed: 3, expr: 'smug', L: 'phone', R: 'thumb', blink: bR, bob: q(idR.bob, 2), headTilt: q(3 * Math.sin(f * 0.12), 1), look: 0.1 }, [-1.6, 0.89, -1.75], { s: 0.88, ground: 0.89, tint: '#ffe9cc' }));
      break;
    case 'reality_bed':
      out.push(R(T, 'riko_kolor', { seed: 3, expr: f < 700 ? 'smug' : 'melas', L: 'phone', R: f < 720 ? 'hang' : 'cheek', blink: bR, bob: q(idR.bob, 2), headTilt: q(idR.headTilt, 1) }, [-1.6, 0.89, -1.75], { s: 0.88, ground: 0.89, tint: '#ffe9cc' }));
      break;
    case 'panic_on': {
      const jump = Math.abs(Math.sin((f - 823) * 0.35)) * 0.25;
      out.push(R(T, 'riko_kolor', { seed: 3, expr: 'panic', L: 'panic', R: 'panic', wv, blink: 0, bob: q(jump, 2), tilt: q(6 * Math.sin(f * 0.8), 1) }, [-1.2, 0.1 + jump, -1.4], { s: 0.95, tint: '#ffb8b8' }));
      break;
    }
    case 'wash_spray': {
      const isSpray = f >= 980;
      const pulse = isSpray ? Math.abs(Math.sin((f - 980) * 0.38)) : 0;
      out.push(R(T, 'riko_kaos', { seed: 3, expr: isSpray ? 'squint' : 'panic', L: isSpray ? 'hang' : 'brush', R: isSpray ? 'spray' : 'hang', blink: bR, bob: q(idR.bob + pulse * 0.02, 2), headTilt: q(isSpray ? -6 : 6 * Math.sin(f * 0.6), 1) }, [40.0, 0.0, -2.0], { s: 0.95, tint: '#e8f9ff' }));
      break;
    }
    case 'sock_hop': {
      const hopY = Math.abs(Math.sin((f - 1069) * 0.28)) * 0.22;
      const hx = lerp(1.4, 2.7, M.smooth(ramp(f, 1069, 1256)));
      out.push(R(T, 'riko_kaos', { seed: 3, expr: f < 1160 ? 'panic' : 'smug', L: 'phone', R: 'hang', hop: true, blink: bR, bob: q(hopY * 0.2, 2), tilt: q(8 * Math.sin(f * 0.28), 1) }, [hx, hopY, -0.4], { s: 0.95, tint: '#ffe9cc' }));
      break;
    }
    case 'terrace_motor':
    case 'still_in_alley':
      out.push(R(T, 'riko_helm', { seed: 3, expr: S.id === 'terrace_motor' ? 'smug' : 'deadpan', L: 'phone', R: 'thumb', blink: bR, bob: q(idR.bob, 2), headTilt: q(idR.headTilt, 1) }, [-44.3, 0.0, -1.2], { s: 0.92, tint: '#ffecd1' }));
      break;
    case 'ride_rush': {
      const wk = walk(f, 1549, 3.2, 0.9);
      const rz = lerp(4.0, -6.5, ramp(f, 1549, 1627));
      out.push(R(T, 'riko_helm', { seed: 3, expr: 'panic', L: 'up', R: 'hang', step: q(wk.phase, 2), blink: 0, tilt: 8 }, [80.0, 0.0, rz], { s: 0.95, tint: '#d4e2ff' }));
      break;
    }
    case 'arrive_melas': {
      const az = lerp(-46.5, -48.2, M.smooth(ramp(f, 1628, 1715)));
      out.push(R(T, 'riko_helm', { seed: 3, expr: 'melas', L: 'plead', R: 'plead', step: f < 1690 ? q(walk(f, 1628, 2.0, 0.8).phase, 2) : 0, blink: bR, bob: q(0.03 * Math.sin(f * 0.45), 2) }, [0.0, 0.0, az], { s: 0.95, tint: '#ffe9cc' }));
      break;
    }
    case 'where_chat':
      out.push(R(T, 'riko_helm', { seed: 3, expr: 'shock', L: 'phone', R: 'hip', blink: 0, bob: q(idR.bob, 2), headTilt: q(-5, 1) }, [0.0, 0.0, -48.5], { s: 0.95, tint: '#ffe9cc' }));
      break;
    case 'dani_reveal':
      out.push(R(T, 'dani_kolor_helm', { seed: 7, expr: 'smug', L: 'noodle', R: f < 2080 ? 'hang' : 'wave', wv, blink: bD, bob: q(idD.bob, 2), headTilt: q(idD.headTilt, 1) }, [45.0, 0.89, -51.5], { s: 0.9, ground: 0.89, tint: '#fff2d8' }));
      break;
    case 'punchline':
      out.push(R(T, 'dani_kolor_helm', { seed: 7, expr: 'smug', L: 'noodle', R: 'thumb', blink: bD, bob: q(idD.bob + 0.02 * Math.sin(f * 0.35), 2), headTilt: q(4 * Math.sin(f * 0.14), 1) }, [45.0, 0.89, -51.5], { s: 0.92, ground: 0.89, tint: '#fff2d8' }));
      break;
  }
  return out;
};

export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'scroll_chat' && f >= 435) {
    out.push(FX('chat_bro', (p) => T.fxChat(p, 'Bro, di mana?', '#1f2c34', '#ffffff'), [-1.3, 1.58, -1.25], { s: 0.48, order: 5 }));
  }
  if (S.id === 'otw_reply' && f >= 505) {
    out.push(FX('chat_otw', (p) => T.fxChat(p, 'OTW nih!', '#25d366', '#ffffff'), [-1.3, 1.58, -1.25], { s: 0.48, order: 5 }));
  }
  if (S.id === 'reality_bed' && f >= 720) {
    out.push(FX('q_' + q(f * 0.05, 1), (p) => T.fxQuestion(p, f / 30), [0.3, 1.45, -1.1], { s: 0.52, order: 5 }));
  }
  if (S.id === 'panic_on') {
    out.push(FX('pan_' + q(f * 0.2, 1), (p) => T.fxPanic(p, f / 30), [-1.2, 1.55, -1.2], { s: 0.95, order: 4 }));
  }
  if (S.id === 'wash_spray' && f >= 980) {
    const k = ((f - 980) % 18) / 18;
    out.push(FX('pf_' + q(k, 1), (p) => T.fxPerfume(p, k), [40.28, 1.38, -1.6], { s: 0.52, order: 5 }));
  }
  if (S.id === 'sock_hop' && f >= 1170) {
    out.push(FX('chat_macet', (p) => T.fxChat(p, 'Macet lampu merah!', '#25d366', '#ffffff'), [1.9, 1.55, -0.1], { s: 0.48, order: 5 }));
  }
  if (S.id === 'terrace_motor') {
    const k = (f % 24) / 24;
    out.push(FX('ex_' + q(k, 1), (p) => T.fxDust(p, k, '#d5dde6'), [-44.9, 0.25 + k * 0.35, -2.95], { s: 0.45, order: 4 }));
    if (f >= 1345) out.push(FX('chat_aman', (p) => T.fxChat(p, 'Aman, udah kelihatan!', '#25d366', '#ffffff'), [-44.2, 1.55, -0.95], { s: 0.48, order: 5 }));
  }
  if (S.id === 'ride_rush') {
    const k = (f % 12) / 12, rz = lerp(4.0, -6.5, ramp(f, 1549, 1627)) + 0.8;
    out.push(FX('rd_' + q(k, 1), (p) => T.fxDust(p, k, '#dce4ee'), [80.0, 0.2, rz], { s: 0.52, order: 4 }));
  }
  if (S.id === 'where_chat' && f >= 1840) {
    out.push(FX('chat_dimana', (p) => T.fxChat(p, 'Bro, lu di mana?', '#25d366', '#ffffff'), [0.15, 1.62, -48.3], { s: 0.46, order: 5 }));
  }
  if (S.id === 'dani_reveal' || S.id === 'punchline') {
    out.push(FX('st_' + q((f * 0.04) % 1, 1), (p) => T.fxSteam(p, (f * 0.04) % 1), [44.65, 1.48, -51.1], { s: 0.45, order: 5 }));
    if (S.id === 'punchline' && f >= 2225) {
      out.push(FX('chat_kopi', (p) => T.fxChat(p, 'Lagi pesenin kopi!', '#25d366', '#ffffff'), [45.15, 2.72, -51.1], { s: 0.48, order: 5 }));
    }
  }
  return out;
};

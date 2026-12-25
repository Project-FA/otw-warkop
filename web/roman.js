// Extended expressions & modern Indonesian cast for "Ilusi OTW — Warkop Malam"
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
FACE.smug = { eye: ["lid", "lid"], brow: [-2, 3], mouth: "grin" };
FACE.panic = { eye: ["wide", "wide"], brow: [-5, -5], mouth: "o" };
FACE.melas = { eye: ["dot", "dot"], brow: [4, -4], mouth: "frown" };
FACE.deadpan = { eye: ["lid", "lid"], brow: [0, 0], mouth: "dash" };

const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  riko_kolor: { tunic: "#e8ecef", skin: "#e6b087", hair: "#1e1917", shorts: "#2b5b84", barefoot: true },
  riko_kaos:  { tunic: "#3578a6", skin: "#e6b087", hair: "#1e1917", shorts: "#252933", oneSock: true },
  riko_helm:  { tunic: "#3578a6", skin: "#e6b087", mhelm: "#d93d35", shorts: "#252933", shoes: "#1f2329" },
  dani_kolor_helm: { tunic: "#f0e6d2", skin: "#d9a074", mhelm: "#2e8b6a", shorts: "#c7443c", barefoot: true, stout: true },
  // kept legacy keys in case referenced
  civA: { tunic: "#4f7fb8", skin: "#e6b087", hair: "#3b2a20" },
  civB: { tunic: "#d9a441", skin: "#d9a074", hair: "#2b211c", dress: "#c25a7a" },
};

/** modern half-face motorcycle helmet */
const motoHelmet = (p, H, cx, hc, light, thick, ow, col, u) => {
  const bandY = hc - H.b * 0.25;
  const bp = ellPts(cx, bandY, H.a * 1.14, H.b * 0.86, 175, 365, 0, 48);
  p.shadedFill(bp, col, mul(col, [0.58, 0.58, 0.66]), light, H.a, 0.42);
  p.clip(bp, () => {
    // racing stripe
    p.band([[cx, bandY - H.b * 0.9], [cx, bandY + 10 * u]], "#ffffff", 16 * u, 0);
    // glossy highlight
    p.stroke(ellPts(cx - 24 * u, bandY - 0.34 * H.b, 0.28 * H.a, 0.2 * H.b, 195, 295, 0, 16), 6 * u, "#ffffff88");
  });
  p.inkRing(bp, ow * 0.95, thick);
  // raised clear visor at top
  const vp = rrect(cx - H.a * 0.98, bandY - H.b * 0.34, cx + H.a * 0.98, bandY + H.b * 0.02, 10 * u);
  p.poly(vp, "rgba(180,225,245,0.45)", 2.2 * u);
  // chin strap
  p.stroke([[cx - H.a * 0.82, bandY + 4 * u], [cx - H.a * 0.35, hc + H.b * 0.92], [cx + H.a * 0.35, hc + H.b * 0.92], [cx + H.a * 0.82, bandY + 4 * u]], 2.6 * u, "#202026");
};

export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), step = 0, prop = null } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 3.5 * u, cx = 300;
  const legCol = O.barefoot || O.shorts ? skin : mix(O.tunic, INK, 0.62);
  const armCol = O.barefoot ? skin : mix(O.tunic, INK, 0.45);
  const hasMHelm = !!O.mhelm && !nohelmet;
  p.rot = null;

  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const hopUp = opts.hop && side > 0 ? 78 * u : 0;
    const up = hopUp + Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 36 * (step ? 1 : 0);
    const hx = cx + side * 17 * u, fx = cx + side * (22 + (opts.hop && side > 0 ? 18 : 0)) * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 3 * u, (hipY + fy) / 2], [fx, fy]), 6.2 * u, INK);
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 3 * u, (hipY + fy) / 2], [fx, fy]), 5.2 * u, legCol);
    // single sock gag
    if (O.oneSock && side < 0) {
      p.stroke([[fx - 2 * u, fy - 18 * u], [fx + 10 * u, fy]], 7.5 * u, "#f8f9fb");
      p.stroke([[fx - 5 * u, fy - 18 * u], [fx + 4 * u, fy - 18 * u]], 3.2 * u, "#d93d35");
    }
    const footCol = O.shoes ? O.shoes : (O.oneSock && side < 0 ? "#f8f9fb" : skin);
    p.ell(fx + side * 6 * u, fy, 11 * u, 5.5 * u, footCol, 2.2 * u);
  }

  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "phone": return { pts: [s, [X(18), s[1] + 0.35 * HH], [tcx + side * 22 * u, chin + 0.38 * HH]], front: true, phone: true };
      case "brush": return { pts: [s, [X(20), s[1] + 0.12 * HH], [cx + side * 12 * u, hc + 0.32 * H.b]], front: true, brush: true };
      case "spray": return { pts: [s, [X(30), s[1] + 0.08 * HH], [X(12), chin + 0.04 * HH]], front: true, spray: true };
      case "noodle": return { pts: [s, [X(18), s[1] + 0.36 * HH], [tcx + side * 16 * u, torsoBot - 0.45 * HH]], front: true, noodle: true };
      case "facepalm": return { pts: [s, [X(24), s[1] - 0.05 * HH], [cx + side * 6 * u, hc - 0.12 * H.b]], front: true };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.78 * HH]], front: false };
      case "panic": return { pts: [s, [X(26), s[1] - 0.32 * HH], [X(38 + 6 * Math.sin(opts.wv || 0)), s[1] - 0.85 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: true, thumb: true };
      case "plead": return { pts: [s, [X(8), s[1] + 0.32 * HH], [tcx + side * 12 * u, chin + 0.44 * HH]], front: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 6.0 * u, INK);
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 4.8 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.8 * u, skin);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 14 * u]], 3.2 * u, skin);
    if (a.phone) {
      p.poly(rrect(hx - 8 * u, hy - 16 * u, hx + 8 * u, hy + 10 * u, 3 * u), "#1a202c", 2.2 * u);
      p.poly(rrect(hx - 6 * u, hy - 13 * u, hx + 6 * u, hy + 7 * u, 1.5 * u), "#7ee0ff", 0);
    }
    if (a.brush) {
      p.band([[hx - 14 * u, hy + 2 * u], [hx + 18 * u, hy - 2 * u]], "#3da9fc", 3.5 * u, 1.2 * u, "round");
      p.ell(hx - 14 * u, hy, 6 * u, 5 * u, "#ffffff", 1.5 * u);
    }
    if (a.spray) {
      p.poly(rrect(hx - 6 * u, hy - 14 * u, hx + 6 * u, hy + 6 * u, 2 * u), "#ffd166", 2 * u);
      p.poly(rrect(hx - 2.5 * u, hy - 20 * u, hx + 2.5 * u, hy - 14 * u, 1 * u), "#1a1a1f", 1.4 * u);
    }
    if (a.noodle) {
      // bowl of instant noodles + chopsticks
      const bp = ellPts(hx, hy - 2 * u, 24 * u, 14 * u, 0, 180, 0, 24);
      p.poly(bp, "#d93d35", 2.6 * u);
      p.ell(hx, hy - 2 * u, 24 * u, 7 * u, "#f6d55c", 2.2 * u);
      for (let k = -2; k <= 2; k++) p.stroke([[hx + k * 6 * u, hy - 4 * u], [hx + k * 5 * u + 3 * u, hy + 2 * u]], 1.8 * u, "#c48d1d");
      p.stroke([[hx - 10 * u, hy - 6 * u], [hx + 24 * u, hy - 24 * u]], 2.2 * u, "#8a5a34");
    }
  };
  for (const a of arms) if (!a.front) drawArm(a);

  // shorts / bottom
  if (O.shorts) {
    const sk = [[tcx - 0.96 * T.a, torsoBot - 0.16 * HH], [tcx + 0.96 * T.a, torsoBot - 0.16 * HH], [tcx + 1.04 * T.a, torsoBot + 0.42 * HH], [tcx + 0.08 * T.a, torsoBot + 0.42 * HH], [tcx, torsoBot + 0.24 * HH], [tcx - 0.08 * T.a, torsoBot + 0.42 * HH], [tcx - 1.04 * T.a, torsoBot + 0.42 * HH]];
    p.gradFill(sk, O.shorts, mul(O.shorts, [0.7, 0.72, 0.8]), light); p.inkRing(sk, ow * 0.8, thick);
  }
  // torso shirt / singlet
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    p.stroke([[tcx - 0.24 * T.a, chin + 0.02 * HH], [tcx, chin + 0.17 * HH], [tcx + 0.24 * T.a, chin + 0.02 * HH]], 2.2 * u);
    if (O.tunic === "#3578a6") p.band([[tcx - 1.1 * T.a, tcy], [tcx + 1.1 * T.a, tcy]], "#f4f6f8", 0.11 * HH, 0);
  });
  p.inkRing(tp, ow, thick);
  for (const a of arms) if (a.front) drawArm(a);

  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  const hp = blobPts(cx, hc, H);
  if (O.hair && !hasMHelm) { const hb = blobPts(cx, hc - 0.05 * HH, { ...H, a: H.a * 1.06, b: H.b * 1.08 }); p.poly(hb, O.hair, ow * 0.7); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (hasMHelm) motoHelmet(p, H, cx, hc, light, thick, ow, O.mhelm, u);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);

  faceFront(p, cx, hc, W, expr, facing, look, lid, hasMHelm, skin, null, !!O.stout);
  p.rot = null;
};

// ---------------- FX cards ----------------
export const fxChat = (p, text, bg = "#25d366", fg = "#ffffff") => {
  const g = p.g; g.save();
  p.poly(rrect(40, 290, 560, 520, 48), bg, 16);
  p.poly([[230, 515], [270, 585], [320, 515]], bg, 14);
  // cover seam
  g.fillStyle = bg; g.fillRect(236, 495, 78, 30);
  g.fillStyle = fg; g.font = "900 44px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  const words = text.split(" ");
  let lines = [], cur = "";
  for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width > 450 && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  const lh = 56, y0 = 405 - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => g.fillText(l, 300, y0 + i * lh));
  g.restore();
};
export const fxPerfume = (p, k) => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 8; i++) {
    const a = -0.7 + i * 0.2, r = 60 + 210 * k + (i % 2) * 35;
    p.ell(160 + Math.cos(a) * r, 500 + Math.sin(a) * r, 26 + 44 * k, 22 + 38 * k, "#dff7ff", 5);
  }
  g.restore();
};
export const fxSteam = (p, t) => {
  const g = p.g; g.save();
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 80 + Math.sin(k * 7 + i) * 26, y = 660 - k * 340;
    g.globalAlpha = Math.sin(k * Math.PI) * 0.85;
    p.stroke([[x, y + 70], [x - 18, y + 25], [x + 14, y - 20], [x, y - 65]], 18, "#ffffff");
  }
  g.restore();
};
export const fxQuestion = (p, t) => {
  const g = p.g; g.save(); g.translate(300, 460 + Math.sin(t * 6) * 22); g.rotate(Math.sin(t * 4) * 0.12);
  g.font = "900 280px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 28; g.strokeStyle = INK; g.strokeText("?", 0, 0);
  g.fillStyle = "#ffd166"; g.fillText("?", 0, 0);
  g.restore();
};
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxPanic = (p, t) => {
  const g = p.g; g.save(); g.translate(300, 480);
  for (let i = 0; i < 6; i++) {
    const a = -0.4 + i * 0.52 + Math.sin(t * 14) * 0.08;
    p.stroke([[Math.cos(a) * 110, Math.sin(a) * 110], [Math.cos(a) * 220, Math.sin(a) * 220]], 20, "#ff4d4d");
  }
  g.restore();
};
export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };

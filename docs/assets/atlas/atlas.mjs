// RAMANUJAN DISCOVERY · Atlante spaziale.
// Resa grafica Canvas 2D con proiezione prospettica propria: nessuna dipendenza esterna,
// nessun WebGL richiesto, ogni fotogramma è funzione pura dello stato ricevuto.
// Ogni elemento disegnato rappresenta un dato esatto o una scelta qualitativa dichiarata.

import { sixteen, before } from "../model.mjs";

const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t0, t1, t) => smooth((t - t0) / (t1 - t0));

export const PALETTE = Object.freeze({
  ink: "#04060b", deep: "#070b14", node: [206, 226, 255], verified: [118, 240, 214],
  proved: [244, 200, 110], thread: [255, 236, 190], E: [118, 240, 214], A: [244, 176, 96],
  iota: [178, 150, 255], curve: [196, 168, 255], grid: [90, 120, 170]
});
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// ---------------------------------------------------------------------------
// Torri: numeri esatti. Torre −427: K, poi F₀ con 2 classi, F₁ con 8, poi ×3.
// Torre −7: K = F₀, poi F₁ con 4 classi, poi ×3. Le cardinalità per ogni livello
// seguono dalla formula del numero di classi degli ordini (dato pubblico A1/B1).
// Fino a F₄ coincidono con model.mjs (controllato all'avvio).
// ---------------------------------------------------------------------------
export const TOWERS = Object.freeze({
  t427: { branch: [2, 4, 3, 3, 3, 3, 3, 3], labels: ["K", "F₀", "F₁", "F₂", "F₃", "F₄", "F₅", "F₆", "F₇"], dataEdge: 5 },
  t7: { branch: [4, 3, 3, 3, 3, 3, 3], labels: ["F₀ = K", "F₁", "F₂", "F₃", "F₄", "F₅", "F₆", "F₇"], dataEdge: 2 }
});

export function towerCounts(id) {
  const out = [1];
  for (const b of TOWERS[id].branch) out.push(out.at(-1) * b);
  return out;
}

// Controllo di coerenza con il modello dati (ordini |Hₖ| per k = 0..4).
(() => {
  const c = towerCounts("t427");
  sixteen.forEach(({ k, order }) => { if (c[k + 1] !== order) throw new Error("tower/model mismatch"); });
  if (before.thresholds.join() !== "1,2,1") throw new Error("thresholds mismatch");
})();

const towerCache = new Map();
export function buildTower(id) {
  if (towerCache.has(id)) return towerCache.get(id);
  const { branch } = TOWERS[id];
  const levels = [{ angle: new Float32Array([0]), width: new Float32Array([1]), start: new Float32Array([0]), parent: new Int32Array([-1]) }];
  for (const b of branch) {
    const prev = levels.at(-1), n = prev.angle.length * b;
    const angle = new Float32Array(n), width = new Float32Array(n), start = new Float32Array(n), parent = new Int32Array(n);
    for (let p = 0; p < prev.angle.length; p++) {
      const w = prev.width[p] / b;
      for (let a = 0; a < b; a++) {
        const i = p * b + a;
        start[i] = prev.start[p] + a * w; width[i] = w; parent[i] = p;
        angle[i] = (start[i] + w / 2) * TAU;
      }
    }
    levels.push({ angle, width, start, parent });
  }
  const t = { id, levels };
  towerCache.set(id, t);
  return t;
}

export const towerGeom = Object.freeze({
  h: 0.78, r0: 0.62, r1: 0.43,
  y: i => i * 0.78,
  r: i => (i === 0 ? 0 : 0.62 + 0.43 * (i - 1))
});
// Anelli fantasma oltre l'ultimo livello disegnato: compressione verso l'alto (qualitativa).
export function ghostLevel(last, n) {
  const y = towerGeom.y(last) + 2.1 * (1 - Math.pow(0.72, n));
  const r = towerGeom.r(last) + 1.7 * (1 - Math.pow(0.72, n));
  return { y, r };
}

// ---------------------------------------------------------------------------
// Superficie di genere due. f = (C − a)² + s z² − r², C = |x−1|²|x+1|² (Cassini).
// Topologia esatta: genere 2; le rotazioni di π attorno a z, y, x sono simmetrie
// con 2, 2 e 6 punti fissi; la composizione delle prime due è la terza.
// ---------------------------------------------------------------------------
const SURF = { a: 1.05, r: 0.75, s: 4.2 };
const cassini = (x, y) => ((x - 1) ** 2 + y * y) * ((x + 1) ** 2 + y * y);
export const surfaceF = (x, y, z) => (cassini(x, y) - SURF.a) ** 2 + SURF.s * z * z - SURF.r * SURF.r;

function grad(f, x, y, z, e = 1e-3) {
  return [(f(x + e, y, z) - f(x - e, y, z)) / (2 * e), (f(x, y + e, z) - f(x, y - e, z)) / (2 * e), (f(x, y, z + e) - f(x, y, z - e)) / (2 * e)];
}
const norm3 = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// Surface nets su griglia regolare.
export function meshImplicit(f, [x0, y0, z0], [x1, y1, z1], N) {
  const nx = N, ny = Math.round(N * (y1 - y0) / (x1 - x0)), nz = Math.max(8, Math.round(N * (z1 - z0) / (x1 - x0)));
  const dx = (x1 - x0) / nx, dy = (y1 - y0) / ny, dz = (z1 - z0) / nz;
  const V = new Float32Array((nx + 1) * (ny + 1) * (nz + 1));
  const id = (i, j, k) => (k * (ny + 1) + j) * (nx + 1) + i;
  for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++)
    V[id(i, j, k)] = f(x0 + i * dx, y0 + j * dy, z0 + k * dz);
  const cell = new Int32Array(nx * ny * nz).fill(-1);
  const cid = (i, j, k) => (k * ny + j) * nx + i;
  const verts = [], normals = [];
  const corners = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const val = corners.map(([a, b, c]) => V[id(i + a, j + b, k + c)]);
    let mask = 0; val.forEach((v, n) => { if (v < 0) mask |= 1 << n; });
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, cnt = 0;
    for (const [p, q] of edges) {
      if ((val[p] < 0) === (val[q] < 0)) continue;
      const t = val[p] / (val[p] - val[q]);
      const A = corners[p], B = corners[q];
      sx += A[0] + (B[0] - A[0]) * t; sy += A[1] + (B[1] - A[1]) * t; sz += A[2] + (B[2] - A[2]) * t; cnt++;
    }
    const px = x0 + (i + sx / cnt) * dx, py = y0 + (j + sy / cnt) * dy, pz = z0 + (k + sz / cnt) * dz;
    cell[cid(i, j, k)] = verts.length / 3;
    verts.push(px, py, pz);
    normals.push(...norm3(grad(f, px, py, pz)));
  }
  const quads = [];
  const push = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; quads.push(...(flip ? [a, d, c, b] : [a, b, c, d])); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) {
    const s0 = V[id(i, j, k)] < 0, s1 = V[id(i + 1, j, k)] < 0;
    if (s0 !== s1) push(cell[cid(i, j - 1, k - 1)], cell[cid(i, j, k - 1)], cell[cid(i, j, k)], cell[cid(i, j - 1, k)], s1);
  }
  for (let k = 1; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 1; i < nx; i++) {
    const s0 = V[id(i, j, k)] < 0, s1 = V[id(i, j + 1, k)] < 0;
    if (s0 !== s1) push(cell[cid(i - 1, j, k - 1)], cell[cid(i - 1, j, k)], cell[cid(i, j, k)], cell[cid(i, j, k - 1)], s1);
  }
  for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    const s0 = V[id(i, j, k)] < 0, s1 = V[id(i, j, k + 1)] < 0;
    if (s0 !== s1) push(cell[cid(i - 1, j - 1, k)], cell[cid(i, j - 1, k)], cell[cid(i, j, k)], cell[cid(i - 1, j, k)], s1);
  }
  return { verts: new Float32Array(verts), normals: new Float32Array(normals), quads: new Int32Array(quads) };
}

const surfaceMeshes = new Map();
export function genusMesh(N = 72) {
  if (!surfaceMeshes.has(N)) surfaceMeshes.set(N, meshImplicit(surfaceF, [-1.75, -0.95, -0.55], [1.75, 0.95, 0.55], N));
  return surfaceMeshes.get(N);
}

// Punto sulla faccia superiore (z > 0) lungo un anello attorno al foro destro.
export function surfacePoint(t, side = 1) {
  const cx = 1, rr = 0.47;
  const x = cx + rr * Math.cos(t), y = 0.92 * rr * Math.sin(t);
  const q = SURF.r * SURF.r - (cassini(x, y) - SURF.a) ** 2;
  const z = side * Math.sqrt(Math.max(q, 0) / SURF.s);
  return [x, y, z];
}
export const involution = {
  E: ([x, y, z]) => [-x, -y, z],   // rotazione di π attorno a z: 2 punti fissi
  A: ([x, y, z]) => [-x, y, -z],   // rotazione di π attorno a y: 2 punti fissi
  iota: ([x, y, z]) => [x, -y, -z] // rotazione di π attorno a x: 6 punti fissi (iperellittica)
};
// Punti fissi, calcolati dalla stessa equazione.
export function fixedPoints() {
  const solve1 = (g, lo, hi) => { for (let n = 0; n < 80; n++) { const m = (lo + hi) / 2; (g(lo) * g(m) <= 0) ? (hi = m) : (lo = m); } return (lo + hi) / 2; };
  const zE = Math.sqrt((SURF.r ** 2 - (1 - SURF.a) ** 2) / SURF.s);
  const gy = y => surfaceF(0, y, 0);
  const yA = solve1(gy, 0.05, 1.2);
  const gx = x => surfaceF(x, 0, 0);
  const xs = []; let prev = gx(0.001);
  for (let x = 0.002; x < 1.9; x += 0.001) { const v = gx(x); if (prev * v < 0) xs.push(solve1(gx, x - 0.001, x)); prev = v; }
  return {
    E: [[0, 0, zE], [0, 0, -zE]],
    A: [[0, yA, 0], [0, -yA, 0]],
    iota: xs.flatMap(x => [[x, 0, 0], [-x, 0, 0]])
  };
}

// ---------------------------------------------------------------------------
// Camera e proiezione.
// ---------------------------------------------------------------------------
export function makeCamera({ yaw = 0, pitch = 0.3, dist = 9, target = [0, 2, 0], fov = 0.78 }, W, H) {
  const cp = Math.cos(pitch), eye = [target[0] + dist * cp * Math.sin(yaw), target[1] + dist * Math.sin(pitch), target[2] + dist * cp * Math.cos(yaw)];
  const f = norm3([target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]]);
  const r = norm3([-f[2], 0, f[0]]); // destra = f × su
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const focal = 0.5 * Math.min(H, W * 0.92) / Math.tan(fov / 2), cx = W / 2, cy = H / 2; // in verticale si adatta alla larghezza
  return {
    eye, focal, W, H,
    project(x, y, z, out) {
      const dx = x - eye[0], dy = y - eye[1], dz = z - eye[2];
      const xc = dx * r[0] + dy * r[1] + dz * r[2];
      const yc = dx * u[0] + dy * u[1] + dz * u[2];
      const zc = dx * f[0] + dy * f[1] + dz * f[2];
      out[0] = cx + (xc / zc) * focal; out[1] = cy - (yc / zc) * focal; out[2] = zc;
      return out;
    }
  };
}

// ---------------------------------------------------------------------------
// Renderer.
// ---------------------------------------------------------------------------
function glowSprite(rgb, size = 64) {
  const c = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(size, size) : Object.assign(document.createElement("canvas"), { width: size, height: size });
  const g = c.getContext("2d"), h = size / 2;
  const grd = g.createRadialGradient(h, h, 0, h, h, h);
  grd.addColorStop(0, rgba(rgb, 1)); grd.addColorStop(0.18, rgba(rgb, 0.55)); grd.addColorStop(0.5, rgba(rgb, 0.12)); grd.addColorStop(1, rgba(rgb, 0));
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  return c;
}

export function createAtlas(canvas, { fontSans = "system-ui, sans-serif", fontSerif = "Georgia, serif", maxLevel = 8, quality = "film", surfaceN = 46 } = {}) {
  // "film": resa piena, usata per il film (invariata). "live": stessa semantica, costo ridotto.
  const live = quality === "live";
  const ctx = canvas.getContext("2d", { alpha: false });
  const sprites = {};
  const sprite = key => (sprites[key] ??= glowSprite(PALETTE[key]));
  const P = [0, 0, 0], Q = [0, 0, 0];
  let W = 0, H = 0, dpr = 1;

  function resize(w, h, ratio) {
    dpr = ratio; W = Math.round(w * ratio); H = Math.round(h * ratio);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  }
  const px = v => v * H / 1080; // misure progettate per 1080 px di altezza

  let bgCache = null;
  function background(fade = 1) {
    ctx.globalCompositeOperation = "source-over";
    if (live) {
      if (!bgCache || bgCache.width !== W || bgCache.height !== H) {
        bgCache = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(W, H) : Object.assign(document.createElement("canvas"), { width: W, height: H });
        const b = bgCache.getContext("2d"), gg = b.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.62);
        gg.addColorStop(0, "#0c1424"); gg.addColorStop(0.55, "#070b14"); gg.addColorStop(1, "#030409");
        b.fillStyle = gg; b.fillRect(0, 0, W, H);
      }
      ctx.drawImage(bgCache, 0, 0);
      return;
    }
    const g = ctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.62);
    g.addColorStop(0, "#0c1424"); g.addColorStop(0.55, "#070b14"); g.addColorStop(1, "#030409");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function ringPath(cam, y, r, segs = 96) {
    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * TAU;
      cam.project(r * Math.cos(a), y, r * Math.sin(a), P);
      if (P[2] <= 0.05) continue;
      s ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1]);
    }
  }

  function levelColor(i, st, id) {
    const edge = TOWERS[id].dataEdge;
    if (st.proofFront != null && i > edge && towerGeom.y(i) <= st.proofFront) return PALETTE.proved;
    if (st.verify != null && i <= Math.min(edge, st.verify)) return PALETTE.verified;
    return PALETTE.node;
  }

  function drawTower(cam, st) {
    const id = st.tower ?? "t427";
    const T = buildTower(id), last = Math.min(T.levels.length - 1, maxLevel);
    const grow = st.grow ?? last, alpha = st.towerAlpha ?? 1, spin = st.spin ?? 0;
    if (alpha <= 0.001) return;
    ctx.globalCompositeOperation = "lighter";
    const counts = towerCounts(id);
    // anelli di livello
    for (let i = 1; i <= Math.min(last, Math.ceil(grow)); i++) {
      const a = clamp(grow - i + 1) * alpha;
      const col = levelColor(i, st, id);
      const isEdge = st.boundary && i === TOWERS[id].dataEdge, hi = st.highlight === i;
      ringPath(cam, towerGeom.y(i), towerGeom.r(i));
      ctx.strokeStyle = rgba(hi ? [255, 255, 255] : col, (hi ? 0.95 : isEdge ? 0.9 : 0.16) * a);
      ctx.lineWidth = px(hi ? 2.8 : isEdge ? 2.2 : 1);
      ctx.stroke();
    }
    // anelli fantasma oltre l'ultimo livello: l'infinità dei piani (qualitativa)
    if (st.ghosts) {
      for (let n = 1; n <= 14; n++) {
        const g = ghostLevel(last, n), a = st.ghosts * alpha * Math.pow(0.86, n) * 0.5;
        const gold = st.proofFront != null && g.y <= st.proofFront;
        ringPath(cam, g.y, g.r, 120);
        ctx.strokeStyle = rgba(gold ? PALETTE.proved : PALETTE.node, a);
        ctx.lineWidth = px(1);
        ctx.stroke();
      }
    }
    // archi di proiezione padre→figlio e nodi
    for (let i = 1; i <= last; i++) {
      const g = clamp(grow - (i - 1));
      if (g <= 0) break;
      const L = T.levels[i], Lp = T.levels[i - 1];
      const y = towerGeom.y(i), r = towerGeom.r(i), yp = towerGeom.y(i - 1), rp = towerGeom.r(i - 1);
      const n = L.angle.length, col = levelColor(i, st, id);
      const edgeA = alpha * Math.min(0.55, 2.2 / Math.sqrt(n)) * (st.edgeBoost ?? 1);
      ctx.beginPath();
      for (let c = 0; c < n; c++) {
        const ap = Lp.angle[L.parent[c]] + spin, ac = L.angle[c] + spin;
        cam.project(rp * Math.cos(ap), yp, rp * Math.sin(ap), P);
        const tx = lerp(rp * Math.cos(ap), r * Math.cos(ac), g), ty = lerp(yp, y, g), tz = lerp(rp * Math.sin(ap), r * Math.sin(ac), g);
        cam.project(tx, ty, tz, Q);
        if (P[2] > 0.05 && Q[2] > 0.05) { ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); }
      }
      ctx.strokeStyle = rgba(col, edgeA);
      ctx.lineWidth = px(0.8);
      ctx.stroke();
      if (g < 1) continue;
      const big = n <= 24, size = px(big ? 26 : n <= 216 ? 12 : 6);
      const dotA = alpha * Math.min(1, 6 / Math.sqrt(n));
      if (live && n > 72) {
        // stessa posizione e stesso numero di punti, resi come piccoli quadrati in un solo riempimento
        ctx.fillStyle = rgba(col, Math.min(1, dotA * 1.6));
        ctx.beginPath();
        const base = px(n <= 216 ? 3.2 : 2.2);
        for (let c = 0; c < n; c++) {
          const a = L.angle[c] + spin;
          cam.project(r * Math.cos(a), y, r * Math.sin(a), P);
          if (P[2] <= 0.05) continue;
          const s = base * (9 / P[2]);
          ctx.rect(P[0] - s / 2, P[1] - s / 2, s, s);
        }
        ctx.fill();
        continue;
      }
      ctx.globalAlpha = dotA;
      const spr = sprite(col === PALETTE.proved ? "proved" : col === PALETTE.verified ? "verified" : "node");
      for (let c = 0; c < n; c++) {
        const a = L.angle[c] + spin;
        cam.project(r * Math.cos(a), y, r * Math.sin(a), P);
        if (P[2] <= 0.05) continue;
        const s = size * (9 / P[2]);
        ctx.drawImage(spr, P[0] - s / 2, P[1] - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    }
    // radice K
    cam.project(0, 0, 0, P);
    if (P[2] > 0.05) { const s = px(40) * (9 / P[2]) * alpha; ctx.drawImage(sprite("node"), P[0] - s / 2, P[1] - s / 2, s, s); }
    // scansione del calcolo finito
    if (st.scan != null && st.scan >= 0) {
      const ys = towerGeom.y(st.scan), rs = towerGeom.r(Math.max(1, st.scan)) + 0.12;
      for (let w = 0; w < 3; w++) {
        ringPath(cam, ys - w * 0.04, rs);
        ctx.strokeStyle = rgba(PALETTE.verified, 0.5 / (w + 1) * alpha);
        ctx.lineWidth = px(3 - w);
        ctx.stroke();
      }
    }
    // fronte della dimostrazione
    if (st.proofFront != null && st.proofGlow) {
      const yf = st.proofFront;
      const rf = yf <= towerGeom.y(last) ? towerGeom.r(yf / towerGeom.h) : ghostLevel(last, 14).r;
      ringPath(cam, yf, rf + 0.08, 140);
      ctx.strokeStyle = rgba(PALETTE.proved, 0.75 * st.proofGlow * alpha);
      ctx.lineWidth = px(2.4);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  // 16 fili = 16 direzioni indipendenti del gruppo dei punti (rango esatto).
  // Nascita: 2 su K, 2 su F₀, 4 su F₁, 8 su F₂. Disposizione angolare arbitraria.
  const THREAD_GROUPS = [[0, 8], [4, 12], [2, 6, 10, 14], [1, 3, 5, 7, 9, 11, 13, 15]];
  function drawThreads(cam, st) {
    if (!st.threads) return;
    const id = st.tower ?? "t427", T = buildTower(id), last = Math.min(T.levels.length - 1, maxLevel);
    const top = ghostLevel(last, 14).y, rT = st.threadRadius ?? 0.46, births = st.threadBirth ?? [0, 1, 2, 3];
    const groups = st.threadGroups ?? THREAD_GROUPS;
    ctx.globalCompositeOperation = "lighter";
    groups.forEach((idx, gi) => {
      const g = clamp(st.threads - gi);
      if (g <= 0) return;
      const yb = towerGeom.y(births[gi]);
      const yTop = lerp(yb, top, smooth(clamp((st.threadRise ?? st.threads) - gi)));
      for (const k of idx) {
        const a = (k / 16) * TAU + 0.2;
        const x = rT * Math.cos(a), z = rT * Math.sin(a);
        cam.project(x, yb, z, P); cam.project(x, yTop, z, Q);
        if (P[2] <= 0.05 || Q[2] <= 0.05) continue;
        const goldTop = st.proofFront != null ? Math.min(yTop, st.proofFront) : null;
        for (const [w, al] of [[6, 0.05], [2.4, 0.14], [1, 0.95]]) {
          ctx.lineWidth = px(w);
          ctx.strokeStyle = rgba(PALETTE.thread, al * g * (st.threadAlpha ?? 1));
          ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); ctx.stroke();
        }
        // nascita: lampo al livello in cui la direzione compare
        const flash = (1 - clamp((st.threads - gi) * 1.6)) * (st.threadAlpha ?? 1);
        if (flash > 0) { const s = px(70) * flash * (9 / P[2]); ctx.drawImage(sprite("thread"), P[0] - s / 2, P[1] - s / 2, s, s); }
        if (goldTop != null && goldTop > towerGeom.y(TOWERS[id].dataEdge)) {
          cam.project(x, towerGeom.y(TOWERS[id].dataEdge), z, P); cam.project(x, goldTop, z, Q);
          ctx.lineWidth = px(1.6); ctx.strokeStyle = rgba(PALETTE.proved, 0.7 * g * (st.threadAlpha ?? 1));
          ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); ctx.stroke();
        }
      }
    });
    ctx.globalCompositeOperation = "source-over";
  }

  // Strati di BEFORE STABILITY sulla torre −7: rango, Jacobiano, punti di X.
  function drawStrata(cam, st) {
    if (!st.strata) return;
    const a = st.strata, prog = st.strataLevel ?? 4, yMax = towerGeom.y(4.6);
    ctx.globalCompositeOperation = "lighter";
    const col = { rank: PALETTE.thread, jac: PALETTE.verified, curve: PALETTE.curve };
    const X = { curve: -2.3, rank: 0, jac: 2.3 };
    const thresholds = { rank: 1, jac: 2, curve: 1 };
    const yNow = towerGeom.y(Math.min(prog, 4.6));
    for (const key of ["curve", "rank", "jac"]) {
      const x = X[key], th = thresholds[key], yTh = towerGeom.y(th);
      // tratto in cui l'oggetto cambia (fino alla soglia)
      cam.project(x, 0, 0, P); cam.project(x, Math.min(yTh, yNow), 0, Q);
      ctx.setLineDash([px(5), px(6)]); ctx.lineWidth = px(1.5); ctx.strokeStyle = rgba(col[key], 0.55 * a);
      ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); ctx.stroke(); ctx.setLineDash([]);
      // oltre la soglia: fascio fermo (l'oggetto non cambia più)
      if (yNow > yTh) {
        cam.project(x, yTh, 0, P); cam.project(x, yNow, 0, Q);
        for (const [w, al] of [[16, 0.05], [6, 0.13], [2, 0.9]]) {
          ctx.lineWidth = px(w); ctx.strokeStyle = rgba(col[key], al * a);
          ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); ctx.stroke();
        }
        cam.project(x, yTh, 0, P);
        const s = px(90) * (9 / P[2]) * a;
        ctx.drawImage(sprite(key === "rank" ? "thread" : key === "jac" ? "verified" : "curve"), P[0] - s / 2, P[1] - s / 2, s, s);
      }
      for (let i = 0; i <= Math.min(4, Math.floor(prog)); i++) {
        cam.project(x, towerGeom.y(i), 0, P);
        if (P[2] <= 0.05) continue;
        ctx.strokeStyle = rgba(col[key], (i <= th ? 0.85 : 0.4) * a);
        ctx.lineWidth = px(1.4);
        ctx.beginPath(); ctx.arc(P[0], P[1], px(9) * (9 / P[2]), 0, TAU); ctx.stroke();
      }
    }
    // Jacobiano: tre classi laterali 0, c, 2c a F₂ (indice 3 esatto)
    if (prog >= 2) {
      const k = clamp(prog - 2) * a;
      for (let c = 0; c < 3; c++) {
        cam.project(X.jac + 0.55 * (c - 1), towerGeom.y(2), 0.35, P);
        const s = px(c === 0 ? 46 : 38) * (9 / P[2]) * k;
        ctx.drawImage(sprite("verified"), P[0] - s / 2, P[1] - s / 2, s, s);
      }
    }
    // rango: 4 fili nascono a F₁
    if (prog >= 1) {
      for (let n = 0; n < 4; n++) {
        const ang = n * TAU / 4 + 0.4, x = X.rank + 0.2 * Math.cos(ang), z = 0.2 * Math.sin(ang);
        cam.project(x, towerGeom.y(1), z, P); cam.project(x, yNow, z, Q);
        ctx.lineWidth = px(1.4); ctx.strokeStyle = rgba(PALETTE.thread, 0.85 * a * clamp(prog - 1));
        ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); ctx.stroke();
      }
    }
    // punti di X: il testimone P⋆ compare a F₁ (unico punto disegnato)
    if (prog >= 1) {
      cam.project(X.curve + 0.42, towerGeom.y(1), 0.3, P);
      const s = px(60) * (9 / P[2]) * clamp(prog - 1) * a;
      ctx.drawImage(sprite("curve"), P[0] - s / 2, P[1] - s / 2, s, s);
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function drawLabels(cam, st, labels) {
    if (!labels?.length) return;
    ctx.globalCompositeOperation = "source-over";
    for (const L of labels) {
      cam.project(L.x, L.y, L.z, P);
      if (P[2] <= 0.05) continue;
      ctx.font = `${L.weight ?? 500} ${px(L.size ?? 15)}px ${L.serif ? fontSerif : fontSans}`;
      ctx.fillStyle = rgba(L.color ?? [200, 215, 235], L.alpha ?? 0.8);
      ctx.textAlign = L.align ?? "left"; ctx.textBaseline = "middle";
      ctx.fillText(L.text, P[0] + px(L.dx ?? 0), P[1] + px(L.dy ?? 0));
    }
  }

  // --- superficie e quozienti ----------------------------------------------
  function rotY(v, a) { const c = Math.cos(a), s = Math.sin(a); return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]]; }
  function rotX(v, a) { const c = Math.cos(a), s = Math.sin(a); return [v[0], c * v[1] - s * v[2], s * v[1] + c * v[2]]; }
  // modello → mondo: il piano dei fori diventa quasi frontale, la torre ha y verso l'alto
  const toWorld = (v, m) => { let w = rotX([v[0], v[1], v[2]], m.tilt ?? -1.15); w = rotY(w, m.spin ?? 0); return [w[0] * m.scale + m.at[0], w[1] * m.scale + m.at[1], w[2] * m.scale + m.at[2]]; };

  function drawMesh(cam, mesh, m, style) {
    const { verts, normals, quads } = mesh, nq = quads.length / 4;
    const nv = verts.length / 3;
    const sx = new Float32Array(nv), sy = new Float32Array(nv), sz = new Float32Array(nv), lum = new Float32Array(nv), side = new Float32Array(nv);
    const light = norm3([-0.4, 0.8, 0.6]);
    for (let v = 0; v < nv; v++) {
      const w = toWorld([verts[3 * v], verts[3 * v + 1], verts[3 * v + 2]], m);
      cam.project(w[0], w[1], w[2], P); sx[v] = P[0]; sy[v] = P[1]; sz[v] = P[2];
      let n = rotY(rotX([normals[3 * v], normals[3 * v + 1], normals[3 * v + 2]], m.tilt ?? -1.15), m.spin ?? 0);
      const view = norm3([cam.eye[0] - w[0], cam.eye[1] - w[1], cam.eye[2] - w[2]]);
      const ndl = Math.max(0, n[0] * light[0] + n[1] * light[1] + n[2] * light[2]);
      const ndv = Math.abs(n[0] * view[0] + n[1] * view[1] + n[2] * view[2]);
      lum[v] = 0.16 + 0.6 * ndl + 0.55 * Math.pow(1 - ndv, 2.2);
      side[v] = style.domain ? verts[3 * v] : 1;
    }
    const order = new Int32Array(nq), depth = new Float32Array(nq);
    for (let q = 0; q < nq; q++) { order[q] = q; const b = 4 * q; depth[q] = sz[quads[b]] + sz[quads[b + 1]] + sz[quads[b + 2]] + sz[quads[b + 3]]; }
    order.sort((a, b) => depth[b] - depth[a]);
    const base = style.color ?? [150, 170, 210], alpha = style.alpha ?? 1;
    ctx.globalCompositeOperation = "source-over";
    for (let o = 0; o < nq; o++) {
      const b = 4 * order[o], a = quads[b], c = quads[b + 1], d = quads[b + 2], e = quads[b + 3];
      if (sz[a] <= 0.05) continue;
      let l = (lum[a] + lum[c] + lum[d] + lum[e]) / 4;
      let col = base;
      if (style.domain != null) {
        const xm = (side[a] + side[c] + side[d] + side[e]) / 4;
        const inDomain = xm > 0;
        col = inDomain ? style.domainColor : base;
        l *= inDomain ? 1 : 0.42 + 0.58 * (1 - style.domain);
      }
      ctx.fillStyle = `rgba(${Math.min(255, col[0] * l) | 0},${Math.min(255, col[1] * l) | 0},${Math.min(255, col[2] * l) | 0},${alpha})`;
      if (live) {
        // quad leggermente dilatato attorno al baricentro: copre le cuciture senza un secondo tratto
        const gx = (sx[a] + sx[c] + sx[d] + sx[e]) / 4, gy = (sy[a] + sy[c] + sy[d] + sy[e]) / 4, k = 1.12;
        ctx.beginPath(); ctx.moveTo(gx + (sx[a] - gx) * k, gy + (sy[a] - gy) * k); ctx.lineTo(gx + (sx[c] - gx) * k, gy + (sy[c] - gy) * k);
        ctx.lineTo(gx + (sx[d] - gx) * k, gy + (sy[d] - gy) * k); ctx.lineTo(gx + (sx[e] - gx) * k, gy + (sy[e] - gy) * k); ctx.closePath(); ctx.fill();
        continue;
      }
      ctx.beginPath(); ctx.moveTo(sx[a], sy[a]); ctx.lineTo(sx[c], sy[c]); ctx.lineTo(sx[d], sy[d]); ctx.lineTo(sx[e], sy[e]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.6; ctx.stroke();
    }
  }

  const torusCache = new Map();
  function torusMesh(R = 1, r = 0.38, nu = 84, nv = 32) {
    const key = `${R}:${r}:${nu}:${nv}`;
    if (torusCache.has(key)) return torusCache.get(key);
    const verts = [], normals = [], quads = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const u = i / nu * TAU, v = j / nv * TAU;
      verts.push((R + r * Math.cos(v)) * Math.cos(u), (R + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v));
      normals.push(Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v));
      const a = i * nv + j, b = ((i + 1) % nu) * nv + j, c = ((i + 1) % nu) * nv + (j + 1) % nv, d = i * nv + (j + 1) % nv;
      quads.push(a, b, c, d);
    }
    const m = { verts: new Float32Array(verts), normals: new Float32Array(normals), quads: new Int32Array(quads) };
    torusCache.set(key, m);
    return m;
  }
  const torusPoint = (u, v, R = 1, r = 0.38) => [(R + r * Math.cos(v)) * Math.cos(u), (R + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v)];

  function dot(cam, w, key, size, a = 1) {
    cam.project(w[0], w[1], w[2], P);
    if (P[2] <= 0.05) return null;
    const s = px(size) * (9 / P[2]);
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = a;
    ctx.drawImage(sprite(key), P[0] - s / 2, P[1] - s / 2, s, s);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    return [P[0], P[1]];
  }
  function line(cam, a, b, rgb, al, w = 1, dash = null) {
    cam.project(a[0], a[1], a[2], P); cam.project(b[0], b[1], b[2], Q);
    if (P[2] <= 0.05 || Q[2] <= 0.05) return;
    ctx.globalCompositeOperation = "lighter";
    ctx.setLineDash(dash ? dash.map(px) : []);
    ctx.strokeStyle = rgba(rgb, al); ctx.lineWidth = px(w);
    ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); ctx.stroke();
    ctx.setLineDash([]); ctx.globalCompositeOperation = "source-over";
  }

  function drawSurface(cam, st) {
    const S = st.surface; if (!S || S.alpha <= 0.001) return;
    const m = { at: S.at ?? [0, 2.6, 0], scale: S.scale ?? 1.55, spin: S.spin ?? 0, tilt: S.tilt ?? -1.15 };
    const mesh = genusMesh(S.resolution ?? (live ? surfaceN : 72));
    drawMesh(cam, mesh, m, { color: [128, 150, 205], alpha: S.alpha, domain: S.domain ?? null, domainColor: S.domainKey === "A" ? [214, 160, 96] : [96, 205, 184] });
    const W = v => toWorld(v, m);
    // assi di simmetria e punti fissi
    const axes = { E: [[0, 0, 1.25], PALETTE.E], A: [[0, 1.45, 0], PALETTE.A], iota: [[2.15, 0, 0], PALETTE.iota] };
    const fp = fixedPoints();
    for (const k of ["E", "A", "iota"]) {
      const s = S.axes?.[k] ?? 0; if (s <= 0) continue;
      const [v, col] = axes[k];
      line(cam, W(v.map(c => -c)), W(v), col, 0.55 * s * S.alpha, 1.2, [6, 5]);
      for (const p of fp[k]) dot(cam, W(p), k === "E" ? "E" : k === "A" ? "A" : "iota", 30, s * S.alpha);
    }
    // P e le sue immagini
    if (S.point != null) {
      const p = surfacePoint(S.point);
      const imgs = { E: involution.E(p), A: involution.A(p), iota: involution.iota(p) };
      const show = S.images ?? {};
      dot(cam, W(p), "thread", 54, S.alpha);
      for (const k of ["E", "A", "iota"]) if (show[k]) {
        dot(cam, W(imgs[k]), k === "E" ? "E" : k === "A" ? "A" : "iota", 44, show[k] * S.alpha);
        line(cam, W(p), W(imgs[k]), k === "E" ? PALETTE.E : k === "A" ? PALETTE.A : PALETTE.iota, 0.35 * show[k] * S.alpha, 1, [3, 4]);
      }
      // quozienti: P e σP vanno nello stesso punto del toro
      for (const [k, at, rotSpin] of [["E", S.torusE, 0.4], ["A", S.torusA, -0.4]]) {
        const tv = S.tori?.[k] ?? 0; if (tv <= 0) continue;
        const tm = { at, scale: S.torusScale ?? 0.55, spin: rotSpin + (S.spin ?? 0) * 0.5, tilt: -1.0 };
        drawMesh(cam, live ? torusMesh(1, 0.38, surfaceN < 40 ? 32 : 44, surfaceN < 40 ? 12 : 16) : torusMesh(), tm, { color: k === "E" ? [86, 190, 170] : [200, 150, 90], alpha: tv });
        const target = toWorld(torusPoint(S.point, 1.1), tm);
        const pair = k === "E" ? imgs.E : imgs.A;
        const col = k === "E" ? PALETTE.E : PALETTE.A;
        line(cam, W(p), target, col, 0.5 * tv, 1.1);
        line(cam, W(pair), target, col, 0.5 * tv, 1.1);
        dot(cam, target, k === "E" ? "E" : "A", 60, tv);
      }
    }
  }

  function render(st) {
    const cam = makeCamera(st.cam ?? {}, W, H);
    background();
    if (st.mode !== "surface") { drawTower(cam, st); drawThreads(cam, st); drawStrata(cam, st); }
    if (st.surface) drawSurface(cam, st);
    drawLabels(cam, st, st.labels);
    if (st.fade != null && st.fade < 1) { ctx.fillStyle = `rgba(3,4,9,${1 - st.fade})`; ctx.fillRect(0, 0, W, H); }
    return cam;
  }

  return { canvas, ctx, resize, render, get size() { return [W, H]; } };
}

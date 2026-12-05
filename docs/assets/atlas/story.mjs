// RAMANUJAN DISCOVERY · Prologo: sceneggiatura deterministica.
// frameAt(t, lang) restituisce lo stato completo del fotogramma: lo stesso codice
// alimenta l'esperienza dal vivo e il rendering del film fotogramma per fotogramma.

import { clamp, ease, lerp, smooth, towerGeom, ghostLevel, towerCounts } from "./atlas.mjs";

export const DURATION = 58;

export const CHAPTERS = Object.freeze([
  { id: "growth", t: 0, it: "I · La torre", en: "I · The tower" },
  { id: "stability", t: 12, it: "II · Stabilità", en: "II · Stability" },
  { id: "proof", t: 26, it: "III · Dal finito all'infinito", en: "III · From finite to infinite" },
  { id: "beyond", t: 40, it: "IV · Oltre il dominio", en: "IV · Beyond the domain" },
  { id: "close", t: 54, it: "Ramanujan Discovery", en: "Ramanujan Discovery" }
]);

// Didascalie: nessuna formula. Ogni frase corrisponde a un enunciato dimostrato
// o a un fatto pubblico.
export const CAPTIONS = Object.freeze([
  { t0: 0.9, t1: 5.7, it: "Un campo di numeri. Sopra di esso, una torre di campi sempre più grandi.", en: "A number field. Above it, a tower of ever larger fields." },
  { t0: 6.1, t1: 11.7, it: "Ogni piano moltiplica il precedente. La torre non finisce.", en: "Each floor multiplies the one below. The tower never ends." },
  { t0: 12.5, t1: 18.9, it: "Nella torre vive una curva ellittica. Le sue soluzioni formano un gruppo con 2, poi 4, 8, 16 direzioni indipendenti.", en: "An elliptic curve lives in the tower. Its solutions form a group with 2, then 4, 8, 16 independent directions." },
  { t0: 19.4, t1: 25.7, it: "Poi il gruppo si ferma: resta esattamente lo stesso, mentre i campi continuano a crescere.", en: "Then the group stops: it stays exactly the same while the fields keep growing." },
  { t0: 26.4, t1: 31.5, it: "Il calcolo esatto controlla i piani fino a un bordo preciso.", en: "Exact computation checks the floors up to a precise edge." },
  { t0: 32.0, t1: 39.4, it: "Oltre il bordo, una dimostrazione garantisce la stessa conclusione per tutti gli infiniti piani.", en: "Beyond the edge, a proof guarantees the same conclusion for all the infinitely many floors." },
  { t0: 40.4, t1: 45.3, it: "Gli stessi strumenti raggiungono un oggetto diverso: una curva di genere due.", en: "The same tools reach a different object: a curve of genus two." },
  { t0: 45.7, t1: 49.6, it: "Due simmetrie la proiettano su due curve ellittiche: un punto e il suo simmetrico diventano uno.", en: "Two symmetries project it onto two elliptic curves: a point and its mirror image become one." },
  { t0: 50.0, t1: 54.2, it: "Nella sua torre, i punti della curva si fermano al primo piano. Il loro gruppo, al secondo.", en: "In its tower, the curve's points stop at the first floor. Their group, at the second." },
  { t0: 54.6, t1: 58.0, it: "Due risultati dimostrati. Verifiche finite che chiunque può ripetere.", en: "Two proved results. Finite checks anyone can repeat.", final: true }
]);

const LEGEND = {
  verified: { it: "verificato con il calcolo esatto", en: "checked by exact computation" },
  proved: { it: "dimostrato per ogni piano", en: "proved for every floor" },
  threads: { it: "direzioni indipendenti del gruppo", en: "independent directions of the group" },
  classes: { it: "elementi di simmetria di ciascun campo", en: "symmetries of each field" }
};

const fmt = (n, lang) => n.toLocaleString(lang === "en" ? "en-US" : "it-IT");

function camLerp(a, b, k) {
  return {
    yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k), dist: lerp(a.dist, b.dist, k), fov: lerp(a.fov ?? 0.78, b.fov ?? 0.78, k),
    target: [0, 1, 2].map(i => lerp(a.target[i], b.target[i], k))
  };
}

const LAST = 8; // ultimo piano disegnato punto per punto (F₇)
const TOP = () => ghostLevel(LAST, 14).y;

export function frameAt(t, lang = "it", { reduced = false } = {}) {
  t = clamp(t, 0, DURATION);
  const st = { cam: null, tower: "t427", labels: [], hud: {}, legend: [], chapter: 0 };
  for (let c = 0; c < CHAPTERS.length; c++) if (t >= CHAPTERS[c].t) st.chapter = c;
  const spinBase = 0.02 * t;

  // --- I · crescita della torre --------------------------------------------
  const grow = lerp(0, LAST, Math.pow(ease(1.1, 11.2, t), 0.92));
  st.grow = grow; st.spin = spinBase;
  const camA0 = { yaw: -0.75, pitch: 0.5, dist: 6.2, target: [0, 0.4, 0] };
  const camA1 = { yaw: 0.25, pitch: 0.34, dist: 12.5, target: [0, 3.0, 0] };
  st.cam = camLerp(camA0, camA1, ease(0.5, 12, t));

  // --- II · fili del rango --------------------------------------------------
  const threads = t < 12 ? 0 : clamp((t - 12.6) / 1.55, 0, 4);
  st.threads = threads;
  st.threadBirth = [0, 1, 2, 3];
  st.ghosts = ease(19, 25, t);
  if (t >= 12) {
    const camB0 = { yaw: 0.25, pitch: 0.34, dist: 12.5, target: [0, 3.0, 0] };
    const camB1 = { yaw: 0.6, pitch: 0.22, dist: 9.2, target: [0, 2.0, 0] };
    const camB2 = { yaw: 1.05, pitch: 0.02, dist: 13.5, target: [0, 6.2, 0] };
    st.cam = t < 19 ? camLerp(camB0, camB1, ease(12, 15.5, t)) : camLerp(camB1, camB2, ease(19, 25.5, t));
  }

  // --- III · dal finito all'infinito ----------------------------------------
  if (t >= 26) {
    const camC0 = { yaw: 1.05, pitch: 0.02, dist: 13.5, target: [0, 6.2, 0] };
    const camC1 = { yaw: 1.5, pitch: 0.36, dist: 17.5, target: [0, 4.2, 0] };
    st.cam = camLerp(camC0, camC1, ease(26, 30, t));
    st.scan = t < 31 ? lerp(0, 5, ease(26.6, 30.6, t)) : null;
    st.verify = lerp(-1, 5, ease(26.6, 30.6, t));
    st.boundary = t > 30.4;
    if (t >= 31.6) {
      st.proofFront = lerp(towerGeom.y(5), TOP() + 0.2, ease(32, 37.8, t));
      st.proofGlow = 1 - 0.6 * ease(37.4, 39, t);
    }
    st.legend = ["verified", ...(t >= 31.6 ? ["proved"] : [])];
  }

  // --- IV · oltre il dominio -------------------------------------------------
  if (t >= 39.6) {
    const out = ease(39.6, 41.4, t);
    st.towerAlpha = 1 - out; st.threadAlpha = 1 - out;
    if (out >= 1) { st.threads = 0; st.grow = 0; }
    const inS = ease(40.2, 42.4, t) * (1 - ease(49.4, 50.4, t));
    const P = 0.35 + 0.55 * Math.sin((t - 42) * 0.55);
    st.surface = {
      alpha: inS, spin: 0.25 * Math.sin((t - 40) * 0.22), tilt: -0.62, at: [0, 2.7, 0], scale: 1.45,
      axes: { E: ease(42.6, 43.6, t), A: ease(43.4, 44.4, t), iota: 0.35 * ease(44, 45, t) },
      point: t >= 42.4 ? P : null,
      images: { E: ease(43.2, 44, t), A: ease(44, 44.8, t) },
      tori: { E: ease(45.6, 46.8, t), A: ease(46.3, 47.5, t) },
      torusE: [-3.05, 4.55, -0.4], torusA: [3.05, 4.55, -0.4], torusScale: 0.62,
      domain: null
    };
    st.cam = camLerp({ yaw: 1.5, pitch: 0.36, dist: 17.5, target: [0, 4.2, 0] }, { yaw: 0.04, pitch: 0.2, dist: 8.6, target: [0, 3.15, 0] }, ease(39.6, 42.6, t));
    st.legend = [];
  }
  if (t >= 49.4) {
    const inT = ease(49.6, 50.8, t) * (1 - ease(53.6, 54.6, t));
    st.mode = "tower";
    st.tower = "t7"; st.towerAlpha = 0.32 * inT; st.grow = lerp(0, 5, ease(49.6, 50.6, t)); st.threads = 0; st.ghosts = 0.4 * inT;
    st.strata = inT; st.strataLevel = lerp(0, 4.6, ease(50.2, 53.4, t));
    st.verify = null; st.proofFront = null; st.boundary = false;
    st.cam = { yaw: 0.04 + 0.015 * (t - 49.4), pitch: 0.14, dist: 9.6, target: [0, 2.15, 0] };
    const L = (x, y, z, text, color, extra = {}) => st.labels.push({ x, y, z, text, color, alpha: 0.95 * inT, size: 24, ...extra });
    const en = lang === "en", yTop = towerGeom.y(4.6) + 0.45;
    L(-2.3, yTop, 0, en ? "points of the curve" : "punti della curva", [196, 168, 255], { align: "center" });
    L(0, yTop, 0, en ? "rank" : "rango", [255, 236, 190], { align: "center" });
    L(2.3, yTop, 0, en ? "group of points" : "gruppo dei punti", [118, 240, 214], { align: "center" });
    if (st.strataLevel > 1) {
      L(-2.3, towerGeom.y(1), 0, en ? "stops at F₁" : "si ferma a F₁", [196, 168, 255], { dx: 26, size: 19 });
      L(0, towerGeom.y(1), 0, en ? "stops at F₁" : "si ferma a F₁", [255, 236, 190], { dx: 26, size: 19 });
    }
    if (st.strataLevel > 2) L(2.3, towerGeom.y(2), 0, en ? "×3, then stops at F₂" : "×3, poi si ferma a F₂", [118, 240, 214], { dx: 26, size: 19 });
  }
  // --- chiusura ---------------------------------------------------------------
  if (t >= 54) {
    const k = ease(54.2, 56, t);
    st.tower = "t427"; st.strata = 0; st.mode = "tower";
    st.towerAlpha = 0.34 * k; st.grow = LAST; st.threads = 4; st.threadAlpha = 0.42 * k; st.ghosts = 0.6 * k;
    st.proofFront = TOP() + 0.2; st.proofGlow = 0; st.verify = 5; st.boundary = false;
    st.cam = { yaw: 1.9 + 0.03 * (t - 54), pitch: 0.1, dist: 15.5, target: [0, 7.4, 0] };
    st.labels = [];
    st.surface = null;
    st.title = k;
  }

  // etichette dei piani (nomi esatti, posizione qualitativa)
  if (t < 39.6 && t > 1.5) {
    const names = ["K", "F₀", "F₁", "F₂", "F₃", "F₄"];
    const la = (t < 26 ? 0.55 : 0.75) * (1 - ease(38.8, 39.6, t));
    names.forEach((n, i) => {
      if (i > st.grow + 0.2) return;
      st.labels.push({ x: towerGeom.r(i) + 0.22, y: towerGeom.y(i), z: 0, text: n, color: i === 5 && st.boundary ? [118, 240, 214] : [170, 190, 220], alpha: la, size: 16 });
    });
    if (st.boundary) st.labels.push({ x: towerGeom.r(5) + 0.22, y: towerGeom.y(5) - 0.32, z: 0, text: lang === "en" ? "edge of computation" : "bordo del calcolo", color: [118, 240, 214], alpha: 0.85 * (1 - ease(38.8, 39.6, t)), size: 15 });
  }

  // --- HUD: contatori esatti ---------------------------------------------------
  const counts = towerCounts(st.tower);
  const sub = n => String(n).split("").map(d => "₀₁₂₃₄₅₆₇₈₉"[d]).join("");
  const countAt = i => i < counts.length ? counts[i] : counts.at(-1) * Math.pow(3, i - counts.length + 1);
  const floorName = i => (i === 0 ? "K" : "F" + sub(i - 1));
  const setFloor = i => {
    st.hud.level = { label: lang === "en" ? "floor" : "piano", value: floorName(i) };
    st.hud.degree = { label: lang === "en" ? "degree over ℚ" : "grado su ℚ", value: fmt(2 * countAt(i), lang) };
  };
  if (t < 12.6) setFloor(Math.max(0, Math.min(LAST, Math.floor(st.grow + 1e-6))));
  else if (t < 19) {
    const g = Math.min(3, Math.floor(threads + 1e-6));
    setFloor(g); st.hud.rank = { label: lang === "en" ? "rank" : "rango", value: String([2, 4, 8, 16][g]) };
  } else if (t < 39.6) {
    setFloor(3 + Math.floor(lerp(0, 11, ease(19.6, 25.4, t))));
    st.hud.rank = { label: lang === "en" ? "rank" : "rango", value: "16" };
  }
  st.caption = CAPTIONS.find(c => t >= c.t0 && t <= c.t1) ?? null;
  if (st.caption) st.captionAlpha = Math.min(ease(st.caption.t0, st.caption.t0 + 0.45, t), 1 - ease(st.caption.t1 - 0.45, st.caption.t1, t));
  st.legendText = st.legend.map(k => ({ key: k, text: LEGEND[k][lang] }));
  if (reduced) { st.spin = 0; }
  return st;
}

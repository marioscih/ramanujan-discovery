// Le quattro esperienze nell'atlante spaziale: stato del fotogramma da parametri
// dell'utente, testi IT/EN e semantica dichiarata di ogni elemento visibile.
import { towerCounts, towerGeom, ghostLevel, clamp } from "./atlas.mjs";

const TOP = ghostLevel(8, 14).y + 0.2;
const sub = n => String(n).split("").map(d => "₀₁₂₃₄₅₆₇₈₉"[d]).join("");
const floorName = i => (i === 0 ? "K" : "F" + sub(i - 1));
const fmt = (n, lang) => n.toLocaleString(lang === "en" ? "en-US" : "it-IT");

export const EXPERIENCES = Object.freeze({
  infinity: {
    title: { it: "Infinity", en: "Infinity" },
    sub: { it: "Fibre e livelli", en: "Fibres and floors" },
    range: [0, 8], start: 5, labScene: "infinity", evidence: "#rank",
    claim: {
      it: "Ogni piano della torre contiene esattamente tre volte gli elementi del precedente, da F₁ in poi. Il calcolo esatto si ferma al bordo F₄. Il teorema su 37a1 copre tutti i piani successivi.",
      en: "From F₁ on, each floor of the tower holds exactly three times as many elements as the one below. Exact computation stops at the edge F₄. The theorem on 37a1 covers every later floor."
    },
    meaning: [
      { c: "#cee2ff", it: "Punto: un elemento del gruppo di Galois del piano su K (una classe). Il numero per piano è esatto.", en: "Point: one element of the floor's Galois group over K (a class). The count per floor is exact." },
      { c: "#9fb3d1", it: "Linea: la proiezione di ogni elemento sul piano precedente. Ogni elemento ha un solo genitore.", en: "Line: each element's projection to the floor below. Each element has exactly one parent." },
      { c: "#76f0d6", it: "Verde: piani controllati da verifiche finite esatte, fino a F₄.", en: "Green: floors covered by exact finite checks, up to F₄." },
      { c: "#f4c86e", it: "Oro: piani coperti dalla dimostrazione, da F₅ all'infinito. Gli anelli in alto indicano piani non disegnati.", en: "Gold: floors covered by the proof, from F₅ to infinity. The upper rings stand for floors not drawn." },
      { c: "#59647a", it: "Raggi, altezze e angolo di vista sono qualitativi. La posizione angolare segue l'indirizzo esatto della classe.", en: "Radii, heights and viewing angle are qualitative. The angular position follows the class's exact address." }
    ]
  },
  sixteen: {
    title: { it: "Sixteen", en: "Sixteen" },
    sub: { it: "Il rango 16", en: "Rank 16" },
    range: [0, 8], start: 3, labScene: "sixteen", evidence: "#rank",
    claim: {
      it: "Le direzioni indipendenti del gruppo dei punti di 37a1 sono 2 su K, 4 su F₀, 8 su F₁, 16 su F₂. Da F₂ il gruppo resta esattamente lo stesso, a ogni piano.",
      en: "The independent directions of the point group of 37a1 are 2 over K, 4 over F₀, 8 over F₁ and 16 over F₂. From F₂ on, the group stays exactly the same on every floor."
    },
    meaning: [
      { c: "#ffecbe", it: "Filo: una direzione indipendente del gruppo dei punti. Il numero di fili è il rango esatto, mentre la loro disposizione è arbitraria.", en: "Thread: one independent direction of the point group. The number of threads is the exact rank; their arrangement is arbitrary." },
      { c: "#ffecbe", it: "Lampo: il piano in cui nasce una direzione (K, F₀, F₁, F₂).", en: "Flash: the floor where a direction is born (K, F₀, F₁, F₂)." },
      { c: "#f4c86e", it: "Tratto d'oro: l'uguaglianza E(Fₖ) = E(F₂) per ogni k ≥ 2, dimostrata oltre il bordo dei dati.", en: "Gold segment: the equality E(Fₖ) = E(F₂) for every k ≥ 2, proved beyond the data edge." },
      { c: "#cee2ff", it: "Torre: gli stessi elementi esatti di Infinity, il cui numero continua a moltiplicarsi.", en: "Tower: the same exact elements as in Infinity; their number keeps multiplying." }
    ]
  },
  before: {
    title: { it: "Before Stability", en: "Before Stability" },
    sub: { it: "Tre soglie", en: "Three thresholds" },
    range: [0, 4.6], start: 4.6, labScene: "before", evidence: "#genus",
    claim: {
      it: "Per la curva di genere due nella torre −7, il rango si ferma a F₁, il gruppo dei punti del Jacobiano a F₂ con indice 3, i punti della curva a F₁. Le soglie sono (1, 2, 1).",
      en: "For the genus-two curve in the −7 tower, the rank stops at F₁, the Jacobian's point group at F₂ with index 3, and the curve's points at F₁: thresholds (1, 2, 1)."
    },
    meaning: [
      { c: "#c4a8ff", it: "Viola: i punti della curva. È disegnato solo il testimone P⋆, nuovo su F₁. Dopo F₁ non compaiono punti nuovi.", en: "Violet: points of the curve. Only the witness P⋆, new over F₁, is drawn. No new points appear after F₁." },
      { c: "#ffecbe", it: "Giallo: il rango del Jacobiano, 0 su K e 4 da F₁. È la premessa di plateau, assunta qui: la sua prova non è inclusa in questa pubblicazione.", en: "Yellow: the Jacobian's rank, 0 over K and 4 from F₁. This is the plateau premise, assumed here: its proof is not included in this publication." },
      { c: "#76f0d6", it: "Verde: il gruppo dei punti del Jacobiano. A F₂ compaiono le tre classi laterali 0, c, 2c, poi più nulla.", en: "Green: the Jacobian's point group. At F₂ the three cosets 0, c, 2c appear, then nothing more." },
      { c: "#59647a", it: "Tratteggio: tratto in cui l'oggetto cambia. Fascio pieno: l'oggetto è fermo. Posizioni qualitative.", en: "Dashes: where the object still changes. Solid beam: the object is fixed. Positions are qualitative." }
    ]
  },
  emergence: {
    title: { it: "Emergence", en: "Emergence" },
    sub: { it: "Due quozienti", en: "Two quotients" },
    range: [0, 6.283], start: 0.7, labScene: "emergence", evidence: "#genus",
    claim: {
      it: "Sui complessi la curva X è una superficie con due fori. Due involuzioni la piegano sulle curve ellittiche E e A. Un punto e il suo simmetrico cadono nello stesso punto del quoziente.",
      en: "Over the complex numbers the curve X is a surface with two holes. Two involutions fold it onto the elliptic curves E and A. A point and its mirror image land on the same point of the quotient."
    },
    meaning: [
      { c: "#8096cd", it: "Superficie: X sui complessi. Il genere 2 è esatto, la forma è qualitativa.", en: "Surface: X over the complex numbers. Genus 2 is exact; the shape is qualitative." },
      { c: "#76f0d6", it: "Asse verde: l'involuzione di E, con 2 punti fissi.", en: "Green axis: the involution for E, with 2 fixed points." },
      { c: "#f4b060", it: "Asse ambra: l'involuzione di A, con 2 punti fissi.", en: "Amber axis: the involution for A, with 2 fixed points." },
      { c: "#b296ff", it: "Asse viola: la loro composizione, l'involuzione iperellittica, con 6 punti fissi.", en: "Violet axis: their composition, the hyperelliptic involution, with 6 fixed points." },
      { c: "#ffecbe", it: "Toro: la curva ellittica quoziente, di forma qualitativa. Le due linee che vi convergono uniscono P e σP alla loro immagine comune.", en: "Torus: the elliptic quotient curve, shape qualitative. The two converging lines join P and σP to their common image." }
    ]
  }
});

export function experienceState(id, value, { lang = "it", quotient = "E", t = 0, reduced = false } = {}) {
  const spin = reduced ? 0 : 0.015 * t;
  const st = { labels: [], hud: {}, legend: [], spin };
  const en = lang === "en";
  if (id === "infinity" || id === "sixteen") {
    const counts = towerCounts("t427");
    const i = Math.round(clamp(value, 0, 8));
    Object.assign(st, { tower: "t427", grow: 8, ghosts: 1, verify: 5, boundary: true, proofFront: TOP, proofGlow: 0.35, highlight: id === "infinity" ? i : null });
    st.hud.level = { label: en ? "floor" : "piano", value: floorName(i) };
    st.hud.degree = { label: en ? "degree over ℚ" : "grado su ℚ", value: fmt(2 * counts[i], lang) };
    if (id === "infinity") st.hud.rank = { label: en ? "elements" : "elementi", value: fmt(counts[i], lang) };
    if (id === "sixteen") {
      st.threads = clamp(value + 1, 0, 4); st.threadRise = 4; st.highlight = null;
      st.hud.rank = { label: en ? "rank" : "rango", value: String([2, 4, 8, 16][Math.min(3, i)]) };
    }
    ["K", "F₀", "F₁", "F₂", "F₃", "F₄"].forEach((n, k) => st.labels.push({ x: towerGeom.r(k) + 0.22, y: towerGeom.y(k), z: 0, text: n, color: k === 5 ? [118, 240, 214] : [170, 190, 220], alpha: 0.7, size: 17 }));
    st.labels.push({ x: towerGeom.r(5) + 0.22, y: towerGeom.y(5) - 0.32, z: 0, text: en ? "edge of computation" : "bordo del calcolo", color: [118, 240, 214], alpha: 0.85, size: 15 });
    st.labels.push({ x: ghostLevel(8, 6).r + 0.2, y: ghostLevel(8, 6).y, z: 0, text: en ? "proved · every floor" : "dimostrato · ogni piano", color: [244, 200, 110], alpha: 0.85, size: 15 });
    st.legend = ["verified", "proved"];
    st.cam = { yaw: 1.1, pitch: 0.32, dist: id === "sixteen" ? 15.5 : 16.5, target: [0, id === "sixteen" ? 4.0 : 4.2, 0] };
    st.describe = en
      ? `Tower of fields, floor ${floorName(i)} selected: ${fmt(counts[i], lang)} elements, degree ${fmt(2 * counts[i], lang)} over Q.${id === "sixteen" ? ` Rank ${[2, 4, 8, 16][Math.min(3, i)]}.` : ""}`
      : `Torre di campi, piano ${floorName(i)} selezionato: ${fmt(counts[i], lang)} elementi, grado ${fmt(2 * counts[i], lang)} su Q.${id === "sixteen" ? ` Rango ${[2, 4, 8, 16][Math.min(3, i)]}.` : ""}`;
  } else if (id === "before") {
    Object.assign(st, { tower: "t7", grow: 5, towerAlpha: 0.32, ghosts: 0.4, strata: 1, strataLevel: value });
    const L = (x, y, text, color, extra = {}) => st.labels.push({ x, y, z: 0, text, color, alpha: 0.95, size: 20, align: "center", ...extra });
    const yTop = towerGeom.y(4.6) + 0.45;
    L(-2.3, yTop, en ? "points of the curve" : "punti della curva", [196, 168, 255]);
    L(0, yTop, en ? "rank" : "rango", [255, 236, 190]);
    L(2.3, yTop, en ? "group of points" : "gruppo dei punti", [118, 240, 214]);
    if (value > 1) { L(-2.3, towerGeom.y(1), en ? "stops at F₁" : "si ferma a F₁", [196, 168, 255], { align: "left", dx: 26, size: 16 }); L(0, towerGeom.y(1), en ? "stops at F₁" : "si ferma a F₁", [255, 236, 190], { align: "left", dx: 26, size: 16 }); }
    if (value > 2) L(2.3, towerGeom.y(2), en ? "×3, then stops at F₂" : "×3, poi si ferma a F₂", [118, 240, 214], { align: "left", dx: 26, size: 16 });
    const lvl = Math.floor(value + 1e-6);
    st.hud.level = { label: en ? "floor" : "piano", value: lvl === 0 ? "F₀ = K" : "F" + sub(Math.min(lvl, 4)) };
    st.hud.degree = { label: en ? "thresholds" : "soglie", value: "(1, 2, 1)" };
    st.cam = { yaw: 0.05, pitch: 0.14, dist: 8.8, target: [0, 1.9, 0] };
    st.describe = en ? "Three columns along the −7 tower: curve points stop at F1, rank stops at F1, the Jacobian group gains index 3 at F2 and then stops." : "Tre colonne lungo la torre −7: i punti della curva si fermano a F1, il rango a F1, il gruppo del Jacobiano guadagna indice 3 a F2 e poi si ferma.";
  } else if (id === "emergence") {
    st.mode = "surface";
    st.surface = {
      alpha: 1, spin: reduced ? 0 : 0.2 * Math.sin(t * 0.18), tilt: -0.62, at: [0, 2.7, 0], scale: 1.45,
      axes: { E: quotient === "E" ? 1 : 0.35, A: quotient === "A" ? 1 : 0.35, iota: 0.5 },
      point: value, images: { E: quotient === "E" ? 1 : 0.25, A: quotient === "A" ? 1 : 0.25 },
      tori: { E: quotient === "E" ? 1 : 0, A: quotient === "A" ? 1 : 0 },
      torusE: [-2.75, 4.5, -0.4], torusA: [2.75, 4.5, -0.4], torusScale: 0.6
    };
    st.cam = { yaw: 0.04, pitch: 0.2, dist: 8.6, target: [0, 3.15, 0] };
    st.hud.level = { label: en ? "quotient" : "quoziente", value: quotient };
    st.hud.degree = { label: en ? "fixed points σE · σA · ι" : "punti fissi σE · σA · ι", value: "2 · 2 · 6" };
    st.describe = en ? `Genus-two surface with its three involution axes; the point P and its image under the involution for ${quotient} meet on the torus ${quotient}.` : `Superficie di genere due con i tre assi delle involuzioni; il punto P e la sua immagine per l'involuzione di ${quotient} si incontrano sul toro ${quotient}.`;
  }
  return st;
}

export function labLink(id, value, lang, quotient) {
  const e = EXPERIENCES[id];
  const p = new URLSearchParams({ scene: e.labScene, lang });
  if (id === "infinity" || id === "sixteen" || id === "before") p.set("k", String(Math.min(4, Math.max(0, Math.round(value) - (id === "before" ? 0 : 1)))));
  if (id === "emergence") p.set("q", quotient);
  return `laboratorio.html?lang=${lang}#${p.toString()}`;
}

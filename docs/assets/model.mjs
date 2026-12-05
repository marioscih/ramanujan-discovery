export const datasetVersion = "3.0.0";
export const scenes = Object.freeze(["infinity", "sixteen", "before", "emergence"]);
export const titles = Object.freeze({
  infinity: "Infinity",
  sixteen: "Sixteen",
  before: "Before Stability",
  emergence: "Emergence"
});

export const sixteen = Object.freeze([
  Object.freeze({ k: 0, order: 2, degree: 4, rank: 4, added: 4 }),
  Object.freeze({ k: 1, order: 8, degree: 16, rank: 8, added: 4 }),
  Object.freeze({ k: 2, order: 24, degree: 48, rank: 16, added: 8 }),
  Object.freeze({ k: 3, order: 72, degree: 144, rank: 16, added: 0 }),
  Object.freeze({ k: 4, order: 216, degree: 432, rank: 16, added: 0 })
]);

export const before = Object.freeze({
  rank: Object.freeze([0, 4, 4, 4, 4]),
  thresholds: Object.freeze([1, 2, 1]),
  relativeIndexAtTwo: 3,
  factors: Object.freeze([
    Object.freeze({ id: "E", rank: 2, index: 3 }),
    Object.freeze({ id: "A", rank: 2, index: 1 })
  ])
});

export const genus = Object.freeze({
  discriminant: -7,
  equation: "y² = −2(19x⁶ + 43x⁴ + x² + 1)",
  sextic: Object.freeze([-2, 0, -2, 0, -86, 0, -38]),
  primitiveEquation: "x⁶ + x⁴ + x² + 1",
  witness: "(√−3/3, 16√−3/9)",
  isogenyDegree: 4,
  involutions: Object.freeze({
    E: "(x, y) ↦ (−x, y)",
    A: "(x, y) ↦ (−x, −y)"
  })
});

export const F = k => "F" + "₀₁₂₃₄"[k];
export const H = k => "H" + "₀₁₂₃₄"[k];
export const modulus = k => sixteen[k].order / 2;
export const cosetName = c => ["0", "c", "2c"][c];
export const className = (k, root, coset) => `${H(k)} · (${root}, ${coset})`;
export const rankGroups = Object.freeze([
  Object.freeze({ first: 0, count: 4 }),
  Object.freeze({ first: 4, count: 4 }),
  Object.freeze({ first: 8, count: 8 })
]);
export const directions = Object.freeze(rankGroups.flatMap(({ first, count }, k) =>
  Array.from({ length: count }, (_, n) => Object.freeze({
    id: `d${first + n + 1}`, k, angle: (n * 2 + +(k > 0)) * Math.PI / count
  }))
));

export function projectClass(k, root, j) {
  return { k: k - 1, root, j: j % modulus(k - 1) };
}

export function fiber(k, root, j) {
  if (k >= sixteen.length - 1) return [];
  return Array.from({ length: modulus(k + 1) / modulus(k) }, (_, n) =>
    ({ k: k + 1, root, j: j + n * modulus(k) }));
}

const defaults = Object.freeze({
  infinity: { k: 1, root: 0, j: 1, open: true, focus: "fiber" },
  sixteen: { k: 2, lock: false, group: 2 },
  before: { k: 2, split: true, pin: true, c: 0, track: "group" },
  emergence: { t: 12, q: "E", fold: false, arith: false }
});

export function initial(scene = "infinity", lang = "it") {
  return {
    scene, lang, ...defaults[scene], plan: false, turn: 0, zoom: 100, steady: false
  };
}

const clampInt = (value, min, max, fallback) => {
  if (value === null || !/^-?\d+$/.test(value)) return fallback;
  return Math.min(max, Math.max(min, Number(value)));
};

export function parseState(hash, fallback = "it") {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const scene = params.get("scene");
  const lang = params.get("lang") === "en" || params.get("lang") === "it" ? params.get("lang") : fallback;
  const state = initial(scenes.includes(scene) ? scene : "infinity", lang);
  const int = (key, min, max) => clampInt(params.get(key), min, max, state[key]);
  const bool = key => params.has(key) ? params.get(key) === "1" : state[key];
  const choose = (key, options) => options.includes(params.get(key)) ? params.get(key) : state[key];
  Object.assign(state, { plan: bool("plan"), turn: int("turn", -1, 1), zoom: int("zoom", 85, 125), steady: bool("steady") });
  if (state.scene !== "emergence") state.k = int("k", 0, 4);
  if (state.scene === "infinity") {
    Object.assign(state, { root: int("root", 0, 1), j: int("j", 0, 107), open: bool("open"), focus: choose("focus", ["fiber", "scope"]) });
  } else if (state.scene === "sixteen") {
    Object.assign(state, { lock: bool("lock"), group: int("group", 0, 2) });
  } else if (state.scene === "before") {
    Object.assign(state, { split: bool("split"), pin: bool("pin"), c: int("c", 0, 2), track: choose("track", ["rank", "group", "curve"]) });
  } else {
    Object.assign(state, { t: int("t", 0, 200), q: choose("q", ["E", "A"]), fold: bool("fold"), arith: bool("arith") });
  }
  return state;
}

export function stateHash(state) {
  return "#" + new URLSearchParams(Object.entries(state).map(([key, value]) =>
    [key, typeof value === "boolean" ? Number(value) : value])).toString();
}

export function dataState(state) {
  const { zoom, turn, plan, lang, steady, ...mathematics } = state;
  return mathematics;
}

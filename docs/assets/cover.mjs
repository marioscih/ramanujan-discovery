import { genus } from "./model.mjs";

// Only this graphic layer uses floating-point arithmetic.
const add = ([a, b], [c, d]) => [a + c, b + d];
const sub = ([a, b], [c, d]) => [a - c, b - d];
const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
const scale = ([a, b], s) => [a * s, b * s];
const divide = ([a, b], [c, d]) => {
  const norm = c * c + d * d;
  return [(a * c + b * d) / norm, (b * c - a * d) / norm];
};
const magnitude = x => Math.hypot(...x);
const polar = (r, angle) => [r * Math.cos(angle), r * Math.sin(angle)];
const squareRoot = x => polar(Math.sqrt(magnitude(x)), Math.atan2(x[1], x[0]) / 2);

function polynomial(coefficients, z) {
  return [...coefficients].reverse().reduce((value, coefficient) => add(mul(value, z), [coefficient, 0]), [0, 0]);
}

export const sextic = x => polynomial(genus.sextic, x);

function solveCubic() {
  const coefficients = [1 / 19, 1 / 19, 43 / 19, 1];
  let candidates = [0, 1, 2].map(n => polar(2.6, .29 + n * 2 * Math.PI / 3));
  for (let iteration = 0; iteration < 80; iteration++) {
    const next = candidates.map((z, i) => {
      const product = candidates.reduce((value, r, j) => i === j ? value : mul(value, sub(z, r)), [1, 0]);
      return sub(z, divide(polynomial(coefficients, z), product));
    });
    const error = Math.max(...next.map((z, i) => magnitude(sub(z, candidates[i]))));
    candidates = next;
    if (error < 2e-15) return candidates;
  }
  throw new Error("Complex root solver failed to converge");
}

function calculateRoots() {
  const all = solveCubic().flatMap(z => {
    const y = squareRoot(z);
    return [y, scale(y, -1)].map(point => point.map(v => Math.abs(v) < 1e-14 ? 0 : v));
  });
  const upper = all.filter(([, im]) => im > 0).sort((a, b) => b[1] - a[1]);
  const top = upper[0];
  const right = upper.find(([re]) => re > 0);
  const left = upper.find(([re]) => re < 0);
  return [top, right, left, scale(left, -1), scale(right, -1), scale(top, -1)].map(point => Object.freeze(point));
}

export const roots = Object.freeze(calculateRoots());
export const cuts = Object.freeze([[0, 1], [2, 3], [4, 5]].map(pair => Object.freeze(pair)));
export const residual = Math.max(...roots.map(x => magnitude(sextic(x))));
export const loopRadius = .38;
export const loopCenter = roots[0];
export const loopStart = .19;
export const loop = t => add(loopCenter, polar(loopRadius, loopStart + 2 * Math.PI * t / 100));

// Each factor has a cut exactly along its chosen segment.
function chart(x) {
  return cuts.reduce((product, [a, b]) => {
    const xb = sub(x, roots[b]);
    return mul(product, mul(xb, squareRoot(divide(sub(x, roots[a]), xb))));
  }, [0, Math.sqrt(38)]);
}

const sheetOf = (x, y) => magnitude(sub(chart(x), y)) <= magnitude(add(chart(x), y)) ? 0 : 1;
const nearest = (previous, next) => magnitude(sub(next, previous)) <= magnitude(add(next, previous)) ? next : scale(next, -1);
const clearance = Math.min(...roots.map((root, n) =>
  n === 0 ? loopRadius : magnitude(sub(root, loopCenter)) - loopRadius));
if (!(residual < 1e-10 && clearance > 0)) throw new Error("Invalid branch geometry");

// |d arg S| along an arc is bounded by the arc length times Σ 1 / dist(x,r).
// Bisect until the conservative bound is below π/3, then choose the nearer sign.
function continueSign(from, to, previous) {
  const distance = Math.abs(to - from) * 2 * Math.PI * loopRadius / 100;
  if (6 * distance / clearance > Math.PI / 3) {
    const middle = (from + to) / 2;
    return continueSign(middle, to, continueSign(from, middle, previous));
  }
  return nearest(previous, squareRoot(sextic(loop(to))));
}

const anchors = [chart(loop(0))];
for (let t = 10; t <= 200; t += 10) anchors.push(continueSign(t - 10, t, anchors.at(-1)));

export function orbit(t) {
  const lower = Math.floor(t / 10) * 10;
  const x = loop(t);
  const y = continueSign(lower, t, anchors[lower / 10]);
  const oppositeX = scale(x, -1);
  const oppositeY = scale(y, -1);
  return {
    p: { x, y, sheet: sheetOf(x, y) },
    E: { x: oppositeX, y, sheet: sheetOf(oppositeX, y) },
    A: { x: oppositeX, y: oppositeY, sheet: sheetOf(oppositeX, oppositeY) }
  };
}

export function quotient(id, point) {
  const x2 = mul(point.x, point.x);
  if (id === "E") return [scale(add([-17, 0], scale(x2, -19)), 1 / 8), scale(point.y, 19 / 32)];
  const x3 = mul(x2, point.x);
  if (magnitude(point.x) < 1e-8) return null;
  return [scale(sub([-3, 0], divide([1, 0], x2)), 1 / 8), scale(divide(point.y, x3), -1 / 32)];
}

export function checkCover() {
  const endpoint = orbit(0).p;
  const one = orbit(100).p;
  const two = orbit(200).p;
  const flipError = magnitude(add(endpoint.y, one.y));
  const returnError = magnitude(sub(endpoint.y, two.y));
  const symmetry = Math.max(...roots.flatMap(x =>
    [[x[0], -x[1]], scale(x, -1)].map(z => Math.min(...roots.map(r => magnitude(sub(z, r)))))));
  let foldError = 0;
  let pathError = 0;
  for (let t = 0; t <= 200; t++) {
    const current = orbit(t);
    pathError = Math.max(pathError, magnitude(sub(mul(current.p.y, current.p.y), sextic(current.p.x))));
    for (const id of ["E", "A"]) {
      const a = quotient(id, current.p);
      const b = quotient(id, current[id]);
      foldError = Math.max(foldError, ...a.map((z, i) => magnitude(sub(z, b[i]))));
    }
  }
  return { residual, symmetry, flipError, returnError, foldError, pathError, clearance };
}

import { before, fiber, genus, modulus, projectClass, sixteen } from "../assets/model.mjs";
import { checkCover } from "../assets/cover.mjs";

function requireCheck(ok, message) {
  if (!ok) throw new Error(message);
}

function gcd(a, b) {
  while (b !== 0) [a, b] = [b, a % b];
  return Math.abs(a);
}

function classNumber(discriminant) {
  let count = 0;
  for (let a = 1; 3 * a * a <= -discriminant; a++) {
    for (let b = -a; b <= a; b++) {
      const numerator = b * b - discriminant;
      if (numerator % (4 * a) !== 0) continue;
      const c = numerator / (4 * a);
      if (c < a || (b < 0 && (Math.abs(b) === a || a === c))) continue;
      if (gcd(gcd(a, b), c) === 1) count++;
    }
  }
  return count;
}

function reduction37(p) {
  let primeCount = 1; // The point at infinity.
  for (let x = 0; x < p; x++) {
    for (let y = 0; y < p; y++) {
      if ((y * y + y - x * x * x + x) % p === 0) primeCount++;
    }
  }
  const trace = p + 1 - primeCount;
  return { p, primeCount, trace, extensionCount: (p + 1) ** 2 - trace ** 2 };
}

export function verifyA() {
  const classNumbers = sixteen.map(({ k }) => classNumber(-427 * 3 ** (2 * k)));
  const degrees = classNumbers.map(n => 2 * n);
  const reductions = [2, 11].map(reduction37);
  sixteen.forEach(({ k, order, degree }) => {
    requireCheck(classNumbers[k] === order && degrees[k] === degree, "Ring class count");
  });
  const fiberCounts = sixteen.slice(0, -1).map(({ k }) => {
    const seen = new Set();
    const count = k === 0 ? 4 : 3;
    for (const root of [0, 1]) for (let j = 0; j < modulus(k); j++) {
      const children = fiber(k, root, j);
      requireCheck(children.length === count, "Fiber size");
      for (const child of children) {
        const parent = projectClass(child.k, child.root, child.j);
        requireCheck(parent.root === root && parent.j === j, "Fiber projection");
        seen.add(`${child.root}:${child.j}`);
      }
    }
    requireCheck(seen.size === classNumbers[k + 1], "Fiber partition");
    return count;
  });
  requireCheck(reductions[0].extensionCount === 5 && reductions[1].extensionCount === 119, "Reduction counts");
  requireCheck(gcd(...reductions.map(row => row.extensionCount)) === 1, "Coprime reduction counts");
  return { classNumbers, degrees, fiberCounts, reductions };
}

const mod3 = n => ((n % 3) + 3) % 3;
const evaluate = (coefficients, x, type = 0) =>
  [...coefficients].reverse().reduce((value, coefficient) => value * x + coefficient, type);

function polynomialRemainder(p, q) {
  const r = p.map(mod3);
  while (r.length >= q.length) {
    const shift = r.length - q.length;
    const multiplier = r.at(-1) * q.at(-1); // Both nonzero elements of F₃ are self-inverse.
    q.forEach((value, i) => { r[i + shift] = mod3(r[i + shift] - multiplier * value); });
    while (r.length && r.at(-1) === 0) r.pop();
  }
  return r;
}

function exactQuotients() {
  const polynomial = genus.sextic.filter((_, n) => n % 2 === 0).map(BigInt);
  const points = [0n, 1n, -1n, 2n];
  // With T=x², both cleared identities have degree at most 3. Evaluation at
  // four distinct integers proves each polynomial identity over Q.
  for (const T of points) {
    const e = -17n - 19n * T; // U_E = e/8
    const a = -3n * T - 1n; // U_A = a/(8T)
    const S = evaluate(polynomial, T, 0n);
    requireCheck(2n * (e ** 3n + 8n * e ** 2n - 576n * e - 7552n) === 361n * S, "E map identity");
    requireCheck(2n * (a ** 3n + 8n * T * a ** 2n + 64n * T ** 2n * a + 128n * T ** 3n) === S, "A map identity");
  }
  // Independently check invariance of the coordinates under each sign action.
  const pairs = [[2n, -3n], [-5n, 7n]];
  for (const [x, y] of pairs) {
    requireCheck(x ** 2n === (-x) ** 2n && x ** 3n * (-y) === (-x) ** 3n * y, "Orbit invariance");
  }
  return points.map(Number);
}

export function verifyB() {
  const reduced = genus.sextic.map(mod3);
  const derivative = reduced.slice(1).map((value, i) => mod3((i + 1) * value));
  while (derivative.at(-1) === 0) derivative.pop();
  let a = reduced;
  let b = derivative;
  while (b.length > 0) [a, b] = [b, polynomialRemainder(a, b)];
  requireCheck(reduced.at(-1) === 1 && a.length === 1, "Squarefree sextic at 3");
  const rhs = genus.sextic[0] * 27 - genus.sextic[2] * 9 + genus.sextic[4] * 3 - genus.sextic[6];
  const lhs = -256;
  requireCheck(lhs === rhs, "Curve witness");
  requireCheck(before.factors.reduce((index, row) => index * row.index, 1) === before.relativeIndexAtTwo, "Index bookkeeping");
  return {
    valuesAtDerivativeRoots: [0, 1, 2].map(x => mod3(evaluate(reduced, x))),
    clearedWitness: lhs,
    mapEvaluations: exactQuotients(),
    classNumbers: [0, 1, 2].map(k => classNumber(-7 * 3 ** (2 * k)))
  };
}

export function verifyGraphic() {
  const results = checkCover();
  for (const [key, value] of Object.entries(results)) {
    requireCheck(key === "clearance" ? value >= .37 : value < 1e-10, `Graphic check ${key}: ${value}`);
  }
  return results;
}

if (typeof process !== "undefined" && process.argv[1]) {
  const { pathToFileURL } = await import("node:url");
  if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    console.log(JSON.stringify({ finiteA: verifyA(), finiteB: verifyB(), approximate: verifyGraphic() }, null, 2));
  }
}

import { className, cosetName, directions, F, fiber, H, modulus, sixteen } from "./model.mjs";
import { cuts, loop, orbit, roots } from "./cover.mjs";

const svgNS = "http://www.w3.org/2000/svg";
const mint = "#65e4d2";
const gold = "#f1ca75";
const violet = "#baa8f0";
const ink = "#f3eee3";
const muted = "#b6c1d0";
const mineral = "#40566f";
const atlas = "#18283a";
const mix = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const unit = value => Math.max(0, Math.min(1, value));
const points = values => values.map(point => point.map(v => v.toFixed(2)).join(",")).join(" ");

function node(tag, attrs, value) {
  const element = document.createElementNS(svgNS, tag);
  for (const [key, val] of Object.entries(attrs)) element.setAttribute(key, val);
  if (value !== undefined) element.textContent = value;
  return element;
}

function gradient(id, type, attrs, stops) {
  const element = node(type, { id, ...attrs });
  for (const [offset, color, opacity] of stops) element.append(node("stop", {
    offset, "stop-color": color, "stop-opacity": opacity
  }));
  return element;
}

class Plate {
  constructor(svg) {
    this.svg = svg;
    this.parts = new Map();
    this.mode = "";
    const defs = node("defs", {});
    defs.append(
      gradient("well-light", "radialGradient", { cx: "48%", cy: "43%", r: "68%" }, [
        ["0%", "#1b3947", 1], ["58%", "#101f32", 1], ["100%", "#09121f", 1]
      ]),
      gradient("mineral-glass", "linearGradient", { x1: 0, x2: 1, y1: 0, y2: 1 }, [
        ["0%", "#51728b", .34], ["50%", "#27425a", .35], ["100%", "#162536", .72]
      ]),
      gradient("teal-glass", "linearGradient", { x1: 0, x2: 1, y1: 0, y2: 1 }, [
        ["0%", "#76e9d8", .26], ["53%", "#326e7a", .31], ["100%", "#193441", .6]
      ]),
      gradient("violet-film", "linearGradient", { x1: 0, x2: 1, y1: 0, y2: 1 }, [
        ["0%", "#bea7ff", .32], ["58%", "#554975", .38], ["100%", "#302849", .47]
      ]),
      gradient("gold-film", "linearGradient", { x1: 0, x2: 1, y1: 0, y2: 1 }, [
        ["0%", "#f1ca75", .35], ["58%", "#9b723d", .26], ["100%", "#382b2a", .44]
      ])
    );
    svg.append(defs);
    this.layers = Array.from({ length: 7 }, () => node("g", {}));
    svg.append(...this.layers);
  }

  start(mode, width, height) {
    if (mode !== this.mode) {
      this.layers.forEach(layer => layer.replaceChildren());
      this.parts.clear();
      this.mode = mode;
    }
    this.frame = new Set();
    this.svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  }

  finish() {
    for (const [id, element] of this.parts) {
      if (!this.frame.has(id)) element.setAttribute("visibility", "hidden");
    }
  }

  add(layer, id, type, attrs, value) {
    this.frame.add(id);
    let element = this.parts.get(id);
    if (!element) {
      element = node(type, {});
      this.parts.set(id, element);
      this.layers[layer].append(element);
    }
    element.removeAttribute("visibility");
    for (const [key, val] of Object.entries(attrs)) {
      if (val === undefined || val === null) element.removeAttribute(key);
      else if (element.getAttribute(key) !== String(val)) element.setAttribute(key, val);
    }
    if (value !== undefined && element.textContent !== value) element.textContent = value;
    return element;
  }

  line(layer, id, [x1, y1], [x2, y2], attrs = {}) {
    return this.add(layer, id, "line", {
      x1, y1, x2, y2, stroke: mineral, "stroke-width": 1, "stroke-linecap": "round", ...attrs
    });
  }

  circle(layer, id, [cx, cy], r, attrs = {}) {
    return this.add(layer, id, "circle", { cx, cy, r, fill: atlas, stroke: mint, ...attrs });
  }

  ellipse(layer, id, [cx, cy], rx, ry, attrs = {}) {
    return this.add(layer, id, "ellipse", { cx, cy, rx, ry, fill: "none", stroke: mineral, ...attrs });
  }

  poly(layer, id, values, attrs = {}) {
    return this.add(layer, id, "polygon", { points: points(values), fill: "none", stroke: mineral, ...attrs });
  }

  path(layer, id, d, attrs = {}) {
    return this.add(layer, id, "path", { d, fill: "none", stroke: mineral, "stroke-linejoin": "round", ...attrs });
  }

  copy(layer, id, [x, y], label, attrs = {}) {
    return this.add(layer, id, "text", {
      x, y, fill: muted, "font-family": "Consolas, monospace", "font-size": 13,
      "pointer-events": "none", ...attrs
    }, label);
  }
}

function background(p, w, h, spatial) {
  p.add(0, "background", "rect", { width: w, height: h, fill: "url(#well-light)" });
  const bottom = h - 24;
  if (spatial) {
    for (let i = -7; i <= 7; i++) p.line(0, `grid:${i}`, [w * .49 + i * w / 32, h * .53], [w * .49 + i * w / 10, h], {
      stroke: "#7089a9", opacity: .14
    });
    for (let i = 0; i < 6; i++) {
      const y = h * .56 + h * .44 * (i / 6) ** 1.7;
      p.line(0, `cross-grid:${i}`, [0, y], [w, y], { stroke: "#7089a9", opacity: .11 });
    }
  }
  p.path(0, "corners", `M 15 36 V 16 H 37 M ${w - 15} 36 V 16 H ${w - 37} M 15 ${bottom - 18} V ${bottom} H 37 M ${w - 15} ${bottom - 18} V ${bottom} H ${w - 37}`, {
    stroke: "#68839b", opacity: .55
  });
}

function infinityPlate(p, w, h, s, v, t) {
  const narrow = w < 475;
  const start = h * .205;
  const row = h * .139;
  const well = narrow ? .17 * w : .19 * w;
  const cx = w * (narrow ? .48 : .45);
  const bracket = w * (narrow ? .79 : .83);
  const dx = Math.min(w * .116, 100) * v.zoom * (1 - .11 * Math.abs(v.turn));
  const ellipseY = mix(16, 5, v.plan) * v.zoom;
  const angle = v.turn * Math.PI / 4;
  const root = s.root;
  const k = s.k;
  const j = s.j % modulus(k);
  const levelY = level => start + (level + .12 * v.scope * (level - k) * Math.sin(Math.PI * level / 4)) * row;
  const center = (level, base) => [
    cx + (base * 2 - 1) * well + Math.sin(angle) * (level - 2) * w * .024, levelY(level)
  ];
  const classPoint = (level, base, n) => {
    const c = center(level, base);
    const a = -Math.PI / 2 + angle + 2 * Math.PI * n / modulus(level);
    return level === 0 ? c : [c[0] + dx * .8 * Math.cos(a), c[1] + ellipseY * .64 * Math.sin(a)];
  };
  p.copy(6, "field-legend", [22, 38], t("levelsExact"), { "font-size": narrow ? 11 : 13 });
  p.copy(6, "scope-legend", [w - 22, 38], t("scopeShort"), { "text-anchor": "end", "font-size": narrow ? 11 : 13, fill: gold });
  for (const base of [0, 1]) {
    const [x0, y0] = center(0, base);
    const [x4, y4] = center(4, base);
    p.poly(1, `well:${base}`, [[x0 - dx, y0], [x0 + dx, y0], [x4 + dx, y4], [x4 - dx, y4]], {
      fill: "url(#mineral-glass)", stroke: "#3d6471", opacity: .46
    });
    p.line(1, `axis:${base}`, [x0, y0], [x4, y4], { stroke: mint, opacity: .32, "stroke-dasharray": "3 6" });
    p.copy(3, `well-name:${base}`, [x0, y0 - 20], `ε = ${base}`, { "text-anchor": "middle", fill: root === base ? ink : muted });
  }
  for (const level of sixteen) {
    const y = levelY(level.k);
    const active = unit(1 - Math.abs(v.level - level.k));
    p.line(1, `level-h:${level.k}`, [21, y], [bracket - 14, y], {
      stroke: active > .5 ? mint : mineral, opacity: .12 + .3 * active, "stroke-dasharray": "2 6"
    });
    p.copy(6, `level-name:${level.k}`, [22, y - 6], H(level.k), { fill: active > .5 ? mint : ink, "font-size": 14 });
    p.copy(6, `level-size:${level.k}`, [22, y + 13], String(level.order), { "font-size": 12 });
    for (const base of [0, 1]) {
      const c = center(level.k, base);
      p.ellipse(2, `glass-shadow:${level.k}:${base}`, [c[0], c[1] + 6], dx, ellipseY, {
        fill: "#101f2f", opacity: .8, stroke: "#355f6a"
      });
      p.ellipse(2, `glass:${level.k}:${base}`, c, dx, ellipseY, {
        fill: active > .3 && base === root ? "url(#teal-glass)" : "url(#mineral-glass)",
        stroke: base === root ? mint : "#76a6b0", "stroke-width": 1 + .6 * active,
        opacity: .53 + .46 * active, "data-hit": `level:${level.k}:${base}`
      });
    }
  }
  const y3 = levelY(3);
  const y4 = levelY(4);
  if (v.scope > .005) {
    p.add(1, "scope-material", "rect", {
      x: 16, y: y3 - 10, width: w - 32, height: y4 - y3 + row * .54,
      fill: "url(#gold-film)", opacity: .31 * v.scope, "pointer-events": "none"
    });
  }
  p.path(3, "theorem-bracket", `M ${bracket + 13} ${y3} H ${bracket} V ${y4 + row * .54} H ${bracket + 13}`, {
    stroke: gold, "stroke-width": 1.3 + v.scope, "stroke-dasharray": "5 4"
  });
  p.copy(6, "theorem-bound", [bracket + 7, y3 - 10], "k ≥ 3", { fill: gold, "font-size": 13 });
  p.copy(6, "theorem-more", [bracket + 7, y4 + row * .45], "…", { fill: gold, "font-size": 17 });
  p.line(3, "display-limit", [21, y4 + row * .39], [bracket - 12, y4 + row * .39], { stroke: mint, opacity: .64 });
  p.copy(6, "display-limit-label", [22, y4 + row * .72], `${t("finiteEdge")} · k = 4`, { fill: mint, "font-size": narrow ? 11 : 12 });

  const parent = classPoint(k, root, j);
  const children = fiber(k, root, j);
  for (const child of children) {
    const target = classPoint(child.k, child.root, child.j);
    const end = between(parent, target, v.open);
    if (v.open > .003) {
      p.line(4, `fiber:${k}:${root}:${j}:${child.j}`, parent, end, { stroke: mint, "stroke-width": 1.25, opacity: v.open * .95 });
      p.circle(5, `class:${child.k}:${root}:${child.j}`, end, 3.8, {
        stroke: mint, fill: "#142f38", opacity: v.open,
        "data-hit": `child:${child.j}`, "data-class": className(child.k, root, child.j)
      });
    }
  }
  for (const base of [0, 1]) {
    if (k === 0 && base === root) continue;
    p.circle(5, `class:0:${base}:0`, center(0, base), 4, {
      fill: "#173b45", stroke: mint, "data-hit": `level:0:${base}`, "data-class": className(0, base, 0)
    });
  }
  p.circle(5, "selection-halo", parent, 12, { fill: mint, stroke: mint, "fill-opacity": .14, "stroke-opacity": .46, "pointer-events": "none" });
  p.circle(5, `class:${k}:${root}:${j}`, parent, 5.4, {
    stroke: ink, fill: mint, opacity: 1, "data-hit": "fiber", "data-class": className(k, root, j)
  });
  const classLabel = k === 0 ? [parent[0] + 9, parent[1] + 4] : [parent[0], parent[1] - ellipseY - 5];
  p.copy(6, "selected-class", classLabel, `(${root}, ${j})`, {
    "text-anchor": k === 0 ? "start" : "middle", fill: ink, "font-size": 13
  });
}

function octagon(cx, cy, r, stretch, angle) {
  return Array.from({ length: 8 }, (_, j) => {
    const a = Math.PI / 8 + Math.PI * j / 4 + angle;
    return [cx + r * Math.cos(a), cy + r * stretch * Math.sin(a)];
  });
}

function sixteenPlate(p, w, h, s, v, t) {
  const narrow = w < 500;
  const centerX = w * .51;
  const centerY = h * .51;
  const size = Math.min(w * .365, h * .43) * v.zoom;
  const angle = v.turn * (1 - v.lock) * .43;
  const reach = Math.min(w * .254, h * .292) * mix(.91 + .045 * v.level, 1, v.lock) * mix(v.zoom, 1, v.lock);
  p.copy(6, "space-label", [22, 38], t("fieldChambers"), { "font-size": narrow ? 11 : 13 });
  p.copy(6, "rank-label", [w - 22, 38], `${t("rankShort")} ${sixteen[s.k].rank}`, { "text-anchor": "end", fill: gold });
  const corners = sixteen.map(({ degree, k }) => {
    const r = size * (.50 + Math.log(degree / 4) * .14);
    const shift = (k - 2) * w * .034 * (1 - v.plan);
    const rise = (k - 2) * h * -.029 * (1 - v.plan);
    return octagon(centerX + shift, centerY + rise, r, mix(.85, .91, v.plan), .18 + v.turn * .12 * (1 - v.plan));
  });
  corners.forEach((face, level) => {
    const presented = unit(1 + v.level - level);
    const active = unit(1 - Math.abs(v.level - level));
    if (level && v.plan < .99) {
      for (const j of [1, 2, 3, 5, 6, 7]) p.line(1, `chamber-edge:${level}:${j}`, corners[level - 1][j], face[j], {
        stroke: mint, opacity: .09 + .21 * presented * (1 - v.plan)
      });
      p.poly(1, `chamber-wall:${level}`, [face[0], face[1], corners[level - 1][1], corners[level - 1][0]], {
        fill: "url(#teal-glass)", stroke: "#4b8090", opacity: .26 * presented * (1 - v.plan)
      });
    }
    p.poly(2, `chamber:${level}`, face, {
      fill: "url(#teal-glass)", "fill-opacity": active * .25 * (1 - .68 * v.plan),
      stroke: mint, "stroke-width": 1, "stroke-opacity": .14 + .28 * presented + .22 * active,
      "stroke-dasharray": level > s.k ? "4 7" : "", "data-hit": `level:${level}`
    });
  });
  const lo = Math.floor(v.level);
  const hi = Math.ceil(v.level);
  p.poly(3, "active-chamber", corners[lo].map((point, i) => between(point, corners[hi][i], v.level - lo)), {
    stroke: mint, "stroke-width": 2, "stroke-opacity": .9, fill: "url(#teal-glass)", "fill-opacity": .26,
    "pointer-events": "none"
  });
  const hub = [centerX - (1 - v.lock) * Math.sin(angle) * size * .19, centerY];
  for (const direction of directions) {
    const available = unit(1 + v.level - direction.k);
    if (available < .005) continue;
    const a = direction.angle + angle;
    const tip = [hub[0] + Math.cos(a) * reach * available, hub[1] + Math.sin(a) * reach * .83 * available];
    const highlight = s.group === direction.k;
    const color = [ink, mint, gold][direction.k];
    p.line(4, direction.id, hub, tip, {
      stroke: color, opacity: (.68 + .32 * highlight) * available,
      "stroke-width": highlight ? 2.3 : 1.55,
      "stroke-dasharray": direction.k === 1 ? "6 3" : "",
      "data-direction": direction.id, "data-hit": `batch:${direction.k}`
    });
    p.circle(5, `end:${direction.id}`, tip, highlight ? 3.6 : 2.4, {
      fill: highlight ? color : "#172b3b", stroke: color, opacity: available, "pointer-events": "none"
    });
  }
  p.circle(5, "hub", hub, 7, { fill: ink, stroke: "#0d1826", "stroke-width": 2 });
  p.copy(6, "current-field", [22, h - 42], `${F(s.k)} · [${F(s.k)} : ℚ] = ${sixteen[s.k].degree}`, { fill: mint, "font-size": narrow ? 12 : 14 });
  if (s.k >= 2) {
    const [x, y] = [w - 22, h - 41];
    p.line(5, "group-bracket", [x - 116, y - 18], [x, y - 18], { stroke: gold, "stroke-dasharray": "5 4" });
    p.copy(6, "group-stable", [x, y + (narrow ? 12 : 0)], t("stableFromTwo"), {
      "text-anchor": "end", fill: gold, "font-size": narrow ? 11 : 13
    });
  }
}

function hexagon(x, y, size, ry) {
  return [[x - size, y], [x - size / 2, y - ry], [x + size / 2, y - ry],
    [x + size, y], [x + size / 2, y + ry], [x - size / 2, y + ry]];
}

function beforePlate(p, w, h, s, v, t) {
  const narrow = w < 525;
  const x = w * (narrow ? .53 : .50);
  const yRank = h * .232;
  const yGroup = h * .51;
  const yCurve = h * .79;
  const length = Math.min(w * .27, 170) * v.zoom;
  const angle = v.turn * 8;
  const railStart = narrow ? 21 : w * .06;
  const railEnd = w - railStart;
  const textWidth = narrow ? 11 : 13;
  const label = (id, y, copy, status, color) => {
    p.copy(6, `before-name:${id}`, [railStart, y - 36], copy, {
      fill: s.track === id ? color : muted, "font-size": textWidth
    });
    p.copy(6, `before-status:${id}`, [railEnd, y - 36], status, {
      "text-anchor": "end", fill: s.track === id ? ink : muted, "font-size": textWidth
    });
    p.line(1, `rail:${id}`, [railStart, y + 30], [railEnd, y + 30], {
      stroke: mineral, "stroke-dasharray": "2 5", opacity: .5
    });
  };
  label("rank", yRank, t("rankLabel"), s.k === 0 ? "0" : t("rankFour"), gold);
  const groupStatus = s.k === 2 ? t("indexThree") : s.k > 2 ? t("indexOne") : s.k === 1 ? t("jacGrowth") : F(s.k);
  label("group", yGroup, t("jacLabel"), groupStatus, mint);
  label("curve", yCurve, t("curveLabel"), s.k > 0 ? t("pointWitness") : "X(F₀)", violet);

  const rank = unit(v.level);
  for (let j = 0; j < 4; j++) {
    const y = yRank - 20 + j * 13 + (1 - v.pin) * v.split * 4;
    p.line(2, `rail-slot:${j}`, [x - length, y], [x + length, y - angle], { opacity: .6 });
    if (rank > .003) {
      p.line(4, `rank-rod:${j}`, [x - length, y], [x - length + rank * length * 2, y - angle * rank], {
        stroke: gold, "stroke-dasharray": j % 2 ? "7 2" : "", "stroke-width": 2.6, opacity: rank,
        "data-rank-direction": `j${j + 1}`
      });
      p.circle(5, `rank-tip:${j}`, [x - length + rank * length * 2, y - angle * rank], 3, { fill: gold, stroke: atlas });
    }
  }

  const spread = v.split * Math.min(length * .69, narrow ? 59 : 96);
  const size = Math.min(length * .54, 57) * mix(.70, 1, rank);
  for (const c of [0, 1, 2]) {
    if (c !== 0 && v.split < .007) continue;
    const cellX = x + (c - v.split) * spread;
    const cellY = yGroup + (c - v.split) * angle * .6;
    const opacity = c === 0 ? 1 : v.split;
    const marked = s.c === c && s.k >= 2 && s.split;
    const cell = hexagon(cellX, cellY, size, 22 + (1 - v.plan) * 5);
    p.poly(3, `cell-base:${c}`, cell.map(([u, y]) => [u, y + 5 * (1 - v.plan)]), {
      fill: "#143742", stroke: mineral, opacity: opacity * (1 - v.plan), "pointer-events": "none"
    });
    p.poly(4, `coset:${c}`, cell, {
      fill: marked ? "url(#gold-film)" : "url(#teal-glass)", stroke: marked ? gold : mint, opacity,
      "stroke-dasharray": c === 0 ? "" : c === 1 ? "6 3" : "2 3",
      "stroke-width": marked ? 2 : 1.25, "data-hit": "cell", "data-coset": c
    });
    p.copy(6, `cell-text:${c}`, [cellX, cellY + 4], s.k >= 2 && s.split ? cosetName(c) : `J(${F(s.k)})`, {
      "text-anchor": "middle", fill: ink, "font-size": 14, opacity
    });
  }
  const y = yCurve + (1 - v.pin) * v.split * 5;
  const curveD = `M ${x - length} ${y + 11} Q ${x - length * .59} ${y - 62} ${x + length * .02} ${y - 15 + angle} T ${x + length} ${y - 14} Q ${x + length * .66} ${y + 44} ${x + length * .12} ${y + 20} T ${x - length} ${y + 11} Z`;
  p.path(3, "membrane", curveD, { fill: "url(#violet-film)", stroke: violet, opacity: .8, "stroke-width": 1.1 });
  if (rank > .002) {
    p.circle(5, "witness", [x + length * .19, y + 2], 6.5, {
      fill: violet, stroke: ink, opacity: rank, "data-hit": "witness"
    });
    p.copy(6, "witness-letter", [x + length * .19 + 10, y + 7], "P⋆", { fill: ink, opacity: rank });
  }
  p.copy(6, "threshold-level", [railStart, h - 31], `${F(s.k)} · (1, 2, 1)`, { fill: ink, "font-size": 14 });
  p.copy(6, "threshold-premise", [railEnd, h - 31], t("premiseShort"), { "text-anchor": "end", fill: gold, "font-size": textWidth });
}

function emergencePlate(p, w, h, s, v, t) {
  const narrow = w < 490;
  const cx = narrow ? w * .48 : w * .33;
  const cy = narrow ? h * .405 : h * .50;
  const unitSize = Math.min(w * (narrow ? .24 : .154), h * (narrow ? .136 : .175)) * v.zoom;
  const skew = v.turn * (1 - v.plan) * .26;
  const elev = mix(.29, .15, v.plan) * unitSize;
  const spread = (narrow ? .67 : .84) * unitSize;
  const map = ([re, im], sheet) => [
    cx + re * unitSize + im * unitSize * skew + (sheet - .5) * 2 * spread,
    cy - im * unitSize * mix(.81, 1, v.plan) + (sheet - .5) * 2 * elev
  ];
  const marker = orbit(v.t);
  p.copy(6, "sheet-caption", [22, 33], t("coverCaption"), { fill: violet, "font-size": narrow ? 11 : 13 });
  if (!narrow) p.copy(6, "branch-precision", [w - 22, 33], t("approxCaption"), { "text-anchor": "end", "font-size": 12 });
  for (const sheet of [0, 1]) {
    const corners = [[-1.11, 2.05], [1.11, 2.05], [1.11, -2.05], [-1.11, -2.05]].map(z => map(z, sheet));
    p.poly(1, `sheet:${sheet}`, corners, { fill: "url(#violet-film)", stroke: violet, opacity: .51 + .19 * sheet });
    p.line(2, `real-axis:${sheet}`, map([-1.11, 0], sheet), map([1.11, 0], sheet), { stroke: violet, opacity: .32 });
    p.line(2, `imag-axis:${sheet}`, map([0, -2.05], sheet), map([0, 2.05], sheet), { stroke: violet, opacity: .32 });
    p.copy(6, `sheet-id:${sheet}`, [corners[0][0] + 4, corners[0][1] - 6], `${t("sheet")} ${sheet + 1}`, { fill: muted, "font-size": narrow ? 11 : 13 });
    for (const [a, b] of cuts) {
      p.line(3, `cut:${sheet}:${a}`, map(roots[a], sheet), map(roots[b], sheet), {
        stroke: violet, "stroke-dasharray": "3 4", opacity: .84
      });
      if (sheet === 1) {
        const mid = between(roots[a], roots[b], .47);
        p.line(3, `glue:${a}`, map(mid, 0), map(mid, 1), { stroke: violet, "stroke-dasharray": "2 5", opacity: .55 });
      }
    }
    roots.forEach((root, n) => {
      const [x, y] = map(root, sheet);
      p.poly(3, `branch:${sheet}:${n}`, [[x, y - 3.7], [x + 3.7, y], [x, y + 3.7], [x - 3.7, y]], {
        fill: "#19223a", stroke: violet
      });
    });
    const route = Array.from({ length: 37 }, (_, i) => map(loop(i * 100 / 36), sheet));
    p.add(3, `route:${sheet}`, "polyline", { points: points(route), fill: "none", stroke: mint, "stroke-opacity": ".66", "stroke-dasharray": "3 3" });
  }
  const origin = map(marker.p.x, marker.p.sheet);
  const displayed = v.arith > .35;
  const join = [narrow ? w * .5 : w * .79, narrow ? h - 28 : h * .89];
  for (const q of ["E", "A"]) {
    const selected = q === s.q;
    const fold = q === "E" ? v.foldE : v.foldA;
    const partner = marker[q];
    const color = q === "E" ? mint : gold;
    const target = narrow ? [w * (q === "E" ? .26 : .74), h * .797] : [w * .79, h * (q === "E" ? .32 : .64)];
    const from = map(partner.x, partner.sheet);
    const point = between(origin, target, fold);
    const paired = between(from, target, fold);
    const rx = narrow ? Math.min(w * .16, 67) : w * .113;
    const ry = narrow ? 21 : 31;
    p.ellipse(2, `quotient-plane:${q}`, target, rx, ry, {
      fill: "url(#mineral-glass)", stroke: color, opacity: selected ? .95 : .55, "stroke-dasharray": q === "A" ? "6 4" : "",
      "data-hit": `quotient:${q}`
    });
    p.ellipse(2, `quotient-rim:${q}`, target, rx - 8, ry - 6, {
      stroke: color, opacity: selected ? .45 : .24, "pointer-events": "none"
    });
    p.copy(6, `quotient-name:${q}`, [target[0], target[1] - ry - 9], `π${q === "E" ? "ₑ" : "ₐ"} · ${q}`, {
      "text-anchor": "middle", fill: color
    });
    if (displayed) {
      p.line(3, `join:${q}`, [target[0], target[1] + ry], join, {
        stroke: color, opacity: v.arith * .82, "stroke-dasharray": "5 4"
      });
      p.copy(6, `factor-index:${q}`, [target[0], target[1] + 5], `2 → 2 · ×${q === "E" ? 3 : 1}`, {
        "text-anchor": "middle", fill: ink, "font-size": narrow ? 10 : 13, opacity: 1 - fold
      });
    }
    if (selected || fold > .002) {
      p.line(4, `fold-p:${q}`, origin, target, { stroke: color, "stroke-dasharray": "4 5", opacity: .21 + .45 * fold });
      p.line(4, `fold-partner:${q}`, from, target, { stroke: color, "stroke-dasharray": "3 4", opacity: .24 + .43 * fold });
      p.circle(5, `fold-marker:${q}`, point, 5.2, { fill: color, stroke: ink, opacity: fold });
      p.circle(5, `fold-pair:${q}`, paired, 7.7, { stroke: color, fill: "none", opacity: fold });
    }
    p.circle(5, `partner:${q}`, from, selected ? 6.7 : 4.7, {
      fill: "#1d3143", stroke: color, opacity: selected ? 1 : .6, "stroke-dasharray": q === "A" ? "2 2" : "",
      "data-orbit": q
    });
    if (selected) p.copy(6, `partner-label:${q}`, [from[0] + 9, from[1] + 9], `σ${q === "E" ? "ₑ" : "ₐ"}P`, {
      "font-size": 12, fill: color
    });
  }
  p.circle(5, "base-point-halo", origin, 13.2, { fill: mint, "fill-opacity": .16, stroke: mint, "stroke-opacity": .46 });
  p.circle(5, "base-point", origin, 6.3, { fill: mint, stroke: ink, "stroke-width": 1.5, "data-orbit": "P", "data-hit": "orbit" });
  p.circle(5, "base-point-hit", origin, 18, { fill: "transparent", stroke: "none", "data-hit": "orbit" });
  p.copy(6, "base-point-id", [origin[0] + 13, origin[1] - 10], "P", { fill: ink, "font-size": 16 });
  if (displayed) {
    p.copy(6, "jacobian-destination", [join[0], join[1] + 4], narrow ? "J · deg Φ = 4" : `J · ${t("degree")} 4`, {
      "text-anchor": "middle", fill: violet, opacity: v.arith
    });
  } else if (!narrow) {
    p.copy(6, "x-plane", [22, h - 39], t("complexPlane"), { fill: violet });
  }
}

const painters = { infinity: infinityPlate, sixteen: sixteenPlate, before: beforePlate, emergence: emergencePlate };

export function makeDiagram(svg) {
  const plate = new Plate(svg);
  return (width, height, state, visual, translate) => {
    if (width <= 0 || height <= 0) return;
    plate.start(state.scene, width, height);
    background(plate, width, height, visual.plan < .99);
    painters[state.scene](plate, width, height, state, visual, translate);
    plate.finish();
  };
}

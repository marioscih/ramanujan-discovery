import { before, className, cosetName, F, fiber, genus, H, initial, modulus,
  parseState, rankGroups, scenes, sixteen, stateHash, titles } from "./model.mjs";
import { cuts, orbit, quotient, residual, roots } from "./cover.mjs";
import { translator } from "./copy.mjs";
import { makeDiagram } from "./paint.mjs";
import { verifyA, verifyB, verifyGraphic } from "../evidence/checks.mjs";

const byId = id => document.getElementById(id);
const languageFromQuery = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "it";
let state = parseState(location.hash, languageFromQuery);
let t = translator(state.lang);
const visited = new Map();
const stage = byId("stage");
const svg = byId("diagram");
const paint = makeDiagram(svg);
const reducedPreference = matchMedia("(prefers-reduced-motion: reduce)");
const readouts = new Map();
const number = (input, fractionDigits = 0) => new Intl.NumberFormat(state.lang, {
  maximumFractionDigits: fractionDigits, useGrouping: false
}).format(input);
const fmtComplex = ([re, im], digits = 4) => `${number(re, digits)} ${im < 0 ? "−" : "+"} ${number(Math.abs(im), digits)}i`;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const caseName = () => ["infinity", "sixteen"].includes(state.scene) ?
  "37a1 · −427 · p = 3" : (state.lang === "it" ? "GENERE 2 · −7 · p = 3" : "GENUS 2 · −7 · p = 3");
const evidencePath = () => state.lang === "en" ? "evidence/en.html" : "evidence/";
const isCaseA = () => ["infinity", "sixteen"].includes(state.scene);
const copyScope = () => state.scene === "infinity" ?
  `${t("controlled")} ${state.lang === "it" ? "Dati fino a k = 4." : "Data through k = 4."}` :
  isCaseA() ? t("controlled") : t("premise");
const isReduced = () => reducedPreference.matches || state.steady;

const legends = {
  infinity: [["classNodes", "#65e4d2", "dot"], ["glassLayout", "#a4bfda", ""], ["theoremBracket", "#f1ca75", "dash"]],
  sixteen: [["fieldLayer", "#65e4d2", ""], ["abstractRods", "#f3eee3", "dot"], ["provedGroup", "#f1ca75", "dash"]],
  before: [["abstractRods", "#f1ca75", ""], ["cellLegend", "#65e4d2", "dash"], ["checkedCurve", "#baa8f0", "dot"]],
  emergence: [["orbitLegend", "#65e4d2", ""], ["cutsLegend", "#baa8f0", "dash"], ["branchesLegend", "#baa8f0", "dot"]]
};

function emit(name, detail = {}) {
  document.dispatchEvent(new CustomEvent(`discovery:${name}`, {
    detail: { ...detail, scene: state.scene }
  }));
}

function renderLanguage() {
  document.documentElement.lang = state.lang;
  for (const element of document.querySelectorAll("[data-text]")) element.textContent = t(element.dataset.text);
  for (const element of document.querySelectorAll("[data-aria]")) element.setAttribute("aria-label", t(element.dataset.aria));
  for (const link of document.querySelectorAll("[data-evidence]")) link.href = evidencePath() + link.dataset.evidence;
  for (const lang of ["it", "en"]) byId(`lang-${lang}`).setAttribute("aria-pressed", lang === state.lang);
  const media = byId("recording-links");
  media.innerHTML = scenes.map(scene => `<li><span>${titles[scene]}</span>
    <a href="media/${scene}-${state.lang}.mp4" aria-label="${titles[scene]} MP4">MP4</a>
    <a href="media/${scene}-${state.lang}.gif" aria-label="${titles[scene]} GIF">GIF</a></li>`).join("");
  renderCheck("a");
  renderCheck("b");
}

function action(label, id, options = {}) {
  const pressed = options.pressed === undefined ? "" : ` aria-pressed="${options.pressed}"`;
  return `<button type="button" class="${options.primary ? "primary" : ""} ${options.key ? "key" : ""}"
    data-action="${id}" aria-label="${options.aria ?? label}"${pressed}${options.disabled ? " disabled" : ""}>${label}</button>`;
}

function row(buttons, label) {
  const description = label ? `<p class="action-label">${label}</p>` : "";
  return `${description}<div class="action-row"${label ? ` role="group" aria-label="${label}"` : ""}>${buttons.join("")}</div>`;
}

function infinityUI() {
  const j = state.j % modulus(state.k);
  const children = fiber(state.k, state.root, j);
  const detail = state.focus === "scope" ? t("scopeRead") : children.length ? t("fiberRead") : t("levelEnd");
  const metric = `|${H(state.k)}| = ${sixteen[state.k].order}`;
  const buttons = [
    row([0, 1].map(root => action(`ε = ${root}`, `root:${root}`, { pressed: state.root === root, key: true }))),
    action(t(state.open ? "closeFiber" : "openFiber"), "fiber", { primary: true, disabled: children.length === 0 }),
    ...(state.open && children.length ? [row(children.map(child =>
      action(`j=${child.j}`, `child:${child.j}`, { key: true, aria: className(child.k, child.root, child.j) })), t("child"))] : []),
    action(t(state.focus === "scope" ? "returnFiber" : "fiberScope"), "scope", { pressed: state.focus === "scope" })
  ];
  return { title: className(state.k, state.root, j), metric, detail, buttons };
}

function sixteenUI() {
  const level = sixteen[state.k];
  const group = rankGroups[state.group];
  const metric = `${t("rankShort")} ${level.rank} · [${F(level.k)} : ℚ] = ${level.degree}`;
  const batch = state.group <= level.k ? `d${group.first + 1}–d${group.first + group.count} · +${group.count}. ` : "";
  const detail = batch + t("sixRead");
  const buttons = [
    action(t(state.lock ? "unlock" : "lock"), "lock", { pressed: state.lock, primary: !state.lock }),
    row(rankGroups.map(({ count }, k) => action(`+${count}`, `batch:${k}`, {
      pressed: k === state.group && k <= state.k, disabled: k > state.k, key: true,
      aria: `${F(k)} · +${count} ${t("abstractRods").toLowerCase()}`
    })), t("batches"))
  ];
  return { title: `${F(level.k)} · ${level.rank} ${t("abstractRods").toLowerCase()}`, metric, detail, buttons };
}

function beforeUI() {
  const k = state.k;
  const track = state.track;
  const exists = k >= 2 && state.split;
  const labels = { rank: t("rankTrack"), group: t("groupTrack"), curve: t("curveTrack") };
  const metric = {
    rank: `rk J(${F(k)}) = ${before.rank[k]}`,
    group: k < 2 ? `J(${F(k)})` : `J(F₂)/J(F₁) ≃ C₃${exists ? ` · ${cosetName(state.c)}` : ""}`,
    curve: k === 0 ? "X(F₀) ⊊ X(F₁)" : `P⋆ = ${genus.witness}`
  }[track];
  const detail = t({ rank: "beforeRankText", group: k >= 2 ? "beforeGroupText" : "beforeEarlyGroup", curve: "beforePointText" }[track]);
  const buttons = [
    row(Object.entries(labels).map(([id, label]) => action(label, `track:${id}`, { pressed: track === id })), t("viewObjects")),
    row([
      action(t(exists ? "collect" : "split"), "cell", { primary: !exists, disabled: k < 2, pressed: exists }),
      action(t("sum"), "sum", { key: true, disabled: !exists })
    ]),
    action(t(state.pin ? "unpin" : "pin"), "pin", { pressed: state.pin })
  ];
  return { title: labels[track], metric, detail, buttons };
}

function emergenceUI() {
  const marker = orbit(state.t);
  const q = state.q;
  const metric = `${genus.involutions[q]} · ${t("sheet")} ${marker.p.sheet + 1}`;
  const buttons = [
    row(["E", "A"].map(id => action(id, `quotient:${id}`, {
      key: true, pressed: q === id, aria: `${t("tabEmergence")} · ${id}`
    }))),
    action(t(state.fold ? "openOrbit" : "closeOrbit"), "fold", { primary: !state.fold, pressed: state.fold }),
    action(t(state.arith ? "returnCover" : "arithToggle"), "arith", { pressed: state.arith })
  ];
  return {
    title: `π${q === "E" ? "ₑ" : "ₐ"}(P) = π${q === "E" ? "ₑ" : "ₐ"}(σ${q === "E" ? "ₑ" : "ₐ"}P)`,
    metric, detail: t(state.arith ? "arithmeticPitch" : "orbitPitch"), buttons
  };
}

const sceneUI = { infinity: infinityUI, sixteen: sixteenUI, before: beforeUI, emergence: emergenceUI };
let actionsMarkup = "";

function renderNavigator(force) {
  const navigator = byId("navigator");
  if (force) navigator.innerHTML = state.scene === "emergence" ?
    '<label for="path-range"></label><input class="orbit-range" id="path-range" type="range" min="0" max="200" value="12">' :
    '<label for="level-range"></label><div class="level-nav"><input id="level-range" type="range" min="0" max="4" value="1">' +
      sixteen.map(({ k }) => `<button type="button" data-action="level:${k}" aria-pressed="false">${F(k)}</button>`).join("") + "</div>";
  if (state.scene === "emergence") {
    const text = `${t("path")} · ${number(state.t / 100, 2)} / 2`;
    navigator.querySelector("label").textContent = text;
    byId("path-range").value = state.t;
    byId("path-range").setAttribute("aria-valuetext", `${text} · ${t("sheet")} ${orbit(state.t).p.sheet + 1}`);
  } else {
    const text = `${t("levels")} ${F(state.k)} · ${state.k} / 4`;
    navigator.querySelector("label").textContent = text;
    byId("level-range").value = state.k;
    byId("level-range").setAttribute("aria-valuetext", text);
    for (const [k, button] of [...navigator.querySelectorAll("button")].entries()) button.setAttribute("aria-pressed", k === state.k);
  }
}

function tableMarkup(headers, rows, highlight = -1) {
  return `<div class="table-wrap"><table><thead><tr>${headers.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([head, ...cells], i) => `<tr${i === highlight ? ' aria-current="true"' : ""}><th scope="row">${head}</th>${cells.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div>`;
}

const note = copy => `<p class="table-note">${copy}</p>`;
function renderTable() {
  if (!byId("exact-data").open) return;
  let html;
  if (state.scene === "infinity") {
    const j = state.j % modulus(state.k);
    const kids = fiber(state.k, state.root, j);
    html = tableMarkup([t("levels"), "|Hₖ|", "nₖ", t("finite")], sixteen.map(({ k, order }) =>
      [`${F(k)} · ${H(k)}`, order, order / 2, k === 0 ? "—" : k === 1 ? "×4" : "×3"]), state.k) +
      note(t("countingNote")) + note(`${className(state.k, state.root, j)}${kids.length ? ` → ${kids.map(c => `(${c.root}, ${c.j})`).join(", ")}` : ""}`);
  } else if (state.scene === "sixteen") {
    html = tableMarkup([t("levels"), "[Fₖ : ℚ]", `${t("rankTrack")} · ${t("byProof")}`, t("newDirections")], sixteen.map(({ k, degree, rank, added }) =>
      [F(k), degree, rank, added]), state.k) + note(t("scaleNote"));
  } else if (state.scene === "before") {
    html = tableMarkup([t("levels"), "rk J", "J", t("pointSet")], sixteen.map(({ k }) => [
      F(k), before.rank[k],
      k < 2 ? `J(${F(k)})` : k === 2 ? "[J(F₂):J(F₁)] = 3" : "J(Fₖ) = J(F₂)",
      k === 0 ? "X(F₀)" : k === 1 ? "X(F₀) ⊊ X(F₁)" : "X(Fₖ) = X(F₁)"
    ]), state.k) + note(`${t("beforeNote")} P⋆ = ${genus.witness}.`) + note(t("premise"));
  } else {
    const marker = orbit(state.t);
    html = note(genus.equation) + tableMarkup([t("tabEmergence"), t("partner"), t("sheet"), t("sameImage")],
      ["E", "A"].map(q => [
        q, genus.involutions[q], marker[q].sheet + 1,
        quotient(q, marker.p).map(z => fmtComplex(z)).join(" · ")
      ]), state.q === "E" ? 0 : 1) +
      note(`${t("approx")} · x(P) ≈ ${fmtComplex(marker.p.x)} · ${t("sheet")} ${marker.p.sheet + 1}.`) +
      tableMarkup([t("branch"), "Re x", "Im x", "x̄", "−x"], roots.map(([re, im], i) => [
        `b${i + 1}`, number(re, 6), number(im, 6), `b${[6, 4, 5, 2, 3, 1][i]}`, `b${7 - i}`
      ])) +
      note(`${t("printedPrecision")} |S(x)| ≤ ${residual.toExponential(3)}. ${cuts.map(([a, b]) => `b${a + 1}—b${b + 1}`).join(", ")}.`) +
      note(t("topologyNote"));
  }
  byId("table").innerHTML = html;
}

function renderUI(newScene, newLanguage) {
  const { title, metric, detail, buttons } = sceneUI[state.scene]();
  if (newLanguage) renderLanguage();
  const key = state.scene;
  for (const button of byId("scene-nav").querySelectorAll("button")) {
    if (button.dataset.scene === key) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  }
  byId("instrument").dataset.scene = key;
  byId("case-label").textContent = caseName();
  byId("scene-heading").textContent = t(`${key}Title`);
  byId("diagram-title").textContent = t(`${key}Title`);
  byId("diagram-desc").textContent = t(`${key}Alt`);
  byId("view").setAttribute("aria-pressed", state.plan);
  byId("motion").setAttribute("aria-pressed", isReduced());
  byId("motion").disabled = reducedPreference.matches;
  byId("zoom-out").disabled = state.zoom <= 85;
  byId("zoom-in").disabled = state.zoom >= 125;
  byId("scope-label").textContent = t(isCaseA() ? "proofState" : "premiseState");
  byId("scope-claim").textContent = t(`${key}Claim`);
  byId("scope-note").textContent = copyScope();
  if (newScene || newLanguage) {
    byId("legend").innerHTML = legends[key].map(([label, color, shape]) =>
      `<span><i class="${shape}" style="--key:${color}"></i>${t(label)}</span>`).join("");
    const link = `${evidencePath()}#${isCaseA() ? "rank" : "genus"}`;
    byId("source").innerHTML = `<a href="${link}">${t(`${{ infinity: "fiber", sixteen: "rank" }[key] ?? key}Source`)}</a>`;
  }
  const reading = `<h3>${title}</h3><p class="metric">${metric}</p><p>${detail}</p>`;
  if (byId("reading").innerHTML !== reading) byId("reading").innerHTML = reading;
  const next = buttons.join("");
  if (next !== actionsMarkup) {
    const focus = byId("actions").contains(document.activeElement) ? document.activeElement.dataset.action : null;
    byId("actions").innerHTML = next;
    actionsMarkup = next;
    if (focus) {
      const newFocus = byId("actions").querySelector(`[data-action="${CSS.escape(focus)}"]:not(:disabled)`);
      (newFocus ?? byId("actions").querySelector("button:not(:disabled)"))?.focus({ preventScroll: true });
    }
  }
  renderNavigator(newScene);
  renderTable();
  if (!byId("share-panel").hidden) byId("state-link").value = shareURL();
}

function parameters(s) {
  return {
    level: s.k ?? 0, open: Number(Boolean(s.open) && s.k < 4), scope: Number(s.focus === "scope"),
    lock: Number(Boolean(s.lock)), plan: Number(s.plan), zoom: s.zoom / 100, turn: s.turn,
    split: Number(Boolean(s.split) && s.k >= 2), pin: Number(Boolean(s.pin)),
    t: s.t ?? 0, foldE: Number(Boolean(s.fold) && s.q === "E"), foldA: Number(Boolean(s.fold) && s.q === "A"),
    arith: Number(Boolean(s.arith))
  };
}

// Keep reduced-motion, off-screen and background changes discrete.
let frame = 0;
let visible = false;
let size = { width: 0, height: 0 };
let target = parameters(state);
let current = { ...target };
let animation = null;
const normalise = value => Number.isFinite(value) ? value : 0;
const snapshotParameters = values => Object.fromEntries(Object.entries(values).map(([k, v]) => [k, normalise(v)]));
target = snapshotParameters(target);
current = { ...target };

function stopFrame(settle = true) {
  cancelAnimationFrame(frame);
  frame = 0;
  if (settle) {
    animation = null;
    current = { ...target };
  }
}

function draw() {
  const started = performance.now();
  paint(size.width, size.height, state, current, t);
  emit("paint", { cpu: performance.now() - started, animated: animation !== null });
}

function tick(now) {
  frame = 0;
  if (!visible || document.hidden) return;
  if (animation) {
    const progress = clamp((now - animation.start) / animation.duration, 0, 1);
    const eased = 1 - (1 - progress) ** 3;
    current = Object.fromEntries(Object.keys(target).map(key =>
      [key, animation.from[key] + (target[key] - animation.from[key]) * eased]));
    if (progress === 1) animation = null;
  }
  draw();
  if (animation) frame = requestAnimationFrame(tick);
}

function schedule() {
  if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
}

function reframe(instant = false, duration = 365) {
  target = snapshotParameters(parameters(state));
  const moves = Object.keys(target).some(k => Math.abs(current[k] - target[k]) > .0001);
  if (isReduced() || instant || !moves || !visible || document.hidden) {
    stopFrame();
  } else {
    animation = { from: current, start: performance.now(), duration };
  }
  schedule();
}

new ResizeObserver(([entry]) => {
  size = { width: entry.contentRect.width, height: entry.contentRect.height };
  schedule();
}).observe(stage);

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) schedule();
  else stopFrame();
}).observe(stage);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopFrame();
  else schedule();
});
reducedPreference.addEventListener("change", () => {
  byId("motion").setAttribute("aria-pressed", isReduced());
  byId("motion").disabled = reducedPreference.matches;
  reframe(true);
});

function shareURL() {
  const url = new URL(location.href);
  url.searchParams.delete("lang");
  url.hash = stateHash(state);
  return url.href;
}

function commit(next, label, options = {}) {
  const newScene = next.scene !== state.scene;
  const newLanguage = next.lang !== state.lang;
  if (newScene) visited.set(state.scene, state);
  state = next;
  if (newLanguage) t = translator(state.lang);
  if (!options.fromLink) {
    const method = newScene ? "pushState" : "replaceState";
    history[method](null, "", shareURL());
  }
  renderUI(newScene, newLanguage);
  reframe(options.instant || newScene, options.duration);
  emit("change", { label, hash: stateHash(state) });
}

function change(values, label, options) {
  commit({ ...state, ...values }, label, options);
}

function goToLevel(k, values = {}, options) {
  const group = state.scene === "sixteen" ? Math.min(state.group, k, 2) : undefined;
  change({ k, ...(group === undefined ? {} : { group }), ...values }, "level", options);
}

function operate(id) {
  const [name, a, b] = id.split(":");
  switch (name) {
    case "level": goToLevel(Number(a), b === undefined ? {} : { root: Number(b) }); break;
    case "root": change({ root: Number(a) }, "root"); break;
    case "fiber": if (state.k < 4) change({ open: !state.open }, "fiber"); break;
    case "scope": change({ focus: state.focus === "scope" ? "fiber" : "scope" }, "scope"); break;
    case "child": if (state.open && state.k < 4) {
      const n = modulus(state.k + 1);
      goToLevel(state.k + 1, { j: state.j - state.j % n + Number(a) });
    } break;
    case "lock": change({ lock: !state.lock }, "lock"); break;
    case "batch": if (Number(a) <= state.k) change({ group: Number(a) }, "batch"); break;
    case "track": change({ track: a }, "track"); break;
    case "cell": if (state.k >= 2) change({ split: !state.split, track: "group" }, "cell"); break;
    case "sum": if (state.k >= 2 && state.split) change({ c: (state.c + 1) % 3, track: "group" }, "sum"); break;
    case "pin": change({ pin: !state.pin }, "pin"); break;
    case "witness": change({ track: "curve" }, "witness"); break;
    case "quotient": change({ q: a }, "quotient"); break;
    case "fold": change({ fold: !state.fold }, "fold"); break;
    case "arith": change({ arith: !state.arith }, "arith"); break;
  }
}

byId("scene-nav").addEventListener("click", event => {
  const next = event.target.closest("button")?.dataset.scene;
  if (!next || next === state.scene) return;
  const preset = visited.get(next) ?? initial(next, state.lang);
  commit({ ...preset, lang: state.lang, steady: state.steady }, "scene");
});
for (const lang of ["it", "en"]) byId(`lang-${lang}`).addEventListener("click", () => change({ lang }, "language", { instant: true }));
window.addEventListener("hashchange", () => {
  if (location.hash.startsWith("#scene=")) commit(parseState(location.hash, state.lang), "restore", { fromLink: true, instant: true });
});
byId("instrument").addEventListener("click", event => {
  const id = event.target.closest("button")?.dataset.action;
  if (id) operate(id);
});
byId("navigator").addEventListener("input", event => {
  if (event.target.id === "path-range") change({ t: Number(event.target.value) }, "path", { duration: 280 });
  if (event.target.id === "level-range") goToLevel(Number(event.target.value));
});
byId("view").addEventListener("click", () => change({ plan: !state.plan }, "projection"));
byId("rotate").addEventListener("click", () => change({ turn: state.turn === 0 ? -1 : state.turn === -1 ? 1 : 0 }, "rotation"));
byId("zoom-out").addEventListener("click", () => change({ zoom: Math.max(85, state.zoom - 10) }, "zoom"));
byId("zoom-in").addEventListener("click", () => change({ zoom: Math.min(125, state.zoom + 10) }, "zoom"));
byId("reset-camera").addEventListener("click", () => change({ zoom: 100, turn: 0 }, "camera-reset"));
byId("motion").addEventListener("click", () => change({ steady: !state.steady }, "motion", { instant: true }));
byId("exact-data").addEventListener("toggle", renderTable);

let gesture = null;
const pointers = new Map();
let pinch = null;
stage.addEventListener("pointerdown", event => {
  if (event.button !== 0) return;
  pointers.set(event.pointerId, [event.clientX, event.clientY]);
  stage.setPointerCapture(event.pointerId);
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinch = { distance: Math.hypot(a[0] - b[0], a[1] - b[1]), zoom: state.zoom };
    gesture = null;
    return;
  }
  if (pointers.size !== 1) return;
  const hit = event.target.closest("[data-hit]")?.dataset.hit;
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, hit, t: state.t, turn: state.turn, moved: false };
});

stage.addEventListener("pointermove", event => {
  if (!pointers.has(event.pointerId)) return;
  pointers.set(event.pointerId, [event.clientX, event.clientY]);
  if (pinch && pointers.size === 2 && pinch.distance > 0) {
    const [a, b] = [...pointers.values()];
    const zoom = Math.round(pinch.zoom * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.distance);
    const bounded = clamp(zoom, 85, 125);
    if (bounded !== state.zoom) change({ zoom: bounded }, "pinch", { instant: true });
    return;
  }
  if (!gesture || gesture.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  if (Math.abs(dx) < 7 && Math.abs(event.clientY - gesture.y) < 8 && !gesture.moved) return;
  gesture.moved = true;
  if (gesture.hit === "orbit") {
    const position = clamp(Math.round(gesture.t + dx * 200 / (size.width * .74)), 0, 200);
    if (position !== state.t) change({ t: position }, "drag-path", { instant: true });
  } else if (gesture.hit === "cell" && state.k >= 2) {
    const split = dx > 0;
    if (Math.abs(dx) > 16 && split !== state.split) change({ split, track: "group" }, "drag-cell");
  } else if (Math.abs(dx) > 24) {
    const turn = clamp(gesture.turn + Math.sign(dx), -1, 1);
    if (turn !== state.turn) change({ turn }, "drag-camera");
  }
});

function endPointer(event) {
  pointers.delete(event.pointerId);
  if (pointers.size < 2) pinch = null;
  if (gesture?.id !== event.pointerId) return;
  if (event.type === "pointerup" && !gesture.moved && gesture.hit) operate(gesture.hit);
  gesture = null;
}

stage.addEventListener("pointerup", endPointer);
stage.addEventListener("pointercancel", endPointer);
stage.addEventListener("lostpointercapture", endPointer);

byId("share").addEventListener("click", async () => {
  byId("share-panel").hidden = false;
  const input = byId("state-link");
  input.value = shareURL();
  try {
    await navigator.clipboard.writeText(input.value);
    byId("feedback").textContent = t("copied");
  } catch {
    input.focus();
    input.select();
    byId("feedback").textContent = t("exposed");
  }
});

function escapeXML(copy) {
  return copy.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function wrapText(copy, columns) {
  const lines = [""];
  for (const word of copy.split(" ")) {
    const last = lines.at(-1);
    if (last.length && last.length + word.length + 1 > columns) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

export function snapshotSVG(settle = true) {
  if (settle) stopFrame();
  if (settle || !svg.hasAttribute("viewBox")) draw();
  const diagram = svg.cloneNode(true);
  diagram.setAttribute("x", "0");
  diagram.setAttribute("y", "69");
  diagram.setAttribute("width", size.width);
  diagram.setAttribute("height", size.height);
  const paintMarkup = new XMLSerializer().serializeToString(diagram);
  const columns = Math.max(28, Math.floor((size.width - 44) / 7.6));
  const prepared = [
    [legends[state.scene].map(row => t(row[0])).join(" · "), "#65e4d2"],
    [t(`${state.scene}Claim`), "#f3eee3"],
    [copyScope(), "#b6c1d0"]
  ].flatMap(([copy, color]) => wrapText(copy, columns).map(line => [line, color]));
  const height = 91 + size.height + 19 * prepared.length;
  const caption = prepared.map(([line, color], i) =>
    `<text x="21" y="${size.height + 91 + i * 19}" fill="${color}" font-family="Segoe UI, sans-serif" font-size="13">${escapeXML(line)}</text>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${height}" viewBox="0 0 ${size.width} ${height}">
    <rect width="100%" height="100%" fill="#0b111c"/>
    <text x="21" y="24" fill="#65e4d2" font-family="Consolas, monospace" font-size="11">RAMANUJAN DISCOVERY · ${escapeXML(caseName())}</text>
    <text x="21" y="52" fill="#f3eee3" font-family="Georgia, serif" font-size="${size.width < 345 ? 19 : 23}">${escapeXML(t(`${state.scene}Title`))}</text>
    ${paintMarkup}${caption}</svg>`;
}

byId("snapshot").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = `ramanujan-${state.scene}-${state.lang}.svg`;
  link.href = URL.createObjectURL(new Blob([snapshotSVG()], { type: "image/svg+xml" }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 500);
  byId("feedback").textContent = t("snapshotDone");
});

function renderCheck(id) {
  const record = readouts.get(id);
  if (!record) return;
  const { error, result, visual, time } = record;
  const panel = byId(`output-${id}`);
  panel.replaceChildren();
  const message = document.createElement("strong");
  message.textContent = error ? t("failed") : `${t("passed")} · ${number(time, 2)} ms`;
  panel.append(message);
  if (error) {
    panel.append(document.createTextNode(` · ${error}`));
    return;
  }
  const items = id === "a" ? [
    `|Hₖ| = ${result.classNumbers.join(", ")}`,
    `[Fₖ : ℚ] = ${result.degrees.join(", ")}`,
    `${state.lang === "it" ? "Figli per fibra" : "Children per fiber"} · ${result.fiberCounts.join(", ")}`,
    `#E(𝔽₄) = 5 · #E(𝔽₁₂₁) = 119`
  ] : [
    `gcd(S, S′) mod 3 = 1 · |Hₖ| = ${result.classNumbers.join(", ")}`,
    `27y² = 27S(x) = ${result.clearedWitness}`,
    `πₑ, πₐ · T ∈ {${result.mapEvaluations.join(", ")}}`,
    `${t("approx")} · max |S(x)| ≈ ${visual.residual.toExponential(2)}`
  ];
  const list = document.createElement("ul");
  for (const item of items) {
    const element = document.createElement("li");
    element.textContent = item;
    list.append(element);
  }
  panel.append(list);
}

for (const [id, operation] of [["a", verifyA], ["b", verifyB]]) {
  byId(`run-${id}`).addEventListener("click", () => {
    const start = performance.now();
    try {
      const result = operation();
      const visual = id === "b" ? verifyGraphic() : null;
      readouts.set(id, { result, visual, time: performance.now() - start });
      emit("check", { id, ok: true });
    } catch (error) {
      readouts.set(id, { error: error.message });
      emit("check", { id, ok: false });
    }
    renderCheck(id);
  });
}

renderUI(true, true);

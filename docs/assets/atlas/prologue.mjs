// RAMANUJAN DISCOVERY · Controllore della pagina d'ingresso.
// Prologo dal vivo (stessa sceneggiatura del film), atlante delle quattro esperienze,
// collegamenti al laboratorio e alle schede di evidenza.
import { mountStage } from "./stage.mjs";
import { frameAt, CHAPTERS, DURATION } from "./story.mjs";
import { EXPERIENCES, experienceState, labLink } from "./experiences.mjs";

const $ = s => document.querySelector(s);
const q = new URLSearchParams(location.search);
let lang = q.get("lang") === "en" ? "en" : "it";
const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
let reduced = reducedQuery.matches;

const TEXT = {
  skip: ["Salta al percorso", "Skip to the path"], play: ["Riproduci", "Play"], pause: ["Pausa", "Pause"],
  explore: ["Esplora", "Explore"], exploring: ["Torna al racconto", "Back to the story"],
  navPath: ["Percorso", "Path"], navLab: ["Laboratorio", "Laboratory"], navEvidence: ["Evidenze", "Evidence"], navFilm: ["Film", "Film"],
  exploreNote: ["Trascina per ruotare, rotella o pizzico per avvicinarti. I dati non cambiano con la vista.", "Drag to rotate, scroll or pinch to zoom. The data do not change with the view."],
  pathEyebrow: ["PERCORSO", "PATH"],
  pathTitle: ["Dall'intuizione <em>alla prova</em>", "From intuition <em>to proof</em>"],
  pathLead: ["Ogni esperienza ha tre livelli. L'atlante spaziale mostra il fenomeno. Il laboratorio permette di manipolare i dati esatti. Le schede e i dossier dicono che cosa è calcolato, che cosa è dimostrato e dove.", "Each experience has three layers. The spatial atlas shows the phenomenon. The laboratory lets you handle the exact data. The notes and dossiers state what is computed, what is proved, and where."],
  step1: ["Atlante", "Atlas"], step1p: ["Vedi la struttura: torri, fili, soglie, superfici. Ogni segno ha un significato dichiarato.", "See the structure: towers, threads, thresholds, surfaces. Every mark has a declared meaning."],
  step2: ["Laboratorio", "Laboratory"], step2p: ["Le quattro scene interattive, con dati esatti, stato condivisibile e vista 2D.", "The four interactive scenes, with exact data, shareable state and a 2D view."],
  step3: ["Evidenze", "Evidence"], step3p: ["Verifiche finite ripetibili nel browser e da riga di comando. Portata delle affermazioni sulla torre.", "Finite checks you can repeat in the browser and from the command line, with the scope of each claim about the tower."],
  floor: ["Piano", "Floor"], level: ["Livello", "Level"], path: ["Cammino di P", "Path of P"],
  openLab: ["Apri nel laboratorio", "Open in the laboratory"], readEvidence: ["Leggi l'evidenza", "Read the evidence"],
  meaningTitle: ["Che cosa significa ogni segno", "What each mark means"],
  statusInf: ["Stato: <b>dimostrato</b> nel dossier SIXTEEN pubblicato · verifiche finite ripetibili fino a F₄.", "Status: <b>proved</b> in the published SIXTEEN dossier · finite checks repeatable up to F₄."],
  statusBefore: ["Stato: implicazione <b>dimostrata</b> data la premessa di plateau. La prova della premessa non è inclusa in questa pubblicazione.", "Status: implication <b>proved</b> given the plateau premise. The premise's proof is not included in this publication."],
  statusEm: ["Stato: identità delle mappe <b>verificate</b> in modo simbolico. Topologia delle involuzioni esatta, forma qualitativa.", "Status: map identities <b>verified</b> symbolically. Topology of the involutions exact, shape qualitative."],
  filmEyebrow: ["FILM", "FILM"], filmTitle: ["Il prologo, come film autonomo", "The prologue as a standalone film"],
  filmLead: ["58 secondi, senza formule. Ogni fotogramma è generato dalla stessa sceneggiatura e dallo stesso codice di resa grafica dell'esperienza dal vivo.", "58 seconds, no formulas. Every frame comes from the same script and rendering code as the live experience."],
  foot: ["Mario Sciacca — Independent Researcher", "Mario Sciacca — Independent Researcher"],
  quotient: ["Quoziente", "Quotient"]
};
const t = k => TEXT[k][lang === "en" ? 1 : 0];

// ---------------------------------------------------------------- prologo
const small = Math.min(screen.width, screen.height) < 700;
const LIVE_LEVEL = small ? 6 : 7; // piani disegnati punto per punto dal vivo: F₅ (mobile) o F₆; oltre, anelli
const pro = mountStage($("#prologue-stage"), { labelledBy: "prologue-title", quality: "live", maxLevel: LIVE_LEVEL, surfaceN: small ? 34 : 46 });
const scrub = $("#scrub"), playBtn = $("#play"), exploreBtn = $("#explore");
let time = Number(q.get("t") || 0) % DURATION, playing = !reduced, exploring = false, last = null, visible = true;
const user = { yaw: 0, pitch: 0, dist: 1 };

$("#marks").innerHTML = CHAPTERS.map(c => `<span style="left:${(c.t / DURATION) * 100}%"></span>`).join("");

const stats = { prologueDraws: 0, atlasDraws: 0, prologueMs: [], atlasMs: [] };
function drawPrologue() {
  const t0 = performance.now(); stats.prologueDraws++;
  const st = frameAt(time, lang, { reduced });
  st.chapterText = CHAPTERS[st.chapter][lang];
  st.finalLine = lang === "en" ? "Two ring class towers at the prime 3 · Mario Sciacca — Independent Researcher" : "Due torri ring-class al primo 3 · Mario Sciacca — Independent Researcher";
  if (exploring && st.cam) {
    st.cam = { ...st.cam, yaw: st.cam.yaw + user.yaw, pitch: Math.max(-0.4, Math.min(1.25, st.cam.pitch + user.pitch)), dist: st.cam.dist * user.dist };
  }
  pro.apply(st, lang, { describe: st.caption ? st.caption[lang] : CHAPTERS[st.chapter][lang] });
  scrub.value = String(time);
  const dt = performance.now() - t0;
  if (stats.prologueMs.length < 600) stats.prologueMs.push(dt);
}
// risoluzione adattiva: intervalli reali fra callback di animazione durante la riproduzione
const windows = { p: [], a: [] };
function adaptWindow(stage, interval, key) {
  const w = windows[key]; w.push(interval);
  if (w.length >= 30) { const m = [...w].sort((x, y) => x - y)[15]; w.length = 0; stats[key === "p" ? "prologueScale" : "atlasScale"] = stage.adapt(m); }
}
function tick(now) {
  if (last != null && playing && !exploring && visible && !document.hidden) {
    time = (time + (now - last) / 1000) % DURATION;
    adaptWindow(pro, now - last, "p");
  }
  last = now;
  if (visible && !document.hidden) drawPrologue();
  requestAnimationFrame(tick);
}
function setPlaying(p) { playing = p; playBtn.textContent = t(p ? "pause" : "play"); playBtn.setAttribute("aria-pressed", String(p)); }
playBtn.addEventListener("click", () => { if (exploring) setExplore(false); setPlaying(!playing); });
scrub.max = String(DURATION);
scrub.addEventListener("input", () => { time = Number(scrub.value); drawPrologue(); });
function setExplore(on) {
  exploring = on; exploreBtn.textContent = t(on ? "exploring" : "explore"); exploreBtn.setAttribute("aria-pressed", String(on));
  if (!on) Object.assign(user, { yaw: 0, pitch: 0, dist: 1 });
  drawPrologue();
}
exploreBtn.addEventListener("click", () => setExplore(!exploring));

// orbita con puntatore, rotella, tastiera: la vista cambia, i dati no
function orbit(stage, target, onChange, onStart) {
  const c = stage.canvas, pts = new Map();
  c.tabIndex = 0;
  let pinch = null;
  c.addEventListener("pointerdown", e => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); onStart?.(); });
  c.addEventListener("pointermove", e => {
    if (!pts.has(e.pointerId)) return;
    const [x0, y0] = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) target.dist = Math.max(0.45, Math.min(2.4, target.dist * pinch / d));
      pinch = d;
    } else {
      target.yaw -= (e.clientX - x0) * 0.006; target.pitch += (e.clientY - y0) * 0.004;
    }
    onChange();
  });
  const end = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
  c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end);
  c.addEventListener("wheel", e => { e.preventDefault(); onStart?.(); target.dist = Math.max(0.45, Math.min(2.4, target.dist * Math.exp(e.deltaY * 0.001))); onChange(); }, { passive: false });
  c.addEventListener("keydown", e => {
    const k = { ArrowLeft: ["yaw", 0.08], ArrowRight: ["yaw", -0.08], ArrowUp: ["pitch", -0.05], ArrowDown: ["pitch", 0.05] }[e.key];
    if (k) { e.preventDefault(); onStart?.(); target[k[0]] += k[1]; onChange(); }
    if (e.key === "+" || e.key === "=") { onStart?.(); target.dist = Math.max(0.45, target.dist * 0.9); onChange(); }
    if (e.key === "-") { onStart?.(); target.dist = Math.min(2.4, target.dist * 1.1); onChange(); }
  });
}
orbit(pro, user, drawPrologue, () => { if (!exploring) setExplore(true); setPlaying(false); });

// ---------------------------------------------------------------- atlante
const atl = mountStage($("#atlas-stage"), { captions: false, labelledBy: "atlas-title", quality: "live", maxLevel: LIVE_LEVEL, surfaceN: small ? 34 : 46 });
const view = { yaw: 0, pitch: 0, dist: 1 };
let current = q.get("x") in EXPERIENCES ? q.get("x") : "infinity", value = EXPERIENCES[current].start, quotient = "E", atlasVisible = false, atlasTime = 0;
const slider = $("#atlas-value");

function drawAtlas() {
  const t0 = performance.now(); stats.atlasDraws++;
  const st = experienceState(current, value, { lang, quotient, t: atlasTime, reduced });
  st.cam = { ...st.cam, yaw: st.cam.yaw + view.yaw, pitch: Math.max(-0.4, Math.min(1.25, st.cam.pitch + view.pitch)), dist: st.cam.dist * view.dist };
  st.legendText = (st.legend || []).map(k => ({ key: k, text: { verified: [ "verificato con il calcolo esatto", "checked by exact computation"], proved: ["dimostrato per ogni piano", "proved for every floor"] }[k][lang === "en" ? 1 : 0] }));
  st.chapterText = EXPERIENCES[current].title[lang];
  atl.apply(st, lang, { describe: st.describe });
  const dt = performance.now() - t0;
  if (stats.atlasMs.length < 600) stats.atlasMs.push(dt);
}
function renderPanel() {
  const e = EXPERIENCES[current];
  document.querySelectorAll("#atlas-seg button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.x === current)));
  $("#atlas-title").textContent = e.title[lang];
  $("#atlas-claim").textContent = e.claim[lang];
  $("#atlas-meaning").innerHTML = e.meaning.map(m => `<li style="--c:${m.c}">${m[lang]}</li>`).join("");
  $("#atlas-status").innerHTML = t(current === "before" ? "statusBefore" : current === "emergence" ? "statusEm" : "statusInf");
  slider.min = String(e.range[0]); slider.max = String(e.range[1]); slider.step = current === "emergence" ? "0.01" : current === "before" ? "0.05" : "1";
  slider.value = String(value);
  $("#atlas-value-label").textContent = t(current === "emergence" ? "path" : current === "before" ? "level" : "floor");
  $("#atlas-quotient").hidden = current !== "emergence";
  document.querySelectorAll("#atlas-quotient button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.q === quotient)));
  updateLinks();
}
function updateLinks() {
  $("#atlas-lab").href = labLink(current, value, lang, quotient);
  $("#atlas-evidence").href = (lang === "en" ? "evidence/en.html" : "evidence/") + EXPERIENCES[current].evidence;
}
document.querySelectorAll("#atlas-seg button").forEach(b => b.addEventListener("click", () => {
  current = b.dataset.x; value = EXPERIENCES[current].start; Object.assign(view, { yaw: 0, pitch: 0, dist: 1 });
  renderPanel(); drawAtlas();
  history.replaceState(null, "", `?lang=${lang}&x=${current}#atlante`);
}));
document.querySelectorAll("#atlas-quotient button").forEach(b => b.addEventListener("click", () => { quotient = b.dataset.q; renderPanel(); drawAtlas(); }));
slider.addEventListener("input", () => { value = Number(slider.value); updateLinks(); drawAtlas(); });
orbit(atl, view, drawAtlas);

let atlasLast = null;
function atlasTick(now) {
  if (atlasVisible && !document.hidden) {
    if (!reduced) atlasTime = now / 1000;
    if (atlasLast != null && !reduced) adaptWindow(atl, now - atlasLast, "a");
    drawAtlas();
  }
  atlasLast = atlasVisible ? now : null;
  requestAnimationFrame(atlasTick);
}

// ---------------------------------------------------------------- lingua e resto
function renderLanguage() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(n => { n.innerHTML = t(n.dataset.t); });
  document.querySelectorAll(".rd-lang button").forEach(b => b.setAttribute("aria-pressed", String(b.lang === lang)));
  $("#nav-lab").href = `laboratorio.html?lang=${lang}`;
  $("#nav-evidence").href = lang === "en" ? "evidence/en.html" : "evidence/";
  setPlaying(playing); setExplore(exploring);
  const v = $("#film-video");
  const src = `media/film/ramanujan-discovery-prologo-${lang}`;
  if (v && !v.dataset.lang?.includes(lang)) {
    v.dataset.lang = lang;
    v.innerHTML = `<source src="${src}-720p.webm" type="video/webm"><source src="${src}-720p.mp4" type="video/mp4">`;
    v.poster = `media/film/poster-${lang}.jpg`;
    v.load();
  }
  $("#film-links").innerHTML = ["it", "en"].map(l => `<li>${l.toUpperCase()} · <a href="media/film/ramanujan-discovery-prologo-${l}-1080p.mp4">MP4 1080p</a> · <a href="media/film/ramanujan-discovery-prologo-${l}-720p.mp4">MP4 720p</a> · <a href="media/film/ramanujan-discovery-prologo-${l}-720p.webm">WebM</a></li>`).join("") +
    `<li>${lang === "en" ? "No text" : "Senza testo"} · <a href="media/film/ramanujan-discovery-prologo-senza-testo-1080p.mp4">MP4 1080p</a></li>` +
    `<li><a href="film.html?lang=${lang}">${lang === "en" ? "Live cinema mode" : "Modalità cinema dal vivo"}</a></li>`;
  renderPanel();
  drawPrologue(); drawAtlas();
}
document.querySelectorAll(".rd-lang button").forEach(b => b.addEventListener("click", () => {
  lang = b.lang; history.replaceState(null, "", `?lang=${lang}${location.hash}`); renderLanguage();
}));

function resizeAll() { pro.resize(); atl.resize(); drawPrologue(); drawAtlas(); }
addEventListener("resize", resizeAll);
new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; })).observe($("#prologue-stage"));
new IntersectionObserver(es => es.forEach(e => { atlasVisible = e.isIntersecting; })).observe($("#atlas-stage"));
reducedQuery.addEventListener?.("change", e => { reduced = e.matches; if (reduced) setPlaying(false); });

resizeAll();
renderLanguage();
if (reduced) { time = 37.5; setPlaying(false); drawPrologue(); } // fotogramma di sintesi: calcolo e dimostrazione
requestAnimationFrame(tick);
requestAnimationFrame(atlasTick);
window.__rd = {
  frame: () => ({ time, playing, exploring, current, value, quotient, lang, visible, atlasVisible, reduced }),
  view: () => ({ user: { ...user }, view: { ...view } }), stats,
  setTime: x => { time = x; drawPrologue(); }, setPlaying
};

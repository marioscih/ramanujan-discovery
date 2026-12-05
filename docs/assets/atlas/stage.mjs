// Palco condiviso: canvas dell'atlante e sovrimpressioni HTML accessibili.
import { createAtlas } from "./atlas.mjs";

const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; parent.appendChild(e); return e; };

export function mountStage(root, { maxLevel = 8, captions = true, labelledBy = null, quality = "film", surfaceN = 46 } = {}) {
  root.classList.add("rd-stage");
  const canvas = el("canvas", "", root);
  canvas.setAttribute("role", "img");
  if (labelledBy) canvas.setAttribute("aria-labelledby", labelledBy);
  const chapter = el("div", "chapter", root);
  const legend = el("div", "rd-legend", root);
  const hud = el("div", "hud", root);
  const caption = captions ? el("p", "caption", root) : null;
  if (caption) { caption.setAttribute("aria-live", "polite"); }
  const title = el("div", "rd-title", root);
  title.hidden = true;
  title.innerHTML = `<div><h2>RAMANUJAN<small>DISCOVERY</small></h2><p data-final></p></div>`;
  const atlas = createAtlas(canvas, { maxLevel, quality, surfaceN, fontSans: getComputedStyle(document.documentElement).getPropertyValue("--sans") || "sans-serif" });

  let lastCaption = null;
  function apply(st, lang, { describe } = {}) {
    atlas.render(st);
    chapter.textContent = st.chapterText ?? "";
    legend.innerHTML = (st.legendText ?? []).map(l => `<span class="${l.key}"><i></i>${l.text}</span>`).join("");
    hud.innerHTML = ["level", "degree", "rank"].filter(k => st.hud?.[k]).map(k => `<div class="${k}"><span>${st.hud[k].label}</span><b>${st.hud[k].value}</b></div>`).join("");
    if (caption) {
      const c = st.caption;
      const text = c ? c[lang] : "";
      if (text !== lastCaption) { caption.textContent = text; lastCaption = text; }
      caption.classList.toggle("final", !!c?.final);
      caption.style.opacity = c ? String(st.captionAlpha ?? 1) : "0";
    }
    title.hidden = !st.title;
    if (st.title) {
      title.style.opacity = String(st.title);
      title.querySelector("[data-final]").textContent = st.finalLine ?? "";
    }
    if (describe) canvas.setAttribute("aria-label", describe);
  }
  let scale = 1; // fattore di risoluzione adattiva (solo dal vivo)
  function resize(ratio = Math.min(quality === "live" ? 1.5 : 2, window.devicePixelRatio || 1)) {
    const r = root.getBoundingClientRect();
    atlas.resize(Math.max(1, r.width), Math.max(1, r.height), ratio * scale);
  }
  function adapt(interval) {
    // mediana dell'intervallo reale fra fotogrammi (include la rasterizzazione):
    // sotto ~29 fps riduce la risoluzione fino a 0,55; sopra ~54 fps la rialza
    const prev = scale;
    if (interval > 34 && scale > 0.55) scale = Math.max(0.55, scale * 0.85);
    else if (interval < 18.5 && scale < 1) scale = Math.min(1, scale * 1.1);
    if (scale !== prev) resize();
    return scale;
  }
  return { root, canvas, atlas, apply, resize, adapt, get scale() { return scale; } };
}

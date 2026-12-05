# Dati delle scene · Scene data

Schema **3.0.0**, stato URL **v1**. I moduli sotto sono quelli effettivamente caricati. The modules below are the ones loaded by the application.

| Scena · Scene | Dato esatto o da prova · Exact or proved data | Rappresentazione · Representation |
|---|---|---|
| Infinity | [model.mjs](../assets/model.mjs), k ∈ {0,…,4}, ε ∈ {0,1}, j mod nₖ, nₖ = 1,4,12,36,108. Child j + anₖ. Parent j mod nₖ₋₁. | Impalcatura, quota, posizione e proiezione qualitative. The dashed bracket covers primitive characters for every k ≥ 3. |
| Sixteen | [model.mjs](../assets/model.mjs), ranks 4,8,16,16,16 and degrees 4,16,48,144,432. Direction IDs d1…d16, grouped 4+4+8. | Logarithmic chamber radii, arbitrary spacing and adapted conceptual basis. |
| Before Stability | [model.mjs](../assets/model.mjs), thresholds 1,2,1. Three cosets of J(F₂)/J(F₁), with abstract addition mod 3. P⋆ is the sole highlighted witness. | Sagome e posizioni qualitative. The three cosets persist as a decomposition relative to F₁ when advancing beyond F₂. The new step has index 1. |
| Emergence | [model.mjs](../assets/model.mjs), S, two quotient identities, factor ranks 2 and 2 under the plateau, indices 3 and 1, isogeny degree 4. | [cover.mjs](../assets/cover.mjs) solves a cubic in T = x² by Durand–Kerner and takes both square roots. The cuts connect b1–b2, b3–b4, b5–b6. The planes are separated only for visibility. |

Il cammino di Emergence è un cerchio di raggio 0,38 attorno a b1, a distanza di almeno 0,38 dagli zeri, in aritmetica double. Ci sono 200 passi del cursore per due giri. La continuazione suddivide il passo usando un limite su |d arg S|, seleziona il segno vicino e legge il foglio nella carta con i tre tagli. Il percorso evita x = 0 e resta nella carta finita di πₐ.

The Emergence path circles b1 at radius 0.38, with clearance at least 0.38 from the zeros in double precision. The range has 200 positions for two turns. Continuation bisects using a bound on |d arg S|, chooses the nearer sign, and reads the sheet against the three chart cuts. The path avoids x = 0 and stays in the finite chart of πₐ. The browser and Node both report numerical residuals.

## Stato nel link · URL state

| Parametri | Significato · Meaning |
|---|---|
| scene, lang | Scene ID and locale. |
| k | Index 0…4 in the first three scenes. |
| root, j, open, focus | Infinity. The selected coset is j reduced at k. Retaining j mod 108 restores the same descendant after projecting back to an ancestor. |
| lock, group | Sixteen. Camera lock and selected batch 0…2. |
| split, pin, c, track | Before Stability. Cell state, pinned objects, coset ID 0…2 and selection. |
| t, q, fold, arith | Emergence. Path position 0…200, quotient E or A, fold and arithmetic coupling. |
| plan, turn, zoom, steady | Camera projection, bounded rotation, magnification and local reduced-motion preference. The system preference has precedence. |

I verificatori ricostruiscono i dati finiti indicati nelle schede. SVG e interpolazioni servono alla lettura. The verifiers recompute the finite data listed in the notes. SVG geometry and interpolated positions are for visualization.

## Eventi locali · Local events

`discovery:change` records a gesture label and the shareable hash. `discovery:check` gives the finite check status. `discovery:paint` measures wall-clock time in the SVG update callback. These are transient DOM events. No telemetry sink or external service is configured.

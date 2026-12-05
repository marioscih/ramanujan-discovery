# RAMANUJAN DISCOVERY

**Mario Sciacca — Independent Researcher**

*Calcoli finiti. Teoremi sull'infinito. · Finite computations. Theorems about the infinite.*

Sito · Website: <https://marioscih.github.io/ramanujan-discovery/>

---

## Italiano

RAMANUJAN DISCOVERY presenta due risultati sull'aritmetica delle torri di campi ring-class al primo 3. SIXTEEN è accompagnato dalla dimostrazione integrale; BEFORE STABILITY presenta una deduzione geometrica sotto una premessa aritmetica dichiarata. Entrambi includono verifiche finite ripetibili e un'esposizione visuale.

### SIXTEEN · rango stabile 16 nella torre −427

Sia E la curva ellittica 37a1, K = ℚ(√−427) e Fₖ il campo ring-class dell'ordine ℤ + 3ᵏ𝒪_K. Allora

> E(Fₖ) = E(F₂) ≅ ℤ¹⁶ per ogni k ≥ 2,

con ranghi 2, 4, 8, 16 su K, F₀, F₁, F₂. Il livello 2 è il primo livello stabile. L'ordine analitico stabile è almeno 16.

La dimostrazione integrale, i dati, i verificatori e le note supplementari in italiano e in inglese sono in [`docs/evidence/sixteen/`](docs/evidence/sixteen/). La deduzione sull'intera torre usa due teoremi pubblicati: Cai–Shu–Tian, Teoremi 1.8–1.10, e Darmon–Rotger, Teorema 6.10.

### BEFORE STABILITY · soglie (1, 2, 1) in genere due

Sia X la curva di genere due y² = −2(19x⁶ + 43x⁴ + x² + 1), con Jacobiano J isogeno a E × A, dove E = 19a1 e A è la curva 3-isogena. Nella torre ring-class di K = ℚ(√−7) al primo 3 vale quanto segue.

**Premessa (non dimostrata in questa pubblicazione).** rk J(Fₖ) = 4 per ogni k ≥ 1.

**Conseguenze dimostrate a partire dalla premessa.**
- Il rango si stabilizza a F₁ (rango 0 su F₀ = K).
- J(F₁) ha indice 3 in J(F₂) e J(Fₖ) = J(F₂) per k ≥ 2.
- X(Fₖ) = X(F₁) per k ≥ 1.

Le soglie minime sono quindi (1, 2, 1). La parte aritmetica verificabile e la deduzione geometrica sono in [`docs/evidence/`](docs/evidence/#genus).

### Contenuto

| Percorso | Contenuto |
|---|---|
| `docs/index.html` | Prologo visuale (58 s, senza formule) e atlante spaziale delle quattro esperienze |
| `docs/laboratorio.html` | Laboratorio interattivo sui dati esatti, con console delle verifiche finite |
| `docs/evidence/` | Schede IT/EN: enunciati, portata di ogni affermazione, verificatori |
| `docs/evidence/sixteen/` | Dossier SIXTEEN: dimostrazione (PDF, TeX, testo), dati, verificatori, log di riferimento, note supplementari IT/EN |
| `docs/media/` | Il prologo come film (IT, EN, senza testo; 1080p e 720p; MP4 e WebM) e clip delle scene |
| [`REPRODUCIBILITY.md`](REPRODUCIBILITY.md) | Istruzioni complete di riproduzione |
| [`LIMITATIONS.md`](LIMITATIONS.md) | Portata e limitazioni scientifiche |
| [`RELEASE_NOTES.md`](RELEASE_NOTES.md) | Note della versione |
| [`CITATION.cff`](CITATION.cff) | Metadati di citazione |
| `MANIFEST_SHA256.txt` | Impronte SHA-256 di tutti i file |

### Consultazione locale

```sh
node preview.mjs                              # http://127.0.0.1:8765/
node preview.mjs 8765 /ramanujan-discovery/   # stesso percorso di GitHub Pages
```

Serve Node.js 20 o successivo, senza dipendenze. Il sito non carica risorse da altre origini.

### Revisione

Le osservazioni scientifiche si possono aprire come issue di questo repository. Una segnalazione utile indica il caso, il passaggio da verificare e l'esito che risolverebbe la domanda.

---

## English

RAMANUJAN DISCOVERY presents two results on the arithmetic of ring class towers at the prime 3. SIXTEEN includes the full proof; BEFORE STABILITY presents a geometric deduction under a declared arithmetic premise. Both include repeatable finite checks and a visual exposition.

### SIXTEEN · stable rank 16 in the −427 tower

Let E be the elliptic curve 37a1, K = ℚ(√−427), and Fₖ the ring class field of the order ℤ + 3ᵏ𝒪_K. Then

> E(Fₖ) = E(F₂) ≅ ℤ¹⁶ for every k ≥ 2,

with ranks 2, 4, 8, 16 over K, F₀, F₁, F₂. Level 2 is the first stable level. The stable analytic order is at least 16.

The full proof (in Italian), the data, the verifiers, and supplementary notes in Italian and English are in [`docs/evidence/sixteen/`](docs/evidence/sixteen/). The deduction for the whole tower uses two published theorems: Cai–Shu–Tian, Theorems 1.8–1.10, and Darmon–Rotger, Theorem 6.10.

### BEFORE STABILITY · thresholds (1, 2, 1) in genus two

Let X be the genus-two curve y² = −2(19x⁶ + 43x⁴ + x² + 1), with Jacobian J isogenous to E × A, where E = 19a1 and A is the 3-isogenous curve. In the ring class tower of K = ℚ(√−7) at the prime 3, the following holds.

**Premise (not proved in this publication).** rk J(Fₖ) = 4 for every k ≥ 1.

**Consequences proved from the premise.**
- The rank stabilizes at F₁ (rank 0 over F₀ = K).
- J(F₁) has index 3 in J(F₂), and J(Fₖ) = J(F₂) for k ≥ 2.
- X(Fₖ) = X(F₁) for k ≥ 1.

The minimal thresholds are therefore (1, 2, 1). The verifiable arithmetic and the geometric deduction are in [`docs/evidence/`](docs/evidence/#genus).

### Contents

| Path | Content |
|---|---|
| `docs/index.html` | Visual prologue (58 s, no formulas) and spatial atlas of the four experiences |
| `docs/laboratorio.html` | Interactive laboratory on the exact data, with the finite-check console |
| `docs/evidence/` | IT/EN notes: statements, scope of every claim, verifiers |
| `docs/evidence/sixteen/` | SIXTEEN dossier: proof (PDF, TeX, text), data, verifiers, reference logs, IT/EN supplementary notes |
| `docs/media/` | The prologue as a film (IT, EN, textless; 1080p and 720p; MP4 and WebM) and scene clips |
| [`REPRODUCIBILITY.md`](REPRODUCIBILITY.md) | Complete reproduction instructions |
| [`LIMITATIONS.md`](LIMITATIONS.md) | Scope and scientific limitations |
| [`RELEASE_NOTES.md`](RELEASE_NOTES.md) | Release notes |
| [`CITATION.cff`](CITATION.cff) | Citation metadata |
| `MANIFEST_SHA256.txt` | SHA-256 digests of every file |

### Local viewing

```sh
node preview.mjs                              # http://127.0.0.1:8765/
node preview.mjs 8765 /ramanujan-discovery/   # same path as GitHub Pages
```

Requires Node.js 20 or later, with no dependencies. The site loads nothing from other origins.

### Review

Scientific remarks can be opened as issues of this repository. A useful report names the case, the step to check and the outcome that would settle the question.

---

Copyright © 2026 Mario Sciacca.

Licenze per componente · Component-specific licenses: [`LICENSE.md`](LICENSE.md).

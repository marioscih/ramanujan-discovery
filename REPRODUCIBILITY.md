# Riproduzione · Reproduction

## Italiano

### Ambiente

| Strumento | Versione di riferimento | Uso |
|---|---|---|
| PARI/GP | 2.15.4 | Gruppi di classe, discese, ranghi |
| Python 3 con SymPy | Python 3.12, SymPy 1.14 | Certificato torico finito, modelli e mappe, controlli supplementari |
| Node.js | 20 o successivo | Console delle verifiche finite, anteprima locale |

Con versioni più recenti di PARI/GP la base di unità può cambiare; dimensioni e ranghi devono restare invariati. Tutti i comandi si eseguono dalla radice del repository, salvo diversa indicazione.

### 1. SIXTEEN: ingressi finiti della dimostrazione

```sh
cd docs/evidence/sixteen/dossier/PROVA_INTEGRALE
gp -fq < pic_37.gp
python3 -B verifica_periodi_37.py
gp -fq -s 256000000 -D parisizemax=3000000000 < ../ARITMETICA/ranghi_37.gp
```

| Comando | Esito atteso | Riferimento |
|---|---|---|
| `pic_37.gp` | Ultima riga `PIC_37_PASS` | `pic_37.log` |
| `verifica_periodi_37.py` | JSON identico al riferimento (160 testimoni, controlli ciclotomici) | `esito_periodi_37.json` |
| `ranghi_37.gp` | Ultima riga `RANGHI_37_PASS`, nessun `***` su stdout o stderr; circa un minuto su due core | `../ARITMETICA/ranghi_37.log` |

Il codice di uscita di GP da solo non basta: controllare le righe `PASS` e l'assenza di `***`.

### 2. SIXTEEN: controlli delle note supplementari

```sh
cd docs/evidence/sixteen/note
python3 -I -B verify_sixteen_supplement.py
```

Esito atteso: `SIXTEEN_SUPPLEMENT_PASS`. Lo script controlla l'ordine quaternionico e il suo discriminante, l'esaurimento della norma 3, le rette principali, il coefficiente locale a 3 e i cambiamenti di modello ellittico.

Le note si compilano con due passaggi di pdfLaTeX:

```sh
pdflatex SIXTEEN_NOTES_IT.tex && pdflatex SIXTEEN_NOTES_IT.tex
pdflatex SIXTEEN_NOTES_EN.tex && pdflatex SIXTEEN_NOTES_EN.tex
```

### 3. BEFORE STABILITY: aritmetica e mappe

```sh
cd docs/evidence
python3 -B verifica_geometria.py
gp -fq < ranghi_19.gp
```

Esiti attesi: `GEOMETRIA_19_PASS` e `RANGHI_19_PASS`, senza `***`.

### 4. Console delle verifiche finite

```sh
node docs/evidence/checks.mjs
```

Stampa in JSON i numeri di classi, i gradi, le riduzioni, i testimoni e il controllo numerico del rivestimento. Gli stessi controlli si eseguono nel laboratorio con «Esegui verifiche finite».

### 5. Che cosa provano i calcoli

Le verifiche finite ricostruiscono i dati usati dalle dimostrazioni: gruppi di classe, parte torica fino al livello 4, discese, torsione, modelli e mappe. La conclusione su tutti gli infiniti livelli segue dalle deduzioni del fascicolo SIXTEEN (§§3–6) e dai due teoremi pubblicati che vi sono citati. Nessun calcolo finito la sostituisce. Per BEFORE STABILITY vedere [`LIMITATIONS.md`](LIMITATIONS.md).

---

## English

### Environment

| Tool | Reference version | Use |
|---|---|---|
| PARI/GP | 2.15.4 | Class groups, descents, ranks |
| Python 3 with SymPy | Python 3.12, SymPy 1.14 | Finite toric certificate, models and maps, supplementary checks |
| Node.js | 20 or later | Finite-check console, local preview |

With later PARI/GP versions the unit basis may change; dimensions and ranks must not. Run every command from the repository root unless stated otherwise.

### 1. SIXTEEN: finite inputs of the proof

```sh
cd docs/evidence/sixteen/dossier/PROVA_INTEGRALE
gp -fq < pic_37.gp
python3 -B verifica_periodi_37.py
gp -fq -s 256000000 -D parisizemax=3000000000 < ../ARITMETICA/ranghi_37.gp
```

| Command | Expected result | Reference |
|---|---|---|
| `pic_37.gp` | Last line `PIC_37_PASS` | `pic_37.log` |
| `verifica_periodi_37.py` | JSON identical to the reference (160 witnesses, cyclotomic checks) | `esito_periodi_37.json` |
| `ranghi_37.gp` | Last line `RANGHI_37_PASS`, no `***` on stdout or stderr; about one minute on two cores | `../ARITMETICA/ranghi_37.log` |

The GP exit code alone is not sufficient: check the `PASS` lines and the absence of `***`.

### 2. SIXTEEN: supplementary-note checks

```sh
cd docs/evidence/sixteen/note
python3 -I -B verify_sixteen_supplement.py
```

Expected: `SIXTEEN_SUPPLEMENT_PASS`. The script checks the quaternion order and its discriminant, the exhaustion of norm 3, the principal lines, the local coefficient at 3 and the changes of elliptic model.

The notes build with two pdfLaTeX runs (commands above).

### 3. BEFORE STABILITY: arithmetic and maps

```sh
cd docs/evidence
python3 -B verifica_geometria.py
gp -fq < ranghi_19.gp
```

Expected: `GEOMETRIA_19_PASS` and `RANGHI_19_PASS`, with no `***`.

### 4. Finite-check console

```sh
node docs/evidence/checks.mjs
```

It prints, as JSON, the class numbers, degrees, reductions, witnesses and the numerical check of the covering. The same checks run in the laboratory under "Run finite checks".

### 5. What the computations prove

The finite checks recompute the data used by the proofs: class groups, the toric part up to level 4, descents, torsion, models and maps. The conclusion for all infinitely many levels follows from the deductions of the SIXTEEN dossier (§§3–6) and from the two published theorems cited there. No finite computation replaces them. For BEFORE STABILITY see [`LIMITATIONS.md`](LIMITATIONS.md).

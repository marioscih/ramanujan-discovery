# Discese e torsione per 37a1

**Portata.** Si ricalcolano i ranghi delle otto curve razionali e delle due curve sul cubico di riflessione. L'iniezione di riduzione ai due primi inerti dà il controllo della torsione nella torre. Il passaggio da questi risultati ai ranghi dell'intera torre richiede anche identificazione ed esclusione delle componenti, nella prova integrale.

\[
 C_d: Y^2=X^3-16d^2X+16d^3,\qquad L=\mathbb Q[a]/(a^3+15a+68).
\]

| Campo | Twist \(d\) | Ranghi, nell'ordine |
|---|---|---|
| \(\mathbb Q\) | \(1,-427,-7,61,-3,1281,21,-183\) | \(1,1,0,2,0,2,1,1\) |
| \(L\) | \(1,21\) | \(3,3\) |

Per il limite superiore sul cubico il programma costruisce il campo delle ascisse di 2-torsione sopra \(L\), certifica le classi con `bnfcertify`, verifica le relazioni ideali che annullano il gruppo di classe localizzato e forma 12 equazioni necessarie su 15 unità modulo quadrati. Ricalcola i simboli di Hilbert, compresi i dyadici, controlla il grado locale e la solubilità dei punti usati. L'indipendenza dei tre punti è verificata con tre righe di Kummer di rango 3. La motivazione delle equazioni è nel fascicolo dimostrativo.

```sh
gp -fq -s 256000000 -D parisizemax=3000000000 < ranghi_37.gp
```

Attendere `RANGHI_37_PASS` e controllare l'assenza di `***` su stdout e stderr. Il codice di uscita di GP da solo non è sufficiente. La versione provata è PARI/GP 2.15.4. La base di unità può cambiare fra versioni. Devono restare invariati dimensioni e ranghi. `ranghi_37.log` conserva l'esecuzione di riferimento con le righe effettive.

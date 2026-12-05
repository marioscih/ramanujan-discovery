---
title: "Rango stabile 16 nella torre −427"
author: "Mario Sciacca — Independent Researcher"
date: "4 dicembre 2026"
lang: it
---

# 1. Enunciato e criteri di verifica

Sia \(E/\mathbb Q\) la curva \(y^2+y=x^3-x\), di etichetta 37a1. Poniamo \(K=\mathbb Q(\sqrt{-427})\), \(\mathcal O_k=\mathbb Z+3^k\mathcal O_K\) e \(F_k\) il suo campo ring-class. In particolare \(F_0\) è il campo di classe di Hilbert di \(K\).

**Teorema.** Il rango di \(E(K)\) è \(2\). I ranghi sul campo di classe e sui primi due livelli sono \(4,8,16\). Per ogni \(k\ge2\) vale
\[
E(F_k)=E(F_2)\simeq\mathbb Z^{16}.
\]
Il livello \(2\) è minimo per la stabilità razionale e integrale. Qui \(16\) è il rango di Mordell–Weil. L'ordine analitico stabile ha minorante \(16\).

La verifica usa pari aritmetica esatta e teoremi pubblici. I programmi dei periodi ricostruiscono la parte finita torica. Il programma aritmetico ricalcola discese e torsione. Le sezioni 3, 5 e 6 forniscono le deduzioni che completano la verifica su tutta la torre.

# 2. Gruppi di classe e certificato torico finito

Scriviamo \(H_k=\operatorname{Pic}(\mathcal O_k)=\operatorname{Gal}(F_k/K)\) e \(n_k=4\cdot3^{k-1}\) per \(k\ge1\). Le forme ridotte di discriminante \(-427\) sono \((1,1,107)\) e \((7,7,17)\). Per \(k\ge1\) la forma contratta \((7,7\cdot3^k,17\cdot3^{2k})\) rappresenta \(b\) di ordine due. Rappresenta l'ideale del primo ramificato \(7\), il cui quadrato è generato da \(7\) e la cui immagine in \(H_0\) è non banale.

Sia \(\Omega_K=(1+\sqrt{-427})/2\) e \(s=2+\Omega_K\). A \(3\) il quoziente locale delle unità modulo le unità razionali e \(1+3^k\mathcal O_{K,3}\) ha ordine \(n_k\). Il gruppo residuo modulo \(3\) è ciclico di ordine \(4\) e \(s\) vi ha ordine \(4\). La relazione \(\Omega_K^2-\Omega_K+107=0\) dà \(s^4=7934-1005\Omega_K\). La coordinata non scalare ha valutazione \(1\), quindi il logaritmo sul quoziente delle unità principali dà un generatore topologico. Il passo locale \(s\) è rappresentato, con la convenzione scelta, dalla contrazione di \((\bar s)=(113,\Omega_K-3)\), ossia dalla forma \((113,5\cdot3^k,3^{2k})\). La reciprocità lo indica con \(g_k\). Invertire la convenzione globale inverte congiuntamente le etichette dei caratteri. Si ha
\[
 H_0=\langle b\rangle,\qquad
 H_k=\langle b\rangle\times\langle g_k\rangle\simeq C_2\times C_{n_k}.
\]
La proiezione conserva \(b\) e riduce l'esponente di \(g_k\) modulo \(n_{k-1}\) per \(k\ge2\).

## Il modello quaternionico fissato

Poniamo \(B=(-19,-37)_{\mathbb Q}\), con \(i^2=-19,\ j^2=-37,\ ij=-ji\). I simboli di Hilbert sono negativi a \(37\) e all'infinito. A \(19\) il valore \(-37\) è un quadrato modulo \(19\), a \(37\) \(-19\) è un non quadrato, e il posto \(2\) segue per reciprocità. Usiamo l'ordine
\[
R=\mathbb Z\langle 1,\omega,e,\omega e\rangle,\qquad
 \omega=(1+i)/2,\quad e=i^{-1}(j-1).
\]
Chiusura per prodotto e discriminante ridotto \(37\) sono verificabili con la matrice di traccia nella base data. L'elemento \(\Omega=-2+3\omega+4e-2\omega e\) soddisfa \(\Omega^2-\Omega+107=0\). È un'immersione ottimale dell'ordine massimale di \(K\). L'operatore dei \(3\)-vicini sulle tre classi ha matrice, a permutazione simultanea [Sugiyama, esempio 4.2],
\[
  \begin{pmatrix}2&1&1\\1&0&3\\1&3&0\end{pmatrix}.
\]
La classe principale è quella con due vicini principali. Infatti le quattro soluzioni di norma \(3\) in \(R\) sono \(\pm(1+e),\pm(1-e)\), con due immagini distinte modulo \(3\). Si può controllare l'esaustività con
\[
 76N(x+y\omega+ue+v\omega e)=
 19(2x+y-v)^2+(19y+2u+v)^2+148(u^2+uv+5v^2).
\]
Le due immagini complementari sono le rette \((1,0)\), \((0,1)\) nelle coordinate \(1,\omega\), e rappresentano le altre due classi. Il conteggio su \(\mathbb F_3\) dà \(a_3=-3\). Per Jacquet–Langlands, la retta di \(E\) è l'autospazio di autovalore \(-3\) e la funzione sulle classi è \(f=(0,-1,1)\), a segno globale fissato.

## Cosa certificano i 160 testimoni

A \(3\) l'isomorfismo locale usa \(j(w)=t\omega\bar w\) su \(\mathbb Z_3[\omega]\), dove \(5t^2=-37\) e \(t\equiv1\bmod3\). Il determinante della matrice locale di un elemento è la sua norma. Per verificare la classe di una retta primitiva modulo \(q=3^k\), si considera il suo reticolo, di indice \(q\) e contenente \(q\mathbb Z_3^2\).

* Un testimone \(\beta\) di norma \(q\) con la retta come immagine certifica la classe principale. Il determinante dà l'uguaglianza dei reticoli.
* Per una delle altre due classi si usa \(\beta\) di norma \(3q\). Sul reticolo di riferimento di indice \(3\), \(\beta/3\) deve avere colonne integrali con la direzione indicata modulo \(q\). Il determinante del prodotto con la base del reticolo ha valutazione \(k\), perché il fattore \(3^{-1}\) scala entrambe le colonne. La stessa uguaglianza di reticoli dà l'equivalenza. Fuori da \(3\) i testimoni sono unità nei reticoli locali.

`testimoni_norma.json` dà un testimone positivo per ognuna delle \(4,12,36,108\) rette. Basta controllare norme, colonne e completezza del dominio, dato che le tre classi sono distinte. Per il secondo punto base, \(\beta=-2+\omega\) ha norma \(7\) e \((\bar\Omega-4)\beta\in7R\). L'ideale \((7,\Omega-4)R\) ha norma \(7\). A \(7\) la matrice di \(\Omega-4\) ha rango uno modulo \(7\), poiché la norma è \(119\), divisibile per \(7\) ma non per \(49\). La relazione con \(\bar\Omega-4\) certifica l'inclusione di \(\beta R\), e la norma rende i due ideali uguali. Per il primo punto base si usa l'identità. Così entrambi i punti base hanno etichetta zero.

Per il parametro \(b^\epsilon g_k^j\) si legge la direzione di \(s^j(1,0)\), usando la matrice di \(\Omega\), e si applica il trasporto \(\bar\beta\) quando \(\epsilon=1\). La base \((1,0),\Omega(1,0)\) è integrale a \(3\). Scalari locali unitari non cambiano la retta. Questa è la descrizione dell'azione delle unità inerti sul raggio dei reticoli di moltiplicatore \(\mathcal O_k\). Il verificatore ricostruisce le etichette \(e_k(\epsilon,j)\) e controlla tutte le somme sui figli ai livelli \(1,\ldots,4\).

Per \(\chi(b)=(-1)^\epsilon,\ \chi(g_k)=\zeta_{n_k}^v\), si testa la somma
\[
P_{k,\chi}=\sum_{\delta=0}^1\sum_{j=0}^{n_k-1}
 e_k(\delta,j)(-1)^{\epsilon\delta}\zeta_{n_k}^{vj}
\]
mediante resto modulo \(\Phi_{n_k}\). A \(k=0\) si leggono le due somme su \(H_0\). A \(k=1\) la primitività significa \(v\ne0\), e a \(k\ge2\) significa \(3\nmid v\).

| Livello | Caratteri testati | Etichette \((\epsilon,v)\) a periodo nullo |
|---|---:|---|
| 0 | 2 | \((0,0),(1,0)\) |
| 1 | 6 | \((0,2),(1,2)\) |
| 2 | 16 | \((0,4),(0,8),(1,2),(1,10)\) |
| 3 | 48 | nessuna |
| 4 | 144 | nessuna |

# 3. Prova della coda a partire da due semi

Poniamo \(\Theta_k=\sum e_k(t)[t]\). La distribuzione dei \(3\)-vicini dà, per \(j\ge1\),
\[
 \operatorname{pr}_{j+2,j+1}\Theta_{j+2}=-3\Theta_{j+1}-V\Theta_j .
\]
Qui \(V\) somma le tre fibre sopra ogni classe. Infatti, da un vertice di conduttore positivo, i quattro vicini comprendono il padre e tre figli. La somma totale vale \(a_3 f\). L'azione torica identifica questi figli con le fibre del quoziente, a ogni livello, per la struttura locale descritta in §2. La relazione è quindi un'identità a tutti i livelli.

Fissiamo ciascun carattere \(\eta\) di \(C_2\times C_4\), con coefficienti nell'anello non ramificato \(\mathbb Z_3[i]\), \(i^2=-1\). Il fattore pro-\(3\) ha generatore coerente \(\gamma=g^4\). Sia \(G_j(T)\) il polinomio della specializzazione su \(\eta\) in \(\gamma=1+T\), rappresentato prima in \(\gamma\) con grado minore di \(3^{j-1}\). La proiezione modulo \(3\) è riduzione modulo \(T^{3^j}\) da \(j+2\) a \(j+1\). Il trasferimento da \(j\) a \(j+1\) moltiplica per \(\Phi_{3^j}(1+T)\), che modulo \(3\) è \(T^{2\cdot3^{j-1}}\). Quindi
\[
 \overline G_{j+2}(T)\equiv
 - T^{2\cdot3^{j-1}}\overline G_j(T)\pmod {T^{3^j}} .
\]
L'ordine \(d_j<3^{j-1}\) dà \(d_{j+2}=d_j+2\cdot3^{j-1}<3^j\). La tabella finita, ordinata dal carattere su \(b\) e poi da \(i^t\) su \(C_4\), verifica \(d_3=(3,2,6,2,4,2,3,2)\) e \(d_4=(15,7,8,7,8,7,9,7)\). L'induzione sui due indici di partenza dà \(d_k<2\cdot3^{k-2}\) per \(k\ge5\).

Per \(\zeta\) primitiva di ordine \(3^{k-1}\), \(v_3(\zeta-1)=1/(2\cdot3^{k-2})\). I termini di grado inferiore a \(d_k\) hanno coefficienti divisibili per \(3\), quelli di grado maggiore hanno valutazione strettamente superiore a quella del termine di grado \(d_k\). Quest'ultimo ha valutazione minore di \(1\), dunque è l'unico termine minimo. Si ottiene \(P_{k,\chi}\ne0\) per ogni primitivo \(k\ge5\). Con il controllo esatto a \(3,4\) la coda comincia a \(k=3\). Il livello \(k=2\) ha quattro eccezioni.

# 4. Dal periodo al rango

Per il modello appena descritto la formula torica di Waldspurger nella forma di Cai–Shu–Tian, teoremi 1.8–1.10, identifica l'annullamento del periodo con l'annullamento di \(L(E/K,\chi,1)\) per i caratteri di conduttore esatto e per \(k=0\). Si usano conduttori \(3^k\) coprimi a \(37\), \(K\) immaginario, forma di peso due e trasferimento all'algebra definita di discriminante \(37\). La coppia è a segno \(+1\).

Per precisare il vettore test, ai posti buoni il vertice è ottimale, sull'appartamento nel caso scisso. Nei posti inerti fuori dal conduttore la rappresentazione sferica dà proiezione torica non nulla. Ai posti ramificati di \(K\) l'uniformizzante collega due vertici adiacenti e il contributo è proporzionale a \(1\pm a_q/(q+1)>0\). Nei posti scissi la somma sferica sui due versi dell'appartamento, divisa per il fattore \(L\) locale, vale \((q-1)((q+1)^2-a_q^2)/(q^2(q+1))>0\). Al posto \(37\) inerte la linea della rappresentazione trasferita è fissa per le unità del massimale e il carattere è triviale sul toro proiettivo locale. All'infinito il trasferimento di peso due è triviale. A \(3\), per il carattere primitivo, l'ortogonalità annulla i contributi fuori dall'ultima fibra. I punti della fibra hanno distanza \(2\) dal vertice di riferimento, salvo il vertice stesso. La proiezione è proporzionale a \((1-M_2)/n_k\), dove \(3M_2=a_3^2/4-1\). Qui \(M_2=5/12\). A \(k=0\) la proiezione sferica è non nulla. Questi fattori valgono indipendentemente da eventuali zeri globali. Il criterio di distinzione locale dà due segni negativi, ai posti di divisione \(37,\infty\), e segni positivi altrove. I fattori omessi nella normalizzazione incompleta non hanno zeri o poli al centro in questi modelli.

Darmon–Rotger, teorema 6.10, annulla l'isotipo Mordell–Weil per ciascuno di questi caratteri con valore centrale non nullo. Si verificano il segno positivo, la coprimalità del discriminante e del conduttore di \(\chi\) con \(37\), e la banalità sugli ideli razionali. L'ipotesi ausiliaria del teorema per campi reali qui non interviene. Gli invarianti di \(\ker\chi\) nello spazio razionale sono lo spazio razionale del sottocampo tagliato da \(\chi\), per traccia divisa per il grado. Per la stessa ragione, le nuove componenti in \(F_k/F_{k-1}\) sono esattamente quelle primitive. Rimangono quindi solo le etichette della tabella.

# 5. Determinazione dei contributi finiti

Per \(d\) razionale indichiamo con \(\eta_d\) il carattere quadratico di \(K(\sqrt d)/K\). Le etichette ai livelli zero e uno sono rispettivamente \(1,\eta_{-7}\) e \(\eta_{-3},\eta_{21}\). Lo si legge sugli ideali dal simbolo di Kronecker. Sul generatore \(b\), \(\eta_{-7}=-1,\eta_{-3}=1\), e su \(g_k\), \(\eta_{-7}=1,\eta_{-3}=-1\), dalle norme \(17\) in classe \(b\) a profondità zero, \(7\) per il carattere a \(3\) sul primo ramificato, e \(113\) per \(g_k\). Per \(\eta_{-7}\) si usa l'estensione non ramificata di livello zero. Le coppie di twist razionali sono quindi \((1,-427),(-7,61),(-3,1281),(21,-183)\).

Per \(C_d:Y^2=X^3-16d^2X+16d^3\), la mappa \((x,y)\mapsto(4x,4(2y+1))\) identifica \(C_1\) con \(E\). `ranghi_37.gp` certifica coincidenza dei limiti di rango sui twist, rispettivamente \(1,1,0,2,0,2,1,1\). Ne seguono \(2\) su \(K\), \(4\) su \(F_0\) e \(8\) su \(F_1\).

A livello due le eccezioni sono \(\chi,\chi^{-1},\chi\eta_{21},\chi^{-1}\eta_{21}\) per un carattere \(\chi\) di ordine tre. L'unico quoziente di ordine tre è realizzato dalla chiusura normale \(M\) di \(L=\mathbb Q[a]/(a^3+15a+68)\). Il cubico è irriducibile, di discriminante di campo \(-34587=-427\cdot9^2\), verificato in GP. Il risolvente quadratico è \(K\). La formula conduttore–discriminante per la rappresentazione standard di \(S_3\), indotta da \(\chi\), dà \(\mathrm N\mathfrak f(\chi)=9^2\), quindi \(\mathfrak f(\chi)=9\mathcal O_K\) poiché \(3\) è inerte. Per un idele razionale, l'inversione per coniugio e l'ordine tre forzano \(\chi=1\). Questo identifica \(M\) con il sottocampo di \(F_2\) voluto.

**Discese sul cubico.** Le ascisse della \(2\)-torsione di \(C_d\) sono \(2d\beta\) con \(\beta^3-4\beta+2=0\). Il cubico di \(\beta\) è irriducibile e totalmente reale. Non coincide con \(L\), di segnatura \((1,1)\). Per \(d=1,21\) gli ingressi dello script danno tre punti su \(C_d(L)\) e tre test di Kummer a primi di grado uno. Ciascun test è il simbolo quadratico di \(X-r\) dopo riduzione, con \(r\) radice semplice della cubica di \(2\)-torsione. La matrice ha rango tre, e \(C_d(L)[2]=0\), quindi il rango è almeno tre.

Per l'altro verso, l'algebra di \(2\)-torsione è \(J=L(\beta)\). Il programma verifica immersioni, discriminante, classi \(C_6\) con `bnfcertify` e l'annullamento del gruppo di classe dopo localizzazione nei nove primi di \(J\) sopra \(2,3,7,37\), indicati con \(S\). Essi generano \(C_6\) perché le classi includono un esponente \(2\) e uno \(3\). La discesa invia \(\operatorname{Sel}_2\) nel nucleo della norma sulle classi quadratiche di \(J\), con valutazioni pari fuori da \(S\) per buona riduzione dispari. Il gruppo di classe localizzato nullo identifica lo spazio delle classi ammissibili prima delle equazioni con le \(S\)-unità modulo quadrati, di dimensione \(3+3+9=15\).

Al posto reale, la norma è positiva e l'ascissa resta sopra la radice minore, quindi due segni devono essere positivi. Nei posti finiti il simbolo di Hilbert, prodotto sulle estensioni del posto, è \(+1\) contro ogni test di norma da \(L\) per la formula di proiezione. Contro un classe \(X-2d\beta\) da un punto locale è \(+1\) per l'isotropia dell'immagine di Kummer sotto dualità locale. La forma del pairing è il prodotto dei simboli sulle tre coordinate, perché il modulo \(C_d[2]\) è il sottospazio di somma zero delle coordinate di \(\mu_2^3\). Si applicano i test della tabella.

| Posto | Test di norma | Ascissa del test di Kummer |
|---|---|---|
| sopra \(2\), grado residuo \(1\) | \(a+1,3,-2\) | \(4a^2+1\) per \(d=1\), \(21a+21\) per \(d=21\) |
| sopra \(2\), grado residuo \(2\) | \(a+1,1-a^2,3,1-2a\) | \(d(4a^2+1)\) |
| sopra \(3\) | \(a+1\) | — |

Il calcolo certifica che i secondi membri nei test di Kummer sono quadrati locali non nulli. Controlla altresì che i prodotti dei simboli coprano l'intero grado locale. Le dieci equazioni finite e le due reali sono indipendenti in entrambi i casi. Lo spazio di Selmer ha dimensione al più \(15-12=3\). Dunque \(r(C_1(L))=r(C_{21}(L))=3\).

Su \(L\) la riflessione di \(S_3\) fissa una dimensione della rappresentazione standard e nessuna della rappresentazione segno. Sottraendo il rango su \(\mathbb Q\) dal rango su \(L\) si ottiene la molteplicità della standard, cioè \(3-1=2\) per \(C_1\). La coppia \(\chi\eta_{21},\chi^{-1}\eta_{21}\) corrisponde alla standard tensorizzata dal carattere razionale di \(\mathbb Q(\sqrt{21})\). Si fa la stessa sottrazione su \(C_{21}\). Le due coppie contribuiscono \(2\cdot2+2\cdot2=8\) e danno \(8+8=16\) a \(F_2\).

# 6. Stabilità integrale

I primi \(2,11\) sono buoni, inerti in \(K\), diversi da \(3\). Il primo sopra ciascuno è generato da un razionale e si spezza completamente nella torre ring-class. La torsione di ordine primo alla caratteristica si inietta nel gruppo residuo. I conteggi sono \(\#E(\mathbb F_4)=5\) e \(\#E(\mathbb F_{121})=119\). Sono coprimi e ciascun primo residuo è primo all'ordine dell'altro gruppo. Così \(E(F_k)\) è privo di torsione per ogni \(k\).

Per \(k\ge2\) il passo §3–4 dà uguaglianza dei tensori razionali. Per \(\sigma\in\operatorname{Gal}(F_k/F_2)\), la differenza \(\sigma P-P\) è quindi torsione, dunque nulla. Segue \(E(F_k)=E(F_2)\). La crescita \(8<16\) rende minimo \(F_2\). Infine gli otto zeri primitivi fino a \(2\) hanno ordine almeno due, per il segno \(+1\). Le nuove componenti oltre \(2\) hanno ordine zero, perciò l'ordine analitico è stabile e almeno \(16\).

# Fonti pubbliche e materiale eseguibile

- Cai, Shu e Tian, *Explicit Gross–Zagier and Waldspurger formulae*, teoremi 1.8–1.10. [DOI](https://doi.org/10.2140/ant.2014.8.2523)
- Darmon e Rotger, *Diagonal cycles and Euler systems II*, §6.3, teorema 6.10. [DOI](https://doi.org/10.1090/jams/861)
- Sugiyama, *On the space of theta functions for a prime level*, esempio 4.2. [Preprint](https://arxiv.org/abs/1904.08581)
- Poonen e Rains, *Random maximal isotropic subspaces and Selmer groups*, §4, isotropia locale. [DOI](https://doi.org/10.1090/S0894-0347-2011-00710-8)
- Cox, *Primes of the Form \(x^2+ny^2\)*, §§7 e 9, corrispondenza forme–ideali e campi ring-class. [Editore](https://doi.org/10.1002/9781118400722)
- PARI/GP, §ellrank e funzioni di campo e simboli di Hilbert. [Manuale](https://pari.math.u-bordeaux.fr/dochtml/html-stable/Elliptic_curves.html#ellrank)

Eseguire i comandi da questa cartella e controllare tutte le righe `PASS` e l'assenza di `***` in GP. Il sorgente del presente testo e i dati fanno parte della prova. I test finiti non sostituiscono le deduzioni dei §§3–6.

```sh
gp -fq < pic_37.gp
python3 -B verifica_periodi_37.py
gp -fq -s 256000000 -D parisizemax=3000000000 \
  < ../ARITMETICA/ranghi_37.gp
```

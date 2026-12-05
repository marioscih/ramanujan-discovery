# SIXTEEN supplementary note

Mario Sciacca — Independent Researcher

The Italian and English notes accompany the SIXTEEN dossier on the ring class tower for \(37\mathrm{a}1\), \(D=-427\), \(p=3\). Both LaTeX sources use the accompanying bibliography. The finite inputs for the rank computation and the proof over the whole tower are in the SIXTEEN dossier.

- English · SIXTEEN_NOTES_EN.pdf and SIXTEEN_NOTES_EN.tex
- Italiano · SIXTEEN_NOTES_IT.pdf e SIXTEEN_NOTES_IT.tex

To reproduce the supplementary exact checks, run the following command with Python 3 and SymPy. The checks cover the local coefficient at \(3\), the order and class representatives, and the changes of elliptic model.

    python3 -I -B verify_sixteen_supplement.py

Each LaTeX source can be built with two runs of pdfLaTeX from this directory.

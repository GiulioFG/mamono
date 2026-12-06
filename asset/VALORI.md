# I valori delle carte

> Questo file lo riscrive `npm run asset` ogni volta che lo lanci: le modifiche a mano si perdono.

I numeri che il gioco usa davvero, carta per carta: sono quelli da scrivere sulle tue carte
(`asset/carte/<id>.png`, 750×1050). Il nome non c'è perché lo decidi tu, in `asset/nomi.txt`.
Quando un numero cambia perché lo si tara, qui la carta prende la data del cambio, e se la sua
immagine è più vecchia finisce nell'elenco «Da ridisegnare» qui sotto.

Carte con un'immagine: **0** su 53.

## Da ridisegnare: 0

Nessuna: ogni immagine è più recente dei valori della sua carta (o è dello stesso giorno).

## Brace

### `favillo` — senza immagine

Base · Brace · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Graffio rovente | 0 | 10 | — |
| Vampata | 1 | 20+ | Lancia una moneta: se esce testa, 10 danni in più. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori favillo 016f30a9 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `fiammardo` — senza immagine

Evoluta · Brace · rara · costo **3** · PV **80** · ritirata 1

Evolve da `favillo`: sopra di lei costa **2** (da sola 3).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Lingua di fuoco | 1 | 30 | — |
| Rogo ardente | 2 | 60 | Sovraccarico: nel tuo prossimo turno hai 1 mana in meno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori fiammardo 441db4ad 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `fiammagno` — senza immagine

Suprema · Brace · rara · costo **6** · PV **130** · ritirata 1

Evolve da `fiammardo`: sopra di lei costa **3** (da sola 6).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Corona ardente | 2 | 40 | 10 danni anche a ogni creatura nella panchina avversaria. |
| Incendio maestoso | 3 | 90 | Sovraccarico: nel tuo prossimo turno hai 2 mana in meno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori fiammagno 1d415c9d 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `tizzone` — senza immagine

Base · Brace · comune · costo **2** · PV **60** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Morso ardente | 0 | 10 | — |
| Cova la brace | 2 | 30 | Togli 10 danni da questa creatura. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzone 6186cd55 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `tizzonante` — senza immagine

Evoluta · Brace · non comune · costo **4** · PV **90** · ritirata 1

Evolve da `tizzone`: sopra di lei costa **2** (da sola 4).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Fumo denso | 0 | 10 | Lancia una moneta: se esce testa, il difensore è confuso. |
| Rogo | 3 | 70 | Questa creatura si fa 20 danni. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori tizzonante 69c964a5 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `cenerino` — senza immagine

Base · Brace · comune · costo **1** · PV **40** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Cenere negli occhi | 0 | 10 | Lancia una moneta: se esce testa, il difensore è confuso. |
| Scintille | 1 | 10 | 10 danni anche a ogni creatura nella panchina avversaria. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori cenerino fe1020c3 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `ceneraccio` — senza immagine

Evoluta · Brace · non comune · costo **3** · PV **70** · ritirata 1

Evolve da `cenerino`: sopra di lei costa **2** (da sola 3).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Nube di cenere | 0 | 20 | Lancia una moneta: se esce testa, il difensore è addormentato. |
| Pioggia di braci | 2 | 30 | 10 danni anche a ogni creatura nella panchina avversaria. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori ceneraccio 955c277f 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `fornace` — senza immagine

Base leggendaria · Brace · rara · costo **6** · PV **120** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Calore | 2 | 40 | — |
| Eruzione | 3 | 100 | Sovraccarico: nel tuo prossimo turno hai 2 mana in meno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori fornace 1715312b 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

## Germoglio

### `muschietto` — senza immagine

Base · Germoglio · comune · costo **2** · PV **60** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Frustata | 0 | 10 | — |
| Mette radici | 1 | 10 | Togli 20 danni da questa creatura. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto 28a4258e 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `muschione` — senza immagine

Evoluta · Germoglio · rara · costo **4** · PV **100** · ritirata 1

Evolve da `muschietto`: sopra di lei costa **2** (da sola 4).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Frusta di rovi | 1 | 30 | — |
| Abbraccio verde | 3 | 60 | Togli 20 danni da questa creatura. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori muschione df1c82fd 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `selvarbo` — senza immagine

Suprema · Germoglio · rara · costo **6** · PV **140** · ritirata 1

Evolve da `muschione`: sopra di lei costa **2** (da sola 6).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Linfa antica | 2 | 30 | Togli 30 danni da questa creatura. |
| Selva in cammino | 3 | 80 | Questa creatura si fa 20 danni. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori selvarbo 6182d595 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `felcina` — senza immagine

Base · Germoglio · comune · costo **1** · PV **40** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Foglia lama | 0 | 10+ | Lancia una moneta: se esce testa, 10 danni in più. |
| Nube di spore | 1 | 10 | Il difensore è avvelenato. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori felcina 6bdb01a4 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `frondosa` — senza immagine

Evoluta · Germoglio · non comune · costo **3** · PV **70** · ritirata 1

Evolve da `felcina`: sopra di lei costa **2** (da sola 3).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Spore soporifere | 0 | 10 | Lancia una moneta: se esce testa, il difensore è addormentato. |
| Tempesta di foglie | 2 | 20× | Lancia 3 monete: 20 danni per ogni testa. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori frondosa 579d4fde 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `ghiandino` — senza immagine

Base · Germoglio · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Ghianda | 0 | 10 | — |
| Seme nascosto | 0 |  | Cerca nel tuo mazzo una creatura Base e mettila in panchina. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino 9eb12a9d 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `quercione` — senza immagine

Evoluta · Germoglio · rara · costo **4** · PV **110** · ritirata 1

Evolve da `ghiandino`: sopra di lei costa **3** (da sola 4).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Radici profonde | 2 | 40 | Togli 10 danni da questa creatura. |
| Schianto di tronco | 3 | 70 | Questa creatura si fa 10 danni. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori quercione 2f492917 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

## Pietra

### `grevo` — senza immagine

Base · Pietra · comune · costo **2** · PV **70** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rotola | 0 | 10 | — |
| Si chiude a guscio | 1 |  | Lancia una moneta: se esce testa, nel prossimo turno avversario questa creatura non subisce niente. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori grevo 524f7b6f 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `grevone` — senza immagine

Evoluta · Pietra · rara · costo **4** · PV **110** · ritirata 1

Evolve da `grevo`: sopra di lei costa **2** (da sola 4).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Valanga | 2 | 50 | — |
| Terremoto | 3 | 70 | 10 danni anche a ogni creatura nella tua panchina. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori grevone a735aa3e 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `basaltino` — senza immagine

Base · Pietra · comune · costo **2** · PV **60** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Spallata | 0 | 10 | — |
| Frana | 2 | 30 | — |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltino ea6dc6be 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `basaltone` — senza immagine

Evoluta · Pietra · non comune · costo **4** · PV **100** · ritirata 1

Evolve da `basaltino`: sopra di lei costa **2** (da sola 4).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Pugno di basalto | 1 | 30 | — |
| Colata | 3 | 50+ | Potenzia: spende il mana che ti resta (al massimo 2), 10 danni in più per ognuno. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori basaltone 959ecc7e 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `ciottolo` — senza immagine

Base · Pietra · comune · costo **1** · PV **40** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Sassata | 0 | 10 | — |
| Rimbalzo | 0 | 10× | Lancia 2 monete: 10 danni per ogni testa. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori ciottolo bc6b9c34 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `macigno` — senza immagine

Evoluta · Pietra · non comune · costo **4** · PV **90** · ritirata 1

Evolve da `ciottolo`: sopra di lei costa **3** (da sola 4).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rotolata | 1 | 20× | Lancia 2 monete: 20 danni per ogni testa. |
| Rabbia di roccia | 2 | 20+ | 10 danni in più per ogni 10 danni che ha addosso. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori macigno 57e21a79 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

## Tuono

### `scattino` — senza immagine

Base · Tuono · comune · costo **1** · PV **40** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scossa | 0 | 10 | Lancia una moneta: se esce testa, il difensore è paralizzato. |
| Saetta | 2 | 40 | Questa creatura si fa 10 danni. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori scattino 0d80acae 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `saettone` — senza immagine

Evoluta · Tuono · rara · costo **3** · PV **70** · ritirata 1

Evolve da `scattino`: sopra di lei costa **2** (da sola 3).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Lampo | 1 | 30 | Lancia una moneta: se esce testa, il difensore è paralizzato. |
| Tuono | 3 | 60 | Lancia una moneta: se esce croce, questa creatura si fa 30 danni. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori saettone fc68ce5b 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `volticchio` — senza immagine

Base · Tuono · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scintilla | 0 | 10 | — |
| Anello elettrico | 2 | 30 | Lancia una moneta: se esce testa, il difensore è paralizzato. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori volticchio 5e5ac009 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `anellampo` — senza immagine

Evoluta · Tuono · non comune · costo **3** · PV **80** · ritirata 1

Evolve da `volticchio`: sopra di lei costa **2** (da sola 3).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Corrente | 1 | 20+ | Potenzia: spende il mana che ti resta (al massimo 2), 10 danni in più per ognuno. |
| Anello di fulmini | 3 | 50 | 10 danni anche a ogni creatura nella panchina avversaria. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori anellampo a1542792 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `nembino` — senza immagine

Base · Tuono · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Pioggerella | 0 | 10 | — |
| Nube carica | 1 | 20 | Lancia una moneta: se esce testa, il difensore è confuso. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino 53bf684c 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `nembone` — senza immagine

Evoluta · Tuono · rara · costo **3** · PV **80** · ritirata 1

Evolve da `nembino`: sopra di lei costa **2** (da sola 3).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Cielo grigio | 0 | 10 | Il difensore è addormentato. |
| Diluvio elettrico | 2 | 30+ | 30 danni in più se il difensore è addormentato. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori nembone b9fefaa3 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `tempestra` — senza immagine

Base leggendaria · Tuono · rara · costo **6** · PV **110** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Occhio del ciclone | 1 | 20 | Lancia una moneta: se esce testa, il difensore è paralizzato. |
| Tempesta perfetta | 3 | 90 | 10 danni anche a ogni creatura nella tua panchina. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori tempestra a63d63e2 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

## Marea

### `ondina` — senza immagine

Base · Marea · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Spruzzo | 0 | 10 | — |
| Onda | 1 | 20+ | Potenzia: spende il mana che ti resta (al massimo 2), 10 danni in più per ognuno. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondina 33da2736 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `ondalta` — senza immagine

Evoluta · Marea · rara · costo **4** · PV **90** · ritirata 1

Evolve da `ondina`: sopra di lei costa **3** (da sola 4).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Getto | 1 | 30 | — |
| Maroso | 3 | 50+ | Potenzia: spende il mana che ti resta (al massimo 2), 10 danni in più per ognuno. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori ondalta d8e26d00 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `marosone` — senza immagine

Suprema · Marea · rara · costo **6** · PV **130** · ritirata 1

Evolve da `ondalta`: sopra di lei costa **2** (da sola 6).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Onda di ritorno | 2 | 30 | Lancia una moneta: se esce testa, l'avversario ha 1 mana in meno nel suo prossimo turno. |
| Mareggiata | 3 | 60+ | Potenzia: spende il mana che ti resta (al massimo 2), 20 danni in più per ognuno. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori marosone 45d852d5 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `corallina` — senza immagine

Base · Marea · comune · costo **2** · PV **60** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Bolla | 0 | 10 | Lancia una moneta: se esce testa, il difensore è paralizzato. |
| Barriera di corallo | 1 | 10 | Lancia una moneta: se esce testa, nel prossimo turno avversario questa creatura non subisce niente. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori corallina aed3a40f 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `scogliera` — senza immagine

Evoluta · Marea · non comune · costo **4** · PV **110** · ritirata 1

Evolve da `corallina`: sopra di lei costa **2** (da sola 4).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Risacca | 2 | 40 | — |
| Muraglia d'acqua | 3 | 50 | Togli 20 danni da questa creatura. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori scogliera 6aab2b26 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `medusella` — senza immagine

Base · Marea · comune · costo **1** · PV **40** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Puntura | 0 | 10 | Lancia una moneta: se esce testa, il difensore è avvelenato. |
| Tentacoli | 1 | 20× | Lancia 2 monete: 20 danni per ogni testa. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusella d56cb464 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `medusalta` — senza immagine

Evoluta · Marea · non comune · costo **3** · PV **80** · ritirata 1

Evolve da `medusella`: sopra di lei costa **2** (da sola 3).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Veleno lento | 0 | 20 | Il difensore è avvelenato. |
| Abbraccio urticante | 2 | 40+ | 20 danni in più se il difensore è avvelenato. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori medusalta 1a8973be 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

## Ombra

### `fosco` — senza immagine

Base · Ombra · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Morso | 0 | 10 | — |
| Agguato | 1 | 20+ | Lancia una moneta: se esce testa, 20 danni in più. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori fosco 4fa68a58 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `foscuro` — senza immagine

Evoluta · Ombra · rara · costo **3** · PV **80** · ritirata 1

Evolve da `fosco`: sopra di lei costa **2** (da sola 3).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Morso oscuro | 1 | 30 | — |
| Incubo | 2 | 40 | Lancia una moneta: se esce testa, il difensore è addormentato. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori foscuro fe9b9be2 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `nebbiolo` — senza immagine

Base · Ombra · comune · costo **1** · PV **40** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Nebbia | 0 |  | Il difensore è confuso. |
| Tocco gelido | 1 | 20 | — |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori nebbiolo 3709afd3 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `caligine` — senza immagine

Evoluta · Ombra · non comune · costo **3** · PV **70** · ritirata 1

Evolve da `nebbiolo`: sopra di lei costa **2** (da sola 3).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Foschia | 0 | 10 | Lancia una moneta: se esce testa, il difensore è confuso. |
| Ombra divorante | 2 | 30+ | 30 danni in più se il difensore è confuso. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori caligine 1e802847 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `penombra` — senza immagine

Base · Ombra · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Sguardo | 0 | 10 | Lancia una moneta: se esce testa, l'avversario ha 1 mana in meno nel suo prossimo turno. |
| Mano d'ombra | 1 | 30 | — |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra b6eec001 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `tenebrone` — senza immagine

Evoluta · Ombra · rara · costo **4** · PV **90** · ritirata 1

Evolve da `penombra`: sopra di lei costa **3** (da sola 4).

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Risucchio | 1 | 30 | Togli 10 danni da questa creatura. |
| Notte fonda | 3 | 60 | Lancia una moneta: se esce testa, l'avversario ha 1 mana in meno nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori tenebrone 9e51e939 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `vorago` — senza immagine

Base leggendaria · Ombra · rara · costo **6** · PV **120** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Gorgo | 2 | 40 | Lancia una moneta: se esce testa, il difensore è addormentato. |
| Voragine | 3 | 90 | Sovraccarico: nel tuo prossimo turno hai 2 mana in meno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori vorago a0373efd 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

## Aiuti

### `taccuino` — senza immagine

Aiuto · comune · costo **0**

> Pesca 2 carte.

<!-- valori taccuino 1d3d8ca9 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `borraccia` — senza immagine

Aiuto · comune · costo **0**

> Togli 30 danni da una tua creatura.

<!-- valori borraccia 1f173d74 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `erbe` — senza immagine

Aiuto · comune · costo **0**

> La tua creatura attiva guarisce da veleno, sonno, paralisi e confusione.

<!-- valori erbe 203d6d84 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `fischietto` — senza immagine

Aiuto · non comune · costo **1**

> Scambia la tua creatura attiva con una della tua panchina.

<!-- valori fischietto b23869ef 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `bussola` — senza immagine

Aiuto · non comune · costo **1**

> Cerca nel tuo mazzo una creatura e prendila in mano. Poi rimescola il mazzo.

<!-- valori bussola c36f9842 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `rete` — senza immagine

Aiuto · non comune · costo **1**

> In questo turno hai 2 mana in più.

<!-- valori rete f85c93ac 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `ricordo` — senza immagine

Aiuto · non comune · costo **1**

> Riprendi in mano una creatura dalla tua pila degli scarti.

<!-- valori ricordo 371f90bd 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `fonte` — senza immagine

Aiuto · non comune · costo **1**

> Togli tutti i danni da una tua creatura. Nel tuo prossimo turno hai 2 mana in meno.

<!-- valori fonte f446919c 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `sabbia` — senza immagine

Aiuto · rara · costo **2**

> Nel suo prossimo turno l'avversario ha 2 mana in meno.

<!-- valori sabbia fd11650a 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `vento-nuovo` — senza immagine

Aiuto · rara · costo **2**

> Rimescola la tua mano nel mazzo e pesca 5 carte.

<!-- valori vento-nuovo 0085e9e3 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

### `esca` — senza immagine

Aiuto · rara · costo **2**

> Scegli una creatura nella panchina avversaria: prende il posto della sua creatura attiva.

<!-- valori esca e4f7c99a 2026-12-06 -->
<sub>valori del 2026-12-06</sub>

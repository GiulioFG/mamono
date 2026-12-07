# I valori delle carte e delle forme

> Questo file lo riscrive `npm run asset` ogni volta che lo lanci: le modifiche a mano si perdono.

I numeri che il gioco usa davvero: sono quelli da scrivere sulle tue carte (`asset/carte/<id>.png`,
750×1050). Ci sono tutte le 129 forme di creatura, divise per creatura: le 18 basi, ognuna
con sotto le sue 6 forme evolute, e le 3 leggendarie. In fondo i 20 aiuti. Il nome non c'è perché lo
decidi tu, in `asset/nomi.txt`.

Una **forma evoluta** non ha costo né rarità: sulla carta, al loro posto, vanno la via e la fase.
Quanto costa arrivarci (2 mana dalla base alla fase 1, 4 dalla fase 1 alla fase 2, 6 col salto
dalla base alla fase 2) non si scrive: lo dice il gioco accanto alla carta, nel foglio «Evolvi»
e nell'album.

Quando un numero cambia perché lo si tara, qui la carta prende il giorno e l'ora del cambio, e
se una sua immagine è stata salvata prima finisce nell'elenco «Da ridisegnare» qui sotto.

Carte con un'immagine: **0** su 41. Forme evolute con un'immagine: **0** su 108.

## Da ridisegnare: 0

Nessuna: ogni immagine è stata salvata dopo l'ultimo cambio dei valori della sua carta o forma.

## Brace

### `favillo` — senza immagine

Base · Brace · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Graffio rovente | 1 | 20 | — |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori favillo c5bd9dd6 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `fiammardo` — senza immagine

Forma evoluta · Brace · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rogo ardente | 2 | 40+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori fiammardo 8a2f363a 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `fiammagno` — senza immagine

Forma evoluta · Brace · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Corona ardente | 3 | 100 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori fiammagno c3fb6a71 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `favillo-control-1` — senza immagine

Forma evoluta · Brace · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scorza di brace | 2 | 30 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori favillo-control-1 802396d0 mai -->
<sub>valori di partenza</sub>

#### `favillo-control-2` — senza immagine

Forma evoluta · Brace · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Mantello di fiamme | 3 | 70 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori favillo-control-2 5e1bc3e2 mai -->
<sub>valori di partenza</sub>

#### `favillo-utility-1` — senza immagine

Forma evoluta · Brace · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Fumo negli occhi | 1 | 40 | Il difensore è confuso. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori favillo-utility-1 4522edc5 mai -->
<sub>valori di partenza</sub>

#### `favillo-utility-2` — senza immagine

Forma evoluta · Brace · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Fiamma che guida | 2 | 70 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori favillo-utility-2 f2bdf3b9 mai -->
<sub>valori di partenza</sub>

### `tizzone` — senza immagine

Base · Brace · comune · costo **2** · PV **70** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Morso ardente | 2 | 30 | — |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzone e370fd10 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `tizzonante` — senza immagine

Forma evoluta · Brace · **Aggro, fase 1** · PV **100** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Venature roventi | 1 | 40+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzonante 8c677b42 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `tizzone-aggro-2` — senza immagine

Forma evoluta · Brace · **Aggro, fase 2** · PV **160** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rogo che divampa | 3 | 90+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzone-aggro-2 355809f6 mai -->
<sub>valori di partenza</sub>

#### `tizzone-control-1` — senza immagine

Forma evoluta · Brace · **Control, fase 1** · PV **150** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Cova la brace | 2 | 30 | Rigenera: togli 30 danni da questa creatura. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori tizzone-control-1 20033e2a mai -->
<sub>valori di partenza</sub>

#### `tizzone-control-2` — senza immagine

Forma evoluta · Brace · **Control, fase 2** · PV **210** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Ceppo ardente | 3 | 60 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori tizzone-control-2 0a692879 mai -->
<sub>valori di partenza</sub>

#### `tizzone-utility-1` — senza immagine

Forma evoluta · Brace · **Utility, fase 1** · PV **120** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scintilla e via | 1 | 40 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzone-utility-1 2d846ea0 mai -->
<sub>valori di partenza</sub>

#### `tizzone-utility-2` — senza immagine

Forma evoluta · Brace · **Utility, fase 2** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Fuoco fatuo | 2 | 80 | Furto: guarda la mano avversaria e scarta un aiuto. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzone-utility-2 88c37c1b mai -->
<sub>valori di partenza</sub>

### `cenerino` — senza immagine

Base · Brace · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scintille | 1 | 10 | Anche 10 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori cenerino 3e6325ef 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `cenerino-aggro-1` — senza immagine

Forma evoluta · Brace · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Pioggia di scintille | 2 | 50 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori cenerino-aggro-1 005ae580 mai -->
<sub>valori di partenza</sub>

#### `cenerino-aggro-2` — senza immagine

Forma evoluta · Brace · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Ultimo tizzone | 2 | 90+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori cenerino-aggro-2 72219c68 mai -->
<sub>valori di partenza</sub>

#### `cenerino-control-1` — senza immagine

Forma evoluta · Brace · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Coltre di cenere | 2 | 30 | Peso: il prossimo attacco avversario costa un mana in più. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori cenerino-control-1 37c59975 mai -->
<sub>valori di partenza</sub>

#### `cenerino-control-2` — senza immagine

Forma evoluta · Brace · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Cielo di cenere | 3 | 70 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori cenerino-control-2 708c9d75 mai -->
<sub>valori di partenza</sub>

#### `ceneraccio` — senza immagine

Forma evoluta · Brace · **Utility, fase 1** · PV **100** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Nube di cenere | 2 | 40 | Il difensore è addormentato. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori ceneraccio 71ca21e5 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `cenerino-utility-2` — senza immagine

Forma evoluta · Brace · **Utility, fase 2** · PV **170** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Turbine grigio | 2 | 80 | Il difensore è confuso. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori cenerino-utility-2 2d1cbb67 mai -->
<sub>valori di partenza</sub>

### `fornace` — senza immagine

Leggendaria · Brace · rara · costo **6** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Eruzione | 3 | 110+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori fornace 1616323f 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

## Germoglio

### `muschietto` — senza immagine

Base · Germoglio · comune · costo **2** · PV **70** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Frustata | 2 | 30 | — |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto b2516be7 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `muschietto-aggro-1` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 1** · PV **100** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scatto di germoglio | 2 | 60 | Carica: costa 1 mana in meno se questa creatura è entrata o si è evoluta in questo turno. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto-aggro-1 18261ad3 mai -->
<sub>valori di partenza</sub>

#### `muschietto-aggro-2` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 2** · PV **160** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rovo furioso | 2 | 90+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto-aggro-2 22918033 mai -->
<sub>valori di partenza</sub>

#### `muschione` — senza immagine

Forma evoluta · Germoglio · **Control, fase 1** · PV **150** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Abbraccio verde | 2 | 30 | Rigenera: togli 30 danni da questa creatura. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori muschione d83df7db 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `selvarbo` — senza immagine

Forma evoluta · Germoglio · **Control, fase 2** · PV **210** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Selva in cammino | 3 | 80 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori selvarbo e9c6947c 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `muschietto-utility-1` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 1** · PV **120** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Liana che tira | 1 | 20 | Richiamo: prima di colpire scegli tu l'attiva avversaria fra quelle in panchina. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto-utility-1 8ab9b54a mai -->
<sub>valori di partenza</sub>

#### `muschietto-utility-2` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 2** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Mille fioriture | 2 | 70 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto-utility-2 0ac5d599 mai -->
<sub>valori di partenza</sub>

### `felcina` — senza immagine

Base · Germoglio · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Nube di spore | 1 | 10 | Il difensore è avvelenato. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori felcina 85eb0f92 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `felcina-aggro-1` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Foglia lama | 2 | 50 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori felcina-aggro-1 63d4bdb1 mai -->
<sub>valori di partenza</sub>

#### `felcina-aggro-2` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Fronda tagliente | 3 | 110 | Sfondamento: ignora Corazza, Scudo e resistenza. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori felcina-aggro-2 1097e230 mai -->
<sub>valori di partenza</sub>

#### `felcina-control-1` — senza immagine

Forma evoluta · Germoglio · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scudo di felce | 2 | 30 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori felcina-control-1 f854fec3 mai -->
<sub>valori di partenza</sub>

#### `felcina-control-2` — senza immagine

Forma evoluta · Germoglio · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rugiada del mattino | 3 | 60 | Rigenera: togli 30 danni da questa creatura. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori felcina-control-2 a7797c92 mai -->
<sub>valori di partenza</sub>

#### `frondosa` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 1** · PV **100** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Spore soporifere | 2 | 40 | Il difensore è addormentato. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori frondosa 4ab4f0bb 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `felcina-utility-2` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 2** · PV **170** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Polline urticante | 2 | 80 | Il difensore è avvelenato. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori felcina-utility-2 eb3793b1 mai -->
<sub>valori di partenza</sub>

### `ghiandino` — senza immagine

Base · Germoglio · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Seme nascosto | 1 | 10 | Chiamata: cerca nel tuo mazzo una creatura base e mettila in panchina. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino d635a994 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `ghiandino-aggro-1` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Ghianda rabbiosa | 1 | 40+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino-aggro-1 100e2df8 mai -->
<sub>valori di partenza</sub>

#### `ghiandino-aggro-2` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Pioggia di ghiande | 3 | 100 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino-aggro-2 87341283 mai -->
<sub>valori di partenza</sub>

#### `quercione` — senza immagine

Forma evoluta · Germoglio · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Radici profonde | 2 | 40 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori quercione 87bf15cb 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `ghiandino-control-2` — senza immagine

Forma evoluta · Germoglio · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Linfa di quercia | 3 | 60 | Rigenera: togli 30 danni da questa creatura. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori ghiandino-control-2 c7081ebd mai -->
<sub>valori di partenza</sub>

#### `ghiandino-utility-1` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Ritorno al seme | 2 | 20 | Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino-utility-1 feb0deed mai -->
<sub>valori di partenza</sub>

#### `ghiandino-utility-2` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rotola nel sottobosco | 2 | 80 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino-utility-2 65904d9b mai -->
<sub>valori di partenza</sub>

## Pietra

### `grevo` — senza immagine

Base · Pietra · comune · costo **2** · PV **90** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rotola | 2 | 30 | — |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori grevo b94b2a84 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `grevo-aggro-1` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 1** · PV **110** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Testata di granito | 2 | 60 | Sfondamento: ignora Corazza, Scudo e resistenza. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori grevo-aggro-1 f671cc29 mai -->
<sub>valori di partenza</sub>

#### `grevo-aggro-2` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 2** · PV **170** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Frana rabbiosa | 2 | 90+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori grevo-aggro-2 620dc01c mai -->
<sub>valori di partenza</sub>

#### `grevone` — senza immagine

Forma evoluta · Pietra · **Control, fase 1** · PV **160** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Guscio di roccia | 2 | 30 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori grevone cffbb988 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `grevo-control-2` — senza immagine

Forma evoluta · Pietra · **Control, fase 2** · PV **230** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Spuntoni di pietra | 3 | 70 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori grevo-control-2 5b8a07a3 mai -->
<sub>valori di partenza</sub>

#### `grevo-utility-1` — senza immagine

Forma evoluta · Pietra · **Utility, fase 1** · PV **130** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Erosione | 2 | 20 | Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori grevo-utility-1 5d221af7 mai -->
<sub>valori di partenza</sub>

#### `grevo-utility-2` — senza immagine

Forma evoluta · Pietra · **Utility, fase 2** · PV **200** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rotola e ritorna | 2 | 80 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori grevo-utility-2 098272f8 mai -->
<sub>valori di partenza</sub>

### `basaltino` — senza immagine

Base · Pietra · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Spallata | 1 | 20 | — |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltino 32ede427 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `basaltino-aggro-1` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Colata improvvisa | 2 | 60 | Carica: costa 1 mana in meno se questa creatura è entrata o si è evoluta in questo turno. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltino-aggro-1 4395cbd1 mai -->
<sub>valori di partenza</sub>

#### `basaltino-aggro-2` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Eruzione di basalto | 3 | 90+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltino-aggro-2 07b0f62e mai -->
<sub>valori di partenza</sub>

#### `basaltino-control-1` — senza immagine

Forma evoluta · Pietra · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Lastra di basalto | 2 | 30 | Peso: il prossimo attacco avversario costa un mana in più. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori basaltino-control-1 1dfe90f4 mai -->
<sub>valori di partenza</sub>

#### `basaltino-control-2` — senza immagine

Forma evoluta · Pietra · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Colonne esagonali | 3 | 60 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori basaltino-control-2 7fb54d2d mai -->
<sub>valori di partenza</sub>

#### `basaltone` — senza immagine

Forma evoluta · Pietra · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Magnete di lava | 1 | 20 | Richiamo: prima di colpire scegli tu l'attiva avversaria fra quelle in panchina. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltone 39684632 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `basaltino-utility-2` — senza immagine

Forma evoluta · Pietra · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Cuore tiepido | 2 | 70 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltino-utility-2 5b617dee mai -->
<sub>valori di partenza</sub>

### `ciottolo` — senza immagine

Base · Pietra · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Sassata | 1 | 20 | — |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori ciottolo e340234e 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `macigno` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rabbia di roccia | 1 | 40+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori macigno 999f67e1 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `ciottolo-aggro-2` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Valanga furiosa | 2 | 90+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori ciottolo-aggro-2 ce4fce17 mai -->
<sub>valori di partenza</sub>

#### `ciottolo-control-1` — senza immagine

Forma evoluta · Pietra · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Pelle di selce | 2 | 30 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori ciottolo-control-1 ad376523 mai -->
<sub>valori di partenza</sub>

#### `ciottolo-control-2` — senza immagine

Forma evoluta · Pietra · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scorza di fiume | 3 | 60 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori ciottolo-control-2 0f96a3a7 mai -->
<sub>valori di partenza</sub>

#### `ciottolo-utility-1` — senza immagine

Forma evoluta · Pietra · **Utility, fase 1** · PV **100** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rimbalzo | 1 | 40 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori ciottolo-utility-1 562519fc mai -->
<sub>valori di partenza</sub>

#### `ciottolo-utility-2` — senza immagine

Forma evoluta · Pietra · **Utility, fase 2** · PV **170** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Pietre del guado | 2 | 70 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori ciottolo-utility-2 0cd3e085 mai -->
<sub>valori di partenza</sub>

## Tuono

### `scattino` — senza immagine

Base · Tuono · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scossa | 1 | 20 | — |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori scattino aa23a6ce 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `saettone` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Lampo a zig-zag | 2 | 60 | Carica: costa 1 mana in meno se questa creatura è entrata o si è evoluta in questo turno. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori saettone 7ce5f94b 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `scattino-aggro-2` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Saetta che trapassa | 3 | 110 | Sfondamento: ignora Corazza, Scudo e resistenza. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori scattino-aggro-2 ac352a2a mai -->
<sub>valori di partenza</sub>

#### `scattino-control-1` — senza immagine

Forma evoluta · Tuono · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scarica che spegne | 2 | 30 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori scattino-control-1 0edabb15 mai -->
<sub>valori di partenza</sub>

#### `scattino-control-2` — senza immagine

Forma evoluta · Tuono · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Campo statico | 3 | 70 | Peso: il prossimo attacco avversario costa un mana in più. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori scattino-control-2 f75973cb mai -->
<sub>valori di partenza</sub>

#### `scattino-utility-1` — senza immagine

Forma evoluta · Tuono · **Utility, fase 1** · PV **100** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scossa stordente | 1 | 40 | Il difensore è confuso. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori scattino-utility-1 8d9f221c mai -->
<sub>valori di partenza</sub>

#### `scattino-utility-2` — senza immagine

Forma evoluta · Tuono · **Utility, fase 2** · PV **170** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Fulmine e via | 2 | 80 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori scattino-utility-2 413c0700 mai -->
<sub>valori di partenza</sub>

### `volticchio` — senza immagine

Base · Tuono · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scintilla | 1 | 10 | Pesca una carta. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori volticchio a2555f9e 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `volticchio-aggro-1` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Anello elettrico | 2 | 50 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori volticchio-aggro-1 af15c005 mai -->
<sub>valori di partenza</sub>

#### `volticchio-aggro-2` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Corto circuito | 2 | 90+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori volticchio-aggro-2 8b2de2ef mai -->
<sub>valori di partenza</sub>

#### `volticchio-control-1` — senza immagine

Forma evoluta · Tuono · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Assorbi corrente | 2 | 30 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori volticchio-control-1 bbc52b5f mai -->
<sub>valori di partenza</sub>

#### `volticchio-control-2` — senza immagine

Forma evoluta · Tuono · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Anello ronzante | 3 | 70 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori volticchio-control-2 b2f7d33f mai -->
<sub>valori di partenza</sub>

#### `anellampo` — senza immagine

Forma evoluta · Tuono · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Luce per i viandanti | 1 | 40 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori anellampo 7a657719 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `volticchio-utility-2` — senza immagine

Forma evoluta · Tuono · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Scarica che fruga | 2 | 80 | Furto: guarda la mano avversaria e scarta un aiuto. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori volticchio-utility-2 5ff8e24c mai -->
<sub>valori di partenza</sub>

### `nembino` — senza immagine

Base · Tuono · comune · costo **2** · PV **70** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Nube carica | 2 | 30 | — |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino c61bdb24 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `nembino-aggro-1` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 1** · PV **100** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Grandine | 2 | 50 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino-aggro-1 445d168f mai -->
<sub>valori di partenza</sub>

#### `nembino-aggro-2` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 2** · PV **160** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Diluvio elettrico | 3 | 90+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino-aggro-2 50344078 mai -->
<sub>valori di partenza</sub>

#### `nembone` — senza immagine

Forma evoluta · Tuono · **Control, fase 1** · PV **150** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Cielo grigio | 2 | 30 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori nembone bb98caee 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `nembino-control-2` — senza immagine

Forma evoluta · Tuono · **Control, fase 2** · PV **210** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Nuvola di piombo | 3 | 60 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori nembino-control-2 2e699552 mai -->
<sub>valori di partenza</sub>

#### `nembino-utility-1` — senza immagine

Forma evoluta · Tuono · **Utility, fase 1** · PV **120** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Pioggia che culla | 2 | 40 | Il difensore è addormentato. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino-utility-1 3857fef1 mai -->
<sub>valori di partenza</sub>

#### `nembino-utility-2` — senza immagine

Forma evoluta · Tuono · **Utility, fase 2** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Nebbia temporalesca | 2 | 80 | Il difensore è confuso. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino-utility-2 ea6524e0 mai -->
<sub>valori di partenza</sub>

### `tempestra` — senza immagine

Leggendaria · Tuono · rara · costo **6** · PV **180** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Tempesta perfetta | 3 | 120+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori tempestra 0be93f63 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

## Marea

### `ondina` — senza immagine

Base · Marea · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Spruzzo | 1 | 20 | — |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondina 6a9c50fb 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `ondalta` — senza immagine

Forma evoluta · Marea · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Alta marea | 2 | 60 | Carica: costa 1 mana in meno se questa creatura è entrata o si è evoluta in questo turno. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondalta d35ae340 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `marosone` — senza immagine

Forma evoluta · Marea · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Mareggiata | 2 | 90+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori marosone 3c17dec1 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `ondina-control-1` — senza immagine

Forma evoluta · Marea · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Acqua che ristora | 2 | 30 | Rigenera: togli 30 danni da questa creatura. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori ondina-control-1 d68929ba mai -->
<sub>valori di partenza</sub>

#### `ondina-control-2` — senza immagine

Forma evoluta · Marea · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Corrente fredda | 3 | 70 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori ondina-control-2 77fa4e7d mai -->
<sub>valori di partenza</sub>

#### `ondina-utility-1` — senza immagine

Forma evoluta · Marea · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Risacca | 2 | 20 | Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondina-utility-1 dc70cca0 mai -->
<sub>valori di partenza</sub>

#### `ondina-utility-2` — senza immagine

Forma evoluta · Marea · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Onda di ritorno | 2 | 80 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondina-utility-2 f2d0697d mai -->
<sub>valori di partenza</sub>

### `corallina` — senza immagine

Base · Marea · comune · costo **2** · PV **80** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Bolla | 2 | 30 | — |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori corallina 616fbeff 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `corallina-aggro-1` — senza immagine

Forma evoluta · Marea · **Aggro, fase 1** · PV **100** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Rostro di corallo | 2 | 60 | Sfondamento: ignora Corazza, Scudo e resistenza. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori corallina-aggro-1 733ff814 mai -->
<sub>valori di partenza</sub>

#### `corallina-aggro-2` — senza immagine

Forma evoluta · Marea · **Aggro, fase 2** · PV **160** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Barriera che morde | 2 | 90+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori corallina-aggro-2 f3762328 mai -->
<sub>valori di partenza</sub>

#### `scogliera` — senza immagine

Forma evoluta · Marea · **Control, fase 1** · PV **150** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Muraglia d'acqua | 2 | 30 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori scogliera 717385f8 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `corallina-control-2` — senza immagine

Forma evoluta · Marea · **Control, fase 2** · PV **220** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Corallo tagliente | 3 | 70 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori corallina-control-2 ed5bad4a mai -->
<sub>valori di partenza</sub>

#### `corallina-utility-1` — senza immagine

Forma evoluta · Marea · **Utility, fase 1** · PV **120** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Corrente che trascina | 1 | 20 | Richiamo: prima di colpire scegli tu l'attiva avversaria fra quelle in panchina. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori corallina-utility-1 7ab89d5b mai -->
<sub>valori di partenza</sub>

#### `corallina-utility-2` — senza immagine

Forma evoluta · Marea · **Utility, fase 2** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Pesciolini amici | 2 | 70 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori corallina-utility-2 49d52cf0 mai -->
<sub>valori di partenza</sub>

### `medusella` — senza immagine

Base · Marea · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Puntura | 1 | 10 | Il difensore è avvelenato. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusella b092144e 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `medusella-aggro-1` — senza immagine

Forma evoluta · Marea · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Tentacolo fulmineo | 1 | 40+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusella-aggro-1 61c1710a mai -->
<sub>valori di partenza</sub>

#### `medusella-aggro-2` — senza immagine

Forma evoluta · Marea · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Pioggia di filamenti | 3 | 100 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusella-aggro-2 ec61d1fe mai -->
<sub>valori di partenza</sub>

#### `medusella-control-1` — senza immagine

Forma evoluta · Marea · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Pelle urticante | 2 | 30 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori medusella-control-1 cf8c9eea mai -->
<sub>valori di partenza</sub>

#### `medusella-control-2` — senza immagine

Forma evoluta · Marea · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Abbraccio di tentacoli | 3 | 80 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori medusella-control-2 a6168616 mai -->
<sub>valori di partenza</sub>

#### `medusalta` — senza immagine

Forma evoluta · Marea · **Utility, fase 1** · PV **100** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Veleno lento | 1 | 40 | Il difensore è avvelenato. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusalta f90e9160 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `medusella-utility-2` — senza immagine

Forma evoluta · Marea · **Utility, fase 2** · PV **170** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Abbraccio urticante | 2 | 80 | Il difensore è avvelenato. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusella-utility-2 dcf4acdb mai -->
<sub>valori di partenza</sub>

## Ombra

### `fosco` — senza immagine

Base · Ombra · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Morso | 1 | 20 | — |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori fosco 82f5ed92 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `foscuro` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Agguato | 1 | 40+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori foscuro ffb5c607 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `fosco-aggro-2` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Ombra che trapassa | 3 | 110 | Sfondamento: ignora Corazza, Scudo e resistenza. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori fosco-aggro-2 9050c869 mai -->
<sub>valori di partenza</sub>

#### `fosco-control-1` — senza immagine

Forma evoluta · Ombra · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Ombra pesante | 2 | 30 | Peso: il prossimo attacco avversario costa un mana in più. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori fosco-control-1 fad7d342 mai -->
<sub>valori di partenza</sub>

#### `fosco-control-2` — senza immagine

Forma evoluta · Ombra · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Ombra che lega | 3 | 80 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori fosco-control-2 78840c92 mai -->
<sub>valori di partenza</sub>

#### `fosco-utility-1` — senza immagine

Forma evoluta · Ombra · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Mano lesta | 1 | 40 | Furto: guarda la mano avversaria e scarta un aiuto. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori fosco-utility-1 7afabf0f mai -->
<sub>valori di partenza</sub>

#### `fosco-utility-2` — senza immagine

Forma evoluta · Ombra · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Incubo | 3 | 80 | Il difensore è addormentato. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori fosco-utility-2 698a67a5 mai -->
<sub>valori di partenza</sub>

### `nebbiolo` — senza immagine

Base · Ombra · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Tocco gelido | 1 | 10 | Pesca una carta. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori nebbiolo 647c1a6d 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `nebbiolo-aggro-1` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Brina rabbiosa | 1 | 40+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori nebbiolo-aggro-1 583e2118 mai -->
<sub>valori di partenza</sub>

#### `nebbiolo-aggro-2` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Aghi di brina | 3 | 100 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori nebbiolo-aggro-2 a86d96c8 mai -->
<sub>valori di partenza</sub>

#### `nebbiolo-control-1` — senza immagine

Forma evoluta · Ombra · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Foschia gelida | 2 | 30 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori nebbiolo-control-1 914fc66c mai -->
<sub>valori di partenza</sub>

#### `nebbiolo-control-2` — senza immagine

Forma evoluta · Ombra · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Nebbia fitta | 3 | 70 | Peso: il prossimo attacco avversario costa un mana in più. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori nebbiolo-control-2 d09a4231 mai -->
<sub>valori di partenza</sub>

#### `caligine` — senza immagine

Forma evoluta · Ombra · **Utility, fase 1** · PV **100** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Foschia | 1 | 40 | Il difensore è confuso. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori caligine 1bd0f9e2 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `nebbiolo-utility-2` — senza immagine

Forma evoluta · Ombra · **Utility, fase 2** · PV **170** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Sentiero perduto | 2 | 80 | Furto: guarda la mano avversaria e scarta un aiuto. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori nebbiolo-utility-2 2649cfa9 mai -->
<sub>valori di partenza</sub>

### `penombra` — senza immagine

Base · Ombra · comune · costo **2** · PV **70** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Mano d'ombra | 2 | 30 | — |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra 0a0f25df 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `penombra-aggro-1` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 1** · PV **100** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Buio improvviso | 2 | 40+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-aggro-1 b11df0da mai -->
<sub>valori di partenza</sub>

#### `penombra-aggro-2` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 2** · PV **160** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Eclissi | 2 | 90+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-aggro-2 7a88cbc0 mai -->
<sub>valori di partenza</sub>

#### `tenebrone` — senza immagine

Forma evoluta · Ombra · **Control, fase 1** · PV **150** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Notte fonda | 2 | 30 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori tenebrone 3b210ddb 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

#### `penombra-control-2` — senza immagine

Forma evoluta · Ombra · **Control, fase 2** · PV **210** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Catene d'ombra | 3 | 80 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori penombra-control-2 12534871 mai -->
<sub>valori di partenza</sub>

#### `penombra-utility-1` — senza immagine

Forma evoluta · Ombra · **Utility, fase 1** · PV **120** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Tempo all'indietro | 2 | 20 | Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-utility-1 02526eb2 mai -->
<sub>valori di partenza</sub>

#### `penombra-utility-2` — senza immagine

Forma evoluta · Ombra · **Utility, fase 2** · PV **190** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Stelle vicine | 2 | 70 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-utility-2 68f8ae9d mai -->
<sub>valori di partenza</sub>

### `vorago` — senza immagine

Leggendaria · Ombra · rara · costo **6** · PV **200** · ritirata 1

| Attacco | Costo | Danno | Effetto |
|---|---|---|---|
| Voragine | 3 | 100+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori vorago 575c9447 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

## Aiuti

### `taccuino` — senza immagine

Aiuto · comune · costo **1**

> Pesca 2 carte.

<!-- valori taccuino 9a308396 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

### `bussola` — senza immagine

Aiuto · non comune · costo **1**

> Cerca nel tuo mazzo una creatura e prendila in mano. Poi rimescola il mazzo.

<!-- valori bussola c36f9842 mai -->
<sub>valori di partenza</sub>

### `fischietto` — senza immagine

Aiuto · non comune · costo **1**

> Scambia la tua creatura attiva con una della tua panchina.

<!-- valori fischietto b23869ef mai -->
<sub>valori di partenza</sub>

### `erbe` — senza immagine

Aiuto · comune · costo **1**

> La tua creatura attiva guarisce da veleno, sonno e confusione.

<!-- valori erbe 4eb2b286 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

### `borraccia` — senza immagine

Aiuto · comune · costo **1**

> Togli 40 danni da una tua creatura. Una cura sola per turno.

<!-- valori borraccia 2b6a08e1 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

### `rete` — senza immagine

Aiuto · non comune · costo **1**

> In questo turno hai 2 mana in più, ma non per evolvere.

<!-- valori rete bc5d967c 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

### `lente` — senza immagine

Aiuto · comune · costo **1**

> Guarda le prime 3 carte del tuo mazzo e rimettile nell'ordine che vuoi.

<!-- valori lente b28b8133 mai -->
<sub>valori di partenza</sub>

### `ancora` — senza immagine

Aiuto · comune · costo **1**

> Fino al tuo prossimo turno l'avversario non può spostare la tua creatura attiva.

<!-- valori ancora 67f4cd83 mai -->
<sub>valori di partenza</sub>

### `amuleto` — senza immagine

Aiuto · non comune · costo **1**

> Fino al tuo prossimo turno la tua creatura attiva ignora gli effetti degli attacchi avversari (i danni no).

<!-- valori amuleto da1b2beb mai -->
<sub>valori di partenza</sub>

### `fionda` — senza immagine

Aiuto · non comune · costo **1**

> 20 danni a una creatura della panchina avversaria.

<!-- valori fionda ef2f4b40 mai -->
<sub>valori di partenza</sub>

### `ricordo` — senza immagine

Aiuto · non comune · costo **2**

> Riprendi in mano una creatura dalla tua pila degli scarti.

<!-- valori ricordo 361dd586 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

### `sabbia` — senza immagine

Aiuto · rara · costo **2**

> Nel suo prossimo turno l'avversario ha 2 mana in meno.

<!-- valori sabbia fd11650a mai -->
<sub>valori di partenza</sub>

### `vento-nuovo` — senza immagine

Aiuto · rara · costo **2**

> Rimescola la tua mano nel mazzo e pesca altrettante carte.

<!-- valori vento-nuovo 5f31e440 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

### `scudo` — senza immagine

Aiuto · non comune · costo **2**

> Fino al tuo prossimo turno la tua creatura attiva subisce 30 danni in meno.

<!-- valori scudo 0ec396ae mai -->
<sub>valori di partenza</sub>

### `seme` — senza immagine

Aiuto · non comune · costo **2**

> Cerca nel tuo mazzo una creatura base e mettila in panchina. Poi rimescola il mazzo.

<!-- valori seme 318b9d0c mai -->
<sub>valori di partenza</sub>

### `tamburo` — senza immagine

Aiuto · rara · costo **2**

> In questo turno l'attacco della tua creatura attiva fa 30 danni in più.

<!-- valori tamburo 56d19c14 mai -->
<sub>valori di partenza</sub>

### `zaino` — senza immagine

Aiuto · rara · costo **2**

> Pesca finché hai 5 carte in mano.

<!-- valori zaino 8d31b0e6 mai -->
<sub>valori di partenza</sub>

### `nebbia` — senza immagine

Aiuto · rara · costo **2**

> L'avversario scarta 2 carte della sua mano, scelte da lui.

<!-- valori nebbia 8077bfc0 mai -->
<sub>valori di partenza</sub>

### `fonte` — senza immagine

Aiuto · non comune · costo **3**

> Togli tutti i danni da una tua creatura. Nel tuo prossimo turno hai 2 mana in meno. Una cura sola per turno.

<!-- valori fonte adbdd68f 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

### `esca` — senza immagine

Aiuto · rara · costo **3**

> Scegli una creatura nella panchina avversaria: prende il posto della sua creatura attiva.

<!-- valori esca aebdad7f 2026-12-06T18:15:40.949Z -->
<sub>valori cambiati il 2026-12-06 alle 19:15</sub>

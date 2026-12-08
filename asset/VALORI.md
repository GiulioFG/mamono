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

Gli **attacchi** non hanno un costo: dall'08/12/2026 sono gratis, e accanto all'attacco vanno solo
il nome, il danno e l'effetto. Le carte disegnate prima, col mana dell'attacco, sono da rifare.

Quando un numero cambia perché lo si tara, qui la carta prende il giorno e l'ora del cambio, e
se una sua immagine è stata salvata prima finisce nell'elenco «Da ridisegnare» qui sotto.

Carte con un'immagine: **0** su 41. Forme evolute con un'immagine: **0** su 108.

## Da ridisegnare: 0

Nessuna: ogni immagine è stata salvata dopo l'ultimo cambio dei valori della sua carta o forma.

## Brace

### `favillo` — senza immagine

Base · Brace · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Graffio rovente | 20 | — |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori favillo 827f808b 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `fiammardo` — senza immagine

Forma evoluta · Brace · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rogo ardente | 40+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori fiammardo 7d1de7d0 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `fiammagno` — senza immagine

Forma evoluta · Brace · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Corona ardente | 100 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori fiammagno a6da6bb8 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `favillo-control-1` — senza immagine

Forma evoluta · Brace · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scorza di brace | 30 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori favillo-control-1 de874b6a 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `favillo-control-2` — senza immagine

Forma evoluta · Brace · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Mantello di fiamme | 70 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori favillo-control-2 b5621b37 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `favillo-utility-1` — senza immagine

Forma evoluta · Brace · **Utility, fase 1** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Fumo negli occhi | 40 | Il difensore è confuso. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori favillo-utility-1 f8a41727 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `favillo-utility-2` — senza immagine

Forma evoluta · Brace · **Utility, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Fiamma che guida | 90 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori favillo-utility-2 ea10b2c6 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `tizzone` — senza immagine

Base · Brace · comune · costo **2** · PV **70** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Morso ardente | 30 | — |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzone 7cdd2bee 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `tizzonante` — senza immagine

Forma evoluta · Brace · **Aggro, fase 1** · PV **100** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Venature roventi | 40+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzonante 25580f2b 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `tizzone-aggro-2` — senza immagine

Forma evoluta · Brace · **Aggro, fase 2** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rogo che divampa | 90+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzone-aggro-2 6eaff281 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `tizzone-control-1` — senza immagine

Forma evoluta · Brace · **Control, fase 1** · PV **150** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Cova la brace | 30 | Rigenera: togli 30 danni da questa creatura. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori tizzone-control-1 7632f3b8 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `tizzone-control-2` — senza immagine

Forma evoluta · Brace · **Control, fase 2** · PV **210** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Ceppo ardente | 60 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori tizzone-control-2 5fc58d16 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `tizzone-utility-1` — senza immagine

Forma evoluta · Brace · **Utility, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scintilla e via | 40 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzone-utility-1 624cba3e 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `tizzone-utility-2` — senza immagine

Forma evoluta · Brace · **Utility, fase 2** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Fuoco fatuo | 90 | Furto: guarda la mano avversaria e scarta un aiuto. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzone-utility-2 13199f08 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `cenerino` — senza immagine

Base · Brace · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scintille | 10 | Anche 10 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori cenerino 1591878e 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `cenerino-aggro-1` — senza immagine

Forma evoluta · Brace · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Pioggia di scintille | 50 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori cenerino-aggro-1 bd700f3a 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `cenerino-aggro-2` — senza immagine

Forma evoluta · Brace · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Ultimo tizzone | 90+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori cenerino-aggro-2 71415496 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `cenerino-control-1` — senza immagine

Forma evoluta · Brace · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Coltre di cenere | 30 | Peso: nel suo prossimo turno l'avversario paga un mana in più per ogni evoluzione. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori cenerino-control-1 a379c2f3 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `cenerino-control-2` — senza immagine

Forma evoluta · Brace · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Cielo di cenere | 70 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori cenerino-control-2 1a162d32 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ceneraccio` — senza immagine

Forma evoluta · Brace · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Nube di cenere | 40 | Il difensore è addormentato. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori ceneraccio f9cbc632 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `cenerino-utility-2` — senza immagine

Forma evoluta · Brace · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Turbine grigio | 90 | Il difensore è confuso. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori cenerino-utility-2 b4cef31d 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `fornace` — senza immagine

Leggendaria · Brace · rara · costo **6** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Eruzione | 110+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori fornace e54a8cf8 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

## Germoglio

### `muschietto` — senza immagine

Base · Germoglio · comune · costo **2** · PV **70** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Frustata | 30 | — |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto 59454b09 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `muschietto-aggro-1` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 1** · PV **100** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scatto di germoglio | 50+ | Carica: 20 danni in più se questa creatura è entrata in campo o si è evoluta in questo turno. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto-aggro-1 9b45ac35 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `muschietto-aggro-2` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 2** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rovo furioso | 90+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto-aggro-2 956fbf7d 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `muschione` — senza immagine

Forma evoluta · Germoglio · **Control, fase 1** · PV **150** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Abbraccio verde | 30 | Rigenera: togli 30 danni da questa creatura. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori muschione 13d53d61 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `selvarbo` — senza immagine

Forma evoluta · Germoglio · **Control, fase 2** · PV **210** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Selva in cammino | 80 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori selvarbo 349c74b9 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `muschietto-utility-1` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Liana che tira | 30 | Richiamo: prima di colpire scegli tu l'attiva avversaria fra quelle in panchina. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto-utility-1 1b0c7f31 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `muschietto-utility-2` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 2** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Mille fioriture | 90 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto-utility-2 f91e39cd 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `felcina` — senza immagine

Base · Germoglio · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Nube di spore | 10 | Il difensore è avvelenato. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori felcina bd65d2fb 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `felcina-aggro-1` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Foglia lama | 50 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori felcina-aggro-1 a0d0db57 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `felcina-aggro-2` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Fronda tagliente | 110 | Sfondamento: ignora Corazza, Scudo e resistenza. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori felcina-aggro-2 17fd2a25 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `felcina-control-1` — senza immagine

Forma evoluta · Germoglio · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scudo di felce | 30 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori felcina-control-1 6a631fbd 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `felcina-control-2` — senza immagine

Forma evoluta · Germoglio · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rugiada del mattino | 60 | Rigenera: togli 30 danni da questa creatura. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori felcina-control-2 b7ea8f21 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `frondosa` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Spore soporifere | 40 | Il difensore è addormentato. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori frondosa 7a63c2d0 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `felcina-utility-2` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Polline urticante | 90 | Il difensore è avvelenato. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori felcina-utility-2 6eec6d69 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `ghiandino` — senza immagine

Base · Germoglio · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Seme nascosto | 10 | Chiamata: cerca nel tuo mazzo una creatura base e mettila in panchina. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino a29037a9 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ghiandino-aggro-1` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Ghianda rabbiosa | 40+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino-aggro-1 ab6e2fb9 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ghiandino-aggro-2` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Pioggia di ghiande | 100 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino-aggro-2 7f90d376 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `quercione` — senza immagine

Forma evoluta · Germoglio · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Radici profonde | 40 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori quercione 2bb4b675 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ghiandino-control-2` — senza immagine

Forma evoluta · Germoglio · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Linfa di quercia | 60 | Rigenera: togli 30 danni da questa creatura. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori ghiandino-control-2 201aa82e 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ghiandino-utility-1` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 1** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Ritorno al seme | 30 | Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino-utility-1 ca10352d 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `ghiandino-utility-2` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rotola nel sottobosco | 90 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino-utility-2 4c7eef09 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

## Pietra

### `grevo` — senza immagine

Base · Pietra · comune · costo **2** · PV **90** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rotola | 30 | — |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori grevo fe8f266e 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `grevo-aggro-1` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 1** · PV **110** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Testata di granito | 50 | Sfondamento: ignora Corazza, Scudo e resistenza. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori grevo-aggro-1 1a47eaee 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `grevo-aggro-2` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 2** · PV **170** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Frana rabbiosa | 90+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori grevo-aggro-2 596f0b5a 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `grevone` — senza immagine

Forma evoluta · Pietra · **Control, fase 1** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Guscio di roccia | 30 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori grevone 4b733f6a 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `grevo-control-2` — senza immagine

Forma evoluta · Pietra · **Control, fase 2** · PV **230** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Spuntoni di pietra | 70 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori grevo-control-2 2be6edbe 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `grevo-utility-1` — senza immagine

Forma evoluta · Pietra · **Utility, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Erosione | 30 | Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori grevo-utility-1 a63c2425 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `grevo-utility-2` — senza immagine

Forma evoluta · Pietra · **Utility, fase 2** · PV **210** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rotola e ritorna | 90 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori grevo-utility-2 0f8699a0 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `basaltino` — senza immagine

Base · Pietra · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Spallata | 20 | — |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltino 609bd94e 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `basaltino-aggro-1` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Colata improvvisa | 50+ | Carica: 20 danni in più se questa creatura è entrata in campo o si è evoluta in questo turno. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltino-aggro-1 021e339b 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `basaltino-aggro-2` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Eruzione di basalto | 90+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltino-aggro-2 9e49f90d 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `basaltino-control-1` — senza immagine

Forma evoluta · Pietra · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Lastra di basalto | 30 | Peso: nel suo prossimo turno l'avversario paga un mana in più per ogni evoluzione. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori basaltino-control-1 884efeea 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `basaltino-control-2` — senza immagine

Forma evoluta · Pietra · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Colonne esagonali | 60 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori basaltino-control-2 0e6c8912 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `basaltone` — senza immagine

Forma evoluta · Pietra · **Utility, fase 1** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Magnete di lava | 30 | Richiamo: prima di colpire scegli tu l'attiva avversaria fra quelle in panchina. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltone d6b85f31 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `basaltino-utility-2` — senza immagine

Forma evoluta · Pietra · **Utility, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Cuore tiepido | 90 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltino-utility-2 a0f4ca8b 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `ciottolo` — senza immagine

Base · Pietra · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Sassata | 20 | — |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori ciottolo 237d9c53 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `macigno` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rabbia di roccia | 40+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori macigno f6859278 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ciottolo-aggro-2` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Valanga furiosa | 90+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori ciottolo-aggro-2 d19d5cc9 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ciottolo-control-1` — senza immagine

Forma evoluta · Pietra · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Pelle di selce | 30 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori ciottolo-control-1 7cc9fd41 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ciottolo-control-2` — senza immagine

Forma evoluta · Pietra · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scorza di fiume | 60 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori ciottolo-control-2 0c36ec6c 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ciottolo-utility-1` — senza immagine

Forma evoluta · Pietra · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rimbalzo | 40 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori ciottolo-utility-1 98c93250 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `ciottolo-utility-2` — senza immagine

Forma evoluta · Pietra · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Pietre del guado | 90 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori ciottolo-utility-2 6c287134 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

## Tuono

### `scattino` — senza immagine

Base · Tuono · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scossa | 20 | — |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori scattino 7565c3bd 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `saettone` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Lampo a zig-zag | 50+ | Carica: 20 danni in più se questa creatura è entrata in campo o si è evoluta in questo turno. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori saettone 65b421b5 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `scattino-aggro-2` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Saetta che trapassa | 110 | Sfondamento: ignora Corazza, Scudo e resistenza. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori scattino-aggro-2 e50fe715 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `scattino-control-1` — senza immagine

Forma evoluta · Tuono · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scarica che spegne | 30 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori scattino-control-1 36d4f8ef 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `scattino-control-2` — senza immagine

Forma evoluta · Tuono · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Campo statico | 70 | Peso: nel suo prossimo turno l'avversario paga un mana in più per ogni evoluzione. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori scattino-control-2 5fce6d80 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `scattino-utility-1` — senza immagine

Forma evoluta · Tuono · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scossa stordente | 40 | Il difensore è confuso. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori scattino-utility-1 210847ac 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `scattino-utility-2` — senza immagine

Forma evoluta · Tuono · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Fulmine e via | 90 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori scattino-utility-2 feeaeec0 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `volticchio` — senza immagine

Base · Tuono · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scintilla | 10 | Pesca una carta. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori volticchio e5aa7ab9 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `volticchio-aggro-1` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Anello elettrico | 50 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori volticchio-aggro-1 3e7eb597 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `volticchio-aggro-2` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Corto circuito | 90+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori volticchio-aggro-2 ca7aa8f5 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `volticchio-control-1` — senza immagine

Forma evoluta · Tuono · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Assorbi corrente | 30 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori volticchio-control-1 4d271f01 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `volticchio-control-2` — senza immagine

Forma evoluta · Tuono · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Anello ronzante | 70 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori volticchio-control-2 cb456fa8 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `anellampo` — senza immagine

Forma evoluta · Tuono · **Utility, fase 1** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Luce per i viandanti | 40 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori anellampo 73545be3 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `volticchio-utility-2` — senza immagine

Forma evoluta · Tuono · **Utility, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scarica che fruga | 90 | Furto: guarda la mano avversaria e scarta un aiuto. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori volticchio-utility-2 54c88642 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `nembino` — senza immagine

Base · Tuono · comune · costo **2** · PV **70** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Nube carica | 30 | — |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino 161aae9e 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `nembino-aggro-1` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 1** · PV **100** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Grandine | 50 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino-aggro-1 f0258241 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `nembino-aggro-2` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 2** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Diluvio elettrico | 90+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino-aggro-2 1ca6cbf1 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `nembone` — senza immagine

Forma evoluta · Tuono · **Control, fase 1** · PV **150** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Cielo grigio | 30 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori nembone 00cfb82c 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `nembino-control-2` — senza immagine

Forma evoluta · Tuono · **Control, fase 2** · PV **210** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Nuvola di piombo | 60 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori nembino-control-2 b5d437bf 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `nembino-utility-1` — senza immagine

Forma evoluta · Tuono · **Utility, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Pioggia che culla | 40 | Il difensore è addormentato. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino-utility-1 5d7fe77e 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `nembino-utility-2` — senza immagine

Forma evoluta · Tuono · **Utility, fase 2** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Nebbia temporalesca | 90 | Il difensore è confuso. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino-utility-2 10c51879 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `tempestra` — senza immagine

Leggendaria · Tuono · rara · costo **6** · PV **180** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Tempesta perfetta | 120+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori tempestra b2969782 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

## Marea

### `ondina` — senza immagine

Base · Marea · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Spruzzo | 20 | — |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondina 6b4a1502 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ondalta` — senza immagine

Forma evoluta · Marea · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Alta marea | 50+ | Carica: 20 danni in più se questa creatura è entrata in campo o si è evoluta in questo turno. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondalta 4112170c 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `marosone` — senza immagine

Forma evoluta · Marea · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Mareggiata | 90+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori marosone 2220bedb 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ondina-control-1` — senza immagine

Forma evoluta · Marea · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Acqua che ristora | 30 | Rigenera: togli 30 danni da questa creatura. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori ondina-control-1 6c37f818 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ondina-control-2` — senza immagine

Forma evoluta · Marea · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Corrente fredda | 70 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori ondina-control-2 b2392c6e 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `ondina-utility-1` — senza immagine

Forma evoluta · Marea · **Utility, fase 1** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Risacca | 30 | Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondina-utility-1 b648f858 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `ondina-utility-2` — senza immagine

Forma evoluta · Marea · **Utility, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Onda di ritorno | 90 | Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondina-utility-2 caf48173 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `corallina` — senza immagine

Base · Marea · comune · costo **2** · PV **80** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Bolla | 30 | — |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori corallina 26849f1d 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `corallina-aggro-1` — senza immagine

Forma evoluta · Marea · **Aggro, fase 1** · PV **100** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rostro di corallo | 50 | Sfondamento: ignora Corazza, Scudo e resistenza. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori corallina-aggro-1 0887eb4f 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `corallina-aggro-2` — senza immagine

Forma evoluta · Marea · **Aggro, fase 2** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Barriera che morde | 90+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori corallina-aggro-2 90c311c6 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `scogliera` — senza immagine

Forma evoluta · Marea · **Control, fase 1** · PV **150** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Muraglia d'acqua | 30 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori scogliera 7aa8328a 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `corallina-control-2` — senza immagine

Forma evoluta · Marea · **Control, fase 2** · PV **220** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Corallo tagliente | 70 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori corallina-control-2 f496ffeb 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `corallina-utility-1` — senza immagine

Forma evoluta · Marea · **Utility, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Corrente che trascina | 30 | Richiamo: prima di colpire scegli tu l'attiva avversaria fra quelle in panchina. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori corallina-utility-1 f6d9a762 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `corallina-utility-2` — senza immagine

Forma evoluta · Marea · **Utility, fase 2** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Pesciolini amici | 90 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori corallina-utility-2 757c34f0 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `medusella` — senza immagine

Base · Marea · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Puntura | 10 | Il difensore è avvelenato. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusella 0b018403 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `medusella-aggro-1` — senza immagine

Forma evoluta · Marea · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Tentacolo fulmineo | 40+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusella-aggro-1 89211597 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `medusella-aggro-2` — senza immagine

Forma evoluta · Marea · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Pioggia di filamenti | 100 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusella-aggro-2 1f5dcaf7 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `medusella-control-1` — senza immagine

Forma evoluta · Marea · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Pelle urticante | 30 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori medusella-control-1 a8a4d1b4 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `medusella-control-2` — senza immagine

Forma evoluta · Marea · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Abbraccio di tentacoli | 80 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori medusella-control-2 147ce749 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `medusalta` — senza immagine

Forma evoluta · Marea · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Veleno lento | 40 | Il difensore è avvelenato. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusalta c9d606a4 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `medusella-utility-2` — senza immagine

Forma evoluta · Marea · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Abbraccio urticante | 90 | Il difensore è avvelenato. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusella-utility-2 b12d5933 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

## Ombra

### `fosco` — senza immagine

Base · Ombra · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Morso | 20 | — |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori fosco 771bace7 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `foscuro` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 1** · PV **90** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Agguato | 40+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori foscuro 27e1e41e 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `fosco-aggro-2` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 2** · PV **150** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Ombra che trapassa | 110 | Sfondamento: ignora Corazza, Scudo e resistenza. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori fosco-aggro-2 0553e580 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `fosco-control-1` — senza immagine

Forma evoluta · Ombra · **Control, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Ombra pesante | 30 | Peso: nel suo prossimo turno l'avversario paga un mana in più per ogni evoluzione. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori fosco-control-1 d6ccad78 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `fosco-control-2` — senza immagine

Forma evoluta · Ombra · **Control, fase 2** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Ombra che lega | 80 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori fosco-control-2 21f00261 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `fosco-utility-1` — senza immagine

Forma evoluta · Ombra · **Utility, fase 1** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Mano lesta | 40 | Furto: guarda la mano avversaria e scarta un aiuto. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori fosco-utility-1 7f7aebd1 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `fosco-utility-2` — senza immagine

Forma evoluta · Ombra · **Utility, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Incubo | 90 | Il difensore è addormentato. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori fosco-utility-2 912dbb64 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `nebbiolo` — senza immagine

Base · Ombra · comune · costo **1** · PV **50** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Tocco gelido | 10 | Pesca una carta. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori nebbiolo cbf5725c 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `nebbiolo-aggro-1` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 1** · PV **80** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Brina rabbiosa | 40+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori nebbiolo-aggro-1 06ea9615 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `nebbiolo-aggro-2` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Aghi di brina | 100 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori nebbiolo-aggro-2 4b6db8a9 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `nebbiolo-control-1` — senza immagine

Forma evoluta · Ombra · **Control, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Foschia gelida | 30 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori nebbiolo-control-1 7260fcae 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `nebbiolo-control-2` — senza immagine

Forma evoluta · Ombra · **Control, fase 2** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Nebbia fitta | 70 | Peso: nel suo prossimo turno l'avversario paga un mana in più per ogni evoluzione. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori nebbiolo-control-2 0a38ddb4 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `caligine` — senza immagine

Forma evoluta · Ombra · **Utility, fase 1** · PV **110** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Foschia | 40 | Il difensore è confuso. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori caligine 17c1fc40 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `nebbiolo-utility-2` — senza immagine

Forma evoluta · Ombra · **Utility, fase 2** · PV **180** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Sentiero perduto | 90 | Furto: guarda la mano avversaria e scarta un aiuto. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori nebbiolo-utility-2 abe51bc7 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `penombra` — senza immagine

Base · Ombra · comune · costo **2** · PV **70** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Mano d'ombra | 30 | — |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra 0a7846c5 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `penombra-aggro-1` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 1** · PV **100** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Buio improvviso | 40+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-aggro-1 e75cb584 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `penombra-aggro-2` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 2** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Eclissi | 90+ | Colpo di grazia: 40 danni in più se il difensore ha metà dei PV o meno. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-aggro-2 e6fe4e12 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `tenebrone` — senza immagine

Forma evoluta · Ombra · **Control, fase 1** · PV **150** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Notte fonda | 30 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori tenebrone a822aad1 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `penombra-control-2` — senza immagine

Forma evoluta · Ombra · **Control, fase 2** · PV **210** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Catene d'ombra | 80 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori penombra-control-2 a2d5fbe2 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

#### `penombra-utility-1` — senza immagine

Forma evoluta · Ombra · **Utility, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Tempo all'indietro | 30 | Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-utility-1 0bbe4f92 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

#### `penombra-utility-2` — senza immagine

Forma evoluta · Ombra · **Utility, fase 2** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Stelle vicine | 90 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-utility-2 b7d9cbb5 2026-12-08T01:23:33.692Z -->
<sub>valori cambiati il 2026-12-08 alle 02:23</sub>

### `vorago` — senza immagine

Leggendaria · Ombra · rara · costo **6** · PV **200** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Voragine | 100+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori vorago a7f9339c 2026-12-08T00:25:43.005Z -->
<sub>valori cambiati il 2026-12-08 alle 01:25</sub>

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

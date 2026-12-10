# I valori delle carte e delle forme

> Questo file lo riscrive `npm run asset` ogni volta che lo lanci: le modifiche a mano si perdono.

I numeri che il gioco usa davvero: sono quelli da scrivere sulle tue carte (`asset/carte/<id>.png`,
750×1050). Ci sono tutte le 81 forme di creatura, divise per creatura: le 18 basi, ognuna
con sotto le sue forme evolute (6, 3 o 0, secondo il ruolo) e, per le 6 bestie, la forma
risvegliata; poi le 3 leggendarie. In fondo i 20 aiuti. Il nome non c'è perché lo decidi tu, in
`asset/nomi.txt`.

Una **forma evoluta** non ha costo né rarità: sulla carta, al loro posto, vanno la via e la fase.
Quanto costa arrivarci (2 mana dalla base alla fase 1, 4 dalla fase 1 alla fase 2, 6 col salto
dalla base alla fase 2) non si scrive: lo dice il gioco accanto alla carta, nel foglio «Evolvi»
e nell'album.

Una **forma risvegliata** non ha costo, rarità, via né fase: al loro posto il segno del Risveglio.
Ha l'attacco della sua bestia con più danno, più PV, e un'abilità che va in una riga sotto
l'attacco. Anche quanto costa risvegliarsi lo dice il gioco, non la carta.

Gli **attacchi** non hanno un costo: dall'08/12/2026 sono gratis, e accanto all'attacco vanno solo
il nome, il danno e l'effetto. Le carte disegnate prima, col mana dell'attacco, sono da rifare.

Quando un numero cambia perché lo si tara, qui la carta prende il giorno e l'ora del cambio, e
se una sua immagine è stata salvata prima finisce nell'elenco «Da ridisegnare» qui sotto.

Carte con un'immagine: **0** su 41. Forme evolute con un'immagine: **0** su 54. Forme risvegliate con un'immagine: **0** su 6.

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

Forma evoluta · Brace · **Aggro, fase 1** · PV **110** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rogo ardente | 40+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori fiammardo 1140926f 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `fiammagno` — senza immagine

Forma evoluta · Brace · **Aggro, fase 2** · PV **170** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Corona ardente | 90+ | Branco: 10 danni in più per ogni altra tua creatura in campo dello stesso tipo, fino a 30. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori fiammagno 365219a9 2026-12-08T18:08:01.018Z -->
<sub>valori cambiati il 2026-12-08 alle 19:08</sub>

#### `favillo-control-1` — senza immagine

Forma evoluta · Brace · **Control, fase 1** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scorza di brace | 30 | Corazza: fino al tuo prossimo turno questa creatura subisce 30 danni in meno. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori favillo-control-1 28ed1860 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `favillo-control-2` — senza immagine

Forma evoluta · Brace · **Control, fase 2** · PV **230** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Mantello di fiamme | 70 | Contraccolpo: chi attacca questa creatura nel prossimo turno subisce 20 danni. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori favillo-control-2 1640e44a 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `favillo-utility-1` — senza immagine

Forma evoluta · Brace · **Utility, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Fumo negli occhi | 40 | Il difensore è confuso. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori favillo-utility-1 71bc3c95 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `favillo-utility-2` — senza immagine

Forma evoluta · Brace · **Utility, fase 2** · PV **210** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Fiamma che guida | 90 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori favillo-utility-2 f3539589 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

### `tizzone` — senza immagine

Base · Brace · comune · costo **3** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Morso ardente | 40 | — |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzone 705a9682 2026-12-08T15:00:52.826Z -->
<sub>valori cambiati il 2026-12-08 alle 16:00</sub>

#### `tizzone-risveglio` — senza immagine

Forma risvegliata · Brace · **Risveglio, da tizzone** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Morso ardente | 80 | — |

Abilità (una riga sotto l'attacco): **Focolare**. Le tue creature Brace fanno 10 danni in più.

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori tizzone-risveglio 8ebb5864 mai -->
<sub>valori di partenza</sub>

### `cenerino` — senza immagine

Base · Brace · comune · costo **2** · PV **70** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scintille | 20 | Anche 10 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori cenerino f16f4dfe 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `cenerino-aggro-1` — senza immagine

Forma evoluta · Brace · **Aggro, fase 1** · PV **110** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Pioggia di scintille | 70 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori cenerino-aggro-1 befe0222 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `cenerino-control-1` — senza immagine

Forma evoluta · Brace · **Control, fase 1** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Coltre di cenere | 40 | Peso: nel suo prossimo turno l'avversario paga un mana in più per ogni evoluzione. |

Debolezza: Ombra (×2) · Resistenza: Germoglio (−20)

<!-- valori cenerino-control-1 cfa94e27 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `ceneraccio` — senza immagine

Forma evoluta · Brace · **Utility, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Nube di cenere | 60 | Il difensore è addormentato. |

Debolezza: Ombra (×2) · Resistenza: nessuna

<!-- valori ceneraccio e53de53e 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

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

Base · Germoglio · comune · costo **3** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Frustata | 40 | — |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto b069ca07 2026-12-08T15:00:52.826Z -->
<sub>valori cambiati il 2026-12-08 alle 16:00</sub>

#### `muschietto-risveglio` — senza immagine

Forma risvegliata · Germoglio · **Risveglio, da muschietto** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Frustata | 80 | — |

Abilità (una riga sotto l'attacco): **Fotosintesi**. Alla fine del tuo turno ognuna delle tue creature Germoglio recupera 10 PV.

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori muschietto-risveglio 8432b901 mai -->
<sub>valori di partenza</sub>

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
| Foglia lama | 40+ | Branco: 10 danni in più per ogni altra tua creatura in campo dello stesso tipo, fino a 30. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori felcina-aggro-1 62fc178f 2026-12-08T18:08:01.018Z -->
<sub>valori cambiati il 2026-12-08 alle 19:08</sub>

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

Base · Germoglio · comune · costo **2** · PV **80** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Seme nascosto | 20 | Chiamata: cerca nel tuo mazzo una creatura base e mettila in panchina. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino 51a6249d 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `ghiandino-aggro-1` — senza immagine

Forma evoluta · Germoglio · **Aggro, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Ghianda rabbiosa | 60+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino-aggro-1 56c62671 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `quercione` — senza immagine

Forma evoluta · Germoglio · **Control, fase 1** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Radici profonde | 50 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Brace (×2) · Resistenza: Pietra (−20)

<!-- valori quercione 7803fca9 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `ghiandino-utility-1` — senza immagine

Forma evoluta · Germoglio · **Utility, fase 1** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Ritorno al seme | 30 | Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO. |

Debolezza: Brace (×2) · Resistenza: nessuna

<!-- valori ghiandino-utility-1 2cf17159 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

## Pietra

### `grevo` — senza immagine

Base · Pietra · comune · costo **3** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rotola | 40 | — |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori grevo fa1314ea 2026-12-08T15:00:52.826Z -->
<sub>valori cambiati il 2026-12-08 alle 16:00</sub>

#### `grevo-risveglio` — senza immagine

Forma risvegliata · Pietra · **Risveglio, da grevo** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Rotola | 80 | — |

Abilità (una riga sotto l'attacco): **Roccia madre**. Le tue creature Pietra subiscono 10 danni in meno dagli attacchi.

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori grevo-risveglio 732b0247 mai -->
<sub>valori di partenza</sub>

### `basaltino` — senza immagine

Base · Pietra · comune · costo **2** · PV **80** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Spallata | 30 | — |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltino 3d9414ae 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `basaltino-aggro-1` — senza immagine

Forma evoluta · Pietra · **Aggro, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Colata improvvisa | 60+ | Carica: 20 danni in più se questa creatura è entrata in campo o si è evoluta in questo turno. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltino-aggro-1 bdd4b904 2026-12-08T15:00:52.826Z -->
<sub>valori cambiati il 2026-12-08 alle 16:00</sub>

#### `basaltino-control-1` — senza immagine

Forma evoluta · Pietra · **Control, fase 1** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Lastra di basalto | 40 | Peso: nel suo prossimo turno l'avversario paga un mana in più per ogni evoluzione. |

Debolezza: Germoglio (×2) · Resistenza: Tuono (−20)

<!-- valori basaltino-control-1 2e1445e4 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `basaltone` — senza immagine

Forma evoluta · Pietra · **Utility, fase 1** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Magnete di lava | 30 | Richiamo: prima di colpire scegli tu l'attiva avversaria fra quelle in panchina. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori basaltone c9295a95 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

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
| Valanga furiosa | 90+ | Branco: 10 danni in più per ogni altra tua creatura in campo dello stesso tipo, fino a 30. |

Debolezza: Germoglio (×2) · Resistenza: nessuna

<!-- valori ciottolo-aggro-2 9d0862da 2026-12-08T18:08:01.018Z -->
<sub>valori cambiati il 2026-12-08 alle 19:08</sub>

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
| Lampo a zig-zag | 40+ | Carica: 20 danni in più se questa creatura è entrata in campo o si è evoluta in questo turno. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori saettone c22471b4 2026-12-08T15:00:52.826Z -->
<sub>valori cambiati il 2026-12-08 alle 16:00</sub>

#### `scattino-aggro-2` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 2** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Saetta che trapassa | 90+ | Branco: 10 danni in più per ogni altra tua creatura in campo dello stesso tipo, fino a 30. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori scattino-aggro-2 050da7bc 2026-12-08T18:08:01.018Z -->
<sub>valori cambiati il 2026-12-08 alle 19:08</sub>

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

Base · Tuono · comune · costo **2** · PV **80** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Scintilla | 20 | Pesca una carta. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori volticchio ee38e8ed 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `volticchio-aggro-1` — senza immagine

Forma evoluta · Tuono · **Aggro, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Anello elettrico | 70 | Anche 20 danni a una creatura della panchina avversaria, a tua scelta. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori volticchio-aggro-1 2d1caadf 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `volticchio-control-1` — senza immagine

Forma evoluta · Tuono · **Control, fase 1** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Assorbi corrente | 40 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Pietra (×2) · Resistenza: Marea (−20)

<!-- valori volticchio-control-1 bd2c108d 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `anellampo` — senza immagine

Forma evoluta · Tuono · **Utility, fase 1** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Luce per i viandanti | 60 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori anellampo f4723365 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

### `nembino` — senza immagine

Base · Tuono · comune · costo **3** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Nube carica | 40 | — |

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino 62c70292 2026-12-08T15:00:52.826Z -->
<sub>valori cambiati il 2026-12-08 alle 16:00</sub>

#### `nembino-risveglio` — senza immagine

Forma risvegliata · Tuono · **Risveglio, da nembino** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Nube carica | 80 | — |

Abilità (una riga sotto l'attacco): **Piove su di te**. Alla fine di ogni tuo turno l'attiva avversaria prende 10 danni.

Debolezza: Pietra (×2) · Resistenza: nessuna

<!-- valori nembino-risveglio bfef4f3e mai -->
<sub>valori di partenza</sub>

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

Base · Marea · comune · costo **2** · PV **80** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Spruzzo | 30 | — |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondina ac875c88 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `ondalta` — senza immagine

Forma evoluta · Marea · **Aggro, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Alta marea | 60+ | Carica: 20 danni in più se questa creatura è entrata in campo o si è evoluta in questo turno. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondalta 607827a9 2026-12-08T15:00:52.826Z -->
<sub>valori cambiati il 2026-12-08 alle 16:00</sub>

#### `ondina-control-1` — senza immagine

Forma evoluta · Marea · **Control, fase 1** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Acqua che ristora | 40 | Rigenera: togli 30 danni da questa creatura. |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori ondina-control-1 561df1f6 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `ondina-utility-1` — senza immagine

Forma evoluta · Marea · **Utility, fase 1** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Risacca | 30 | Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori ondina-utility-1 e753a4bc 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

### `corallina` — senza immagine

Base · Marea · comune · costo **3** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Bolla | 40 | — |

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori corallina 66641a24 2026-12-08T15:00:52.826Z -->
<sub>valori cambiati il 2026-12-08 alle 16:00</sub>

#### `corallina-risveglio` — senza immagine

Forma risvegliata · Marea · **Risveglio, da corallina** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Bolla | 80 | — |

Abilità (una riga sotto l'attacco): **Pesciolini pulitori**. Le tue creature Marea non prendono condizioni.

Debolezza: Tuono (×2) · Resistenza: Ombra (−20)

<!-- valori corallina-risveglio f8583b2b mai -->
<sub>valori di partenza</sub>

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
| Pioggia di filamenti | 90+ | Branco: 10 danni in più per ogni altra tua creatura in campo dello stesso tipo, fino a 30. |

Debolezza: Tuono (×2) · Resistenza: nessuna

<!-- valori medusella-aggro-2 9c0b7984 2026-12-08T18:08:01.018Z -->
<sub>valori cambiati il 2026-12-08 alle 19:08</sub>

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

Base · Ombra · comune · costo **3** · PV **120** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Morso | 40 | — |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori fosco 5e35238c 2026-12-08T15:00:52.826Z -->
<sub>valori cambiati il 2026-12-08 alle 16:00</sub>

#### `fosco-risveglio` — senza immagine

Forma risvegliata · Ombra · **Risveglio, da fosco** · PV **190** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Morso | 80 | — |

Abilità (una riga sotto l'attacco): **Ombra qualsiasi**. Le tue creature Ombra non hanno debolezza.

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori fosco-risveglio cfb9fced mai -->
<sub>valori di partenza</sub>

### `nebbiolo` — senza immagine

Base · Ombra · comune · costo **2** · PV **70** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Tocco gelido | 20 | Pesca una carta. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori nebbiolo a8c2087a 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `nebbiolo-aggro-1` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 1** · PV **110** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Brina rabbiosa | 60+ | Furia: 30 danni in più se questa creatura ha già danni addosso. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori nebbiolo-aggro-1 5c3f3ec1 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `nebbiolo-control-1` — senza immagine

Forma evoluta · Ombra · **Control, fase 1** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Foschia gelida | 40 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori nebbiolo-control-1 c7bebdca 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `caligine` — senza immagine

Forma evoluta · Ombra · **Utility, fase 1** · PV **130** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Foschia | 60 | Il difensore è confuso. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori caligine e22fb988 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

### `penombra` — senza immagine

Base · Ombra · comune · costo **1** · PV **60** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Mano d'ombra | 20 | — |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra 109e8c5a 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `penombra-aggro-1` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 1** · PV **110** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Buio improvviso | 40+ | Sovraccarico: 40 danni in più, ma nel tuo prossimo turno hai un mana in meno. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-aggro-1 0c8c02f7 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `penombra-aggro-2` — senza immagine

Forma evoluta · Ombra · **Aggro, fase 2** · PV **170** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Eclissi | 90+ | Branco: 10 danni in più per ogni altra tua creatura in campo dello stesso tipo, fino a 30. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-aggro-2 126e77ed 2026-12-08T18:08:01.018Z -->
<sub>valori cambiati il 2026-12-08 alle 19:08</sub>

#### `tenebrone` — senza immagine

Forma evoluta · Ombra · **Control, fase 1** · PV **160** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Notte fonda | 30 | Gelo: l'avversario ha un mana in meno nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori tenebrone 04948ad0 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `penombra-control-2` — senza immagine

Forma evoluta · Ombra · **Control, fase 2** · PV **230** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Catene d'ombra | 80 | Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno. |

Debolezza: Marea (×2) · Resistenza: Brace (−20)

<!-- valori penombra-control-2 5d5edc50 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `penombra-utility-1` — senza immagine

Forma evoluta · Ombra · **Utility, fase 1** · PV **140** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Tempo all'indietro | 30 | Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-utility-1 c6995d7d 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

#### `penombra-utility-2` — senza immagine

Forma evoluta · Ombra · **Utility, fase 2** · PV **210** · ritirata 1

| Attacco | Danno | Effetto |
|---|---|---|
| Stelle vicine | 90 | Studio: pesca finché hai 4 carte in mano. |

Debolezza: Marea (×2) · Resistenza: nessuna

<!-- valori penombra-utility-2 89170040 2026-12-08T13:29:57.416Z -->
<sub>valori cambiati il 2026-12-08 alle 14:29</sub>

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

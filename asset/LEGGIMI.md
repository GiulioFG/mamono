# Gli asset del gioco

> Questo file lo riscrive `npm run asset` ogni volta che lo lanci: le modifiche a mano si perdono.

Le **carte** le disegni tu: ognuna è un'immagine intera (illustrazione, nome, numeri) in
`asset/carte/`. Finché una carta manca si gioca con la **carta provvisoria**: la carta vuota con
sopra i numeri. Tutto il resto (ritratti, mappe, suoni, musiche) ha già una versione **fatta
dal codice**, e questa cartella serve a sostituirla, una voce alla volta.

## Le carte: `asset/carte/`

1. Parti da `asset/modelli/carta-vuota.png`: 750×1050, cioè 5:7, il formato delle carte
   collezionabili (63×88 mm a 300 dpi). `asset/modelli/carta-vuota-guide.png` è la stessa con il
   **margine di sicurezza** a 36 px dal bordo e le zone suggerite. Dentro il margine la carta è
   tua e il gioco non ci copre niente; nella fascia fuori, durante il duello, mette i suoi segni.
   Le zone sono un consiglio: dentro il margine impagini come vuoi. Tutte e due si scaricano
   anche dall'Officina degli asset.
2. Scrivi sulla carta i numeri di `asset/VALORI.md` (costo, PV, attacco, debolezza…): sono quelli
   che il gioco usa davvero. Quando un numero cambia, quel file ti dice quali carte ridisegnare.
3. Salvala come `asset/carte/<id>.png` (va bene anche .webp o .jpg). La **cromatica**, solo per
   le creature, è `asset/carte/<id>-cromatico.png`: finché manca, il gioco ricolora la carta
   normale e ci mette il riflesso.

Anche le **forme evolute** si disegnano così: ogni base ne ha 6, che in tabella stanno subito
dopo di lei (`asset/carte/fiammardo.png`, `asset/carte/favillo-control-1.png`). Una forma non
ha costo né rarità: al loro posto, sulla carta, la via e la fase. Finché manca, si gioca con la
provvisoria col segno della via. La sua cromatica è facoltativa: se manca e la base è
cromatica, il gioco ricolora il disegno della forma.

Nel duello il gioco aggiunge alla tua immagine solo i danni, le condizioni e la luce sulle
carte che puoi pagare, fuori dal margine di sicurezza. Sul campo,
dove lo spazio è poco, si vede la zona dell'illustrazione suggerita dalle guide.

## I nomi: `asset/nomi.txt`

Una riga per carta e una per forma evoluta, che partono vuote: `favillo =`,
`favillo-control-1 =`. Scrivi il nome **dopo** l'uguale e salva: il gioco lo usa nei messaggi
del duello, nell'album e nei mazzi, quindi conviene che sia quello scritto sulla carta. Finché
una riga è vuota il gioco usa l'identificativo; una forma con l'id nuovo (`favillo-control-1`),
accanto al segno della via, mostra invece il nome della sua base, perché via e fase le dice il
segno. Quello **prima** dell'uguale non si tocca: è il nome del file e quello che c'è nei
salvataggi. Meglio nomi fino a 12 lettere.

Le 21 forme che hanno tenuto il nome di prima (`fiammardo`, `tizzonante`…) si scrivono con
quello. Se scrivi `tizzone-aggro-1 =`, la riga vale lo stesso per `tizzonante` e qui sotto te
lo ricordo; se ci sono tutte e due e dicono nomi diversi, vale quella con l'id vero.

Nomi scritti: **0** su 41 carte e **0** su 108 forme evolute.

### Le righe da aggiungere: 96

Queste righe in `nomi.txt` non ci sono ancora. Il gioco non scrive nel tuo file: copiale tu,
dove vuoi (anche tutte in fondo), e scrivi il nome dopo l'uguale quando l'hai deciso. Sono a
gruppi, ogni creatura con le sue forme; quelle che hai già, anche vuote, qui non compaiono.

```text
# ── favillo (Brace) e le sue forme ──
favillo-control-1 =
favillo-control-2 =
favillo-utility-1 =
favillo-utility-2 =

# ── tizzone (Brace) e le sue forme ──
tizzone-aggro-2 =
tizzone-control-1 =
tizzone-control-2 =
tizzone-utility-1 =
tizzone-utility-2 =

# ── cenerino (Brace) e le sue forme ──
cenerino-aggro-1 =
cenerino-aggro-2 =
cenerino-control-1 =
cenerino-control-2 =
cenerino-utility-2 =

# ── muschietto (Germoglio) e le sue forme ──
muschietto-aggro-1 =
muschietto-aggro-2 =
muschietto-utility-1 =
muschietto-utility-2 =

# ── felcina (Germoglio) e le sue forme ──
felcina-aggro-1 =
felcina-aggro-2 =
felcina-control-1 =
felcina-control-2 =
felcina-utility-2 =

# ── ghiandino (Germoglio) e le sue forme ──
ghiandino-aggro-1 =
ghiandino-aggro-2 =
ghiandino-control-2 =
ghiandino-utility-1 =
ghiandino-utility-2 =

# ── grevo (Pietra) e le sue forme ──
grevo-aggro-1 =
grevo-aggro-2 =
grevo-control-2 =
grevo-utility-1 =
grevo-utility-2 =

# ── basaltino (Pietra) e le sue forme ──
basaltino-aggro-1 =
basaltino-aggro-2 =
basaltino-control-1 =
basaltino-control-2 =
basaltino-utility-2 =

# ── ciottolo (Pietra) e le sue forme ──
ciottolo-aggro-2 =
ciottolo-control-1 =
ciottolo-control-2 =
ciottolo-utility-1 =
ciottolo-utility-2 =

# ── scattino (Tuono) e le sue forme ──
scattino-aggro-2 =
scattino-control-1 =
scattino-control-2 =
scattino-utility-1 =
scattino-utility-2 =

# ── volticchio (Tuono) e le sue forme ──
volticchio-aggro-1 =
volticchio-aggro-2 =
volticchio-control-1 =
volticchio-control-2 =
volticchio-utility-2 =

# ── nembino (Tuono) e le sue forme ──
nembino-aggro-1 =
nembino-aggro-2 =
nembino-control-2 =
nembino-utility-1 =
nembino-utility-2 =

# ── ondina (Marea) e le sue forme ──
ondina-control-1 =
ondina-control-2 =
ondina-utility-1 =
ondina-utility-2 =

# ── corallina (Marea) e le sue forme ──
corallina-aggro-1 =
corallina-aggro-2 =
corallina-control-2 =
corallina-utility-1 =
corallina-utility-2 =

# ── medusella (Marea) e le sue forme ──
medusella-aggro-1 =
medusella-aggro-2 =
medusella-control-1 =
medusella-control-2 =
medusella-utility-2 =

# ── fosco (Ombra) e le sue forme ──
fosco-aggro-2 =
fosco-control-1 =
fosco-control-2 =
fosco-utility-1 =
fosco-utility-2 =

# ── nebbiolo (Ombra) e le sue forme ──
nebbiolo-aggro-1 =
nebbiolo-aggro-2 =
nebbiolo-control-1 =
nebbiolo-control-2 =
nebbiolo-utility-2 =

# ── penombra (Ombra) e le sue forme ──
penombra-aggro-1 =
penombra-aggro-2 =
penombra-control-2 =
penombra-utility-1 =
penombra-utility-2 =

# ── Aiuti ──
lente =
ancora =
amuleto =
fionda =
scudo =
seme =
tamburo =
zaino =
nebbia =
```

## La cromatica

- Ogni creatura che esce da una busta ha il **0,3%** di essere cromatica.
  Dopo 99 buste di fila senza cromatiche, la successiva ne ha una di sicuro.
- Nell'album, sulle creature di cui hai la cromatica, scegli quale versione usare: nei mazzi e
  nei duelli la carta si vede così. Gli aiuti non hanno la cromatica.

## Come si sostituisce il resto

1. Cerca la voce nelle tabelle qui sotto, per esempio `ritratti/rocco`.
2. Salva il tuo file **con quel nome**, dentro **quella cartella**: `asset/ritratti/rocco.png`.
   L'estensione puoi sceglierla fra quelle ammesse per la cartella.
3. Se il gioco è aperto con `npm run dev`, si ricarica da solo e il tuo file è già lì.
4. Lancia `npm run asset`: controlla i nomi (ti dice se un file non verrà usato, e come
   rinominarlo) e aggiorna le spunte qui sotto.

Per **tornare** alla versione del codice basta cancellare il file.

Per **provare** un file prima di copiarlo: nel gioco, dal titolo, apri **Officina degli
asset**, scegli la voce e «Prova un file». Vale finché non chiudi la pagina. Dall'Officina puoi
anche **scaricare il modello** di una voce (la carta vuota, un ritratto, una mappa) e
ridisegnarci sopra.

### Le regole dei nomi

- Nome ed estensione **in minuscolo**, esattamente come in tabella (`favillo.png`, non `Favillo.PNG`).
- Un livello solo: `asset/<cartella>/<file>`. Le sottocartelle non vengono lette.
- Due file per la stessa voce (`favillo.png` e `favillo.webp`)? Il gioco ne usa uno: quello
  con l'estensione che viene prima nell'elenco della cartella. `npm run asset` ti dice quale.

### Immagini e suoni presi da internet

- **CC0 / pubblico dominio**: si usano e basta.
- **CC-BY** e simili: si possono usare, ma vanno **citati**. Annota autore, fonte e licenza in
  `asset/CREDITI.md` (lo script lo crea vuoto se manca, e non lo tocca più).
- Un'immagine gratuita non rende gratuito il **personaggio** che raffigura: niente creature,
  personaggi o loghi di altri giochi, anche se il disegno lo è.

## A che punto sei: 0 su 348

| Cartella | Sostituiti |
|---|---|
| Carte (`carte/`) | 0 / 278 |
| Ritratti (`ritratti/`) | 0 / 23 |
| Mappe delle regioni (`regioni/`) | 0 / 4 |
| Interfaccia (`interfaccia/`) | 0 / 13 |
| Effetti sonori (`suoni/`) | 0 / 20 |
| Musica (`musica/`) | 0 / 9 |
| Carattere (`font/`) | 0 / 1 |

## Tutte le voci

### Carte — `asset/carte/`

Ogni carta è un'immagine intera disegnata da te: illustrazione, nome, costo, PV, attacco. Il gioco la mostra così com'è e ci aggiunge sopra solo quello che cambia nel duello (danni, condizioni, la luce sulle carte che puoi pagare). Finché manca, si gioca con la carta provvisoria: la carta vuota coi numeri. «<id>-cromatico» è la versione cromatica (solo creature): se manca, il gioco ricolora la carta normale e ci mette il riflesso.

- **Misura:** 750×1050 (5:7, 63×88 mm a 300 dpi)
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** Parti da asset/modelli/carta-vuota.png, o da quella con le guide: testi e numeri dentro il margine di sicurezza (36 px dal bordo), dove il gioco non copre niente; la fascia fuori è dove mette i suoi segni durante il duello. I numeri giusti sono in asset/VALORI.md. Sul campo del duello si vede solo la zona dell'illustrazione suggerita dalle guide. PNG o WebP; il JPG va bene ma perde gli angoli trasparenti.

| File | Cosa | Stato |
|---|---|---|
| `carte/favillo.png` | favillo — brace, base | · provvisoria |
| `carte/favillo-cromatico.png` | favillo — cromatica | · provvisoria |
| `carte/fiammardo.png` | fiammardo — Aggro 1, da favillo | · provvisoria |
| `carte/fiammardo-cromatico.png` | fiammardo — cromatica | · provvisoria |
| `carte/fiammagno.png` | fiammagno — Aggro 2, da favillo | · provvisoria |
| `carte/fiammagno-cromatico.png` | fiammagno — cromatica | · provvisoria |
| `carte/favillo-control-1.png` | favillo-control-1 — Control 1, da favillo | · provvisoria |
| `carte/favillo-control-1-cromatico.png` | favillo-control-1 — cromatica | · provvisoria |
| `carte/favillo-control-2.png` | favillo-control-2 — Control 2, da favillo | · provvisoria |
| `carte/favillo-control-2-cromatico.png` | favillo-control-2 — cromatica | · provvisoria |
| `carte/favillo-utility-1.png` | favillo-utility-1 — Utility 1, da favillo | · provvisoria |
| `carte/favillo-utility-1-cromatico.png` | favillo-utility-1 — cromatica | · provvisoria |
| `carte/favillo-utility-2.png` | favillo-utility-2 — Utility 2, da favillo | · provvisoria |
| `carte/favillo-utility-2-cromatico.png` | favillo-utility-2 — cromatica | · provvisoria |
| `carte/tizzone.png` | tizzone — brace, base | · provvisoria |
| `carte/tizzone-cromatico.png` | tizzone — cromatica | · provvisoria |
| `carte/tizzonante.png` | tizzonante — Aggro 1, da tizzone | · provvisoria |
| `carte/tizzonante-cromatico.png` | tizzonante — cromatica | · provvisoria |
| `carte/tizzone-aggro-2.png` | tizzone-aggro-2 — Aggro 2, da tizzone | · provvisoria |
| `carte/tizzone-aggro-2-cromatico.png` | tizzone-aggro-2 — cromatica | · provvisoria |
| `carte/tizzone-control-1.png` | tizzone-control-1 — Control 1, da tizzone | · provvisoria |
| `carte/tizzone-control-1-cromatico.png` | tizzone-control-1 — cromatica | · provvisoria |
| `carte/tizzone-control-2.png` | tizzone-control-2 — Control 2, da tizzone | · provvisoria |
| `carte/tizzone-control-2-cromatico.png` | tizzone-control-2 — cromatica | · provvisoria |
| `carte/tizzone-utility-1.png` | tizzone-utility-1 — Utility 1, da tizzone | · provvisoria |
| `carte/tizzone-utility-1-cromatico.png` | tizzone-utility-1 — cromatica | · provvisoria |
| `carte/tizzone-utility-2.png` | tizzone-utility-2 — Utility 2, da tizzone | · provvisoria |
| `carte/tizzone-utility-2-cromatico.png` | tizzone-utility-2 — cromatica | · provvisoria |
| `carte/cenerino.png` | cenerino — brace, base | · provvisoria |
| `carte/cenerino-cromatico.png` | cenerino — cromatica | · provvisoria |
| `carte/cenerino-aggro-1.png` | cenerino-aggro-1 — Aggro 1, da cenerino | · provvisoria |
| `carte/cenerino-aggro-1-cromatico.png` | cenerino-aggro-1 — cromatica | · provvisoria |
| `carte/cenerino-aggro-2.png` | cenerino-aggro-2 — Aggro 2, da cenerino | · provvisoria |
| `carte/cenerino-aggro-2-cromatico.png` | cenerino-aggro-2 — cromatica | · provvisoria |
| `carte/cenerino-control-1.png` | cenerino-control-1 — Control 1, da cenerino | · provvisoria |
| `carte/cenerino-control-1-cromatico.png` | cenerino-control-1 — cromatica | · provvisoria |
| `carte/cenerino-control-2.png` | cenerino-control-2 — Control 2, da cenerino | · provvisoria |
| `carte/cenerino-control-2-cromatico.png` | cenerino-control-2 — cromatica | · provvisoria |
| `carte/ceneraccio.png` | ceneraccio — Utility 1, da cenerino | · provvisoria |
| `carte/ceneraccio-cromatico.png` | ceneraccio — cromatica | · provvisoria |
| `carte/cenerino-utility-2.png` | cenerino-utility-2 — Utility 2, da cenerino | · provvisoria |
| `carte/cenerino-utility-2-cromatico.png` | cenerino-utility-2 — cromatica | · provvisoria |
| `carte/muschietto.png` | muschietto — germoglio, base | · provvisoria |
| `carte/muschietto-cromatico.png` | muschietto — cromatica | · provvisoria |
| `carte/muschietto-aggro-1.png` | muschietto-aggro-1 — Aggro 1, da muschietto | · provvisoria |
| `carte/muschietto-aggro-1-cromatico.png` | muschietto-aggro-1 — cromatica | · provvisoria |
| `carte/muschietto-aggro-2.png` | muschietto-aggro-2 — Aggro 2, da muschietto | · provvisoria |
| `carte/muschietto-aggro-2-cromatico.png` | muschietto-aggro-2 — cromatica | · provvisoria |
| `carte/muschione.png` | muschione — Control 1, da muschietto | · provvisoria |
| `carte/muschione-cromatico.png` | muschione — cromatica | · provvisoria |
| `carte/selvarbo.png` | selvarbo — Control 2, da muschietto | · provvisoria |
| `carte/selvarbo-cromatico.png` | selvarbo — cromatica | · provvisoria |
| `carte/muschietto-utility-1.png` | muschietto-utility-1 — Utility 1, da muschietto | · provvisoria |
| `carte/muschietto-utility-1-cromatico.png` | muschietto-utility-1 — cromatica | · provvisoria |
| `carte/muschietto-utility-2.png` | muschietto-utility-2 — Utility 2, da muschietto | · provvisoria |
| `carte/muschietto-utility-2-cromatico.png` | muschietto-utility-2 — cromatica | · provvisoria |
| `carte/felcina.png` | felcina — germoglio, base | · provvisoria |
| `carte/felcina-cromatico.png` | felcina — cromatica | · provvisoria |
| `carte/felcina-aggro-1.png` | felcina-aggro-1 — Aggro 1, da felcina | · provvisoria |
| `carte/felcina-aggro-1-cromatico.png` | felcina-aggro-1 — cromatica | · provvisoria |
| `carte/felcina-aggro-2.png` | felcina-aggro-2 — Aggro 2, da felcina | · provvisoria |
| `carte/felcina-aggro-2-cromatico.png` | felcina-aggro-2 — cromatica | · provvisoria |
| `carte/felcina-control-1.png` | felcina-control-1 — Control 1, da felcina | · provvisoria |
| `carte/felcina-control-1-cromatico.png` | felcina-control-1 — cromatica | · provvisoria |
| `carte/felcina-control-2.png` | felcina-control-2 — Control 2, da felcina | · provvisoria |
| `carte/felcina-control-2-cromatico.png` | felcina-control-2 — cromatica | · provvisoria |
| `carte/frondosa.png` | frondosa — Utility 1, da felcina | · provvisoria |
| `carte/frondosa-cromatico.png` | frondosa — cromatica | · provvisoria |
| `carte/felcina-utility-2.png` | felcina-utility-2 — Utility 2, da felcina | · provvisoria |
| `carte/felcina-utility-2-cromatico.png` | felcina-utility-2 — cromatica | · provvisoria |
| `carte/ghiandino.png` | ghiandino — germoglio, base | · provvisoria |
| `carte/ghiandino-cromatico.png` | ghiandino — cromatica | · provvisoria |
| `carte/ghiandino-aggro-1.png` | ghiandino-aggro-1 — Aggro 1, da ghiandino | · provvisoria |
| `carte/ghiandino-aggro-1-cromatico.png` | ghiandino-aggro-1 — cromatica | · provvisoria |
| `carte/ghiandino-aggro-2.png` | ghiandino-aggro-2 — Aggro 2, da ghiandino | · provvisoria |
| `carte/ghiandino-aggro-2-cromatico.png` | ghiandino-aggro-2 — cromatica | · provvisoria |
| `carte/quercione.png` | quercione — Control 1, da ghiandino | · provvisoria |
| `carte/quercione-cromatico.png` | quercione — cromatica | · provvisoria |
| `carte/ghiandino-control-2.png` | ghiandino-control-2 — Control 2, da ghiandino | · provvisoria |
| `carte/ghiandino-control-2-cromatico.png` | ghiandino-control-2 — cromatica | · provvisoria |
| `carte/ghiandino-utility-1.png` | ghiandino-utility-1 — Utility 1, da ghiandino | · provvisoria |
| `carte/ghiandino-utility-1-cromatico.png` | ghiandino-utility-1 — cromatica | · provvisoria |
| `carte/ghiandino-utility-2.png` | ghiandino-utility-2 — Utility 2, da ghiandino | · provvisoria |
| `carte/ghiandino-utility-2-cromatico.png` | ghiandino-utility-2 — cromatica | · provvisoria |
| `carte/grevo.png` | grevo — pietra, base | · provvisoria |
| `carte/grevo-cromatico.png` | grevo — cromatica | · provvisoria |
| `carte/grevo-aggro-1.png` | grevo-aggro-1 — Aggro 1, da grevo | · provvisoria |
| `carte/grevo-aggro-1-cromatico.png` | grevo-aggro-1 — cromatica | · provvisoria |
| `carte/grevo-aggro-2.png` | grevo-aggro-2 — Aggro 2, da grevo | · provvisoria |
| `carte/grevo-aggro-2-cromatico.png` | grevo-aggro-2 — cromatica | · provvisoria |
| `carte/grevone.png` | grevone — Control 1, da grevo | · provvisoria |
| `carte/grevone-cromatico.png` | grevone — cromatica | · provvisoria |
| `carte/grevo-control-2.png` | grevo-control-2 — Control 2, da grevo | · provvisoria |
| `carte/grevo-control-2-cromatico.png` | grevo-control-2 — cromatica | · provvisoria |
| `carte/grevo-utility-1.png` | grevo-utility-1 — Utility 1, da grevo | · provvisoria |
| `carte/grevo-utility-1-cromatico.png` | grevo-utility-1 — cromatica | · provvisoria |
| `carte/grevo-utility-2.png` | grevo-utility-2 — Utility 2, da grevo | · provvisoria |
| `carte/grevo-utility-2-cromatico.png` | grevo-utility-2 — cromatica | · provvisoria |
| `carte/basaltino.png` | basaltino — pietra, base | · provvisoria |
| `carte/basaltino-cromatico.png` | basaltino — cromatica | · provvisoria |
| `carte/basaltino-aggro-1.png` | basaltino-aggro-1 — Aggro 1, da basaltino | · provvisoria |
| `carte/basaltino-aggro-1-cromatico.png` | basaltino-aggro-1 — cromatica | · provvisoria |
| `carte/basaltino-aggro-2.png` | basaltino-aggro-2 — Aggro 2, da basaltino | · provvisoria |
| `carte/basaltino-aggro-2-cromatico.png` | basaltino-aggro-2 — cromatica | · provvisoria |
| `carte/basaltino-control-1.png` | basaltino-control-1 — Control 1, da basaltino | · provvisoria |
| `carte/basaltino-control-1-cromatico.png` | basaltino-control-1 — cromatica | · provvisoria |
| `carte/basaltino-control-2.png` | basaltino-control-2 — Control 2, da basaltino | · provvisoria |
| `carte/basaltino-control-2-cromatico.png` | basaltino-control-2 — cromatica | · provvisoria |
| `carte/basaltone.png` | basaltone — Utility 1, da basaltino | · provvisoria |
| `carte/basaltone-cromatico.png` | basaltone — cromatica | · provvisoria |
| `carte/basaltino-utility-2.png` | basaltino-utility-2 — Utility 2, da basaltino | · provvisoria |
| `carte/basaltino-utility-2-cromatico.png` | basaltino-utility-2 — cromatica | · provvisoria |
| `carte/ciottolo.png` | ciottolo — pietra, base | · provvisoria |
| `carte/ciottolo-cromatico.png` | ciottolo — cromatica | · provvisoria |
| `carte/macigno.png` | macigno — Aggro 1, da ciottolo | · provvisoria |
| `carte/macigno-cromatico.png` | macigno — cromatica | · provvisoria |
| `carte/ciottolo-aggro-2.png` | ciottolo-aggro-2 — Aggro 2, da ciottolo | · provvisoria |
| `carte/ciottolo-aggro-2-cromatico.png` | ciottolo-aggro-2 — cromatica | · provvisoria |
| `carte/ciottolo-control-1.png` | ciottolo-control-1 — Control 1, da ciottolo | · provvisoria |
| `carte/ciottolo-control-1-cromatico.png` | ciottolo-control-1 — cromatica | · provvisoria |
| `carte/ciottolo-control-2.png` | ciottolo-control-2 — Control 2, da ciottolo | · provvisoria |
| `carte/ciottolo-control-2-cromatico.png` | ciottolo-control-2 — cromatica | · provvisoria |
| `carte/ciottolo-utility-1.png` | ciottolo-utility-1 — Utility 1, da ciottolo | · provvisoria |
| `carte/ciottolo-utility-1-cromatico.png` | ciottolo-utility-1 — cromatica | · provvisoria |
| `carte/ciottolo-utility-2.png` | ciottolo-utility-2 — Utility 2, da ciottolo | · provvisoria |
| `carte/ciottolo-utility-2-cromatico.png` | ciottolo-utility-2 — cromatica | · provvisoria |
| `carte/scattino.png` | scattino — tuono, base | · provvisoria |
| `carte/scattino-cromatico.png` | scattino — cromatica | · provvisoria |
| `carte/saettone.png` | saettone — Aggro 1, da scattino | · provvisoria |
| `carte/saettone-cromatico.png` | saettone — cromatica | · provvisoria |
| `carte/scattino-aggro-2.png` | scattino-aggro-2 — Aggro 2, da scattino | · provvisoria |
| `carte/scattino-aggro-2-cromatico.png` | scattino-aggro-2 — cromatica | · provvisoria |
| `carte/scattino-control-1.png` | scattino-control-1 — Control 1, da scattino | · provvisoria |
| `carte/scattino-control-1-cromatico.png` | scattino-control-1 — cromatica | · provvisoria |
| `carte/scattino-control-2.png` | scattino-control-2 — Control 2, da scattino | · provvisoria |
| `carte/scattino-control-2-cromatico.png` | scattino-control-2 — cromatica | · provvisoria |
| `carte/scattino-utility-1.png` | scattino-utility-1 — Utility 1, da scattino | · provvisoria |
| `carte/scattino-utility-1-cromatico.png` | scattino-utility-1 — cromatica | · provvisoria |
| `carte/scattino-utility-2.png` | scattino-utility-2 — Utility 2, da scattino | · provvisoria |
| `carte/scattino-utility-2-cromatico.png` | scattino-utility-2 — cromatica | · provvisoria |
| `carte/volticchio.png` | volticchio — tuono, base | · provvisoria |
| `carte/volticchio-cromatico.png` | volticchio — cromatica | · provvisoria |
| `carte/volticchio-aggro-1.png` | volticchio-aggro-1 — Aggro 1, da volticchio | · provvisoria |
| `carte/volticchio-aggro-1-cromatico.png` | volticchio-aggro-1 — cromatica | · provvisoria |
| `carte/volticchio-aggro-2.png` | volticchio-aggro-2 — Aggro 2, da volticchio | · provvisoria |
| `carte/volticchio-aggro-2-cromatico.png` | volticchio-aggro-2 — cromatica | · provvisoria |
| `carte/volticchio-control-1.png` | volticchio-control-1 — Control 1, da volticchio | · provvisoria |
| `carte/volticchio-control-1-cromatico.png` | volticchio-control-1 — cromatica | · provvisoria |
| `carte/volticchio-control-2.png` | volticchio-control-2 — Control 2, da volticchio | · provvisoria |
| `carte/volticchio-control-2-cromatico.png` | volticchio-control-2 — cromatica | · provvisoria |
| `carte/anellampo.png` | anellampo — Utility 1, da volticchio | · provvisoria |
| `carte/anellampo-cromatico.png` | anellampo — cromatica | · provvisoria |
| `carte/volticchio-utility-2.png` | volticchio-utility-2 — Utility 2, da volticchio | · provvisoria |
| `carte/volticchio-utility-2-cromatico.png` | volticchio-utility-2 — cromatica | · provvisoria |
| `carte/nembino.png` | nembino — tuono, base | · provvisoria |
| `carte/nembino-cromatico.png` | nembino — cromatica | · provvisoria |
| `carte/nembino-aggro-1.png` | nembino-aggro-1 — Aggro 1, da nembino | · provvisoria |
| `carte/nembino-aggro-1-cromatico.png` | nembino-aggro-1 — cromatica | · provvisoria |
| `carte/nembino-aggro-2.png` | nembino-aggro-2 — Aggro 2, da nembino | · provvisoria |
| `carte/nembino-aggro-2-cromatico.png` | nembino-aggro-2 — cromatica | · provvisoria |
| `carte/nembone.png` | nembone — Control 1, da nembino | · provvisoria |
| `carte/nembone-cromatico.png` | nembone — cromatica | · provvisoria |
| `carte/nembino-control-2.png` | nembino-control-2 — Control 2, da nembino | · provvisoria |
| `carte/nembino-control-2-cromatico.png` | nembino-control-2 — cromatica | · provvisoria |
| `carte/nembino-utility-1.png` | nembino-utility-1 — Utility 1, da nembino | · provvisoria |
| `carte/nembino-utility-1-cromatico.png` | nembino-utility-1 — cromatica | · provvisoria |
| `carte/nembino-utility-2.png` | nembino-utility-2 — Utility 2, da nembino | · provvisoria |
| `carte/nembino-utility-2-cromatico.png` | nembino-utility-2 — cromatica | · provvisoria |
| `carte/ondina.png` | ondina — marea, base | · provvisoria |
| `carte/ondina-cromatico.png` | ondina — cromatica | · provvisoria |
| `carte/ondalta.png` | ondalta — Aggro 1, da ondina | · provvisoria |
| `carte/ondalta-cromatico.png` | ondalta — cromatica | · provvisoria |
| `carte/marosone.png` | marosone — Aggro 2, da ondina | · provvisoria |
| `carte/marosone-cromatico.png` | marosone — cromatica | · provvisoria |
| `carte/ondina-control-1.png` | ondina-control-1 — Control 1, da ondina | · provvisoria |
| `carte/ondina-control-1-cromatico.png` | ondina-control-1 — cromatica | · provvisoria |
| `carte/ondina-control-2.png` | ondina-control-2 — Control 2, da ondina | · provvisoria |
| `carte/ondina-control-2-cromatico.png` | ondina-control-2 — cromatica | · provvisoria |
| `carte/ondina-utility-1.png` | ondina-utility-1 — Utility 1, da ondina | · provvisoria |
| `carte/ondina-utility-1-cromatico.png` | ondina-utility-1 — cromatica | · provvisoria |
| `carte/ondina-utility-2.png` | ondina-utility-2 — Utility 2, da ondina | · provvisoria |
| `carte/ondina-utility-2-cromatico.png` | ondina-utility-2 — cromatica | · provvisoria |
| `carte/corallina.png` | corallina — marea, base | · provvisoria |
| `carte/corallina-cromatico.png` | corallina — cromatica | · provvisoria |
| `carte/corallina-aggro-1.png` | corallina-aggro-1 — Aggro 1, da corallina | · provvisoria |
| `carte/corallina-aggro-1-cromatico.png` | corallina-aggro-1 — cromatica | · provvisoria |
| `carte/corallina-aggro-2.png` | corallina-aggro-2 — Aggro 2, da corallina | · provvisoria |
| `carte/corallina-aggro-2-cromatico.png` | corallina-aggro-2 — cromatica | · provvisoria |
| `carte/scogliera.png` | scogliera — Control 1, da corallina | · provvisoria |
| `carte/scogliera-cromatico.png` | scogliera — cromatica | · provvisoria |
| `carte/corallina-control-2.png` | corallina-control-2 — Control 2, da corallina | · provvisoria |
| `carte/corallina-control-2-cromatico.png` | corallina-control-2 — cromatica | · provvisoria |
| `carte/corallina-utility-1.png` | corallina-utility-1 — Utility 1, da corallina | · provvisoria |
| `carte/corallina-utility-1-cromatico.png` | corallina-utility-1 — cromatica | · provvisoria |
| `carte/corallina-utility-2.png` | corallina-utility-2 — Utility 2, da corallina | · provvisoria |
| `carte/corallina-utility-2-cromatico.png` | corallina-utility-2 — cromatica | · provvisoria |
| `carte/medusella.png` | medusella — marea, base | · provvisoria |
| `carte/medusella-cromatico.png` | medusella — cromatica | · provvisoria |
| `carte/medusella-aggro-1.png` | medusella-aggro-1 — Aggro 1, da medusella | · provvisoria |
| `carte/medusella-aggro-1-cromatico.png` | medusella-aggro-1 — cromatica | · provvisoria |
| `carte/medusella-aggro-2.png` | medusella-aggro-2 — Aggro 2, da medusella | · provvisoria |
| `carte/medusella-aggro-2-cromatico.png` | medusella-aggro-2 — cromatica | · provvisoria |
| `carte/medusella-control-1.png` | medusella-control-1 — Control 1, da medusella | · provvisoria |
| `carte/medusella-control-1-cromatico.png` | medusella-control-1 — cromatica | · provvisoria |
| `carte/medusella-control-2.png` | medusella-control-2 — Control 2, da medusella | · provvisoria |
| `carte/medusella-control-2-cromatico.png` | medusella-control-2 — cromatica | · provvisoria |
| `carte/medusalta.png` | medusalta — Utility 1, da medusella | · provvisoria |
| `carte/medusalta-cromatico.png` | medusalta — cromatica | · provvisoria |
| `carte/medusella-utility-2.png` | medusella-utility-2 — Utility 2, da medusella | · provvisoria |
| `carte/medusella-utility-2-cromatico.png` | medusella-utility-2 — cromatica | · provvisoria |
| `carte/fosco.png` | fosco — ombra, base | · provvisoria |
| `carte/fosco-cromatico.png` | fosco — cromatica | · provvisoria |
| `carte/foscuro.png` | foscuro — Aggro 1, da fosco | · provvisoria |
| `carte/foscuro-cromatico.png` | foscuro — cromatica | · provvisoria |
| `carte/fosco-aggro-2.png` | fosco-aggro-2 — Aggro 2, da fosco | · provvisoria |
| `carte/fosco-aggro-2-cromatico.png` | fosco-aggro-2 — cromatica | · provvisoria |
| `carte/fosco-control-1.png` | fosco-control-1 — Control 1, da fosco | · provvisoria |
| `carte/fosco-control-1-cromatico.png` | fosco-control-1 — cromatica | · provvisoria |
| `carte/fosco-control-2.png` | fosco-control-2 — Control 2, da fosco | · provvisoria |
| `carte/fosco-control-2-cromatico.png` | fosco-control-2 — cromatica | · provvisoria |
| `carte/fosco-utility-1.png` | fosco-utility-1 — Utility 1, da fosco | · provvisoria |
| `carte/fosco-utility-1-cromatico.png` | fosco-utility-1 — cromatica | · provvisoria |
| `carte/fosco-utility-2.png` | fosco-utility-2 — Utility 2, da fosco | · provvisoria |
| `carte/fosco-utility-2-cromatico.png` | fosco-utility-2 — cromatica | · provvisoria |
| `carte/nebbiolo.png` | nebbiolo — ombra, base | · provvisoria |
| `carte/nebbiolo-cromatico.png` | nebbiolo — cromatica | · provvisoria |
| `carte/nebbiolo-aggro-1.png` | nebbiolo-aggro-1 — Aggro 1, da nebbiolo | · provvisoria |
| `carte/nebbiolo-aggro-1-cromatico.png` | nebbiolo-aggro-1 — cromatica | · provvisoria |
| `carte/nebbiolo-aggro-2.png` | nebbiolo-aggro-2 — Aggro 2, da nebbiolo | · provvisoria |
| `carte/nebbiolo-aggro-2-cromatico.png` | nebbiolo-aggro-2 — cromatica | · provvisoria |
| `carte/nebbiolo-control-1.png` | nebbiolo-control-1 — Control 1, da nebbiolo | · provvisoria |
| `carte/nebbiolo-control-1-cromatico.png` | nebbiolo-control-1 — cromatica | · provvisoria |
| `carte/nebbiolo-control-2.png` | nebbiolo-control-2 — Control 2, da nebbiolo | · provvisoria |
| `carte/nebbiolo-control-2-cromatico.png` | nebbiolo-control-2 — cromatica | · provvisoria |
| `carte/caligine.png` | caligine — Utility 1, da nebbiolo | · provvisoria |
| `carte/caligine-cromatico.png` | caligine — cromatica | · provvisoria |
| `carte/nebbiolo-utility-2.png` | nebbiolo-utility-2 — Utility 2, da nebbiolo | · provvisoria |
| `carte/nebbiolo-utility-2-cromatico.png` | nebbiolo-utility-2 — cromatica | · provvisoria |
| `carte/penombra.png` | penombra — ombra, base | · provvisoria |
| `carte/penombra-cromatico.png` | penombra — cromatica | · provvisoria |
| `carte/penombra-aggro-1.png` | penombra-aggro-1 — Aggro 1, da penombra | · provvisoria |
| `carte/penombra-aggro-1-cromatico.png` | penombra-aggro-1 — cromatica | · provvisoria |
| `carte/penombra-aggro-2.png` | penombra-aggro-2 — Aggro 2, da penombra | · provvisoria |
| `carte/penombra-aggro-2-cromatico.png` | penombra-aggro-2 — cromatica | · provvisoria |
| `carte/tenebrone.png` | tenebrone — Control 1, da penombra | · provvisoria |
| `carte/tenebrone-cromatico.png` | tenebrone — cromatica | · provvisoria |
| `carte/penombra-control-2.png` | penombra-control-2 — Control 2, da penombra | · provvisoria |
| `carte/penombra-control-2-cromatico.png` | penombra-control-2 — cromatica | · provvisoria |
| `carte/penombra-utility-1.png` | penombra-utility-1 — Utility 1, da penombra | · provvisoria |
| `carte/penombra-utility-1-cromatico.png` | penombra-utility-1 — cromatica | · provvisoria |
| `carte/penombra-utility-2.png` | penombra-utility-2 — Utility 2, da penombra | · provvisoria |
| `carte/penombra-utility-2-cromatico.png` | penombra-utility-2 — cromatica | · provvisoria |
| `carte/vorago.png` | vorago — ombra, leggendaria | · provvisoria |
| `carte/vorago-cromatico.png` | vorago — cromatica | · provvisoria |
| `carte/fornace.png` | fornace — brace, leggendaria | · provvisoria |
| `carte/fornace-cromatico.png` | fornace — cromatica | · provvisoria |
| `carte/tempestra.png` | tempestra — tuono, leggendaria | · provvisoria |
| `carte/tempestra-cromatico.png` | tempestra — cromatica | · provvisoria |
| `carte/taccuino.png` | taccuino — aiuto | · provvisoria |
| `carte/bussola.png` | bussola — aiuto | · provvisoria |
| `carte/fischietto.png` | fischietto — aiuto | · provvisoria |
| `carte/erbe.png` | erbe — aiuto | · provvisoria |
| `carte/borraccia.png` | borraccia — aiuto | · provvisoria |
| `carte/rete.png` | rete — aiuto | · provvisoria |
| `carte/lente.png` | lente — aiuto | · provvisoria |
| `carte/ancora.png` | ancora — aiuto | · provvisoria |
| `carte/amuleto.png` | amuleto — aiuto | · provvisoria |
| `carte/fionda.png` | fionda — aiuto | · provvisoria |
| `carte/ricordo.png` | ricordo — aiuto | · provvisoria |
| `carte/sabbia.png` | sabbia — aiuto | · provvisoria |
| `carte/vento-nuovo.png` | vento-nuovo — aiuto | · provvisoria |
| `carte/scudo.png` | scudo — aiuto | · provvisoria |
| `carte/seme.png` | seme — aiuto | · provvisoria |
| `carte/tamburo.png` | tamburo — aiuto | · provvisoria |
| `carte/zaino.png` | zaino — aiuto | · provvisoria |
| `carte/nebbia.png` | nebbia — aiuto | · provvisoria |
| `carte/fonte.png` | fonte — aiuto | · provvisoria |
| `carte/esca.png` | esca — aiuto | · provvisoria |

### Ritratti — `asset/ritratti/`

Il volto degli sfidanti nelle schede delle palestre e nella presentazione dei duelli (il tuo, «giocatore», solo nella presentazione). Senza ritratto il gioco disegna un mezzo busto a pixel.

- **Misura:** 128×128, quadrata
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** Mezzo busto, sfondo trasparente o pieno.

| File | Cosa | Stato |
|---|---|---|
| `ritratti/giocatore.png` | Tu | · dal codice |
| `ritratti/nico.png` | Nico | · dal codice |
| `ritratti/rocco.png` | Rocco | · dal codice |
| `ritratti/lia.png` | Lia | · dal codice |
| `ritratti/brunilde.png` | Brunilde | · dal codice |
| `ritratti/gemma.png` | Gemma | · dal codice |
| `ritratti/ugo.png` | Ugo | · dal codice |
| `ritratti/silvano.png` | Silvano | · dal codice |
| `ritratti/dante.png` | Dante | · dal codice |
| `ritratti/olga.png` | Olga | · dal codice |
| `ritratti/ardesio.png` | Ardesio | · dal codice |
| `ritratti/zeno.png` | Zeno | · dal codice |
| `ritratti/vera.png` | Vera | · dal codice |
| `ritratti/folco.png` | Folco | · dal codice |
| `ritratti/nadia.png` | Nadia | · dal codice |
| `ritratti/remo.png` | Remo | · dal codice |
| `ritratti/marina.png` | Marina | · dal codice |
| `ritratti/ettore.png` | Ettore | · dal codice |
| `ritratti/nives.png` | Nives | · dal codice |
| `ritratti/corvina.png` | Corvina | · dal codice |
| `ritratti/aurelio.png` | Aurelio | · dal codice |
| `ritratti/selene.png` | Selene | · dal codice |
| `ritratti/gaspare.png` | Gaspare | · dal codice |

### Mappe delle regioni — `asset/regioni/`

Lo sfondo di ogni regione, con sopra i pulsanti delle palestre e del campione. Senza mappa il gioco mette il mare e un'isola col colore di ogni palestra.

- **Misura:** 1200×900 (4:3)
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** I pulsanti stanno sempre negli stessi punti: le due palestre in basso a sinistra e a destra, il campione in alto al centro (dall'Officina scarichi il modello con i punti segnati). Lascia lì qualcosa di riconoscibile, un'isola o un edificio.

| File | Cosa | Stato |
|---|---|---|
| `regioni/ardenti.png` | Isole Ardenti | · dal codice |
| `regioni/verdi.png` | Isole Verdi | · dal codice |
| `regioni/scure.png` | Isole Scure | · dal codice |
| `regioni/faro.png` | Il Faro | · dal codice |

### Interfaccia — `asset/interfaccia/`

Logo, retro delle carte, buste, sigilli, sfondi.

- **Misura:** vedi la tabella
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** Il retro delle carte e le buste in verticale (5:7); i sigilli quadrati; gli sfondi 16:9 o più grandi.

| File | Cosa | Misura | Stato |
|---|---|---|---|
| `interfaccia/titolo.png` | Logo del titolo | 480×160 (logo, sfondo trasparente) | · dal codice |
| `interfaccia/sfondo-titolo.png` | Sfondo della schermata iniziale | 1280×720 o più | · dal codice |
| `interfaccia/sfondo-duello.png` | Sfondo del tavolo da duello | 1280×720 o più | · dal codice |
| `interfaccia/dorso.png` | Retro delle carte | 250×350 (5:7) | · dal codice |
| `interfaccia/busta-sorgente.png` | Busta Sorgente | 250×350 (5:7) | · dal codice |
| `interfaccia/busta-abisso.png` | Busta Abisso | 250×350 (5:7) | · dal codice |
| `interfaccia/busta-corona.png` | Busta Corona | 250×350 (5:7) | · dal codice |
| `interfaccia/sigillo-brace.png` | Sigillo Brace | 256×256 (nella consegna si vede grande) | · dal codice |
| `interfaccia/sigillo-germoglio.png` | Sigillo Germoglio | 256×256 (nella consegna si vede grande) | · dal codice |
| `interfaccia/sigillo-pietra.png` | Sigillo Pietra | 256×256 (nella consegna si vede grande) | · dal codice |
| `interfaccia/sigillo-tuono.png` | Sigillo Tuono | 256×256 (nella consegna si vede grande) | · dal codice |
| `interfaccia/sigillo-marea.png` | Sigillo Marea | 256×256 (nella consegna si vede grande) | · dal codice |
| `interfaccia/sigillo-ombra.png` | Sigillo Ombra | 256×256 (nella consegna si vede grande) | · dal codice |

### Effetti sonori — `asset/suoni/`

I suoni brevi: menu, carte, colpi, monete…

- **Misura:** meno di un secondo (la vittoria qualcosa di più)
- **Formati:** .wav .mp3 .ogg .m4a
- **Consiglio:** WAV o OGG partono senza ritardo; MP3 va bene ma alcuni browser aggiungono un attimo di silenzio all'inizio.

| File | Cosa | Stato |
|---|---|---|
| `suoni/cursore.wav` | Il cursore si sposta in un menu | · dal codice |
| `suoni/conferma.wav` | Scelta confermata (tasto A) | · dal codice |
| `suoni/annulla.wav` | Indietro (tasto B) | · dal codice |
| `suoni/pesca.wav` | Peschi una carta | · dal codice |
| `suoni/carta.wav` | Giochi una carta sul tavolo | · dal codice |
| `suoni/energia.wav` | Il mana si ricarica o cresce | · dal codice |
| `suoni/evoluzione.wav` | Una creatura si evolve | · dal codice |
| `suoni/attacco.wav` | Una creatura attacca | · dal codice |
| `suoni/colpo.wav` | Un colpo arriva a segno | · dal codice |
| `suoni/colpo-forte.wav` | Un colpo sul punto debole | · dal codice |
| `suoni/ko.wav` | Una creatura va KO | · dal codice |
| `suoni/moneta.wav` | Lancio della moneta | · dal codice |
| `suoni/premio.wav` | Dopo un KO si prende un premio | · dal codice |
| `suoni/condizione.wav` | Veleno, sonno, paralisi o confusione | · dal codice |
| `suoni/cura.wav` | Una creatura recupera PV | · dal codice |
| `suoni/vittoria.wav` | Hai vinto il duello | · dal codice |
| `suoni/sconfitta.wav` | Hai perso il duello | · dal codice |
| `suoni/busta.wav` | Si apre una busta | · dal codice |
| `suoni/carta-rara.wav` | Esce una carta rara | · dal codice |
| `suoni/sigillo.wav` | Ricevi un sigillo | · dal codice |

### Musica — `asset/musica/`

I brani di sottofondo, che ripartono da capo quando finiscono (tranne vittoria e sconfitta, che suonano una volta).

- **Misura:** 1–3 minuti, pensati per ripetersi
- **Formati:** .mp3 .ogg .m4a .wav
- **Consiglio:** MP3 o OGG. Se il brano ha un'introduzione, il gioco la ripete comunque: meglio un brano che chiude dove riparte.

| File | Cosa | Stato |
|---|---|---|
| `musica/titolo.mp3` | Schermata iniziale | · dal codice |
| `musica/mondo.mp3` | La scelta della regione | · dal codice |
| `musica/circolo.mp3` | Una regione, fra le palestre | · dal codice |
| `musica/faro.mp3` | Il Faro | · dal codice |
| `musica/duello.mp3` | Duello con un membro di una palestra | · dal codice |
| `musica/duello-maestro.mp3` | Duello con un maestro, un campione o Nico | · dal codice |
| `musica/vittoria.mp3` | Dopo una vittoria (breve, non ripete) | · dal codice |
| `musica/sconfitta.mp3` | Dopo una sconfitta (breve, non ripete) | · dal codice |
| `musica/finale.mp3` | I titoli di coda | · dal codice |

### Carattere — `asset/font/`

«testo» è il carattere di tutto il gioco (un font pixel ci sta benissimo).

- **Misura:** —
- **Formati:** .woff2 .woff .ttf .otf
- **Consiglio:** WOFF2 è il più leggero. Controlla che abbia le lettere accentate (à è é ì ò ù).

| File | Cosa | Stato |
|---|---|---|
| `font/testo.woff2` | Carattere del testo | · dal codice |

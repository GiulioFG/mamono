# Gli asset del gioco

> Questo file lo riscrive `npm run asset` ogni volta che lo lanci: le modifiche a mano si perdono.

Tutto quello che vedi e senti nel gioco ha già una versione **fatta dal codice**: le creature
disegnate, la pixel art del mondo, i suoni sintetizzati, le musiche a 8 bit. Questa cartella
serve a **sostituirla**, una voce alla volta, con file tuoi. Quello che non sostituisci resta
com'è: puoi cambiare una creatura sola e lasciare tutto il resto.

## Come si sostituisce una cosa

1. Cerca la voce nelle tabelle qui sotto, per esempio `creature/favillo`.
2. Salva il tuo file **con quel nome**, dentro **quella cartella**: `asset/creature/favillo.png`.
   L'estensione puoi sceglierla fra quelle ammesse per la cartella.
3. Se il gioco è aperto con `npm run dev`, si ricarica da solo e la tua immagine è già lì.
4. Lancia `npm run asset`: controlla i nomi (ti dice se un file non verrà usato, e come
   rinominarlo) e aggiorna le spunte qui sotto.

Per **tornare** alla versione del codice basta cancellare il file.

Per **provare** un'immagine prima di copiarla: nel gioco, dal titolo, apri **Officina degli
asset**, scegli la voce e «Prova un file». Vale finché non chiudi la pagina. Dall'Officina puoi
anche **scaricare il modello** di uno sprite o di una tessera, per ridisegnarci sopra.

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

## I nomi delle creature: `asset/nomi.txt`

Una riga per creatura: `favillo = Favillo`. Cambia il nome **dopo** l'uguale e salva: il gioco
lo usa dappertutto (carte, album, duelli, Spedizione). Quello **prima** dell'uguale non si
tocca: è il nome del file dell'immagine (`asset/creature/favillo.png`) e quello che c'è nei
salvataggi. Meglio nomi fino a 12 lettere: più lunghi, sulle carte piccole si vedono tagliati.
Per tornare al nome di prima basta cancellare la riga.

Nomi cambiati: **0**.

## Gli aspetti speciali: `asset/aspetti.txt` e `asset/aspetti/`

Nelle buste ogni creatura può uscire, raramente, con un **aspetto speciale**: un tema (per
esempio Notturno) oppure **cromatica**, o tutte e due insieme. Le regole non cambiano: nell'album
scegli con quale aspetto mostrare ogni creatura, e tutte le sue copie (mazzi e duelli) si
vestono così.

- Per ogni creatura che esce da una busta: tema **4%**, cromatica **0,3%**.
  Dopo 100 buste di fila senza cromatiche, la successiva ne ha una di sicuro.
- I temi stanno in `asset/aspetti.txt`, uno per riga: `notturno = Notturno`. Una riga nuova
  aggiunge un tema a tutte le creature; `favillo/estate = Estate` lo aggiunge solo a Favillo.
  Cancellando una riga il tema sparisce: chi l'aveva trovato lo ritrova se la riga torna.
- Le immagini vanno in `asset/aspetti/`: `favillo-notturno.png` (il Notturno),
  `favillo-cromatico.png` (la cromatica), `favillo-notturno-cromatico.png` (tutte e due).
  Finché un'immagine manca, il gioco ricolora quella normale con un filtro.

Temi in uso: **Notturno** (`notturno`), **Cristallo** (`cristallo`), **Antico** (`antico`).

## Bordi e impaginazione delle carte: `asset/cornici/` e `asset/carte.css`

Due modi, che si possono usare insieme:

- **Cornici disegnate**: un'immagine 5:7 col centro trasparente in `asset/cornici/`, stesa
  sopra la carta (l'elenco è più sotto, e l'Officina ha un modello da scaricare). `carta.png`
  vale per tutte; le altre solo per alcune carte, e vince la più precisa: cromatica, poi rara,
  poi quella del tipo, degli aiuti o delle energie.
- **Regole CSS** in `asset/carte.css` (lo crea `npm run asset`, tutto commentato, e poi è tuo):
  colori, spessore del bordo, angoli, forma del riquadro dell'illustrazione e, se conosci un
  po' di CSS, l'impaginazione intera. Un errore lì dentro non rompe il gioco: il browser salta
  la regola sbagliata. Le manopole principali:

| Manopola | Cosa cambia |
|---|---|
| `--w` | larghezza della carta grande (tutto il resto scala con lei) |
| `--carta-bordo` | il bordo esterno |
| `--carta-bordo-rara` | il bordo delle rare |
| `--carta-bordo-cromatica` | il bordo delle cromatiche |
| `--carta-spessore` | quanto è spesso il bordo (allargalo se la tua cornice è più spessa) |
| `--carta-angoli` | quanto sono tondi gli angoli fuori |
| `--carta-angoli-dentro` | quanto sono tondi gli angoli dentro |
| `--carta-fondo` | il fondo delle creature e delle energie (var(--tipo) è il colore del tipo) |
| `--carta-fondo-aiuto` | il fondo degli aiuti |
| `--carta-testo` | il colore delle scritte |
| `--carta-arte-proporzioni` | forma del riquadro dell'illustrazione (1 / 1 = quadrato) |
| `--carta-arte-bordo` | il bordo del riquadro dell'illustrazione |
| `--carta-arte-angoli` | gli angoli del riquadro dell'illustrazione |
| `--carta-arte-fondo` | lo sfondo dietro la creatura |
| `--carta-ombra` | l'ombra sotto la carta |

## A che punto sei: 0 su 518

| Cartella | Sostituiti |
|---|---|
| Creature (`creature/`) | 0 / 42 |
| Aspetti speciali delle creature (`aspetti/`) | 0 / 294 |
| Aiuti (`aiuti/`) | 0 / 11 |
| Simboli delle energie (`energie/`) | 0 / 7 |
| Cornici delle carte (`cornici/`) | 0 / 11 |
| Personaggi (sprite) (`personaggi/`) | 0 / 32 |
| Ritratti (`ritratti/`) | 0 / 32 |
| Tessere del mondo (tile) (`tile/`) | 0 / 33 |
| Mappa dell'arcipelago (`mondo/`) | 0 / 9 |
| Interfaccia (`interfaccia/`) | 0 / 13 |
| Effetti sonori (`suoni/`) | 0 / 23 |
| Musica (`musica/`) | 0 / 10 |
| Carattere (`font/`) | 0 / 1 |

## Tutte le voci

### Creature — `asset/creature/`

L'illustrazione di ogni creatura: sulle carte, nell'album, sul tavolo del duello.

- **Misura:** 256×256, quadrata
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** Sfondo trasparente (PNG o WebP): dietro il gioco mette il colore del tipo. La creatura al centro, con un po' di margine.

| File | Cosa | Stato |
|---|---|---|
| `creature/favillo.png` | Favillo | · dal codice |
| `creature/fiammardo.png` | Fiammardo | · dal codice |
| `creature/fiammagno.png` | Fiammagno | · dal codice |
| `creature/tizzone.png` | Tizzone | · dal codice |
| `creature/tizzonante.png` | Tizzonante | · dal codice |
| `creature/cenerino.png` | Cenerino | · dal codice |
| `creature/ceneraccio.png` | Ceneraccio | · dal codice |
| `creature/muschietto.png` | Muschietto | · dal codice |
| `creature/muschione.png` | Muschione | · dal codice |
| `creature/selvarbo.png` | Selvarbo | · dal codice |
| `creature/felcina.png` | Felcina | · dal codice |
| `creature/frondosa.png` | Frondosa | · dal codice |
| `creature/ghiandino.png` | Ghiandino | · dal codice |
| `creature/quercione.png` | Quercione | · dal codice |
| `creature/grevo.png` | Grevo | · dal codice |
| `creature/grevone.png` | Grevone | · dal codice |
| `creature/basaltino.png` | Basaltino | · dal codice |
| `creature/basaltone.png` | Basaltone | · dal codice |
| `creature/ciottolo.png` | Ciottolo | · dal codice |
| `creature/macigno.png` | Macigno | · dal codice |
| `creature/scattino.png` | Scattino | · dal codice |
| `creature/saettone.png` | Saettone | · dal codice |
| `creature/volticchio.png` | Volticchio | · dal codice |
| `creature/anellampo.png` | Anellampo | · dal codice |
| `creature/nembino.png` | Nembino | · dal codice |
| `creature/nembone.png` | Nembone | · dal codice |
| `creature/ondina.png` | Ondina | · dal codice |
| `creature/ondalta.png` | Ondalta | · dal codice |
| `creature/marosone.png` | Marosone | · dal codice |
| `creature/corallina.png` | Corallina | · dal codice |
| `creature/scogliera.png` | Scogliera | · dal codice |
| `creature/medusella.png` | Medusella | · dal codice |
| `creature/medusalta.png` | Medusalta | · dal codice |
| `creature/fosco.png` | Fosco | · dal codice |
| `creature/foscuro.png` | Foscuro | · dal codice |
| `creature/nebbiolo.png` | Nebbiolo | · dal codice |
| `creature/caligine.png` | Caligine | · dal codice |
| `creature/penombra.png` | Penombra | · dal codice |
| `creature/tenebrone.png` | Tenebrone | · dal codice |
| `creature/vorago.png` | Vorago | · dal codice |
| `creature/fornace.png` | Fornace | · dal codice |
| `creature/tempestra.png` | Tempestra | · dal codice |

### Aspetti speciali delle creature — `asset/aspetti/`

Gli aspetti alternativi (un tema: Notturno, Cristallo, Antico… quelli di asset/aspetti.txt) e i cromatici, che si trovano raramente nelle buste. Finché manca il file, il gioco ricolora l'illustrazione normale.

- **Misura:** 256×256, quadrata
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** Stesse regole delle creature. «favillo-cromatico» è il Favillo cromatico; «favillo-notturno» il Notturno; «favillo-notturno-cromatico» il Notturno cromatico (se manca, il gioco ricolora il Notturno).

| File | Cosa | Stato |
|---|---|---|
| `aspetti/favillo-cromatico.png` | Favillo · Cromatico | · dal codice |
| `aspetti/favillo-notturno.png` | Favillo · Notturno | · dal codice |
| `aspetti/favillo-notturno-cromatico.png` | Favillo · Notturno cromatico | · dal codice |
| `aspetti/favillo-cristallo.png` | Favillo · Cristallo | · dal codice |
| `aspetti/favillo-cristallo-cromatico.png` | Favillo · Cristallo cromatico | · dal codice |
| `aspetti/favillo-antico.png` | Favillo · Antico | · dal codice |
| `aspetti/favillo-antico-cromatico.png` | Favillo · Antico cromatico | · dal codice |
| `aspetti/fiammardo-cromatico.png` | Fiammardo · Cromatico | · dal codice |
| `aspetti/fiammardo-notturno.png` | Fiammardo · Notturno | · dal codice |
| `aspetti/fiammardo-notturno-cromatico.png` | Fiammardo · Notturno cromatico | · dal codice |
| `aspetti/fiammardo-cristallo.png` | Fiammardo · Cristallo | · dal codice |
| `aspetti/fiammardo-cristallo-cromatico.png` | Fiammardo · Cristallo cromatico | · dal codice |
| `aspetti/fiammardo-antico.png` | Fiammardo · Antico | · dal codice |
| `aspetti/fiammardo-antico-cromatico.png` | Fiammardo · Antico cromatico | · dal codice |
| `aspetti/fiammagno-cromatico.png` | Fiammagno · Cromatico | · dal codice |
| `aspetti/fiammagno-notturno.png` | Fiammagno · Notturno | · dal codice |
| `aspetti/fiammagno-notturno-cromatico.png` | Fiammagno · Notturno cromatico | · dal codice |
| `aspetti/fiammagno-cristallo.png` | Fiammagno · Cristallo | · dal codice |
| `aspetti/fiammagno-cristallo-cromatico.png` | Fiammagno · Cristallo cromatico | · dal codice |
| `aspetti/fiammagno-antico.png` | Fiammagno · Antico | · dal codice |
| `aspetti/fiammagno-antico-cromatico.png` | Fiammagno · Antico cromatico | · dal codice |
| `aspetti/tizzone-cromatico.png` | Tizzone · Cromatico | · dal codice |
| `aspetti/tizzone-notturno.png` | Tizzone · Notturno | · dal codice |
| `aspetti/tizzone-notturno-cromatico.png` | Tizzone · Notturno cromatico | · dal codice |
| `aspetti/tizzone-cristallo.png` | Tizzone · Cristallo | · dal codice |
| `aspetti/tizzone-cristallo-cromatico.png` | Tizzone · Cristallo cromatico | · dal codice |
| `aspetti/tizzone-antico.png` | Tizzone · Antico | · dal codice |
| `aspetti/tizzone-antico-cromatico.png` | Tizzone · Antico cromatico | · dal codice |
| `aspetti/tizzonante-cromatico.png` | Tizzonante · Cromatico | · dal codice |
| `aspetti/tizzonante-notturno.png` | Tizzonante · Notturno | · dal codice |
| `aspetti/tizzonante-notturno-cromatico.png` | Tizzonante · Notturno cromatico | · dal codice |
| `aspetti/tizzonante-cristallo.png` | Tizzonante · Cristallo | · dal codice |
| `aspetti/tizzonante-cristallo-cromatico.png` | Tizzonante · Cristallo cromatico | · dal codice |
| `aspetti/tizzonante-antico.png` | Tizzonante · Antico | · dal codice |
| `aspetti/tizzonante-antico-cromatico.png` | Tizzonante · Antico cromatico | · dal codice |
| `aspetti/cenerino-cromatico.png` | Cenerino · Cromatico | · dal codice |
| `aspetti/cenerino-notturno.png` | Cenerino · Notturno | · dal codice |
| `aspetti/cenerino-notturno-cromatico.png` | Cenerino · Notturno cromatico | · dal codice |
| `aspetti/cenerino-cristallo.png` | Cenerino · Cristallo | · dal codice |
| `aspetti/cenerino-cristallo-cromatico.png` | Cenerino · Cristallo cromatico | · dal codice |
| `aspetti/cenerino-antico.png` | Cenerino · Antico | · dal codice |
| `aspetti/cenerino-antico-cromatico.png` | Cenerino · Antico cromatico | · dal codice |
| `aspetti/ceneraccio-cromatico.png` | Ceneraccio · Cromatico | · dal codice |
| `aspetti/ceneraccio-notturno.png` | Ceneraccio · Notturno | · dal codice |
| `aspetti/ceneraccio-notturno-cromatico.png` | Ceneraccio · Notturno cromatico | · dal codice |
| `aspetti/ceneraccio-cristallo.png` | Ceneraccio · Cristallo | · dal codice |
| `aspetti/ceneraccio-cristallo-cromatico.png` | Ceneraccio · Cristallo cromatico | · dal codice |
| `aspetti/ceneraccio-antico.png` | Ceneraccio · Antico | · dal codice |
| `aspetti/ceneraccio-antico-cromatico.png` | Ceneraccio · Antico cromatico | · dal codice |
| `aspetti/muschietto-cromatico.png` | Muschietto · Cromatico | · dal codice |
| `aspetti/muschietto-notturno.png` | Muschietto · Notturno | · dal codice |
| `aspetti/muschietto-notturno-cromatico.png` | Muschietto · Notturno cromatico | · dal codice |
| `aspetti/muschietto-cristallo.png` | Muschietto · Cristallo | · dal codice |
| `aspetti/muschietto-cristallo-cromatico.png` | Muschietto · Cristallo cromatico | · dal codice |
| `aspetti/muschietto-antico.png` | Muschietto · Antico | · dal codice |
| `aspetti/muschietto-antico-cromatico.png` | Muschietto · Antico cromatico | · dal codice |
| `aspetti/muschione-cromatico.png` | Muschione · Cromatico | · dal codice |
| `aspetti/muschione-notturno.png` | Muschione · Notturno | · dal codice |
| `aspetti/muschione-notturno-cromatico.png` | Muschione · Notturno cromatico | · dal codice |
| `aspetti/muschione-cristallo.png` | Muschione · Cristallo | · dal codice |
| `aspetti/muschione-cristallo-cromatico.png` | Muschione · Cristallo cromatico | · dal codice |
| `aspetti/muschione-antico.png` | Muschione · Antico | · dal codice |
| `aspetti/muschione-antico-cromatico.png` | Muschione · Antico cromatico | · dal codice |
| `aspetti/selvarbo-cromatico.png` | Selvarbo · Cromatico | · dal codice |
| `aspetti/selvarbo-notturno.png` | Selvarbo · Notturno | · dal codice |
| `aspetti/selvarbo-notturno-cromatico.png` | Selvarbo · Notturno cromatico | · dal codice |
| `aspetti/selvarbo-cristallo.png` | Selvarbo · Cristallo | · dal codice |
| `aspetti/selvarbo-cristallo-cromatico.png` | Selvarbo · Cristallo cromatico | · dal codice |
| `aspetti/selvarbo-antico.png` | Selvarbo · Antico | · dal codice |
| `aspetti/selvarbo-antico-cromatico.png` | Selvarbo · Antico cromatico | · dal codice |
| `aspetti/felcina-cromatico.png` | Felcina · Cromatico | · dal codice |
| `aspetti/felcina-notturno.png` | Felcina · Notturno | · dal codice |
| `aspetti/felcina-notturno-cromatico.png` | Felcina · Notturno cromatico | · dal codice |
| `aspetti/felcina-cristallo.png` | Felcina · Cristallo | · dal codice |
| `aspetti/felcina-cristallo-cromatico.png` | Felcina · Cristallo cromatico | · dal codice |
| `aspetti/felcina-antico.png` | Felcina · Antico | · dal codice |
| `aspetti/felcina-antico-cromatico.png` | Felcina · Antico cromatico | · dal codice |
| `aspetti/frondosa-cromatico.png` | Frondosa · Cromatico | · dal codice |
| `aspetti/frondosa-notturno.png` | Frondosa · Notturno | · dal codice |
| `aspetti/frondosa-notturno-cromatico.png` | Frondosa · Notturno cromatico | · dal codice |
| `aspetti/frondosa-cristallo.png` | Frondosa · Cristallo | · dal codice |
| `aspetti/frondosa-cristallo-cromatico.png` | Frondosa · Cristallo cromatico | · dal codice |
| `aspetti/frondosa-antico.png` | Frondosa · Antico | · dal codice |
| `aspetti/frondosa-antico-cromatico.png` | Frondosa · Antico cromatico | · dal codice |
| `aspetti/ghiandino-cromatico.png` | Ghiandino · Cromatico | · dal codice |
| `aspetti/ghiandino-notturno.png` | Ghiandino · Notturno | · dal codice |
| `aspetti/ghiandino-notturno-cromatico.png` | Ghiandino · Notturno cromatico | · dal codice |
| `aspetti/ghiandino-cristallo.png` | Ghiandino · Cristallo | · dal codice |
| `aspetti/ghiandino-cristallo-cromatico.png` | Ghiandino · Cristallo cromatico | · dal codice |
| `aspetti/ghiandino-antico.png` | Ghiandino · Antico | · dal codice |
| `aspetti/ghiandino-antico-cromatico.png` | Ghiandino · Antico cromatico | · dal codice |
| `aspetti/quercione-cromatico.png` | Quercione · Cromatico | · dal codice |
| `aspetti/quercione-notturno.png` | Quercione · Notturno | · dal codice |
| `aspetti/quercione-notturno-cromatico.png` | Quercione · Notturno cromatico | · dal codice |
| `aspetti/quercione-cristallo.png` | Quercione · Cristallo | · dal codice |
| `aspetti/quercione-cristallo-cromatico.png` | Quercione · Cristallo cromatico | · dal codice |
| `aspetti/quercione-antico.png` | Quercione · Antico | · dal codice |
| `aspetti/quercione-antico-cromatico.png` | Quercione · Antico cromatico | · dal codice |
| `aspetti/grevo-cromatico.png` | Grevo · Cromatico | · dal codice |
| `aspetti/grevo-notturno.png` | Grevo · Notturno | · dal codice |
| `aspetti/grevo-notturno-cromatico.png` | Grevo · Notturno cromatico | · dal codice |
| `aspetti/grevo-cristallo.png` | Grevo · Cristallo | · dal codice |
| `aspetti/grevo-cristallo-cromatico.png` | Grevo · Cristallo cromatico | · dal codice |
| `aspetti/grevo-antico.png` | Grevo · Antico | · dal codice |
| `aspetti/grevo-antico-cromatico.png` | Grevo · Antico cromatico | · dal codice |
| `aspetti/grevone-cromatico.png` | Grevone · Cromatico | · dal codice |
| `aspetti/grevone-notturno.png` | Grevone · Notturno | · dal codice |
| `aspetti/grevone-notturno-cromatico.png` | Grevone · Notturno cromatico | · dal codice |
| `aspetti/grevone-cristallo.png` | Grevone · Cristallo | · dal codice |
| `aspetti/grevone-cristallo-cromatico.png` | Grevone · Cristallo cromatico | · dal codice |
| `aspetti/grevone-antico.png` | Grevone · Antico | · dal codice |
| `aspetti/grevone-antico-cromatico.png` | Grevone · Antico cromatico | · dal codice |
| `aspetti/basaltino-cromatico.png` | Basaltino · Cromatico | · dal codice |
| `aspetti/basaltino-notturno.png` | Basaltino · Notturno | · dal codice |
| `aspetti/basaltino-notturno-cromatico.png` | Basaltino · Notturno cromatico | · dal codice |
| `aspetti/basaltino-cristallo.png` | Basaltino · Cristallo | · dal codice |
| `aspetti/basaltino-cristallo-cromatico.png` | Basaltino · Cristallo cromatico | · dal codice |
| `aspetti/basaltino-antico.png` | Basaltino · Antico | · dal codice |
| `aspetti/basaltino-antico-cromatico.png` | Basaltino · Antico cromatico | · dal codice |
| `aspetti/basaltone-cromatico.png` | Basaltone · Cromatico | · dal codice |
| `aspetti/basaltone-notturno.png` | Basaltone · Notturno | · dal codice |
| `aspetti/basaltone-notturno-cromatico.png` | Basaltone · Notturno cromatico | · dal codice |
| `aspetti/basaltone-cristallo.png` | Basaltone · Cristallo | · dal codice |
| `aspetti/basaltone-cristallo-cromatico.png` | Basaltone · Cristallo cromatico | · dal codice |
| `aspetti/basaltone-antico.png` | Basaltone · Antico | · dal codice |
| `aspetti/basaltone-antico-cromatico.png` | Basaltone · Antico cromatico | · dal codice |
| `aspetti/ciottolo-cromatico.png` | Ciottolo · Cromatico | · dal codice |
| `aspetti/ciottolo-notturno.png` | Ciottolo · Notturno | · dal codice |
| `aspetti/ciottolo-notturno-cromatico.png` | Ciottolo · Notturno cromatico | · dal codice |
| `aspetti/ciottolo-cristallo.png` | Ciottolo · Cristallo | · dal codice |
| `aspetti/ciottolo-cristallo-cromatico.png` | Ciottolo · Cristallo cromatico | · dal codice |
| `aspetti/ciottolo-antico.png` | Ciottolo · Antico | · dal codice |
| `aspetti/ciottolo-antico-cromatico.png` | Ciottolo · Antico cromatico | · dal codice |
| `aspetti/macigno-cromatico.png` | Macigno · Cromatico | · dal codice |
| `aspetti/macigno-notturno.png` | Macigno · Notturno | · dal codice |
| `aspetti/macigno-notturno-cromatico.png` | Macigno · Notturno cromatico | · dal codice |
| `aspetti/macigno-cristallo.png` | Macigno · Cristallo | · dal codice |
| `aspetti/macigno-cristallo-cromatico.png` | Macigno · Cristallo cromatico | · dal codice |
| `aspetti/macigno-antico.png` | Macigno · Antico | · dal codice |
| `aspetti/macigno-antico-cromatico.png` | Macigno · Antico cromatico | · dal codice |
| `aspetti/scattino-cromatico.png` | Scattino · Cromatico | · dal codice |
| `aspetti/scattino-notturno.png` | Scattino · Notturno | · dal codice |
| `aspetti/scattino-notturno-cromatico.png` | Scattino · Notturno cromatico | · dal codice |
| `aspetti/scattino-cristallo.png` | Scattino · Cristallo | · dal codice |
| `aspetti/scattino-cristallo-cromatico.png` | Scattino · Cristallo cromatico | · dal codice |
| `aspetti/scattino-antico.png` | Scattino · Antico | · dal codice |
| `aspetti/scattino-antico-cromatico.png` | Scattino · Antico cromatico | · dal codice |
| `aspetti/saettone-cromatico.png` | Saettone · Cromatico | · dal codice |
| `aspetti/saettone-notturno.png` | Saettone · Notturno | · dal codice |
| `aspetti/saettone-notturno-cromatico.png` | Saettone · Notturno cromatico | · dal codice |
| `aspetti/saettone-cristallo.png` | Saettone · Cristallo | · dal codice |
| `aspetti/saettone-cristallo-cromatico.png` | Saettone · Cristallo cromatico | · dal codice |
| `aspetti/saettone-antico.png` | Saettone · Antico | · dal codice |
| `aspetti/saettone-antico-cromatico.png` | Saettone · Antico cromatico | · dal codice |
| `aspetti/volticchio-cromatico.png` | Volticchio · Cromatico | · dal codice |
| `aspetti/volticchio-notturno.png` | Volticchio · Notturno | · dal codice |
| `aspetti/volticchio-notturno-cromatico.png` | Volticchio · Notturno cromatico | · dal codice |
| `aspetti/volticchio-cristallo.png` | Volticchio · Cristallo | · dal codice |
| `aspetti/volticchio-cristallo-cromatico.png` | Volticchio · Cristallo cromatico | · dal codice |
| `aspetti/volticchio-antico.png` | Volticchio · Antico | · dal codice |
| `aspetti/volticchio-antico-cromatico.png` | Volticchio · Antico cromatico | · dal codice |
| `aspetti/anellampo-cromatico.png` | Anellampo · Cromatico | · dal codice |
| `aspetti/anellampo-notturno.png` | Anellampo · Notturno | · dal codice |
| `aspetti/anellampo-notturno-cromatico.png` | Anellampo · Notturno cromatico | · dal codice |
| `aspetti/anellampo-cristallo.png` | Anellampo · Cristallo | · dal codice |
| `aspetti/anellampo-cristallo-cromatico.png` | Anellampo · Cristallo cromatico | · dal codice |
| `aspetti/anellampo-antico.png` | Anellampo · Antico | · dal codice |
| `aspetti/anellampo-antico-cromatico.png` | Anellampo · Antico cromatico | · dal codice |
| `aspetti/nembino-cromatico.png` | Nembino · Cromatico | · dal codice |
| `aspetti/nembino-notturno.png` | Nembino · Notturno | · dal codice |
| `aspetti/nembino-notturno-cromatico.png` | Nembino · Notturno cromatico | · dal codice |
| `aspetti/nembino-cristallo.png` | Nembino · Cristallo | · dal codice |
| `aspetti/nembino-cristallo-cromatico.png` | Nembino · Cristallo cromatico | · dal codice |
| `aspetti/nembino-antico.png` | Nembino · Antico | · dal codice |
| `aspetti/nembino-antico-cromatico.png` | Nembino · Antico cromatico | · dal codice |
| `aspetti/nembone-cromatico.png` | Nembone · Cromatico | · dal codice |
| `aspetti/nembone-notturno.png` | Nembone · Notturno | · dal codice |
| `aspetti/nembone-notturno-cromatico.png` | Nembone · Notturno cromatico | · dal codice |
| `aspetti/nembone-cristallo.png` | Nembone · Cristallo | · dal codice |
| `aspetti/nembone-cristallo-cromatico.png` | Nembone · Cristallo cromatico | · dal codice |
| `aspetti/nembone-antico.png` | Nembone · Antico | · dal codice |
| `aspetti/nembone-antico-cromatico.png` | Nembone · Antico cromatico | · dal codice |
| `aspetti/ondina-cromatico.png` | Ondina · Cromatico | · dal codice |
| `aspetti/ondina-notturno.png` | Ondina · Notturno | · dal codice |
| `aspetti/ondina-notturno-cromatico.png` | Ondina · Notturno cromatico | · dal codice |
| `aspetti/ondina-cristallo.png` | Ondina · Cristallo | · dal codice |
| `aspetti/ondina-cristallo-cromatico.png` | Ondina · Cristallo cromatico | · dal codice |
| `aspetti/ondina-antico.png` | Ondina · Antico | · dal codice |
| `aspetti/ondina-antico-cromatico.png` | Ondina · Antico cromatico | · dal codice |
| `aspetti/ondalta-cromatico.png` | Ondalta · Cromatico | · dal codice |
| `aspetti/ondalta-notturno.png` | Ondalta · Notturno | · dal codice |
| `aspetti/ondalta-notturno-cromatico.png` | Ondalta · Notturno cromatico | · dal codice |
| `aspetti/ondalta-cristallo.png` | Ondalta · Cristallo | · dal codice |
| `aspetti/ondalta-cristallo-cromatico.png` | Ondalta · Cristallo cromatico | · dal codice |
| `aspetti/ondalta-antico.png` | Ondalta · Antico | · dal codice |
| `aspetti/ondalta-antico-cromatico.png` | Ondalta · Antico cromatico | · dal codice |
| `aspetti/marosone-cromatico.png` | Marosone · Cromatico | · dal codice |
| `aspetti/marosone-notturno.png` | Marosone · Notturno | · dal codice |
| `aspetti/marosone-notturno-cromatico.png` | Marosone · Notturno cromatico | · dal codice |
| `aspetti/marosone-cristallo.png` | Marosone · Cristallo | · dal codice |
| `aspetti/marosone-cristallo-cromatico.png` | Marosone · Cristallo cromatico | · dal codice |
| `aspetti/marosone-antico.png` | Marosone · Antico | · dal codice |
| `aspetti/marosone-antico-cromatico.png` | Marosone · Antico cromatico | · dal codice |
| `aspetti/corallina-cromatico.png` | Corallina · Cromatico | · dal codice |
| `aspetti/corallina-notturno.png` | Corallina · Notturno | · dal codice |
| `aspetti/corallina-notturno-cromatico.png` | Corallina · Notturno cromatico | · dal codice |
| `aspetti/corallina-cristallo.png` | Corallina · Cristallo | · dal codice |
| `aspetti/corallina-cristallo-cromatico.png` | Corallina · Cristallo cromatico | · dal codice |
| `aspetti/corallina-antico.png` | Corallina · Antico | · dal codice |
| `aspetti/corallina-antico-cromatico.png` | Corallina · Antico cromatico | · dal codice |
| `aspetti/scogliera-cromatico.png` | Scogliera · Cromatico | · dal codice |
| `aspetti/scogliera-notturno.png` | Scogliera · Notturno | · dal codice |
| `aspetti/scogliera-notturno-cromatico.png` | Scogliera · Notturno cromatico | · dal codice |
| `aspetti/scogliera-cristallo.png` | Scogliera · Cristallo | · dal codice |
| `aspetti/scogliera-cristallo-cromatico.png` | Scogliera · Cristallo cromatico | · dal codice |
| `aspetti/scogliera-antico.png` | Scogliera · Antico | · dal codice |
| `aspetti/scogliera-antico-cromatico.png` | Scogliera · Antico cromatico | · dal codice |
| `aspetti/medusella-cromatico.png` | Medusella · Cromatico | · dal codice |
| `aspetti/medusella-notturno.png` | Medusella · Notturno | · dal codice |
| `aspetti/medusella-notturno-cromatico.png` | Medusella · Notturno cromatico | · dal codice |
| `aspetti/medusella-cristallo.png` | Medusella · Cristallo | · dal codice |
| `aspetti/medusella-cristallo-cromatico.png` | Medusella · Cristallo cromatico | · dal codice |
| `aspetti/medusella-antico.png` | Medusella · Antico | · dal codice |
| `aspetti/medusella-antico-cromatico.png` | Medusella · Antico cromatico | · dal codice |
| `aspetti/medusalta-cromatico.png` | Medusalta · Cromatico | · dal codice |
| `aspetti/medusalta-notturno.png` | Medusalta · Notturno | · dal codice |
| `aspetti/medusalta-notturno-cromatico.png` | Medusalta · Notturno cromatico | · dal codice |
| `aspetti/medusalta-cristallo.png` | Medusalta · Cristallo | · dal codice |
| `aspetti/medusalta-cristallo-cromatico.png` | Medusalta · Cristallo cromatico | · dal codice |
| `aspetti/medusalta-antico.png` | Medusalta · Antico | · dal codice |
| `aspetti/medusalta-antico-cromatico.png` | Medusalta · Antico cromatico | · dal codice |
| `aspetti/fosco-cromatico.png` | Fosco · Cromatico | · dal codice |
| `aspetti/fosco-notturno.png` | Fosco · Notturno | · dal codice |
| `aspetti/fosco-notturno-cromatico.png` | Fosco · Notturno cromatico | · dal codice |
| `aspetti/fosco-cristallo.png` | Fosco · Cristallo | · dal codice |
| `aspetti/fosco-cristallo-cromatico.png` | Fosco · Cristallo cromatico | · dal codice |
| `aspetti/fosco-antico.png` | Fosco · Antico | · dal codice |
| `aspetti/fosco-antico-cromatico.png` | Fosco · Antico cromatico | · dal codice |
| `aspetti/foscuro-cromatico.png` | Foscuro · Cromatico | · dal codice |
| `aspetti/foscuro-notturno.png` | Foscuro · Notturno | · dal codice |
| `aspetti/foscuro-notturno-cromatico.png` | Foscuro · Notturno cromatico | · dal codice |
| `aspetti/foscuro-cristallo.png` | Foscuro · Cristallo | · dal codice |
| `aspetti/foscuro-cristallo-cromatico.png` | Foscuro · Cristallo cromatico | · dal codice |
| `aspetti/foscuro-antico.png` | Foscuro · Antico | · dal codice |
| `aspetti/foscuro-antico-cromatico.png` | Foscuro · Antico cromatico | · dal codice |
| `aspetti/nebbiolo-cromatico.png` | Nebbiolo · Cromatico | · dal codice |
| `aspetti/nebbiolo-notturno.png` | Nebbiolo · Notturno | · dal codice |
| `aspetti/nebbiolo-notturno-cromatico.png` | Nebbiolo · Notturno cromatico | · dal codice |
| `aspetti/nebbiolo-cristallo.png` | Nebbiolo · Cristallo | · dal codice |
| `aspetti/nebbiolo-cristallo-cromatico.png` | Nebbiolo · Cristallo cromatico | · dal codice |
| `aspetti/nebbiolo-antico.png` | Nebbiolo · Antico | · dal codice |
| `aspetti/nebbiolo-antico-cromatico.png` | Nebbiolo · Antico cromatico | · dal codice |
| `aspetti/caligine-cromatico.png` | Caligine · Cromatico | · dal codice |
| `aspetti/caligine-notturno.png` | Caligine · Notturno | · dal codice |
| `aspetti/caligine-notturno-cromatico.png` | Caligine · Notturno cromatico | · dal codice |
| `aspetti/caligine-cristallo.png` | Caligine · Cristallo | · dal codice |
| `aspetti/caligine-cristallo-cromatico.png` | Caligine · Cristallo cromatico | · dal codice |
| `aspetti/caligine-antico.png` | Caligine · Antico | · dal codice |
| `aspetti/caligine-antico-cromatico.png` | Caligine · Antico cromatico | · dal codice |
| `aspetti/penombra-cromatico.png` | Penombra · Cromatico | · dal codice |
| `aspetti/penombra-notturno.png` | Penombra · Notturno | · dal codice |
| `aspetti/penombra-notturno-cromatico.png` | Penombra · Notturno cromatico | · dal codice |
| `aspetti/penombra-cristallo.png` | Penombra · Cristallo | · dal codice |
| `aspetti/penombra-cristallo-cromatico.png` | Penombra · Cristallo cromatico | · dal codice |
| `aspetti/penombra-antico.png` | Penombra · Antico | · dal codice |
| `aspetti/penombra-antico-cromatico.png` | Penombra · Antico cromatico | · dal codice |
| `aspetti/tenebrone-cromatico.png` | Tenebrone · Cromatico | · dal codice |
| `aspetti/tenebrone-notturno.png` | Tenebrone · Notturno | · dal codice |
| `aspetti/tenebrone-notturno-cromatico.png` | Tenebrone · Notturno cromatico | · dal codice |
| `aspetti/tenebrone-cristallo.png` | Tenebrone · Cristallo | · dal codice |
| `aspetti/tenebrone-cristallo-cromatico.png` | Tenebrone · Cristallo cromatico | · dal codice |
| `aspetti/tenebrone-antico.png` | Tenebrone · Antico | · dal codice |
| `aspetti/tenebrone-antico-cromatico.png` | Tenebrone · Antico cromatico | · dal codice |
| `aspetti/vorago-cromatico.png` | Vorago · Cromatico | · dal codice |
| `aspetti/vorago-notturno.png` | Vorago · Notturno | · dal codice |
| `aspetti/vorago-notturno-cromatico.png` | Vorago · Notturno cromatico | · dal codice |
| `aspetti/vorago-cristallo.png` | Vorago · Cristallo | · dal codice |
| `aspetti/vorago-cristallo-cromatico.png` | Vorago · Cristallo cromatico | · dal codice |
| `aspetti/vorago-antico.png` | Vorago · Antico | · dal codice |
| `aspetti/vorago-antico-cromatico.png` | Vorago · Antico cromatico | · dal codice |
| `aspetti/fornace-cromatico.png` | Fornace · Cromatico | · dal codice |
| `aspetti/fornace-notturno.png` | Fornace · Notturno | · dal codice |
| `aspetti/fornace-notturno-cromatico.png` | Fornace · Notturno cromatico | · dal codice |
| `aspetti/fornace-cristallo.png` | Fornace · Cristallo | · dal codice |
| `aspetti/fornace-cristallo-cromatico.png` | Fornace · Cristallo cromatico | · dal codice |
| `aspetti/fornace-antico.png` | Fornace · Antico | · dal codice |
| `aspetti/fornace-antico-cromatico.png` | Fornace · Antico cromatico | · dal codice |
| `aspetti/tempestra-cromatico.png` | Tempestra · Cromatico | · dal codice |
| `aspetti/tempestra-notturno.png` | Tempestra · Notturno | · dal codice |
| `aspetti/tempestra-notturno-cromatico.png` | Tempestra · Notturno cromatico | · dal codice |
| `aspetti/tempestra-cristallo.png` | Tempestra · Cristallo | · dal codice |
| `aspetti/tempestra-cristallo-cromatico.png` | Tempestra · Cristallo cromatico | · dal codice |
| `aspetti/tempestra-antico.png` | Tempestra · Antico | · dal codice |
| `aspetti/tempestra-antico-cromatico.png` | Tempestra · Antico cromatico | · dal codice |

### Aiuti — `asset/aiuti/`

L'illustrazione delle carte Aiuto (Borraccia, Bussola…).

- **Misura:** 256×256, quadrata
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** Un oggetto solo, al centro, sfondo trasparente.

| File | Cosa | Stato |
|---|---|---|
| `aiuti/taccuino.png` | Taccuino | · dal codice |
| `aiuti/borraccia.png` | Borraccia | · dal codice |
| `aiuti/erbe.png` | Erbe amare | · dal codice |
| `aiuti/fischietto.png` | Fischietto | · dal codice |
| `aiuti/bussola.png` | Bussola | · dal codice |
| `aiuti/rete.png` | Rete da pesca | · dal codice |
| `aiuti/ricordo.png` | Ricordo | · dal codice |
| `aiuti/fonte.png` | Acqua di fonte | · dal codice |
| `aiuti/sabbia.png` | Pugno di sabbia | · dal codice |
| `aiuti/vento-nuovo.png` | Vento nuovo | · dal codice |
| `aiuti/esca.png` | Esca profumata | · dal codice |

### Simboli delle energie — `asset/energie/`

Il simbolo di ogni tipo: sui costi degli attacchi, sulle carte Energia, sulle creature in campo.

- **Misura:** 64×64, quadrata
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** Si vede anche piccolissimo (16 px): forme semplici e contorno marcato. «incolore» è il simbolo dell'energia qualsiasi.

| File | Cosa | Stato |
|---|---|---|
| `energie/brace.png` | Brace | · dal codice |
| `energie/germoglio.png` | Germoglio | · dal codice |
| `energie/pietra.png` | Pietra | · dal codice |
| `energie/tuono.png` | Tuono | · dal codice |
| `energie/marea.png` | Marea | · dal codice |
| `energie/ombra.png` | Ombra | · dal codice |
| `energie/incolore.png` | Incolore (energia qualsiasi) | · dal codice |

### Cornici delle carte — `asset/cornici/`

Il bordo delle carte, disegnato da te e steso sopra la carta. Vince la più precisa: cromatica, poi rara, poi quella del tipo (o aiuto, energia), poi «carta», che vale per tutte.

- **Misura:** 500×700 (5:7), PNG col centro trasparente
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** Lascia trasparente tutto quello che non è bordo, o coprirai la carta. Se il tuo bordo è più spesso di quello del gioco, allarga --carta-spessore in asset/carte.css. Le carte piccole sono un po' più basse (5:6): la cornice si adatta.

| File | Cosa | Stato |
|---|---|---|
| `cornici/carta.png` | Per tutte le carte | · dal codice |
| `cornici/brace.png` | Creature Brace | · dal codice |
| `cornici/germoglio.png` | Creature Germoglio | · dal codice |
| `cornici/pietra.png` | Creature Pietra | · dal codice |
| `cornici/tuono.png` | Creature Tuono | · dal codice |
| `cornici/marea.png` | Creature Marea | · dal codice |
| `cornici/ombra.png` | Creature Ombra | · dal codice |
| `cornici/aiuto.png` | Aiuti | · dal codice |
| `cornici/energia.png` | Energie | · dal codice |
| `cornici/rara.png` | Rare (vince su tipo, aiuto ed energia) | · dal codice |
| `cornici/cromatica.png` | Cromatiche (vince su tutte) | · dal codice |

### Personaggi (sprite) — `asset/personaggi/`

Chi cammina nel mondo: tu, la professoressa, i duellanti, gli abitanti.

- **Misura:** foglio 32×64: 2 colonne × 4 righe di riquadri 16×16
- **Formati:** .png .webp .gif
- **Consiglio:** Righe dall'alto: guarda giù, su, sinistra, destra. Colonne: passo 1, passo 2. Va bene qualunque misura dei riquadri, purché il foglio sia alto il doppio di quanto è largo. Un'immagine con altre proporzioni vale come figura ferma, uguale in tutte le direzioni. Dall'Officina puoi scaricare il modello attuale e ridisegnarci sopra.

| File | Cosa | Stato |
|---|---|---|
| `personaggi/giocatore.png` | Tu | · dal codice |
| `personaggi/iride.png` | Prof. Iride | · dal codice |
| `personaggi/teo.png` | Teo | · dal codice |
| `personaggi/nico.png` | Nico | · dal codice |
| `personaggi/rocco.png` | Rocco | · dal codice |
| `personaggi/lia.png` | Lia | · dal codice |
| `personaggi/brunilde.png` | Brunilde | · dal codice |
| `personaggi/gemma.png` | Gemma | · dal codice |
| `personaggi/ugo.png` | Ugo | · dal codice |
| `personaggi/silvano.png` | Silvano | · dal codice |
| `personaggi/dante.png` | Dante | · dal codice |
| `personaggi/olga.png` | Olga | · dal codice |
| `personaggi/ardesio.png` | Ardesio | · dal codice |
| `personaggi/zeno.png` | Zeno | · dal codice |
| `personaggi/vera.png` | Vera | · dal codice |
| `personaggi/folco.png` | Folco | · dal codice |
| `personaggi/nadia.png` | Nadia | · dal codice |
| `personaggi/remo.png` | Remo | · dal codice |
| `personaggi/marina.png` | Marina | · dal codice |
| `personaggi/ettore.png` | Ettore | · dal codice |
| `personaggi/nives.png` | Nives | · dal codice |
| `personaggi/corvina.png` | Corvina | · dal codice |
| `personaggi/aurelio.png` | Aurelio | · dal codice |
| `personaggi/selene.png` | Selene | · dal codice |
| `personaggi/gaspare.png` | Gaspare | · dal codice |
| `personaggi/baldo.png` | Baldo | · dal codice |
| `personaggi/fabbro.png` | Fabbro | · dal codice |
| `personaggi/giardiniera.png` | Giardiniera | · dal codice |
| `personaggi/minatore.png` | Minatore | · dal codice |
| `personaggi/custode.png` | Custode | · dal codice |
| `personaggi/pescatore.png` | Pescatore | · dal codice |
| `personaggi/lettrice.png` | Lettrice | · dal codice |

### Ritratti — `asset/ritratti/`

Il volto accanto ai dialoghi e nella presentazione dei duelli. Senza ritratto si usa lo sprite ingrandito.

- **Misura:** 128×128, quadrata
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** Mezzo busto, sfondo trasparente o pieno.

| File | Cosa | Stato |
|---|---|---|
| `ritratti/giocatore.png` | Tu | · dal codice |
| `ritratti/iride.png` | Prof. Iride | · dal codice |
| `ritratti/teo.png` | Teo | · dal codice |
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
| `ritratti/baldo.png` | Baldo | · dal codice |
| `ritratti/fabbro.png` | Fabbro | · dal codice |
| `ritratti/giardiniera.png` | Giardiniera | · dal codice |
| `ritratti/minatore.png` | Minatore | · dal codice |
| `ritratti/custode.png` | Custode | · dal codice |
| `ritratti/pescatore.png` | Pescatore | · dal codice |
| `ritratti/lettrice.png` | Lettrice | · dal codice |

### Tessere del mondo (tile) — `asset/tile/`

I pezzi con cui sono costruiti gli interni: pavimenti, muri, mobili, acqua…

- **Misura:** 16×16, quadrata
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** Le tessere si affiancano: i bordi di pavimenti, erba e acqua devono combaciare con se stessi. Le tessere «solide» (muri, mobili) vanno disegnate piene, senza trasparenza.

| File | Cosa | Stato |
|---|---|---|
| `tile/pavimento.png` | Pavimento di legno | · dal codice |
| `tile/pietra.png` | Pavimento di pietra | · dal codice |
| `tile/tappeto.png` | Tappeto | · dal codice |
| `tile/erba.png` | Erba | · dal codice |
| `tile/fiori.png` | Fiori | · dal codice |
| `tile/sabbia.png` | Sabbia | · dal codice |
| `tile/sentiero.png` | Sentiero | · dal codice |
| `tile/pontile.png` | Pontile di legno | · dal codice |
| `tile/metallo.png` | Pavimento di rame | · dal codice |
| `tile/scala.png` | Scala | · dal codice |
| `tile/porta.png` | Porta (uscita) | · dal codice |
| `tile/muro.png` | Muro | · dal codice |
| `tile/muro-alto.png` | Cima del muro | · dal codice |
| `tile/finestra.png` | Finestra | · dal codice |
| `tile/acqua.png` | Acqua | · dal codice |
| `tile/albero.png` | Albero | · dal codice |
| `tile/vaso.png` | Pianta in vaso | · dal codice |
| `tile/roccia.png` | Roccia | · dal codice |
| `tile/cristallo.png` | Cristallo | · dal codice |
| `tile/scaffale.png` | Scaffale di libri | · dal codice |
| `tile/tavolo.png` | Tavolo | · dal codice |
| `tile/forgia.png` | Forgia accesa | · dal codice |
| `tile/incudine.png` | Incudine | · dal codice |
| `tile/lava.png` | Lava | · dal codice |
| `tile/ingranaggio.png` | Macchina a ingranaggi | · dal codice |
| `tile/terminale.png` | Terminale dei mazzi | · dal codice |
| `tile/bacheca.png` | Bacheca delle sfide | · dal codice |
| `tile/lampada.png` | Lampada | · dal codice |
| `tile/statua.png` | Statua | · dal codice |
| `tile/bancone.png` | Bancone | · dal codice |
| `tile/barile.png` | Barile | · dal codice |
| `tile/cassa.png` | Cassa | · dal codice |
| `tile/lanterna.png` | Grande lanterna del Faro | · dal codice |

### Mappa dell'arcipelago — `asset/mondo/`

«mappa» è lo sfondo della mappa del mondo; gli altri sono i simboli dei luoghi sopra la mappa.

- **Misura:** mappa 320×240 (4:3); simboli dei luoghi 32×32
- **Formati:** .png .webp .gif .jpg .jpeg .svg .avif
- **Consiglio:** I luoghi stanno sempre negli stessi punti (vedi «Officina degli asset» → Mappa): disegna isole e coste attorno a quelle posizioni.

| File | Cosa | Misura | Stato |
|---|---|---|---|
| `mondo/mappa.png` | Mappa dell'arcipelago | 320×240 (4:3) | · dal codice |
| `mondo/osservatorio.png` | L'Osservatorio | 32×32 (simbolo sulla mappa) | · dal codice |
| `mondo/fucina.png` | La Fucina | 32×32 (simbolo sulla mappa) | · dal codice |
| `mondo/serra.png` | La Serra | 32×32 (simbolo sulla mappa) | · dal codice |
| `mondo/cava.png` | La Cava | 32×32 (simbolo sulla mappa) | · dal codice |
| `mondo/torre.png` | La Torre dei Venti | 32×32 (simbolo sulla mappa) | · dal codice |
| `mondo/porto.png` | Il Porto | 32×32 (simbolo sulla mappa) | · dal codice |
| `mondo/biblioteca.png` | La Biblioteca | 32×32 (simbolo sulla mappa) | · dal codice |
| `mondo/faro.png` | Il Faro | 32×32 (simbolo sulla mappa) | · dal codice |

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
| `suoni/testo.wav` | Una lettera che compare nei dialoghi (suona ogni tanto) | · dal codice |
| `suoni/urto.wav` | Sbatti contro un muro | · dal codice |
| `suoni/porta.wav` | Entri o esci da un luogo | · dal codice |
| `suoni/pesca.wav` | Peschi una carta | · dal codice |
| `suoni/carta.wav` | Giochi una carta sul tavolo | · dal codice |
| `suoni/energia.wav` | Dai un'energia a una creatura | · dal codice |
| `suoni/evoluzione.wav` | Una creatura si evolve | · dal codice |
| `suoni/attacco.wav` | Una creatura attacca | · dal codice |
| `suoni/colpo.wav` | Un colpo arriva a segno | · dal codice |
| `suoni/colpo-forte.wav` | Un colpo sul punto debole | · dal codice |
| `suoni/ko.wav` | Una creatura va KO | · dal codice |
| `suoni/moneta.wav` | Lancio della moneta | · dal codice |
| `suoni/premio.wav` | Prendi un premio | · dal codice |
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
| `musica/mondo.mp3` | Mappa dell'arcipelago | · dal codice |
| `musica/osservatorio.mp3` | Dentro l'Osservatorio | · dal codice |
| `musica/circolo.mp3` | Dentro i circoli | · dal codice |
| `musica/faro.mp3` | Dentro il Faro | · dal codice |
| `musica/duello.mp3` | Duello con un membro | · dal codice |
| `musica/duello-maestro.mp3` | Duello con un maestro, un guardiano o Nico | · dal codice |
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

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

## A che punto sei: 0 su 207

| Cartella | Sostituiti |
|---|---|
| Creature (`creature/`) | 0 / 39 |
| Aiuti (`aiuti/`) | 0 / 11 |
| Simboli delle energie (`energie/`) | 0 / 7 |
| Personaggi (sprite) (`personaggi/`) | 0 / 31 |
| Ritratti (`ritratti/`) | 0 / 31 |
| Tessere del mondo (tile) (`tile/`) | 0 / 32 |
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
| `creature/tizzone.png` | Tizzone | · dal codice |
| `creature/tizzonante.png` | Tizzonante | · dal codice |
| `creature/cenerino.png` | Cenerino | · dal codice |
| `creature/ceneraccio.png` | Ceneraccio | · dal codice |
| `creature/muschietto.png` | Muschietto | · dal codice |
| `creature/muschione.png` | Muschione | · dal codice |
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

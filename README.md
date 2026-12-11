# Mamono · spiriti delle maree

Un'avventura con un gioco di carte collezionabili, per browser: funziona sul telefono e sul
computer. Progetto personale. Creature, personaggi, luoghi, grafica e musica sono **originali**.
Dentro c'è anche la **Spedizione**, il roguelike delle prime fasi (vedi in fondo).

## Avvio

```bash
npm install
npm run dev      # http://localhost:5173 (anche dal telefono sulla stessa rete: --host è già attivo)
npm test         # regole del duello, avventura, asset, Spedizione, equilibrio
npm run build    # controllo dei tipi + build in dist/
npm run asset    # controlla la cartella asset/ e riscrive asset/LEGGIMI.md e asset/VALORI.md
```

Se `npm test` dice «Cannot find native binding», npm ha saltato un pezzo di rolldown: cancella
`node_modules` e `package-lock.json` e rilancia `npm install`.

### Modalità sviluppatore: provare tutto

Con `npm run dev` il titolo ha in fondo la voce **Modalità Sviluppatore** (o `?modo=sviluppatore`
nell'indirizzo). C'è **solo** con `npm run dev`: nella build per i tester non c'è la voce e
l'indirizzo non apre niente.

- **Salvataggio a parte**: la partita di prova sta in `gioco-creature:sviluppatore`, quella vera non
  si tocca e si ritrova uscendo («Esci dalla Modalità Sviluppatore», nel titolo o nel pannello).
- **Si entra con tutto aperto**: tutte le carte e le cromatiche, 99.999 Conchiglie, nove buste da
  aprire, tutti battuti (sigilli, Faro, finale), Scalata con tutte le Quote, Seconda traversata
  aperta. Maestria e Seconda traversata restano da fare.
- **La linguetta «Sviluppo»** sul bordo sinistro apre il pannello su qualunque schermata: saltare
  in ogni posto, un **duello di prova** contro chiunque (anche della Seconda traversata), e i
  pulsanti che danno, aprono e azzerano (nessuno battuto, solo i sigilli, traversata fatta o da
  capo, Quote, run in corso, sfide e obiettivi da capo, Maestria di tutte le basi da 0 a 5).
  «Ricomincia da zero» è un giocatore nuovo; «Copia qui la partita vera» prova dal tuo punto.
- **Nella pausa del duello** ci sono «Vinci subito» e «Perdi subito», con la fine vera (premi,
  buste, perle della Scalata). Solo quando tocca a te scegliere.

## Pubblicazione

Il gioco è online su **https://giuliofg.github.io/mamono/** (repo pubblico `GiulioFG/mamono`). A
ogni push su `main`, GitHub Actions (`.github/workflows/pages.yml`, come per il cubo di Rubik) fa
`npm ci`, `npm test` e `npm run build`, e pubblica `dist/` su GitHub Pages: se un test fallisce, il
sito resta alla versione di prima.

- **I disegni vanno nel repo come WebP.** Gli originali (PNG, JPG, gli SVG che incorniciano
  un'immagine) restano sul computer di chi disegna: li esclude `.gitignore`. Un disegno nuovo in
  `asset/carte/` → `npm run webp` (fa il `.webp` accanto, qualità 82; rifà quelli più vecchi
  dell'originale) → si committa il `.webp`. Se ci sono tutti e due, il gioco usa il WebP
  (`PRECEDENZA` in `src/asset/catalogo.ts`). Le 35 carte di oggi: 108 MB di PNG, 13,5 MB di WebP.
- La **modalità sviluppatore** sul sito non c'è: esiste solo con `npm run dev`.
- `asset/aiuti/` (immagini di riferimento che il gioco non usa) non si pubblica.

## L'avventura

### Il percorso

**Titolo → scegli il mazzo → scegli la regione → regione → duello → di nuovo la regione.** Niente
tutorial, niente dialoghi, niente da percorrere a piedi: dal titolo al primo duello sono tre tocchi.

- **Nuova Run**: si sceglie uno dei tre mazzi iniziali da 20 carte: le tre basi del tipo
  della creatura iniziale, le tre di un secondo tipo e 14 aiuti. **Favillo** (brace e tuono),
  **Muschietto** (germoglio e ombra), **Ondina** (marea e pietra). Ogni coppia di mazzi ha un
  vantaggio di tipo per parte, quindi nessuno batte sempre un altro.
- **Le regioni**, nell'ordine che vuoi e cambiandole quando vuoi:

  | Regione | Palestre | Campione |
  |---|---|---|
  | Isole Ardenti | la Fucina (Brace), la Cava (Pietra) | Gaspare, con Fornace |
  | Isole Verdi | la Serra (Germoglio), la Torre dei Venti (Tuono) | Selene, con Tempestra |
  | Isole Scure | il Porto (Marea), la Biblioteca (Ombra) | Aurelio, con Vorago |
  | **Il Faro** | si apre con i sei sigilli | Nico, il tuo rivale, con Tempestra e Vorago |

  I nomi sono provvisori e stanno tutti in `src/avventura/regioni.ts`.
- **In una palestra** due **membri** e un **maestro**: il maestro accetta la sfida dopo che hai
  battuto i suoi due membri, e se lo batti ti dà il **sigillo** del suo tipo. Il **campione** di
  una regione si sfida con i due sigilli della regione; i campioni e Nico sono gli unici che
  giocano le leggendarie. Ogni sfidante ha un **piano**, la via che preferisce quando evolve:
  Aggro alla Fucina e alla Torre, Control alla Cava e alla Serra, Utility al Porto e alla
  Biblioteca.
- **La regione** è una mappa con un pulsante per palestra e uno per il campione: un tocco apre la
  scheda con gli sfidanti, il premio e, se non si può ancora, il perché. In
  alto le voci fisse: **Mazzi, Album, Bottega, Sfide del giorno, Obiettivi, Opzioni**.
- Ogni vittoria vale **buste** da 5 carte e **Conchiglie**. La prima vittoria contro qualcuno vale
  di più (un maestro dà due buste); le **rivincite** si fanno quante volte vuoi. Perdere non costa
  niente. Le buste si aprono subito o **più tardi**, dalla Bottega; una per una o, se sono più
  d'una, **tutte insieme**: un riepilogo solo, con in cima le cromatiche, poi le nuove, poi le rare.
- Tre serie di buste: **Sorgente** (dodici basi e gli aiuti di tutti i giorni), **Abisso** (le
  altre sei basi e gli aiuti più cattivi), **Corona** (più rare, e una volta su cinque una
  leggendaria: in vendita quando il Faro si apre).
- **Una copia per carta**, nella collezione come nei mazzi: una carta che hai già diventa subito
  Conchiglie (comune 5, non comune 10, rara 25), e il riepilogo della busta lo dice. Una cromatica
  si tiene sempre.
- I **mazzi**: 20 carte, una copia per carta, almeno 4 basi, meglio 7 o 8 (le leggendarie non
  contano come basi, e se ne possono mettere quante se ne hanno). Ci sono quattro posti; si gioca
  con quello «in uso». L'editor ha le regole in cima alla colonna del mazzo, con sotto il conto
  delle **basi per tipo** (il segno del tipo e quante: serve al Branco), e la carta in grande di
  una base ha «Le sue forme». L'**album** mostra le 41 carte (18 basi, 3 leggendarie, 20
  aiuti): quelle che hai, quelle solo viste (in mano a un avversario) e quelle ancora coperte. Le
  forme evolute non sono carte: si hanno tutte appena si ha la base. Toccando una base si vedono le
  sue forme, che dipende dal suo **ruolo** (scritto sulla carta accanto al tipo, e nell'editor):
  con **2 evoluzioni** le tre vie con la fase 1 e la fase 2, con **1 evoluzione** le tre fasi 1,
  col **Risveglio** la sua forma risvegliata, sotto la base. Ognuna col costo per arrivarci (la
  risvegliata anche col turno da cui si fa), e la scelta della cromatica; anche per una base solo
  vista.
- **Cosa fa una carta, senza averla in mano.** Una carta col disegno non ha testo del gioco: le
  sue **regole** (costo, PV, attacco con l'effetto, abilità, debolezza e ritirata; per un aiuto
  quello che fa) stanno ACCANTO, in un riquadro nel colore del tipo. Col mouse basta fermarsi su
  una carta (album, mazzi, duello, anche le creature dell'avversario in campo) e compare in grande
  con le regole; col dito si tocca: la carta in grande nell'album e nell'editor, il dettaglio o il
  menu della mano nel duello. Nell'editor toccare una carta la apre con «Metti nel mazzo» (o
  «Togli dal mazzo»); il «+» sulla tessera la mette subito. Le cornici della **Maestria** (bronzo,
  argento, oro, solo nell'album) sono un anello di metallo attorno alla carta.
- La **Bottega** dice per ogni busta cosa c'è dentro (contato dalle liste della busta) e quante di
  quelle carte ti mancano; con abbastanza Conchiglie se ne comprano **1, 5 o 10** in un colpo. Le **sfide del giorno** hanno due regole sulle vie («niente fase 2» e
  «solo nella via X», con almeno un'evoluzione: il Risveglio non ha una via e non conta); fra gli
  **obiettivi** ci sono la fase 2, il primo Risveglio, le tre vie e la vittoria dopo aver evoluto
  in tutte e tre.
- La partita si **salva da sola**. Dalle opzioni si esporta e si reimporta come file.
- **L'aspetto** è quello della schermata iniziale, in ogni schermata: notte viola, riquadri
  squadrati col filo viola, rosa per la cosa scelta e **giallo per i nomi** (creature, carte,
  isole, sfidanti, buste, mazzi; sul colore di un tipo anche col contorno scuro). Titoli e
  pulsanti in Pixelify Sans, con le **cifre di DotGothic16**: nel disegno di Pixelify il 5 si
  legge S e il 2 si legge 8. Il resto nel carattere del gioco. I gettoni (`--mm-*`) stanno in
  `src/schermi/gioco.css`.

### Il duello

Le regole complete, coi perché, sono in `docs/brief-evoluzioni-a-vie.md`; quello che è cambiato
dopo (attacchi gratis, preparazione coperta, mazzi da 4 basi) in `docs/brief-gameplay-e-scalata.md`.

- 20 carte a testa, 5 in mano; chi non ha basi rimescola e ripesca. Poi ognuno mette da parte,
  coperte, le prime **3 carte** del mazzo: i **premi**. La **preparazione** è gratis e coperta:
  fra le basi in mano l'**attiva** e fino a 3 creature in **panchina** (si toccano o si trascinano
  nei posti, poi «Pronto»). Quando tutti e due sono pronti le carte si girano insieme, e solo
  allora si pescano le carte in più: una per chi gioca per secondo, e una per ogni volta che
  l'avversario ha rimescolato la mano.
- Il **mana**: 1 al tuo primo turno, poi +1 a ogni tuo turno, fino a 8. Chi gioca per secondo, al
  suo primo turno, ne ha 2: una volta sola, perché chi comincia arriva per primo a evolvere. Si
  ricarica a ogni turno e non si accumula. Paga la crescita, mai il colpo: **evocare** una base (1,
  2 o 3 secondo il ruolo: 2 evoluzioni, 1 evoluzione, Risveglio; una leggendaria 6), **evolvere**,
  gli **aiuti** (da 1 a 3) e la **ritirata** (1). Gli **attacchi** sono gratis.
- **Evolvere**: quante forme ha una base lo dice il suo ruolo. Con 2 evoluzioni sei forme su tre
  vie, con 1 evoluzione le tre fasi 1. **Aggro** fa tanti danni e regge poco, **Control** regge
  tanto e rallenta l'avversario, **Utility** sposta, pesca e disturba. Dalla base alla fase 1 di
  una via costa 2, dalla fase 1 alla fase 2 della stessa via 4, dalla base direttamente alla fase
  2 costa 6. Niente turni d'attesa: si evolve anche una creatura appena arrivata. I danni restano,
  le condizioni se ne vanno.
- **Il Risveglio**: le basi col Risveglio non hanno vie. Da «Evolvi» si risvegliano, una volta sola,
  per 2 mana, non prima del tuo 5° turno (il giro 5): restano loro, con lo stesso attacco, +70 PV, +40 danni e un'**abilità** che vale
  finché sono in campo, anche in panchina (Focolare, Fotosintesi, Roccia madre, Piove su di te,
  Pesciolini pulitori, Ombra qualsiasi). Le leggendarie non si evolvono e non si risvegliano.
- Ogni creatura ha **un attacco**. Attacca solo l'attiva, una volta per turno, e l'attacco chiude
  il turno; chi comincia non attacca nel suo primo turno.
- Ogni creatura avversaria che va KO ti fa prendere **un premio** in mano. Si **vince** prendendo
  l'ultimo dei tre, con tutti gli sfidanti. Oppure quando l'avversario resta senza creature in
  campo o non può pescare (i premi non si pescano: di 20 carte se ne pescano 17, e nessun aiuto
  rimette carte nel mazzo).
- I tipi girano in cerchio: brace → germoglio → pietra → tuono → marea → ombra → brace. Ognuno
  batte il successivo: chi colpisce la sua **debolezza** fa danni **×2**; le forme Control, Grevo,
  Corallina e le leggendarie hanno una **resistenza** (−20). Valgono solo sull'attiva.
- **Il conto dei danni**: il danno scritto più l'effetto, più Tramonto e Tamburo, ×2 con la
  debolezza, meno le difese (Corazza, Scudo e resistenza insieme tolgono al massimo 30); un colpo
  fa sempre almeno 10.
- **Il Tramonto**: dall'8° giro ogni attacco all'attiva fa 40 in più, e 40 in più a ogni giro. Fa
  finire le partite lente con i KO prima che finiscano i mazzi. Quando comincia lo dice una
  scritta grande; accanto alla barra dei messaggi c'è sempre il giro, e dal Tramonto il bonus.
- **Gli eventi**: uno per duello, fra quattro, sempre a sorpresa (lo sceglie il seme del duello:
  prima dell'annuncio non lo sa nessuno, nemmeno l'avversario). Si **annuncia alla fine del 1°
  giro** e **arriva alla fine del 2°**: da lì vale per tutti e due fino alla fine, e dall'8° giro
  insieme al Tramonto. **Luna piena**: un mana in più a ogni turno, fino a 9 (dopo le penalità).
  **Burrasca**: la ritirata è gratis (sempre una per turno), ma alla fine di ogni turno l'attiva
  di chi ha giocato prende 10 danni. **Arsura**: niente cure, cioè Rigenera e Fotosintesi non
  tolgono danni e Borraccia e Acqua di fonte non si giocano (le Erbe sì: tolgono condizioni).
  **Stelle cadenti**: chi subisce un KO ha un mana in più nel suo prossimo turno, fino a 9, uno
  solo anche dopo due KO; solo il mana, nessuna carta.
- **Il Branco**: l'effetto d'attacco di sei forme Aggro, una per tipo. +10 danni per ogni altra
  tua creatura in campo dello stesso tipo di chi attacca, panchina compresa, al massimo +30.
- **Niente monete**: dentro il duello niente dipende dalla sorte. Le **condizioni** (solo
  sull'attiva; tornare in panchina o evolvere le toglie) sono tre: **avvelenata** 10 danni a ogni
  fine turno; **addormentata** non attacca né si ritira nel suo prossimo turno, poi si sveglia;
  **confusa** il prossimo attacco fa metà danni. In campo ognuna ha il suo segno (goccia, zeta,
  spirale); cosa fa lo dice il foglio della creatura.
- **Niente catene**: una cura per turno (Borraccia o Acqua di fonte); chi si è appena svegliato
  non si riaddormenta subito, chi è appena regredito non regredisce di nuovo, e chi è appena
  stato rallentato (Gelo, Peso, Pugno di sabbia) non lo è di nuovo nel turno dopo.

### Comandi

| | Tastiera | Telefono e mouse |
|---|---|---|
| Muoversi, scegliere | frecce o WASD | si tocca |
| A (conferma) | Z, J, Spazio o Invio | si tocca |
| B (indietro) | X, K, Backspace o Esc | «Indietro» in alto, la ✕ delle schede |
| START (pausa del duello) | Esc, M o P | il tasto ☰ |

Fuori dal duello Esc torna indietro come B; nel duello apre la pausa (riprendi, regole, arrenditi).

Nel duello si gioca anche col dito o col mouse: si tocca una carta della mano o una creatura in
campo e compare cosa ci si può fare; tenendo premuto si vede la carta per intero. Si **evolve**
così: tocchi una tua creatura in campo, scegli **Evolvi…** e si apre un foglio con le sue forme,
ognuna come una carta con PV, attacco e costo; quelle che adesso non paghi restano spente, col
motivo. Da una base sono le tre fasi 1 e, da quando il mana arriva a 6, anche le tre fasi 2 col
salto; da una fase 1 la fase 2 della sua via. Per una base col Risveglio il foglio si chiama
«Risveglia» e ha una scelta sola, la forma risvegliata, con scritto quanto costa e cosa dà; prima
del 5° turno la forma c'è, spenta, col giro da cui si apre. Chi non cresce più (una leggendaria,
una risvegliata, un'ultima forma) ha «Evolvi…» spento, col perché. Il menu del duello ha il
registro di tutto quello che è successo, gli scarti e le regole.

Le forme portano il **segno della via**: triangolo Aggro, scudo Control, cerchio Utility, con
l'iniziale dentro e uno o due pallini per la fase. Si vede in campo, sulle carte (al posto del
costo sulla provvisoria, a cavallo del bordo su quella col disegno) e nei fogli, anche senza
distinguere i colori. Quando l'avversario evolve, la forma nuova si mostra grande e poi vola sulla
creatura; il registro dice la via.

La forma risvegliata ha il **segno del Risveglio**: un occhio che si apre, in ambra, dove le forme
hanno quello della via; e una cornice sua, un'alba dal viola all'ambra. Finché non ha un disegno
suo (`asset/carte/<base>-risveglio`) mostra il disegno della base dentro la sua carta, coi suoi
numeri. Sulla carta l'abilità è una riga sotto l'attacco, in una fascia ambra col segno. Quando
un'abilità cambia qualcosa (Focolare, Roccia madre e Ombra qualsiasi in un colpo; Fotosintesi e
Piove su di te a fine turno; Pesciolini pulitori quando ferma una condizione) chi la porta si
accende d'ambra, il nome sale dalla creatura e la barra dei messaggi e il registro dicono cosa ha
fatto («Roccia madre: 10 danni in meno.»). La luce è ferma, quindi si vede anche con «riduci
movimento».

**Gli eventi a video.** All'annuncio una scritta grande («Alla fine del prossimo giro: Luna
piena») e, accanto al giro, il **segno dell'evento**, nella stessa veste del segno della via: una
luna coi crateri, tre raffiche di vento, una goccia crepata, una stella con la scia. Fino
all'arrivo il segno è tratteggiato e sbiadito; alla fine del 2° giro una seconda scritta («Arriva
la Luna piena», «Arriva l'Arsura», «Arrivano le Stelle cadenti») e il segno si riempie, fino alla
fine. Toccandolo, o a riproduzione ferma arrivandoci con le frecce e premendo A (mentre scorrono le
mosse A le fa andare avanti), si apre un foglio con cosa fa, da quando e dove si vede sul tavolo:
fino all'arrivo al futuro, perché fino ad allora non vale. Le scritte vanno col ritmo scelto e con
«riduci movimento», si fermano con la pausa, e saltando l'attesa se ne vanno. Dove si vede:
- **Luna piena**: accanto alle gemme del mana la gemma della luna, la gemma in più, tratteggiata
  finché non arriva; nel tuo turno si spende per ultima;
- **Stelle cadenti**: dopo un KO una stella tratteggiata accanto al mana dice il mana promesso, e
  nel turno dopo si accende;
- **Burrasca**: dentro il duello le carte segnano la ritirata a 0 (sulla carta col disegno un
  contrassegno sul bordo); fuori dal duello il costo resta quello stampato;
- **Arsura**: Borraccia e Acqua di fonte restano spente in mano, col motivo; il menu dell'attacco e
  il foglio della creatura dicono che il Rigenera e la Fotosintesi non curano.

Il **Branco** sulla carta è una riga dell'attacco come gli altri effetti. Nel duello, quando cambia
un colpo, chi attacca e le compagne in panchina che l'hanno fatto si accendono del colore del loro
tipo, da chi attacca sale «Branco +20» e la barra dei messaggi lo dice («Branco: 20 danni in
più.»). Il numero è il bonus della regola, al massimo +30: sul punto debole il colpo raddoppia, ma
il raddoppio lo dice il «Punto debole!» che sale col danno (lo stesso per il Focolare, sempre +10).
Se il colpo non cambia (nessuna compagna in campo), non si dice niente.

Le carte si possono anche **trascinare** dove vanno, senza passare dal menu: appena la prendi si
illuminano i posti dove può andare, e la barra dei messaggi dice cosa succede lasciandola lì.

- un aiuto che agisce su una creatura (tua o avversaria);
- una creatura in panchina;
- un aiuto che non chiede un bersaglio in un punto qualunque del campo;
- una creatura dalla tua panchina al posto dell'attiva: ritirata o, dopo un KO, la nuova attiva;
- in preparazione, una base dalla mano a un posto coperto, da un posto all'altro (si scambiano) o
  di nuovo in mano.

Lasciata fuori dalle luci la carta torna da dove è partita; sopra la mano, una carta posata in
preparazione torna in mano. E un tocco un po' storto non gioca niente. Una carta che adesso non si
può giocare non si stacca: la barra dice perché. Sul telefono un gesto quasi orizzontale fa
scorrere la mano, appena sale prende la carta.

Le **opzioni** (dal titolo o dalla regione): volumi di musica ed effetti, quanto aspetta
l'avversario fra una mossa e l'altra, esporta e carica la partita.

## Le carte, la grafica, i suoni (la cartella `asset/`)

Le **carte le disegni tu**: ognuna è un'immagine intera, illustrazione, nome e numeri, e il gioco
la mostra così com'è. Tutto il resto (ritratti a pixel, mappe, suoni sintetizzati, musiche a 8
bit) ha già una versione **fatta dal codice**, e la cartella `asset/` serve a **sostituirla** con
file tuoi, una voce alla volta, senza toccare il codice:

```
asset/carte/favillo.png            → la carta favillo, 750×1050 (5:7)
asset/carte/Cinerio.png            → la stessa carta, col nome che favillo ha in nomi.txt
asset/carte/Cinerio-control-1.png  → una sua forma: il nome della base e la coda dell'id
asset/carte/favillo-cromatico.png  → la sua versione cromatica (solo le creature)
asset/regioni/verdi.png            → la mappa delle Isole Verdi (1280×720)
asset/ritratti/nico.png            → il ritratto di Nico, nelle schede e nella presentazione del duello
asset/musica/duello.mp3            → la musica dei duelli
asset/font/testo.woff2             → il carattere di tutto il gioco
```

Sono **252 voci** in 7 cartelle: carte (41 carte e 21 cromatiche, più le 54 forme evolute e le
6 forme risvegliate, ognuna con la sua cromatica facoltativa: 182 voci), ritratti, mappe delle regioni, interfaccia (logo, retro delle carte, buste, sigilli, sfondi), effetti sonori, musiche,
carattere. Le mappe delle regioni hanno i pulsanti sempre negli stessi punti: dall'Officina si
scarica il modello con i posti segnati.

1. L'elenco completo, con il nome di ogni file, la misura consigliata e cosa hai già sostituito,
   è in **[`asset/LEGGIMI.md`](asset/LEGGIMI.md)**.
2. Metti il file con il nome giusto nella cartella giusta. Con `npm run dev` acceso il gioco si
   ricarica da solo.
3. **`npm run asset`** controlla i nomi: ti dice quali file il gioco non userà e perché (nome
   sbagliato, maiuscole, cartella sbagliata o che non si usa più, estensione non ammessa), con il
   nome giusto quando lo indovina, e riscrive `LEGGIMI.md` e `VALORI.md`. Le 13 forme che hanno
   tenuto il nome di prima si disegnano con quello: un file chiamato con l'id a schema
   (`ciottolo-aggro-1.png`) non si usa, e `npm run asset` e l'Officina dicono il nome giusto
   (`macigno.png`) invece del più vicino, che sarebbe un'altra forma. Il file di una delle 54
   forme sparite con i ruoli (`tizzonante.png`, `cenerino-aggro-2.png`) non si usa e non riceve un
   nome da provare, perché un nome giusto non c'è: si dice solo che quella forma non c'è più.
   `LEGGIMI.md` elenca in un posto solo le forme che restano e quelle sparite.
4. Dentro il gioco, dal titolo, l'**Archivio degli Assets** mostra ogni voce con quello che il
   gioco sta usando, e permette di **provare** un file dal computer prima di copiarlo. Le forme
   evolute stanno in un gruppo chiuso sotto la loro base (con quante ne hai già fatte), e la forma
   risvegliata di una bestia nel suo, che si chiama «La forma risvegliata di…» ed è in ambra: si apre
   col tocco o, da tastiera, con Invio o Spazio, e la ricerca o «Personalizzate» lo aprono da
   sole. La ricerca trova una base e tutte le sue voci anche col nome che le hai dato in
   `nomi.txt`. «Da fare» elenca le carte e le forme ancora del gioco: le cromatiche no, perché
   sono facoltative (il conto in alto le comprende, quello della cartella delle carte le dice a
   parte).

Per tornare alla versione del codice basta cancellare il file. Se usi immagini o suoni presi da
internet, annota autore e licenza in `asset/CREDITI.md` (per le licenze CC-BY è obbligatorio).

### Le carte: `asset/carte/`, `asset/modelli/`, `asset/VALORI.md`

- **Da dove partire**: `asset/modelli/carta-vuota.png` (750×1050, 63×88 mm a 300 dpi) e
  `carta-vuota-guide.png`, un livello trasparente da mettere sopra il disegno col **margine di
  sicurezza** a 36 px dal bordo e le zone suggerite. Dentro il margine la carta è tua: il gioco
  non ci copre niente. Le zone sono un
  consiglio, tranne una: sul campo del duello, dove lo spazio è poco, si vede solo la zona
  dell'illustrazione. Tutte e due si scaricano anche dall'Officina.
- **I numeri da scrivere**: `asset/VALORI.md`, carta per carta (costo, PV, attacco con danno ed
  effetto, senza costo, debolezza, resistenza, ritirata, rarità), diviso per tipo e per creatura:
  sotto ogni base le sue forme evolute (sei o tre, secondo il ruolo), con via e fase al posto di
  costo e rarità, e sotto ogni bestia la sua forma risvegliata, coi PV e il danno del Risveglio e
  la sua abilità; poi le leggendarie e gli aiuti. Lo riscrive `npm run asset`: se un numero
  cambia perché lo si tara, la carta (o la forma) prende il giorno e l'ora del cambio e, se la
  sua immagine è più vecchia, finisce in «Da ridisegnare» (lo dice anche `LEGGIMI.md`). Le 13 forme che hanno tenuto l'id di prima partono dal giorno
  delle vie (06/12/2026), quando i loro numeri sono cambiati; le altre forme da «mai», cioè dai
  valori di partenza. Un'impronta rovinata a mano nel file non sparisce: la voce riparte come
  nuova e lo script lo dice. Il mana per evolvere non si scrive sulla carta: è uguale per
  tutte le forme e il gioco lo mostra dove si paga. Una forma si disegna come una carta
  (`asset/carte/<forma>.png`, e `<forma>-cromatico.png` se vuoi la sua cromatica), anche la
  risvegliata (`asset/carte/<base>-risveglio.png`): finché manca, la sua carta provvisoria ha
  dentro il disegno della bestia; quando c'è, il gioco usa il suo, intero, e ne ritaglia
  l'illustrazione sul campo.
- **Finché una carta manca** si gioca con la **carta provvisoria**: la carta vuota coi numeri e
  il nome, senza disegno. Così si gioca da subito e le carte arrivano una alla volta. Quella di
  una forma ha il segno della via al posto del costo; se la forma non ha ancora un nome, in testa
  c'è il nome della sua base (via e fase le dice il segno accanto).
- **La cromatica** (`<id>-cromatico.png`, facoltativa): finché manca, è la carta normale coi suoi
  colori, col bordo arcobaleno e il velo olografico che luccica dove batte la luce. Sotto il mouse
  (o il dito) s'inclina un po' più delle altre e il disegno scorre dietro il bordo: un po' di 3D.
  Sul telefono la segue anche inclinando il telefono (conta il movimento: da fermo torna dritta);
  su iPhone Safari chiede il permesso al primo tocco, e nelle Opzioni («Cromatiche») si spegne.
  Il sensore c'è solo sul sito pubblicato (https), non dal telefono sul server di `npm run dev`.
- Le cartelle di prima (`creature/`, `aspetti/`, `aiuti/`, `energie/`, `cornici/`) e i file
  `aspetti.txt` e `carte.css` non si usano più: i file che ci sono restano lì, `npm run asset` lo
  dice una volta per cartella e il gioco non li mette nella build.

### I nomi delle carte: `asset/nomi.txt`

Una riga per carta e una per forma (evoluta o risvegliata), che parte vuota: `favillo =`. Scrivi il nome **dopo** l'uguale e il gioco lo
usa nei messaggi del duello, nell'album e nei mazzi (e per le creature anche nella Spedizione),
quindi conviene che sia quello scritto sulla carta. Finché una riga è vuota, il gioco usa
l'identificativo. Quello **prima** dell'uguale resta com'è: è il nome interno, quello che c'è
nei salvataggi, quindi dare un nome non rompe le partite salvate. Il disegno può chiamarsi così
(`asset/carte/favillo.png`) o col nome della base seguito dalla coda dell'id
(`Cinerio.png`, `Cinerio-control-1.png`, `Varkhan-risveglio.png`; per le forme col nome di prima
la coda è quella a schema: `medusalta` è `Neris-utility-1.png`), senza badare a maiuscole e
accenti (`catalogo.ts`, `nomiDeiFile`). Il file segue il nome: se lo cambi, rinomina anche i file. `npm run asset` crea il file se manca e lo controlla (righe senza «=», carte che
non esistono, due carte con lo stesso nome, nomi oltre 12 lettere che sulle carte piccole si
vedono tagliati). Il file è tuo e `npm run asset` non lo riscrive: le righe che mancano, per
esempio quelle delle forme nuove, le elenca in `LEGGIMI.md` raggruppate per creatura (la base e
le sue forme evolute), in un blocco pronto da copiare. Una riga sbagliata si ignora da sola, le altre valgono. I test non leggono il
file: lì le carte si chiamano col loro id e le creature della Spedizione col nome del codice.
Valgono anche le righe delle forme evolute (`fiammardo =`, `favillo-control-1 =`): le evolute di
prima sono diventate forme e hanno tenuto il loro id, quindi i nomi già scritti restano. Per
le 13 che ci sono ancora vale anche la riga con l'id a schema (`ciottolo-aggro-1 = Nome` dà il
nome a `macigno`), con un avviso nel `LEGGIMI.md`; se ci sono tutte e due e dicono nomi diversi,
vince quella con l'id vero, che è l'id che resta. La riga della risvegliata (`tizzone-risveglio =`),
finché è vuota, le lascia il nome della sua bestia. Le righe delle forme sparite con i ruoli non
danno errori: `LEGGIMI.md` le nomina a parte e dice che si possono cancellare, tranne quelle delle
8 che avevano un nome (`tizzonante`…), che restano buone perché la Spedizione le legge.

## Com'è fatto

```
src/
  main.ts       sceglie il gioco: l'avventura, o la Spedizione con ?modo=spedizione
                (?modo=sviluppatore è l'avventura col salvataggio di prova: schermi/sviluppo.ts)
  gioco.ts      l'avventura: registra le schermate e parte dal titolo
  carte/        le 41 carte (18 basi, 3 leggendarie, 20 aiuti); forme.ts: le 54 forme evolute e le 6 risvegliate;
                id-di-prima.ts: le 21 che hanno tenuto l'id di prima (senza dipendenze: lo legge anche nomi.ts);
                forme-sparite.ts: le 54 forme che i ruoli hanno tolto, per dirlo a chi ne ha il disegno;
                numeri.ts: tutti i numeri da tarare; i mazzi iniziali da 20; le tre serie di buste
  duello/       le regole del duello, pure e deterministiche (stesso seme, stessa partita):
    regole.ts     preparazione, turni, mana, evocazione ed evoluzione, attacchi ed effetti, il
                  conto dei danni, condizioni, Tramonto, KO, vittoria; il registro con una frase
                  per ogni cosa successa
    ia.ts         l'avversario a punteggi, tre livelli, una mossa alla volta: conta i colpi per
                  il KO e quelli che regge, guarda il mazzo prima di pescare, dà il 15% in più
                  alle forme del suo piano; a via fissa solo per le misure
  avventura/    le regioni e i progressi:
    regioni.ts    le quattro regioni (i nomi provvisori stanno qui) e i posti dei pulsanti sulla mappa
    avversari.ts  le sei palestre e i 22 sfidanti, con mazzi, piani, premi, buste e chi va battuto prima
    partita.ts    collezione, mazzi, sigilli, vittorie, regione: funzioni pure
    economia.ts, sfide.ts, obiettivi.ts   Conchiglie e buste, sfide del giorno, obiettivi
    personaggi.ts l'aspetto dei 23 personaggi, per i ritratti
  scalata/      la Scalata (§8.1 del brief del gameplay): per ora il motore, senza schermo; funzioni pure
    run.ts        una run dal suo seme: tappe, duelli, offerte, mercante, sorprese, fine; vive in Partita.scalata
    mappa.ts, sfidanti.ts, mazzo.ts   le tre isole a bivi; chi sfidi e come cresce; il mazzo del compagno
    ninnoli.ts, modifiche.ts          i ninnoli; cosa ninnoli, potenziamenti e stelle cambiano nel duello
    scalata.ts    quando si apre, come comincia una run, come si riscuote o si abbandona
    numeri.ts     i numeri della Scalata da tarare (quelli del duello restano in carte/numeri.ts)
  asset/        il sistema di sostituzione:
    catalogo.ts   le 252 voci sostituibili, forme e risvegliate comprese, con cartelle, formati e misure (puro: lo usa anche lo script)
    risorse.ts    trova i file in asset/ e li dà al gioco; le prove dall'Officina
    controllo.ts  cosa è sostituito e cosa non va: lo usa `npm run asset`
    valori.ts     asset/VALORI.md: i numeri delle carte e delle forme, e quali ridisegnare
    nomi.ts       asset/nomi.txt: come si legge, il file di partenza e le righe che mancano
  audio/        effetti sintetizzati e musiche di ripiego (brani.ts: le partiture, note.ts: come si leggono)
  grafica/      quello che disegna il codice: la carta vuota e le sue zone, ritratti a pixel,
                sfondi delle regioni, icone
  schermi/      le schermate (titolo, scelta del mazzo, regioni, duello, buste, mazzi, album,
                Bottega, sfide, obiettivi, Officina, finale) più i pezzi comuni: comandi, menu,
                la carta disegnata, il salvataggio
  motore/, dati/, ui/, stile.css   la Spedizione (vedi sotto)
scripts/asset.ts  `npm run asset`
scripts/misure-vie.ts  le misure del brief delle vie con altri semi e più duelli (`node scripts/misure-vie.ts`)
asset/            i tuoi file (vuota = tutto dal codice); LEGGIMI.md, VALORI.md, nomi.txt, CREDITI.md;
                  modelli/ con la carta vuota
test/
  duello.test.ts        le regole del duello, 300 duelli a mosse casuali, l'avversario
  duello-vista.test.ts  il tavolo mostra sempre lo stato vero; i menu offrono solo mosse legali;
                        il foglio «Evolvi», il segno della via, i testi del Tramonto e delle condizioni
  avventura.test.ts     avversari, la strada fino in cima al Faro, buste, salvataggi, curva di difficoltà
  vie-mazzi.test.ts, vie-coppie.test.ts   le misure del brief delle vie (§14); vie.ts le fa per tutti e due
  regioni.test.ts       regioni e palestre, chi apre cosa, i salvataggi di prima, i ritratti
  collezione.test.ts    editor dei mazzi, album, buste, Bottega (cosa c'è, quante ne mancano), Officina
  officina-nomi.test.ts la ricerca dell'Officina con un nome scritto in nomi.txt (finto)
  asset.test.ts         catalogo, controllo della cartella, nomi.txt
  asset-nomi-file.test.ts  i disegni col nome della creatura (Neris.webp), nel gioco, nel controllo e nell'Officina
  asset-risveglio.test.ts  le risvegliate e le forme sparite negli asset, nel LEGGIMI e nei personaggi
  carte-immagine.test.ts  carta immagine e provvisoria, la cromatica, il ritaglio, VALORI.md
  regole-carta.test.ts  le regole accanto alla carta col disegno, l'anteprima sotto il mouse
  sviluppo.test.ts      la modalità sviluppatore: indirizzo e salvataggio a parte, la partita con tutto
                        aperto, ogni pulsante del pannello, le scorciatoie
  grafica.test.ts       durata delle animazioni del duello, carta che si inclina, carte pronte prima del
                        tavolo, forme pronte prima dell'evoluzione
  audio.test.ts         le partiture delle musiche
  scalata-duello.test.ts  ninnoli, potenziamenti e stelle dentro duelli veri; l'avventura identica senza
  scalata-run.test.ts     sblocco, mazzo del compagno, mappa, sfidanti, offerte, mercante, sorprese, fine,
                          pareggio, salvataggio col duello in corso
  (gli altri)           la Spedizione
```

**Regola di fondo**, la stessa della Spedizione: l'interfaccia non calcola niente. Chiede al
motore le mosse possibili e mostra quello che riceve.

### Equilibrio dell'avventura

Tre misure, tutte con l'avversario automatico al posto della persona e con semi fissi (a parità di
codice escono sempre gli stessi numeri):

- `test/avventura.test.ts` fa giocare ogni mazzo iniziale contro ognuno dei 22 avversari (12
  duelli a coppia). È rosso se i membri delle palestre si battono in media meno di due volte su tre
  (o uno di loro meno del 45%), se un avversario si batte meno del 15% o più del 95% in media, se
  più di un duello su dieci finisce a mazzo vuoto o se uno va oltre il 12° turno di chi gioca per
  secondo.
- `test/vie-mazzi.test.ts`: i tre mazzi iniziali fra loro, 400 duelli a coppia. È rosso se un
  mazzo ne batte un altro meno del 35% o più del 65% delle volte, se l'intelligenza libera sceglie
  una via meno di una volta su cinque, o per il mazzo vuoto e i turni come sopra.
- `test/vie-coppie.test.ts`: le coppie di vie, lo stesso mazzo dalle due parti e l'intelligenza a
  via fissa, 360 duelli a coppia. È rosso se una via ne batte un'altra fuori dal 40–60%.

Le stesse misure con altri semi e più duelli: `node scripts/misure-vie.ts [iniziali|vie|livelli|palestre] [semi] [scala]`.

Quello che è venuto fuori misurando (6 dicembre 2026, dopo il passo B del brief delle vie):

| | Prima (passo A) | Adesso |
|---|---|---|
| Mazzi iniziali fra loro (`duello.test.ts`, 200 duelli per ordine) | dal 38% al 59% | dal 38% al 62% |
| Mazzi iniziali a coppia (`vie-mazzi.test.ts`) | — | Favillo–Muschietto 40%, Favillo–Ondina 41%, Muschietto–Ondina 48% |
| Coppie di vie a via fissa | — | Aggro–Control 49%, Aggro–Utility 55%, Control–Utility 53% |
| Vie scelte dall'intelligenza libera | Aggro 47%, Control 52%, Utility 1% | 27%, 40%, 33% |
| Mazzi iniziali: finiti a mazzo vuoto | 26% | 1% |
| Turni per duello (i due insieme) | 16,7 in media, al più 24 | 16,0 in media, al più 23 |
| Livello 2 contro livello 1 | 63% | 63% |
| Membri delle palestre | 67% (il più duro 61%) | 78% (il più duro Ugo, 67%) |
| Maestri | 42% (il più duro 33%) | 54% (la più dura Brunilde, 39%) |
| Campioni e Nico | 44% (il più duro 39%) | 50% (la più dura Selene, 42%) |
| Palestre: finiti a mazzo vuoto | 37% | 1% |

- Con altri due gruppi di semi e il doppio dei duelli i membri stanno al 74–75%, i maestri al
  49–50%, i campioni e Nico al 45–48%; le coppie di vie fra il 46% e il 55%.
- I campioni non sono più duri dei maestri: il livello 3 gioca quasi come il 2 (vince il 48%).
  È un limite noto, scritto nel brief delle vie (§16).
- Il mazzo di Muschietto, che prima batteva Folco, Selene e Aurelio 1 volta su 12 e Nico mai, ora
  li batte da 4 a 8 volte su 12.
- Una persona gioca meglio dell'avversario automatico, quindi questi numeri sono pavimenti.

## La Spedizione (il gioco di prima)

Il roguelike delle fasi 0–5 c'è ancora: dal titolo, «La Spedizione», oppure `?modo=spedizione`
nell'indirizzo. Ha i suoi salvataggi, separati da quelli dell'avventura.

### Come si gioca

- La run ha **tre atti**: la valle, le grotte, la vetta. Ognuno ha la sua **mappa** di 7 piani a bivi
  e un boss in cima (Vorago, Fornace, Tempestra). Ogni nodo mostra già cosa c'è: uno scontro,
  un'**élite** (più forte, lascia un ninnolo), un **evento** «?», il **mercante** o un **riposo**.
  L'ultimo piano prima del boss è sempre un riposo, e ogni atto ha almeno un mercante.
- Nel primo atto si incontrano le 12 creature di partenza, nel secondo anche le altre 6, nel terzo
  solo forme evolute (supreme comprese).
- In scontro hai **3 di energia** a turno e peschi **5 carte**. La selvatica mostra **in anticipo**
  la sua prossima mossa. Il **blocco** para i danni fino al tuo turno successivo.
- I tipi girano in cerchio: brace → germoglio → pietra → tuono → marea → ombra → brace. Contro il
  tipo che batti fai ×1,5; contro quello che ti batte ×0,5 (arrotondato per difetto).
- Porta la selvatica al **25% dei PV** o meno (la tacca sulla barra) e gioca **Cattura**. La
  creatura entra in squadra con metà dei PV e le sue 3 carte. La squadra arriva al massimo a
  **3**: oltre, scegli chi liberare (e con lei se ne vanno le sue carte). Una creatura che hai già
  non si cattura due volte; il boss non si cattura.
- Combatte **una creatura alla volta**: è la sua difesa che conta. Se va KO entra la successiva; se
  cadono tutte, la run è persa. Le carte vengono da tutta la squadra e restano giocabili.
- I PV restano da uno scontro all'altro. Il **riposo** cura il 30% e rialza chi è KO.
- Dopo ogni scontro vinto guadagni **monete** e scegli **1 carta fra 3** da aggiungere al mazzo,
  oppure salti. Dal mercante le monete comprano carte e ninnoli, e una volta per mercante fanno
  dimenticare una carta del mazzo.
- **Evoluzione:** una creatura che vince 4 scontri in squadra (senza finire KO) evolve: più PV, e
  le sue tre carte nel mazzo diventano la versione «+». Ogni creatura di base ha la sua forma evoluta.
  Le tre iniziali (Favillo, Muschietto, Ondina), con altre 4 vittorie, evolvono una seconda volta
  nella **suprema**: ancora più PV e mosse più forti; le carte restano «+».
- I **ninnoli** (12) valgono per tutta la run. Dopo il boss del primo e del secondo atto la squadra
  recupera tutti i PV e scegli uno di tre ninnoli rari.
- Più sali, più le selvatiche sono forti: +12% di PV e +1 di **forza** (danni in più) a piano, e
  ogni atto parte già più in alto. Alcune creature e i boss si **rinforzano** durante lo scontro
  (l'intenzione lo mostra con «↑ forza»).
- La partita si **salva da sola** a ogni azione: chiudi e riapri, e premi «Continua».

#### Fra una run e l'altra

- Ogni run, anche persa al primo piano, vale **frammenti ✦**: 1 per scontro vinto, 3 per élite, 6
  per boss, 2 per cattura, 2 per evoluzione, 12 se arrivi in vetta. Il conto, voce per voce, è
  nella schermata finale.
- I frammenti si spendono nell'**albero dei bonus**: tre rami (Risorse, Squadra, Mazzo), dieci
  nodi, ognuno con uno o più livelli. Un nodo si apre quando quello sopra è al livello richiesto. I
  bonus valgono dall'inizio di ogni run successiva: monete iniziali, sconto dal mercante, un
  ninnolo in partenza, 4 carte fra cui scegliere, PV e vittorie verso l'evoluzione per la creatura
  iniziale, riposo più forte, Colpo+/Difesa+/Cattura+ e un mazzo iniziale più snello.
- Il **Bestiario** segna ogni creatura vista e ogni creatura avuta in squadra. Quelle che non hai
  ancora incontrato restano un'ombra. Una creatura **di base** avuta in squadra si può
  **sbloccare come iniziale** per 40 ✦.
- Nel **Rifugio** ospiti fino a 3 creature già avute in squadra: maturano frammenti anche a
  gioco chiuso (1 l'ora una forma di base, 2 un'evoluta, 3 una suprema) per al massimo 8 ore, poi si fermano
  finché non raccogli. Pieno, con tre evolute, vale 48 ✦: più o meno una run. Premia chi torna,
  non chi lascia il gioco aperto.
- Nella **prima run** compaiono dei consigli, uno alla volta e al momento giusto (la mappa,
  l'energia, la mossa della selvatica, i tipi, la cattura, la ricompensa, il mercante, il
  riposo). Spariscono alla prima azione e non tornano; «Niente consigli» li spegne, e da «Come si
  gioca» si possono rivedere.
- La **sfida del giorno**: la stessa run per tutti, ricavata dalla data (stesso seme, quindi
  stessa mappa, stessi incontri, stesso mercante). La creatura di partenza la sceglie il giorno fra
  tutte le 18 di base, e i bonus dell'albero non valgono: si parte pari. Un tentativo al giorno
  (abbandonata vale zero). Il punteggio: 10 per scontro, 30 per élite, 100 per boss, 15 per
  cattura, 20 per evoluzione, e in vetta 200 più i PV rimasti. Nella schermata iniziale ci sono
  gli ultimi sette giorni, la serie e il record; «Condividi» manda il risultato come testo (menu di
  condivisione sul telefono, appunti da computer), senza svelare la strada. Niente classifica
  online: per quella servirebbe un backend, e il gioco per ora non è pubblicato.
- Suoni sintetizzati (nessun file audio): 🔊/🔇 nell'inizio, nella testata e nello scontro.
- I progressi stanno in una chiave di `localStorage` separata dalla run: perdere l'una non tocca
  l'altra. «Esporta i progressi» scarica un file JSON; «Importa da file» lo rilegge (dopo una
  conferma), così non si perdono cambiando browser.
- Da computer: tasti `1`–`9` per le carte, `E` per finire il turno, `Invio` per andare avanti.

### Com'è fatta

```
src/
  motore/     le regole: pure e deterministiche (stesso seme → stessa partita)
    casuale.ts    dadi con seme (mai Math.random nel motore)
    tipi.ts       i sei tipi e la tabella dei vantaggi
    scontro.ts    turni, carte, blocco, squadra, cattura, mossa della selvatica
    mappa.ts      la mappa a bivi di un atto
    run.ts        la run come macchina a stati: mappa → scontro/evento/mercante/riposo → … →
                  fine atto → … → fine; monete, ninnoli, evoluzione, bonus dell'albero
    sfida.ts      la sfida del giorno: seme e creatura dalla data, punteggio, testo da condividere
    profilo.ts    quello che resta fra le run: frammenti, albero, Bestiario, sblocchi, record,
                  Rifugio (il tempo arriva da fuori: funzioni pure), consigli già visti
  dati/       i contenuti: aggiungere una creatura o una carta vuol dire aggiungere una riga
    carte.ts      57 carte + le loro versioni «+», ricavate con una regola sola
    creature.ts   18 creature di base (tre per tipo), le loro 18 evoluzioni, le 3 supreme delle
                  iniziali, 3 boss, i 3 atti
    ninnoli.ts    12 ninnoli (cosa fanno lo decide il motore, per id)
    eventi.ts     8 eventi con le loro scelte
    albero.ts     i 10 nodi dell'albero dei bonus, con costi e prerequisiti
  ui/         l'interfaccia (DOM + CSS, ridisegnata a ogni cambio di stato)
    app.ts
    ritratto.ts   i ritratti in SVG: gradiente, dettagli per creatura, ornamento del tipo per le
                  evolute; respirano e sbattono le palpebre (animazioni in stile.css)
    eventi.ts     cosa è appena successo, confrontando lo stato di prima e di dopo (puro)
    suono.ts      suoni sintetizzati con Web Audio, letti dagli eventi
    effetti.ts    numeri che volano, mano distribuita, cattura, scena dell'evoluzione, coriandoli
    guida.ts      i consigli della prima run: quale serve adesso (puro)
    salvataggio.ts  la run e il profilo in localStorage (chiavi separate), esporta/importa
  stile.css   prima il telefono; da 900 px in su lo scontro va su tre colonne
test/
  scontro.test.ts    le regole dello scontro, i ninnoli in battaglia
  run.test.ts        mappa, atti, eventi, mercante, evoluzione, run intere
  profilo.test.ts    frammenti, albero, bonus dentro la run, Bestiario, sblocchi, file importati,
                     Rifugio (tetto, frazioni d'ora, orologio all'indietro), consigli
  eventi.test.ts     gli eventi di ogni azione, anche lungo una run intera
  guida.test.ts      quale consiglio compare e quando
  sfida.test.ts      date, sfida uguale per tutti, punteggio, un tentativo al giorno, serie
  giocatore.ts       il giocatore automatico usato dai test della run, del profilo e dell'equilibrio
  equilibrio.test.ts 1.200 run automatiche: allarme se il gioco diventa banale o impossibile,
                     con e senza l'albero intero
```

### Equilibrio della Spedizione

`test/equilibrio.test.ts` fa giocare 200 run per creatura iniziale, dall'inizio alla vetta, al
giocatore automatico di `test/giocatore.ts`. Non ha **nessuna strategia**: gioca le carte da
sinistra, prende la prima ricompensa e la prima scelta degli eventi, compra il primo ninnolo che
può, riposa sotto il 50% e cattura quando può. Una persona gioca molto meglio, quindi la sua
percentuale è un pavimento. Il test diventa rosso se le vittorie escono dalla fascia 3%–60%, o se
meno del 20% delle run arriva al secondo atto.

Fase 1 (un atto solo):

| Taratura | Favillo | Muschietto | Ondina |
|---|---|---|---|
| +8% PV e +1 forza ogni 2 piani, boss 100 PV | 40% | 76% | 82% |
| +12% PV e +1 forza a piano, boss 150 PV | 18% | 42% | 60% |

Fase 2 (tre atti, run intera):

| Taratura | Favillo | Muschietto | Ondina |
|---|---|---|---|
| Fornace 210 PV, +3 forza a giro | 8% | 20% | 12% |
| Fornace 190 PV, +2 forza a giro (ora) | 10% | 28% | 20% |

Con la prima taratura più della metà di chi arrivava al secondo boss si fermava lì. Ogni creatura
iniziale ha un boss che la batte di tipo: Vorago (ombra) per Favillo, Fornace (brace) per
Muschietto, Tempestra (tuono) per Ondina. Per passarlo serve un compagno catturato. È voluto.

Fase 3 (albero dei bonus). L'albero intero costa **1.100 ✦**. Con tutti i bonus il giocatore
automatico vince molto di più, ma il gioco non diventa vinto in partenza (la guardia scatta oltre
l'80%):

| | Favillo | Muschietto | Ondina |
|---|---|---|---|
| Senza bonus | 11% | 30% | 20% |
| Albero intero | 53% | 64% | 57% |

Il ritmo: lo stesso giocatore automatico, spendendo tutto appena può, completa l'albero in **29
run** (12 vinte). Con i primi costi, la metà, bastavano 12 run: troppo poco per una progressione
che deve durare.

## Piano

| Fase | Contenuto | Stato |
|---|---|---|
| 0 | Motore di scontro, scelta della creatura, interfaccia per telefono e computer | fatta |
| 1 | Un atto con la mappa a bivi, la squadra, 12 creature, il boss, le ricompense, il salvataggio | fatta |
| 2 | Tre atti, élite, eventi, mercante, ninnoli, evoluzione, 36 creature + 3 boss | fatta |
| 3 | Progressione fra le run: frammenti, sblocchi, albero dei bonus, Bestiario, esporta/importa | fatta |
| 4 | Grafica vera delle creature, suoni, animazioni, consigli della prima run, Rifugio | fatta |
| 5 | Sfida del giorno con seme comune, storico, serie e risultato da condividere (in locale: niente classifica online) | **fatta** |
| 6 | L'avventura: un gioco di carte collezionabili con mondo da esplorare, sei circoli, il Faro, buste, mazzi, album; la cartella `asset/` per sostituire grafica, suoni e musica | **fatta** |
| 7 | Partite più veloci ([brief](docs/brief-partite-veloci.md)): il duello col mana e i mazzi da 20 (fase 1), il percorso corto per regioni al posto del mondo da esplorare (fase 2), le carte immagine (fase 3), buste da 5 con i doppioni in Conchiglie e i ritocchi grafici (fase 4) | **fatta** |

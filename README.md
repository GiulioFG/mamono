# Creature · il gioco di carte dell'arcipelago

Un'avventura con un gioco di carte collezionabili, per browser: funziona sul telefono e sul
computer. Progetto personale. Creature, personaggi, luoghi, grafica e musica sono **originali**.
Dentro c'è anche la **Spedizione**, il roguelike delle prime fasi (vedi in fondo).

## Avvio

```bash
npm install
npm run dev      # http://localhost:5173 (anche dal telefono sulla stessa rete: --host è già attivo)
npm test         # regole del duello, avventura, asset, Spedizione, equilibrio
npm run build    # controllo dei tipi + build in dist/
npm run asset    # controlla la cartella asset/ e riscrive asset/LEGGIMI.md
```

Se `npm test` dice «Cannot find native binding», npm ha saltato un pezzo di rolldown: cancella
`node_modules` e `package-lock.json` e rilancia `npm install`.

## L'avventura

### La storia, in breve

- Si parte dall'**Osservatorio** della professoressa Iride. Lì scegli il primo mazzo fra tre:
  **Fiamma e Foglia**, **Roccia e Fulmine**, **Onda e Ombra**. Ognuno batte uno degli altri due e
  perde col terzo, come carta-forbice-sasso. Poi il duello di prova con Teo, il suo assistente.
- Sulla **mappa dell'arcipelago** ci sono sei **circoli**, uno per tipo: la Fucina (Brace), la
  Serra (Germoglio), la Cava (Pietra), la Torre dei Venti (Tuono), il Porto (Marea), la Biblioteca
  (Ombra). In ognuno due **membri** e un **maestro**: il maestro accetta la sfida dopo che hai
  battuto i suoi due membri, e se lo batti ti dà il **sigillo** del circolo. L'ordine dei circoli
  lo scegli tu.
- Con i sei sigilli si apre il **Faro**: tre guardiani in fila e, in cima, Nico, il tuo rivale.
- Ogni vittoria vale **buste** da 9 carte. La prima vittoria contro qualcuno vale di più (un
  maestro dà due buste); le **rivincite** si fanno quante volte vuoi e danno una busta. Perdere
  non costa niente.
- Tre serie di buste: **Sorgente** (le carte di base), **Abisso** (sei creature nuove e gli aiuti
  più cattivi), **Corona** (più rare, e una volta su cinque una leggendaria: si vincono al Faro).
- Il **mazzo**: 40 carte, al massimo 3 copie della stessa carta. Le **energie** sono illimitate:
  non si collezionano, si aggiungono e basta. Ci sono quattro posti per i mazzi; si gioca con
  quello scelto come «in uso».
- L'**album** mostra le 59 carte: quelle che hai, quelle solo viste (in mano a un avversario) e
  quelle ancora coperte.
- Le tre creature iniziali (Favillo, Muschietto, Ondina) hanno un **terzo stadio**, la suprema:
  **Fiammagno**, **Selvarbo**, **Marosone**. Si gioca sopra l'evoluta, mai nello stesso turno in
  cui l'evoluta è arrivata; sono rare, escono dalle buste Sorgente e Corona, e al Faro ogni
  guardiano ne gioca una.
- La partita si **salva da sola**. Dalle opzioni si esporta e si reimporta come file.

### Il duello

- 40 carte a testa. Si pescano 7 carte; chi non ha creature **Base** rimescola e ripesca, e
  l'altro pesca una carta in più per ogni volta.
- Si mettono da parte i **premi** coperti: 2 nel duello di prova, 3 coi membri, 4 coi maestri, 5
  coi guardiani, 6 in cima al Faro. Ogni creatura avversaria messa KO vale un premio.
- Si **vince** prendendo l'ultimo premio, o quando l'avversario resta senza creature in campo, o
  quando all'inizio del suo turno non può pescare.
- In campo: una creatura **attiva** e fino a 5 in **panchina**.
- Nel tuo turno peschi una carta, poi in qualunque ordine: metti creature Base in panchina, fai
  **evolvere** (mai nel primo turno di nessuno dei due, né una creatura entrata in questo turno),
  attacchi **una energia**, giochi quanti **aiuti** vuoi, ti **ritiri** al massimo una volta
  (scartando tante energie quanto il costo di ritirata). Poi **attacchi**, e il turno finisce.
- I tipi girano in cerchio: brace → germoglio → pietra → tuono → marea → ombra → brace. Ognuno
  batte il successivo: chi colpisce la sua **debolezza** fa danni **×2**; alcune creature hanno una
  **resistenza** (−20). Valgono solo sull'attiva.
- **Condizioni** (solo sull'attiva; tornare in panchina o evolvere le toglie): **avvelenata** 10
  danni a ogni fine turno; **addormentata** non attacca né si ritira, e a fine turno una moneta la
  sveglia; **paralizzata** non attacca né si ritira fino alla fine del suo prossimo turno;
  **confusa** quando attacca lancia una moneta, e con croce si fa 20 danni e l'attacco salta.
- Alcuni attacchi lanciano **monete**: per fare più danni, per attaccare una condizione, o tutto o
  niente.

### Comandi

| | Tastiera | Telefono |
|---|---|---|
| Muoversi, scegliere | frecce o WASD | la croce sullo schermo; sulla mappa si tocca il luogo |
| A (parla, conferma) | Z, J, Spazio o Invio | il tasto rosso |
| B (indietro) | X, K o Backspace | il tasto viola |
| START (menu) | Esc, M o P | START |

Nel duello si gioca anche col dito o col mouse: si tocca una carta della mano o una creatura in
campo e compare cosa ci si può fare; tenendo premuto si vede la carta per intero. Il menu del
duello ha il registro di tutto quello che è successo, gli scarti e le regole.

Le carte si possono anche **trascinare** dove vanno, senza passare dal menu: appena la prendi si
illuminano i posti dove può andare, e la barra dei messaggi dice cosa succede lasciandola lì.

- un'energia o un'evoluzione sulla creatura che la riceve, e così un aiuto che agisce su una
  creatura (tua o avversaria);
- una creatura Base in panchina;
- un aiuto che non chiede un bersaglio in un punto qualunque del campo;
- una creatura dalla tua panchina al posto dell'attiva: ritirata (la barra dice quante energie
  scarti) o, dopo un KO, la nuova attiva;
- in preparazione, le Base sul posto dell'attiva o in panchina (e dal campo di nuovo in mano).

Lasciata fuori dalle luci, o di nuovo sopra la mano, la carta torna in mano; e un tocco un po'
storto non gioca niente. Una carta che adesso non si può giocare non si
stacca: la barra dice perché. Sul telefono un gesto quasi orizzontale fa scorrere la mano,
appena sale prende la carta.

Dall'Osservatorio, Iride spiega le regole e dà un consiglio su dove andare; il terminale accanto
agli scaffali apre i mazzi. Nel menu di pausa (START) ci sono mazzi, album, Officina degli asset,
opzioni (volumi, velocità del testo e dell'avversario, esporta/importa) e il ritorno al titolo.

## Cambiare grafica, suoni e musica (la cartella `asset/`)

Ogni cosa che si vede o si sente nel gioco ha una versione **fatta dal codice**: le creature
disegnate in SVG, la pixel art del mondo, i suoni sintetizzati, le musiche a 8 bit composte per
questo gioco. La cartella `asset/` serve a **sostituirle** con file tuoi, una alla volta, senza
toccare il codice:

```
asset/creature/favillo.png       → l'illustrazione di Favillo, su carte, album e duelli
asset/personaggi/giocatore.png   → il tuo personaggio che cammina nel mondo
asset/tile/erba.png              → la tessera d'erba degli interni
asset/musica/duello.mp3          → la musica dei duelli
asset/font/testo.woff2           → il carattere di tutto il gioco
```

Sono **207 voci** in 11 cartelle: creature, aiuti, simboli delle energie, personaggi (sprite),
ritratti, tessere del mondo, mappa e simboli dei luoghi, interfaccia (logo, retro delle carte,
buste, sigilli, sfondi), effetti sonori, musiche, carattere.

1. L'elenco completo, con il nome di ogni file, la misura consigliata e cosa hai già sostituito,
   è in **[`asset/LEGGIMI.md`](asset/LEGGIMI.md)**.
2. Metti il file con il nome giusto nella cartella giusta. Con `npm run dev` acceso il gioco si
   ricarica da solo.
3. **`npm run asset`** controlla i nomi: ti dice quali file il gioco non userà e perché (nome
   sbagliato, maiuscole, cartella sbagliata, estensione non ammessa), con il nome giusto quando
   lo indovina, e aggiorna `LEGGIMI.md`.
4. Dentro il gioco, dal titolo, l'**Officina degli asset** mostra ogni voce con quello che il
   gioco sta usando, e permette di **provare** un file dal computer prima di copiarlo.

Per tornare alla versione del codice basta cancellare il file. Se usi immagini o suoni presi da
internet, annota autore e licenza in `asset/CREDITI.md` (per le licenze CC-BY è obbligatorio).

### I nomi delle creature: `asset/nomi.txt`

Una riga per creatura, `favillo = Favillo`: cambi il nome **dopo** l'uguale e il gioco lo usa
dappertutto (carte, album, duelli, Spedizione). Quello **prima** dell'uguale resta com'è: è il
nome del file dell'immagine (`asset/creature/favillo.png`) e quello che c'è nei salvataggi, quindi
rinominare una creatura non rompe le partite salvate. Il file lo crea `npm run asset` la prima
volta, con tutti i nomi di adesso; poi lo stesso comando lo controlla (righe senza «=», creature
che non esistono, due creature con lo stesso nome, nomi oltre 12 lettere che sulle carte piccole
si vedono tagliati). Una riga sbagliata si ignora da sola, le altre valgono. I test usano sempre
i nomi del codice, quindi rinominare non li fa diventare rossi.

## Com'è fatto

```
src/
  main.ts       sceglie il gioco: l'avventura, o la Spedizione con ?modo=spedizione
  gioco.ts      l'avventura: registra le schermate e parte dal titolo
  carte/        le carte: 42 creature con i loro attacchi, 6 energie, 11 aiuti; i mazzi iniziali;
                le tre serie di buste
  duello/       le regole del duello, pure e deterministiche (stesso seme, stessa partita):
    regole.ts     preparazione, turni, attacchi, debolezze, condizioni, premi, vittoria; il
                  registro con una frase per ogni cosa successa
    ia.ts         l'avversario a punteggi, tre livelli, una mossa alla volta
  avventura/    il mondo e i progressi:
    avversari.ts  i 24 avversari con mazzi, premi, buste e chi va battuto prima
    luoghi.ts     le stanze (mappa a caselle), chi ci sta, cosa dice
    partita.ts    collezione, mazzi, sigilli, vittorie, storia: funzioni pure
    personaggi.ts l'aspetto dei 31 personaggi
  asset/        il sistema di sostituzione:
    catalogo.ts   le 207 voci sostituibili, con cartelle, formati e misure (puro: lo usa anche lo script)
    risorse.ts    trova i file in asset/ e li dà al gioco; le prove dall'Officina
    controllo.ts  cosa è sostituito e cosa non va: lo usa `npm run asset`
  audio/        effetti sintetizzati e musiche di ripiego (brani.ts: le partiture, note.ts: come si leggono)
  grafica/      la pixel art disegnata dal codice: sprite, tessere, mappa, ritratti, icone
  schermi/      le schermate (titolo, luogo, mondo, duello, buste, mazzi, album, Officina, finale)
                più i pezzi comuni: comandi, menu, dialoghi, la carta disegnata, il salvataggio
  motore/, dati/, ui/, stile.css   la Spedizione (vedi sotto)
scripts/asset.ts  `npm run asset`
asset/            i tuoi file (vuota = tutto dal codice); LEGGIMI.md e CREDITI.md
test/
  duello.test.ts        le regole del duello, 300 duelli a mosse casuali, l'avversario
  duello-vista.test.ts  il tavolo mostra sempre lo stato vero; i menu offrono solo mosse legali
  avventura.test.ts     avversari, la strada fino in cima al Faro, buste, salvataggi, curva di difficoltà
  mondo.test.ts         stanze percorribili, porte, chi sta dove, la mappa
  collezione.test.ts    editor dei mazzi, album, buste, Officina
  asset.test.ts         catalogo e controllo dei nomi
  audio.test.ts         le partiture delle musiche
  (gli altri)           la Spedizione
```

**Regola di fondo**, la stessa della Spedizione: l'interfaccia non calcola niente. Chiede al
motore le mosse possibili e mostra quello che riceve.

### Equilibrio dell'avventura

`test/avventura.test.ts` fa giocare ogni mazzo iniziale contro ognuno dei 24 avversari (12 duelli
a coppia), con l'avversario automatico al posto della persona. Il test è rosso se Teo, il duello
di prova, si vince meno del 70% delle volte, o se un avversario si batte meno del 15% o più del
95% in media.

Quello che è venuto fuori misurando (dicembre 2026):

- I **tre mazzi iniziali** si battono a carta-forbice-sasso (da 50/50 a 70/30 secondo la
  coppia, a favore di chi ha il tipo giusto). Con coppie di tipi opposte un mazzo batteva l'altro su tutti e due i tipi.
- Il **livello** dell'avversario cambia come gioca, quasi niente quanto vince: contro il livello
  2, l'1 vince il 55%, il 2 il 53%, il 3 il 54% (504 duelli ciascuno, mazzi diversi). Pesano il
  mazzo, la mano e le monete. Per questo la difficoltà sta nei mazzi e nei premi.
- Con un mazzo iniziale nudo si vince fra il 25% e il 95% in media contro ognuno: nessuno è un
  muro, ma un maestro del tipo sbagliato sì (Brunilde contro Fiamma e Foglia: 8%). Le buste servono
  a quello.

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

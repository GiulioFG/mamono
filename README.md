# Creature · gioco di carte (nome provvisorio)

Gioco di carte roguelike con creature da catturare e far evolvere, per browser: funziona sul telefono e sul
computer. Progetto personale. Le creature sono **originali**.

## Avvio

```bash
npm install
npm run dev      # http://localhost:5173 (anche dal telefono sulla stessa rete: --host è già attivo)
npm test         # regole, run completa ed equilibrio
npm run build    # controllo dei tipi + build in dist/
```

Se `npm test` dice «Cannot find native binding», npm ha saltato un pezzo di rolldown: cancella
`node_modules` e `package-lock.json` e rilancia `npm install`.

## Come si gioca

- La run ha **tre atti**: la valle, le grotte, la vetta. Ognuno ha la sua **mappa** di 7 piani a bivi
  e un boss in cima (Vorago, Fornace, Tempestra). Ogni nodo mostra già cosa c'è: uno scontro,
  un'**élite** (più forte, lascia un ninnolo), un **evento** «?», il **mercante** o un **riposo**.
  L'ultimo piano prima del boss è sempre un riposo, e ogni atto ha almeno un mercante.
- Nel primo atto si incontrano le 12 creature di partenza, nel secondo anche le altre 6, nel terzo
  solo forme evolute.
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
- I **ninnoli** (12) valgono per tutta la run. Dopo il boss del primo e del secondo atto la squadra
  recupera tutti i PV e scegli uno di tre ninnoli rari.
- Più sali, più le selvatiche sono forti: +12% di PV e +1 di **forza** (danni in più) a piano, e
  ogni atto parte già più in alto. Alcune creature e i boss si **rinforzano** durante lo scontro
  (l'intenzione lo mostra con «↑ forza»).
- La partita si **salva da sola** a ogni azione: chiudi e riapri, e premi «Continua».

### Fra una run e l'altra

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
  gioco chiuso (1 l'ora una forma di base, 2 un'evoluta) per al massimo 8 ore, poi si fermano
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

## Com'è fatto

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
    creature.ts   18 creature di base (tre per tipo), le loro 18 evoluzioni, 3 boss, i 3 atti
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

**Regola di fondo:** l'interfaccia non calcola niente. Chiede al motore e mostra quello che riceve.

## Equilibrio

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

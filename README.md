# Creature · gioco di carte (nome provvisorio)

Gioco di carte roguelike con creature da catturare, per browser: funziona sul telefono e sul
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

- Sulla **mappa** sali per 7 piani a bivi fino al boss. Ogni nodo mostra già chi incontrerai, oppure
  un riposo. L'ultimo piano prima del boss è sempre un riposo.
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
- Dopo ogni scontro vinto scegli **1 carta fra 3** da aggiungere al mazzo, oppure salti.
- Più sali, più le selvatiche sono forti: +12% di PV e +1 di **forza** (danni in più) a piano.
- La partita si **salva da sola** a ogni azione: chiudi e riapri, e premi «Continua».
- Da computer: tasti `1`–`9` per le carte, `E` per finire il turno, `Invio` per andare avanti.

## Com'è fatto

```
src/
  motore/     le regole: pure e deterministiche (stesso seme → stessa partita)
    casuale.ts    dadi con seme (mai Math.random nel motore)
    tipi.ts       i sei tipi e la tabella dei vantaggi
    scontro.ts    turni, carte, blocco, squadra, cattura, mossa della selvatica
    mappa.ts      la mappa a bivi dell'atto
    run.ts        la run come macchina a stati: mappa → scontro → ricompensa/riposo → … → fine
  dati/       i contenuti: aggiungere una creatura o una carta vuol dire aggiungere una riga
    carte.ts      39 carte
    creature.ts   12 selvatiche (due per tipo) + il boss
  ui/         l'interfaccia (DOM + CSS, ridisegnata a ogni cambio di stato)
    app.ts
    ritratto.ts   ritratti PROVVISORI in SVG, uno per creatura
    salvataggio.ts  la run in localStorage, con controllo di versione
  stile.css   prima il telefono; da 900 px in su lo scontro va su tre colonne
test/
  scontro.test.ts    le regole dello scontro
  run.test.ts        mappa e run, compresa una run intera col giocatore automatico
  equilibrio.test.ts 900 run automatiche: allarme se il gioco diventa banale o impossibile
```

**Regola di fondo:** l'interfaccia non calcola niente. Chiede al motore e mostra quello che riceve.

## Equilibrio

`test/equilibrio.test.ts` fa giocare 300 run per creatura iniziale a un giocatore automatico
**senza strategia**: gioca le carte da sinistra, prende la prima ricompensa, riposa sotto il 50% e
cattura quando può. Una persona gioca molto meglio, quindi la sua percentuale è un pavimento. Il
test diventa rosso se esce dalla fascia 5%–70%.

| Taratura | Favillo | Muschietto | Ondina |
|---|---|---|---|
| Prima (+8% PV e +1 forza ogni 2 piani, boss 100 PV) | 40% | 76% | 82% |
| Ora (+12% PV e +1 forza a piano, boss 150 PV) | 18% | 42% | 60% |

Favillo è indietro perché il boss è di ombra, che batte la brace: serve catturare un compagno per
affrontarlo. È voluto.

## Piano

| Fase | Contenuto | Stato |
|---|---|---|
| 0 | Motore di scontro, scelta della creatura, interfaccia per telefono e computer | fatta |
| 1 | Un atto con la mappa a bivi, la squadra, 12 creature, il boss, le ricompense, il salvataggio | **fatta** |
| 2 | Tre atti, élite, eventi, mercante, ninnoli, evoluzione | |
| 3 | Progressione fra le run: frammenti, sblocchi, albero dei bonus, Bestiario | |
| 4 | Grafica vera delle creature, suoni, animazioni, tutorial, Rifugio | |

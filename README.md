# Creature · gioco di carte (nome provvisorio)

Gioco di carte roguelike con creature da catturare, per browser: funziona sul telefono e sul
computer. Progetto personale. Le creature sono **originali**.

## Avvio

```bash
npm install
npm run dev      # http://localhost:5173 (anche dal telefono sulla stessa rete: --host è già attivo)
npm test         # regole del motore
npm run build    # controllo dei tipi + build in dist/
```

## Come si gioca (fase 0)

- Ogni turno hai **3 di energia** e peschi **5 carte**.
- La creatura selvatica mostra **in anticipo** la mossa successiva.
- Il **blocco** para i danni fino al tuo turno successivo.
- I tipi girano in cerchio: brace → germoglio → pietra → tuono → marea → ombra → brace. Contro il
  tipo che batti fai ×1,5; contro quello che ti batte, ×0,5 (arrotondato per difetto).
- Porta la selvatica al **25% dei PV** o meno (la tacca sulla barra) e gioca **Cattura**.
- Da computer: tasti `1`–`9` per giocare le carte, `E` per finire il turno, `Invio` per lo scontro
  successivo.

## Com'è fatto

```
src/
  motore/     le regole: pure e deterministiche (stesso seme → stessa partita)
    casuale.ts    dadi con seme (mai Math.random nel motore)
    tipi.ts       i sei tipi e la tabella dei vantaggi
    scontro.ts    turni, carte, blocco, cattura, mossa della selvatica
  dati/       i contenuti: aggiungere una creatura o una carta vuol dire aggiungere una riga
    carte.ts
    creature.ts
  ui/         l'interfaccia (DOM + CSS, ridisegnata a ogni cambio di stato)
    app.ts
    ritratto.ts   ritratti PROVVISORI in SVG, uno per tipo
  stile.css   prima il telefono; da 900 px in su tre colonne
test/         Vitest sul motore, compresa una partita intera per ogni accoppiamento
```

**Regola di fondo:** l'interfaccia non calcola niente. Chiede al motore (`puoGiocare`,
`giocaCarta`, `fineTurno`, `intenzioneNemico`, `dannoPrevisto`) e mostra quello che riceve.

## Piano

| Fase | Contenuto | Stato |
|---|---|---|
| 0 | Motore di scontro, scelta della creatura, interfaccia per telefono e computer | **fatta** |
| 1 | Un atto con la mappa a bivi, la squadra (le catturate entrano col loro mazzo), 12 creature, boss, salvataggio | |
| 2 | Tre atti, élite, eventi, mercante, ninnoli, evoluzione, simulatore di bilanciamento | |
| 3 | Progressione fra le run: frammenti, sblocchi, albero dei bonus, Bestiario | |
| 4 | Grafica vera delle creature, suoni, animazioni, tutorial, Rifugio | |

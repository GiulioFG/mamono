import { describe, expect, it } from "vitest";
import { carta, ID_CARTE } from "../src/carte/carte.ts";
import { forma } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import type { CartaAiuto } from "../src/carte/modello.ts";
import { mossaIA, preparaIA } from "../src/duello/ia.ts";
import { LIMITI_GIOCO, limitaLivello3 } from "../src/duello/ia3.ts";
import { altro, chiTocca, esegui, EVENTI, nuovoDuello, type Azione, type Lato, type StatoDuello } from "../src/duello/regole.ts";

/**
 * Il livello 3 (brief del gameplay nuovo, §7) non bara: decide solo con quello che una persona al
 * suo posto vede. Il tavolo, quante carte ha in mano l'avversario, le proprie carte che restano
 * nel mazzo e nei premi, l'evento annunciato; non la mano avversaria, non la lista del mazzo
 * avversario (scelta dell'utente dell'08/12/2026: le carte che non ha visto le immagina fra tutte
 * quelle possibili), non l'ordine dei mazzi e dei premi, non l'evento ancora coperto, non il seme
 * del duello.
 */

/**
 * I tavoli su cui il livello 3 deve decidere, presi da duelli veri contro il livello 2: ogni sua
 * mossa dei primi quattro turni (lì l'evento è ancora coperto) e poi altre, fino a `quante` per
 * duello. Una mossa alla volta, come la chiede l'interfaccia, non `turnoIA`.
 */
function tavoli(duelli: number, quante: number): Array<{ s: StatoDuello; lato: Lato }> {
  const fuori: Array<{ s: StatoDuello; lato: Lato }> = [];
  for (let k = 1; k <= duelli; k++) {
    const tre: Lato = k % 2 === 0 ? 0 : 1;
    let s = nuovoDuello({ seme: 700 + k, mazzi: [MAZZI_INIZIALI[k % 3].carte, MAZZI_INIZIALI[(k + 1) % 3].carte], nomi: ["A", "B"] });
    s = preparaIA(preparaIA(s, 0, 2), 1, 2);
    let presi = 0;
    for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
      const l = chiTocca(s);
      if (l === tre && (s.fase === "turno" || s.fase === "promozione") && (s.turno <= 4 || presi++ < quante)) fuori.push({ s, lato: l });
      s = esegui(s, l, mossaIA(s, l, l === tre ? 3 : 2));
    }
  }
  return fuori;
}

/**
 * La mossa senza quello che dipende da carte che si guardano solo giocandola: la Bussola e il Seme
 * dicono quale carta prendono, non a che posto del mazzo sta (il mazzo lo sfogli quando li giochi);
 * della Lente conta che si gioca, non l'ordine, che si sceglie guardando le carte scoperte; del
 * Furto che si attacca, non quale aiuto si prende dalla mano che l'attacco mostra.
 */
function senzaCarteGuardate(s: StatoDuello, lato: Lato, m: Azione): unknown {
  const g = s.giocatori[lato];
  if (m.a === "aiuto" && m.bersaglio) {
    const e = (carta(g.mano[m.mano]) as CartaAiuto).effetto;
    if ((e === "cerca-creatura" || e === "seme") && m.bersaglio.indice !== undefined) return { a: m.a, mano: m.mano, carta: g.mazzo[m.bersaglio.indice] };
    if (e === "lente") return { a: m.a, mano: m.mano };
  }
  if (m.a === "attacca" && g.attiva && forma(g.attiva.carta).attacco.effetto?.e === "furto") return { a: m.a };
  return m;
}

/**
 * Le carte nascoste di `chi` rimescolate fra mano, mazzo e premi, ognuno della sua grandezza: le
 * stesse carte, altrove. Un mescolamento fisso (le dispari prima, rovesciate), non casuale: il test
 * deve dare sempre lo stesso esito.
 */
function rimescolaNascoste(s: StatoDuello, chi: Lato): StatoDuello {
  const t = structuredClone(s);
  const g = t.giocatori[chi];
  const tutte = [...g.mano, ...g.mazzo, ...g.premi];
  const altre = [...tutte.filter((_, i) => i % 2 === 1).reverse(), ...tutte.filter((_, i) => i % 2 === 0)];
  g.mano = altre.splice(0, g.mano.length);
  g.mazzo = altre.splice(0, g.mazzo.length);
  g.premi = altre;
  return t;
}

/**
 * Le carte nascoste di `chi` sostituite con altre che il suo mazzo non ha, tante quante ne ha in
 * mano, nel mazzo e nei premi: carte diverse, stesse grandezze. Prese in ordine di album dalla
 * `giro`-esima in poi, così la composizione cambia davvero (tipi, basi, aiuti). Lancia se non ce ne
 * sono abbastanza, invece di provare una variante più piccola senza dirlo.
 */
function altreCarte(s: StatoDuello, chi: Lato, giro: number): StatoDuello {
  const t = structuredClone(s);
  const g = t.giocatori[chi];
  const campo = [g.attiva, ...g.panchina].filter((ig) => ig !== null).map((ig) => forma(ig.carta).linea);
  const sue = new Set([...g.mano, ...g.mazzo, ...g.premi, ...g.scarti, ...campo]);
  const libere = ID_CARTE.filter((id) => !sue.has(id));
  const altre = [...libere.slice(giro % libere.length), ...libere.slice(0, giro % libere.length)];
  if (altre.length < g.mano.length + g.mazzo.length + g.premi.length) throw new Error("Non ci sono abbastanza carte che il mazzo non ha.");
  g.mano = altre.splice(0, g.mano.length);
  g.mazzo = altre.splice(0, g.mazzo.length);
  g.premi = altre.splice(0, g.premi.length);
  return t;
}

describe("il livello 3 (brief del gameplay nuovo, §7)", () => {
  it("fa la stessa mossa se cambiano la mano avversaria, le sue carte nascoste, l'ordine dei mazzi, l'evento coperto e il seme", () => {
    // Senza istinto pensa a ogni mossa; con quello del gioco una parte dei turni la gioca come il
    // livello 2, e anche la moneta che lo decide non deve vedere niente di nascosto.
    for (const istinto of [0, LIMITI_GIOCO.istinto]) {
      const prima = limitaLivello3({ ...LIMITI_GIOCO, nodi: 100, istinto });
      try {
        const casi = tavoli(6, 8);
        let coperti = 0;
        for (const { s, lato } of casi) {
          const attesa = senzaCarteGuardate(s, lato, mossaIA(s, lato, 3));
          const varianti: Array<[string, StatoDuello]> = [["mano e mazzo dell'avversario", rimescolaNascoste(s, altro(lato))]];
          // Non sa nemmeno QUALI carte gli restano: altre carte, stesse grandezze (due composizioni).
          varianti.push(["altre carte nascoste dell'avversario", altreCarte(s, altro(lato), 0)]);
          varianti.push(["altre carte nascoste dell'avversario, un'altra volta", altreCarte(s, altro(lato), 7)]);
          const mioMazzo = structuredClone(s);
          mioMazzo.giocatori[lato].mazzo.reverse();
          varianti.push(["l'ordine del mio mazzo", mioMazzo]);
          varianti.push(["il seme", { ...structuredClone(s), seme: s.seme ^ 0x5bd1e995 }]);
          if (s.eventoCoperto) {
            coperti++;
            for (const e of EVENTI.filter((x) => x !== s.eventoCoperto)) varianti.push([`l'evento coperto ${e}`, { ...structuredClone(s), eventoCoperto: e }]);
          }
          const tutto = altreCarte(s, altro(lato), 3);
          tutto.giocatori[lato].mazzo.reverse();
          tutto.seme = s.seme ^ 0x5bd1e995;
          varianti.push(["tutto insieme", tutto]);
          for (const [cosa, t] of varianti) {
            expect(senzaCarteGuardate(t, lato, mossaIA(t, lato, 3)), `istinto ${istinto}, turno ${s.turno}, ${s.fase}: ${cosa}`).toEqual(attesa);
          }
        }
        // Che il test guardi davvero qualcosa: abbastanza tavoli, e alcuni con l'evento ancora coperto.
        expect(casi.length).toBeGreaterThan(50);
        expect(coperti).toBeGreaterThan(2);
      } finally {
        limitaLivello3(prima);
      }
    }
    // Da solo dura circa due secondi; con gli altri file in parallelo supera i cinque di vitest.
  }, 30_000);

  it("coi limiti del gioco, dove la risposta si guarda in più mondi, non bara lo stesso", () => {
    // A 100 nodi (quelli dei test) le giocate hanno 25 nodi e la risposta si guarda solo nel primo
    // mondo; a 6000 arriva al sesto (contato l'08/12/2026: 12 di questi 13 tavoli; nell'altro
    // l'attacco vince subito, e `mossaIA` lo gioca prima di chiedere al livello 3). Pochi tavoli e una variante sola, con tutto cambiato insieme, perché a questi
    // limiti una mossa costa qualche centesimo di secondo. Senza istinto: con l'istinto più di metà
    // dei turni non arriverebbe alla risposta.
    const prima = limitaLivello3({ ...LIMITI_GIOCO, istinto: 0 });
    try {
      const casi = tavoli(2, 6);
      for (const { s, lato } of casi) {
        const tutto = altreCarte(s, altro(lato), 5);
        tutto.giocatori[lato].mazzo.reverse();
        tutto.seme = s.seme ^ 0x5bd1e995;
        if (s.eventoCoperto) tutto.eventoCoperto = EVENTI.find((e) => e !== s.eventoCoperto);
        expect(senzaCarteGuardate(tutto, lato, mossaIA(tutto, lato, 3)), `turno ${s.turno}, ${s.fase}`).toEqual(senzaCarteGuardate(s, lato, mossaIA(s, lato, 3)));
      }
      expect(casi.length).toBeGreaterThan(10);
    } finally {
      limitaLivello3(prima);
    }
  }, 30_000);

  it("la mossa non dipende da cosa ha pensato prima", () => {
    // I tavoli già valutati restano in memoria fra una chiamata e l'altra: chiedere gli stessi tavoli
    // in un altro ordine deve dare le stesse mosse.
    const casi = tavoli(3, 6);
    const avanti = casi.map(({ s, lato }) => mossaIA(s, lato, 3));
    const indietro = [...casi].reverse().map(({ s, lato }) => mossaIA(s, lato, 3)).reverse();
    expect(indietro).toEqual(avanti);
  });
});

import { describe, expect, it } from "vitest";
import { carta } from "../src/carte/carte.ts";
import { forma } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import type { CartaAiuto } from "../src/carte/modello.ts";
import { mossaIA, preparaIA } from "../src/duello/ia.ts";
import { LIMITI_GIOCO, limitaLivello3 } from "../src/duello/ia3.ts";
import { altro, chiTocca, esegui, EVENTI, nuovoDuello, type Azione, type Lato, type StatoDuello } from "../src/duello/regole.ts";

/**
 * Il livello 3 (brief del gameplay nuovo, §7) non bara: decide solo con quello che una persona al
 * suo posto vede. Il tavolo, quante carte ha in mano l'avversario, le carte che ognuno ha ancora da
 * qualche parte (il mazzo meno quelle viste), l'evento annunciato; non la mano avversaria, non
 * l'ordine dei mazzi e dei premi, non l'evento ancora coperto, non il seme del duello.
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

describe("il livello 3 (brief del gameplay nuovo, §7)", () => {
  it("fa la stessa mossa se cambiano la mano avversaria, l'ordine dei mazzi, l'evento coperto e il seme", () => {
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
          const mioMazzo = structuredClone(s);
          mioMazzo.giocatori[lato].mazzo.reverse();
          varianti.push(["l'ordine del mio mazzo", mioMazzo]);
          varianti.push(["il seme", { ...structuredClone(s), seme: s.seme ^ 0x5bd1e995 }]);
          if (s.eventoCoperto) {
            coperti++;
            for (const e of EVENTI.filter((x) => x !== s.eventoCoperto)) varianti.push([`l'evento coperto ${e}`, { ...structuredClone(s), eventoCoperto: e }]);
          }
          const tutto = rimescolaNascoste(structuredClone(s), altro(lato));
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
  });

  it("la mossa non dipende da cosa ha pensato prima", () => {
    // I tavoli già valutati restano in memoria fra una chiamata e l'altra: chiedere gli stessi tavoli
    // in un altro ordine deve dare le stesse mosse.
    const casi = tavoli(3, 6);
    const avanti = casi.map(({ s, lato }) => mossaIA(s, lato, 3));
    const indietro = [...casi].reverse().map(({ s, lato }) => mossaIA(s, lato, 3)).reverse();
    expect(indietro).toEqual(avanti);
  });
});

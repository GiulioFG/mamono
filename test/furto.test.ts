import { describe, expect, it, vi } from "vitest";
import type { Creatura } from "../src/carte/modello.ts";

// Il Furto stava solo sulle forme sparite con la fase 2 del brief del gameplay nuovo (§4.5), ma il
// ramo resta in `regole.ts` e in `ia.ts` per quando tornerà su una forma. Qui lo si presta a
// Favillo Utility 1: senza, nessun test lo eserciterebbe più. Un file a parte perché `vi.mock`
// vale per tutto il file (come `tetto-bonus.test.ts`).
vi.mock("../src/carte/forme.ts", async (originale) => {
  const vero = await originale<typeof import("../src/carte/forme.ts")>();
  const f = vero.forma("favillo-utility-1");
  const ladro: Creatura = { ...f, attacco: { ...f.attacco, effetto: { e: "furto" } } };
  return { ...vero, forma: (id: string) => (id === "favillo-utility-1" ? ladro : vero.forma(id)) };
});

import { carta } from "../src/carte/carte.ts";
import { forma } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { mossaIA, type Livello } from "../src/duello/ia.ts";
import { LIMITI_GIOCO, limitaLivello3 } from "../src/duello/ia3.ts";
import { bersagliAttacco, esegui, nuovoDuello, type InGioco, type StatoDuello } from "../src/duello/regole.ts";

let progressivo = 1;
const inGioco = (carta: string): InGioco => ({ id: progressivo++, carta, danni: 0, veleno: false, stato: null, entrataAlTurno: 0 });

/** Tu con Favillo Utility 1 (il Furto) contro Grevo, al turno 3, senza mana: o attacchi o passi. */
function tavolo(manoSua: string[]): StatoDuello {
  const m = MAZZI_INIZIALI[0].carte;
  const s = nuovoDuello({ seme: 1, mazzi: [m, m], nomi: ["Tu", "Rino"] });
  s.fase = "turno";
  s.turno = 3;
  s.diTurno = 0;
  s.registro = [];
  const [g, a] = s.giocatori;
  g.pronto = a.pronto = true;
  g.attiva = inGioco("favillo-utility-1");
  a.attiva = inGioco("grevo");
  g.panchina = [];
  a.panchina = [inGioco("ciottolo")];
  g.mano = [];
  g.mana = g.manaMassimo = 0;
  a.mano = manoSua;
  a.scarti = [];
  return s;
}

/**
 * Lo stesso tavolo al turno 7, con l'evento già annunciato, dove l'avversario ha UNA carta in mano
 * e le sue carte nascoste sono le stesse nei due casi: cambia solo se quella in mano è un aiuto o
 * una creatura (l'altra va nel mazzo). Il seme del duello cambia le carte del mazzo e dei premi.
 */
function manoDiUnaCarta(seme: number, aiutoInMano: boolean): StatoDuello {
  const m = MAZZI_INIZIALI[0].carte;
  const s = nuovoDuello({ seme, mazzi: [m, m], nomi: ["Tu", "Rino"] });
  s.fase = "turno";
  s.turno = 7;
  s.diTurno = 0;
  s.registro = [];
  delete s.eventoCoperto;
  s.evento = "luna-piena";
  const [g, a] = s.giocatori;
  g.pronto = a.pronto = true;
  g.attiva = inGioco("favillo-utility-1");
  a.attiva = inGioco("grevo");
  g.panchina = [];
  a.panchina = [inGioco("ciottolo")];
  g.mano = [];
  g.mana = g.manaMassimo = 0;
  const nascoste = [...a.mano, ...a.mazzo].filter((id) => id !== "grevo" && id !== "ciottolo");
  const aiuto = nascoste.find((id) => carta(id).genere === "aiuto")!;
  const creatura = nascoste.find((id) => carta(id).genere === "creatura")!;
  a.mano = [aiutoInMano ? aiuto : creatura];
  a.mazzo = [...nascoste.filter((id) => id !== aiuto && id !== creatura).slice(0, 11), aiutoInMano ? creatura : aiuto];
  a.scarti = [];
  return s;
}

describe("il Furto, prestato a una forma finta", () => {
  it("l'avversario scarta l'aiuto che scegli dalla sua mano; un aiuto doppio si sceglie una volta; senza aiuti resta il colpo", () => {
    expect(forma("favillo-utility-1").attacco.effetto).toEqual({ e: "furto" });
    const s0 = tavolo(["borraccia", "favillo", "borraccia", "taccuino"]);
    expect(bersagliAttacco(s0, 0)).toEqual([0, 3]);
    const s = esegui(s0, 0, { a: "attacca", bersaglio: 3 });
    expect(s.giocatori[1].scarti).toEqual(["taccuino"]);
    expect(s.giocatori[1].mano.slice(0, 3)).toEqual(["borraccia", "favillo", "borraccia"]);
    const senza = tavolo(["favillo"]);
    expect(bersagliAttacco(senza, 0)).toEqual([undefined]);
    const dopo = esegui(senza, 0, { a: "attacca" });
    expect(dopo.registro.some((v) => v.v === "messaggio" && v.testo === "Nella mano avversaria non ci sono aiuti.")).toBe(true);
    expect(dopo.giocatori[1].attiva!.danni).toBeGreaterThan(0);
  });

  it("l'IA ruba un aiuto quando c'è, e attacca lo stesso quando non c'è", () => {
    for (const livello of [2, 3] as Livello[]) {
      const m = mossaIA(tavolo(["borraccia", "favillo", "taccuino"]), 0, livello);
      expect(m.a, `livello ${livello}`).toBe("attacca");
      expect([0, 2], `livello ${livello}`).toContain(m.a === "attacca" ? m.bersaglio : null);
      expect(mossaIA(tavolo(["favillo"]), 0, livello), `livello ${livello}`).toEqual({ a: "attacca" });
    }
  });

  it("al livello 3 la mossa non dipende da cosa c'è nella mano vera dell'avversario", () => {
    // La revisione del passo B (M1). Il livello 3 ricordava il Furto solo se l'attacco pensato nel
    // primo mondo aveva un bersaglio: se lì la mano avversaria non aveva aiuti e quella vera sì,
    // «attacca» senza bersaglio al tavolo vero non era legale e la mossa ripiegava sul passo. Cioè
    // leggeva un pezzo della mano vera, e passava invece di attaccare. Coi limiti del gioco, con e
    // senza istinto: 30 casi su 80 erano diversi.
    const prima = limitaLivello3(null);
    try {
      for (const istinto of [0, LIMITI_GIOCO.istinto]) {
        limitaLivello3({ ...LIMITI_GIOCO, istinto });
        for (let seme = 1; seme <= 40; seme++) {
          const x = manoDiUnaCarta(seme, true);
          const y = manoDiUnaCarta(seme, false);
          expect([...x.giocatori[1].mano, ...x.giocatori[1].mazzo].sort()).toEqual([...y.giocatori[1].mano, ...y.giocatori[1].mazzo].sort());
          const conAiuto = mossaIA(x, 0, 3);
          const conCreatura = mossaIA(y, 0, 3);
          expect([conAiuto.a, conCreatura.a], `seme ${seme}, istinto ${istinto}`).toEqual(["attacca", "attacca"]);
        }
      }
    } finally {
      limitaLivello3(prima);
    }
  });
});

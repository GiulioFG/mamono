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

import { forma } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { mossaIA, type Livello } from "../src/duello/ia.ts";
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
});

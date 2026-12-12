import { describe, expect, it } from "vitest";
import { leggiSalvataggio, nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { chiaveAspetto } from "../src/carte/aspetti.ts";
import { carta, eBase } from "../src/carte/carte.ts";
import { LIVELLO_MASSIMO, leggiPunti, livelloMaestria, premiDelLivello, puntiDelDuello, sommaPunti } from "../src/scalata/maestria.ts";
import { basiDellAlbum } from "../src/scalata/mazzo.ts";
import { CONCHIGLIE_MAESTRIA, PUNTI_MAESTRIA, SOGLIE_MAESTRIA } from "../src/scalata/numeri.ts";
import { aggiornaDuello, chiudiDuello, nuovaRun, prossimeTappe, runValida, scegliOfferta, type Run } from "../src/scalata/run.ts";
import { abbandonaScalata, daiMaestria, iniziaScalata, riscuotiScalata } from "../src/scalata/scalata.ts";
import { ALBUM_INIZIALE, alDuelloDavanti, passo } from "./scalata-aiuto.ts";
import { BRAVO, giocaRun, SEMPLICE } from "./scalata-giocatori.ts";

/**
 * La Maestria (brief §8.3, fase 6 passo A): i punti di un duello, i livelli e i loro premi, la run
 * che li raccoglie, la partita che li riceve (con la cromatica del livello 5) e i salvataggi.
 */

/** La run dal seme `seme` col compagno Favillo, ferma all'inizio del primo duello. */
const alPrimoDuello = (seme = 1): Run => alDuelloDavanti(nuovaRun(ALBUM_INIZIALE, "favillo", seme));

/** Chiude il duello in corso con `vincitore`. */
function chiudi(r: Run, vincitore: 0 | 1 | "pareggio"): Run {
  if (r.fase.f !== "duello") throw new Error(`La run è in fase ${r.fase.f}.`);
  const s = structuredClone(r.fase.stato);
  s.fase = "fine";
  s.vincitore = vincitore;
  return chiudiDuello(aggiornaDuello(r, s));
}

/** Va avanti fino al prossimo duello, con le mosse di sempre (`passo`). */
function alProssimoDuello(r0: Run): Run {
  let r = r0;
  while (r.fase.f !== "duello") r = passo(r);
  return r;
}

/** Una partita con la Scalata aperta. */
const partita = (): Partita => ({ ...scegliMazzoIniziale(nuovaPartita(4), "favillo"), vittorie: { selene: 1 } });

describe("i punti e i livelli", () => {
  it("un duello vinto dà 3 punti al compagno e 1 a ogni altra base del mazzo; perso, 1 al compagno; pari, niente", () => {
    const mazzo = nuovaRun(ALBUM_INIZIALE, "favillo", 2).mazzo;
    const basi = mazzo.filter(eBase);
    expect(basi.length).toBeGreaterThanOrEqual(4);
    const vinto = puntiDelDuello("vinto", "favillo", mazzo);
    expect(vinto.favillo).toBe(PUNTI_MAESTRIA.compagnoVinto);
    expect(Object.keys(vinto).sort()).toEqual([...basi].sort());
    for (const id of basi.filter((b) => b !== "favillo")) expect(vinto[id]).toBe(PUNTI_MAESTRIA.altraBaseVinto);
    expect(puntiDelDuello("perso", "favillo", mazzo)).toEqual({ favillo: PUNTI_MAESTRIA.compagnoPerso });
    expect(puntiDelDuello("pareggio", "favillo", mazzo)).toEqual({});
    // Gli aiuti non sono basi.
    expect(Object.keys(puntiDelDuello("vinto", "favillo", ["favillo", "tamburo", "lente"]))).toEqual(["favillo"]);
    expect(PUNTI_MAESTRIA).toEqual({ compagnoVinto: 3, compagnoPerso: 1, altraBaseVinto: 1 });
  });

  it("i livelli vanno da 0 a 5, con soglie che crescono", () => {
    expect(LIVELLO_MASSIMO).toBe(5);
    expect(SOGLIE_MAESTRIA[0]).toBe(0);
    for (let l = 1; l <= LIVELLO_MASSIMO; l++) {
      expect(SOGLIE_MAESTRIA[l]).toBeGreaterThan(SOGLIE_MAESTRIA[l - 1]);
      expect(livelloMaestria(SOGLIE_MAESTRIA[l])).toBe(l);
      expect(livelloMaestria(SOGLIE_MAESTRIA[l] - 1)).toBe(l - 1);
    }
    expect(livelloMaestria(0)).toBe(0);
    expect(livelloMaestria(1_000_000)).toBe(LIVELLO_MASSIMO);
    expect(sommaPunti({ favillo: 3 }, { favillo: 1, grevo: 1 })).toEqual({ favillo: 4, grevo: 1 });
    expect(sommaPunti(undefined, {})).toEqual({});
  });

  it("i premi sono solo da vedere: bronzo, un titolo, argento, un dorso, oro e la cromatica", () => {
    expect(premiDelLivello("favillo", 0)).toEqual([]);
    expect(premiDelLivello("favillo", 1)).toEqual([{ p: "cornice", metallo: "bronzo" }]);
    expect(premiDelLivello("favillo", 2)).toEqual([{ p: "titolo", titolo: `Amico di ${carta("favillo").nome}` }]);
    expect(premiDelLivello("favillo", 3)).toEqual([{ p: "cornice", metallo: "argento" }]);
    expect(premiDelLivello("favillo", 4)).toEqual([{ p: "dorso", dorso: "maestria-favillo" }]);
    expect(premiDelLivello("favillo", 5)).toEqual([{ p: "cornice", metallo: "oro" }, { p: "cromatica" }]);
    expect(premiDelLivello("favillo", 6)).toEqual([]);
  });
});

describe("la run raccoglie i punti", () => {
  it("duello per duello, col mazzo di quel momento: pari, vinto, una base nuova, perso", () => {
    let r = alPrimoDuello();
    expect(r.puntiMaestria).toBeUndefined();
    const primo = puntiDelDuello("vinto", "favillo", r.mazzo);
    r = chiudi(r, "pareggio");
    expect(r.puntiMaestria).toEqual({});
    r = chiudi(r, 0);
    expect(r.puntiMaestria).toEqual(primo);
    // Una base nuova entra al posto di una che non è il compagno: dal duello dopo prende punti lei.
    if (r.fase.f !== "offerte") throw new Error("dopo una vittoria ci sono le offerte");
    const k = r.fase.offerte.findIndex((o) => o.o === "carta" && eBase(o.carta));
    const fuori = r.mazzo.find((id) => eBase(id) && id !== r.compagno)!;
    r = k >= 0 ? scegliOfferta(r, k, fuori) : passo(r);
    r = alProssimoDuello(r);
    const secondo = puntiDelDuello("vinto", "favillo", r.mazzo);
    if (k >= 0) {
      expect(secondo[fuori]).toBeUndefined();
      expect(Object.keys(secondo)).toHaveLength(Object.keys(primo).length);
    }
    r = chiudi(r, 0);
    expect(r.puntiMaestria).toEqual(sommaPunti(primo, secondo));
    const prima = r.puntiMaestria!;
    r = chiudi(alProssimoDuello(r), 1);
    expect(r.fase.f).toBe("fine");
    expect(r.puntiMaestria).toEqual(sommaPunti(prima, { favillo: PUNTI_MAESTRIA.compagnoPerso }));
  });

  it("in una run giocata davvero il compagno ha 3 punti per duello vinto e 1 per duello perso", () => {
    const basi = basiDellAlbum(ALBUM_INIZIALE);
    for (const [k, g] of [SEMPLICE, BRAVO].entries()) {
      const r = giocaRun(g, ALBUM_INIZIALE, basi[k * 4], 4049 + k);
      const vinti = r.diario.filter((d) => d.esito === "vinto").length;
      const persi = r.diario.filter((d) => d.esito === "perso").length;
      expect(r.puntiMaestria![r.compagno]).toBe(vinti * PUNTI_MAESTRIA.compagnoVinto + persi * PUNTI_MAESTRIA.compagnoPerso);
      for (const [id, n] of Object.entries(r.puntiMaestria!)) {
        expect(eBase(id)).toBe(true);
        if (id !== r.compagno) expect(n).toBeLessThanOrEqual(vinti);
      }
    }
  });
});

describe("la partita riceve i punti", () => {
  it("i livelli salgono, e il livello 5 dà la cromatica, che si mostra se la base si mostrava normale", () => {
    const p0 = { ...partita(), maestria: { favillo: SOGLIE_MAESTRIA[5] - 4, muschietto: 5 } };
    const k = chiaveAspetto({ carta: "favillo", cromatico: true });
    const { partita: p, saliti } = daiMaestria(p0, { favillo: 6, muschietto: 30, grevo: 1 });
    expect(p.maestria).toEqual({ favillo: SOGLIE_MAESTRIA[5] + 2, muschietto: 35, grevo: 1 });
    expect(saliti).toEqual([
      { base: "favillo", da: 4, a: 5, cromatica: "nuova" },
      { base: "muschietto", da: 0, a: 2 },
    ]);
    expect(p.aspetti[k]).toBe(1);
    expect(p.aspettoScelto.favillo).toBe(k);
    expect(p.conchiglie).toBe(p0.conchiglie);
    // La partita di prima non cambia.
    expect(p0.maestria.favillo).toBe(SOGLIE_MAESTRIA[5] - 4);
    expect(p0.aspetti[k]).toBeUndefined();
  });

  it("al livello 5, se la cromatica c'è già, le Monetine; e l'aspetto scelto non si tocca", () => {
    const k = chiaveAspetto({ carta: "favillo", cromatico: true });
    const p0 = { ...partita(), maestria: { favillo: SOGLIE_MAESTRIA[5] - 1 }, aspetti: { [k]: 1 }, aspettoScelto: { favillo: "favillo/base" } };
    const { partita: p, saliti } = daiMaestria(p0, { favillo: 3 });
    expect(saliti).toEqual([{ base: "favillo", da: 4, a: 5, cromatica: "conchiglie" }]);
    expect(p.aspetti[k]).toBe(1);
    expect(p.conchiglie).toBe(p0.conchiglie + CONCHIGLIE_MAESTRIA);
    expect(p.contatori.conchiglieGuadagnate).toBe(p0.contatori.conchiglieGuadagnate + CONCHIGLIE_MAESTRIA);
    expect(p.aspettoScelto.favillo).toBe("favillo/base");
    // Oltre il 5 non si dà più niente.
    expect(daiMaestria(p, { favillo: 1000 }).saliti).toEqual([]);
    // Una cromatica nuova non cambia un aspetto scelto già.
    const altra = daiMaestria({ ...partita(), maestria: { favillo: SOGLIE_MAESTRIA[5] - 1 }, aspettoScelto: { favillo: "favillo/base" } }, { favillo: 3 }).partita;
    expect(altra.aspetti[k]).toBe(1);
    expect(altra.aspettoScelto.favillo).toBe("favillo/base");
  });

  it("riscuotendo una run, vinta o persa, e abbandonandola, i punti dei duelli chiusi vanno alle basi", () => {
    const p = iniziaScalata(partita(), "favillo");
    const r = p.scalata!;
    const persa: Run = { ...r, puntiMaestria: { favillo: 7, grevo: 2 }, fase: { f: "fine", vinta: false, conchiglie: 0 } };
    expect(riscuotiScalata({ ...p, scalata: persa }).partita.maestria).toEqual({ favillo: 7, grevo: 2 });
    const vinta: Run = { ...persa, fase: { f: "fine", vinta: true, conchiglie: 0 } };
    expect(riscuotiScalata({ ...p, maestria: { favillo: 3 }, scalata: vinta }).partita.maestria).toEqual({ favillo: 10, grevo: 2 });
    // A metà del primo duello non c'è niente da dare.
    const aMeta = alPrimoDuello();
    expect(abbandonaScalata({ ...p, scalata: aMeta }).partita.maestria).toEqual({});
    // Dopo un duello vinto, abbandonando a metà del secondo, il primo conta.
    const unoVinto = alProssimoDuello(chiudi(aMeta, 0));
    expect(abbandonaScalata({ ...p, scalata: unoVinto }).partita.maestria).toEqual(puntiDelDuello("vinto", "favillo", aMeta.mazzo));
  });
});

describe("la Maestria nei salvataggi", () => {
  it("un salvataggio di prima non ha punti; le voci rovinate si perdono, le altre restano", () => {
    const p = nuovaPartita(2);
    expect(p.maestria).toEqual({});
    const senza: Partial<Partita> = { ...p };
    delete senza.maestria;
    expect(leggiSalvataggio(senza as Partita).partita.maestria).toEqual({});
    const maestria = { favillo: 40, grevo: 0, tamburo: 5, boh: 3, toString: 2, muschietto: -1, ondina: 2.5, tizzone: "tanti" };
    expect(leggiSalvataggio({ ...p, maestria } as unknown as Partita).partita.maestria).toEqual({ favillo: 40, grevo: 0 });
    for (const x of [null, [], "maestria", 3]) {
      expect(leggiPunti(x)).toBeNull();
      expect(leggiSalvataggio({ ...p, maestria: x } as unknown as Partita).partita.maestria).toEqual({});
    }
  });

  it("una run con punti rovinati non si legge; una della fase 5, senza punti, sì", () => {
    const r = nuovaRun(ALBUM_INIZIALE, "favillo", 1);
    expect(runValida(r)).toBe(true);
    expect(runValida({ ...r, puntiMaestria: { favillo: 3, grevo: 1 } })).toBe(true);
    for (const puntiMaestria of [{ favillo: -1 }, { tamburo: 1 }, { boh: 1 }, null, "tanti", { favillo: 1.5 }]) {
      expect(runValida({ ...r, puntiMaestria } as unknown as Run), JSON.stringify(puntiMaestria)).toBe(false);
    }
    const fase5 = chiudi(alPrimoDuello(), 0);
    const senza: Partial<Run> = structuredClone(fase5);
    delete senza.puntiMaestria;
    delete senza.imprese;
    expect(runValida(senza)).toBe(true);
    expect(prossimeTappe(passo(senza as Run)).tappe.length).toBeGreaterThan(0);
  });
});

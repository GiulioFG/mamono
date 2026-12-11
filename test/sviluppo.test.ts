import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AVVERSARI, FINALE, avversario } from "../src/avventura/avversari.ts";
import { inVendita } from "../src/avventura/economia.ts";
import { completezza, leggiSalvataggio, mazzoInUso, nuovaPartita, partitaValida, puoSfidare, scegliMazzoIniziale, traversataVuota, type Partita } from "../src/avventura/partita.ts";
import { REGIONI, regioneAperta } from "../src/avventura/regioni.ts";
import { regioneApertaInTraversata, traversataAperta } from "../src/avventura/traversata.ts";
import { chiaveAspetto } from "../src/carte/aspetti.ts";
import { ID_CARTE } from "../src/carte/carte.ts";
import { problemiMazzo } from "../src/carte/mazzi.ts";
import { BASI_DEL_GIOCO } from "../src/scalata/giorno.ts";
import { livelloMaestria } from "../src/scalata/maestria.ts";
import { CONCHIGLIE_MAESTRIA, QUOTA_MASSIMA } from "../src/scalata/numeri.ts";
import { scalataAperta } from "../src/scalata/scalata.ts";
import {
  AZIONI_SVILUPPO,
  CHIAVE_SVILUPPATORE,
  CHIAVE_VERA,
  CONCHIGLIE_DI_PROVA,
  SCORCIATOIE,
  azioneSviluppo,
  battiTutti,
  chiaveSalvataggio,
  maestriaATutte,
  modalitaSviluppatore,
  nessunoBattuto,
  partitaSviluppatore,
  sfidantiDiProva,
  traversataCompleta,
  traversataDaCapo,
  tuttiISigilli,
} from "../src/schermi/sviluppo-calcoli.ts";

/**
 * La modalità sviluppatore (11/12/2026): si riconosce dall'indirizzo, salva altrove, e ogni
 * pulsante del pannello dà una partita che il gioco sa leggere. Il pannello stesso (DOM) si prova
 * nel browser; qui i conti.
 */

const leggi = (percorso: string) => readFileSync(new URL(percorso, import.meta.url), "utf8");

/** Una partita all'inizio, col primo mazzo scelto: il punto di partenza di un giocatore nuovo. */
const appenaCominciata = (): Partita => scegliMazzoIniziale(nuovaPartita(7), "favillo");

describe("dove si entra e dove si salva", () => {
  it("solo `?modo=sviluppatore` apre la modalità", () => {
    expect(modalitaSviluppatore("?modo=sviluppatore")).toBe(true);
    expect(modalitaSviluppatore("?x=1&modo=sviluppatore")).toBe(true);
    for (const no of ["", "?modo=spedizione", "?modo=Sviluppatore", "?sviluppatore"]) expect(modalitaSviluppatore(no), no).toBe(false);
  });

  it("il salvataggio di prova non è quello vero, e quello vero ha la chiave di sempre", () => {
    expect(chiaveSalvataggio(false)).toBe("gioco-creature:avventura");
    expect(chiaveSalvataggio(false)).toBe(CHIAVE_VERA);
    expect(chiaveSalvataggio(true)).toBe(CHIAVE_SVILUPPATORE);
    expect(CHIAVE_SVILUPPATORE).not.toBe(CHIAVE_VERA);
    // stato.ts deve leggere la chiave da qui, non averne una sua scritta a mano.
    expect(leggi("../src/schermi/stato.ts")).not.toMatch(/"gioco-creature:avventura"/);
  });
});

describe("solo per chi fa il gioco", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  /** `stato.ts` appena caricato, con la pagina aperta su `?modo=sviluppatore`: ci si è dentro? */
  const conLIndirizzo = async (dev: boolean) => {
    vi.resetModules();
    vi.stubEnv("DEV", dev);
    vi.stubGlobal("location", { search: "?modo=sviluppatore" });
    const { inSviluppo } = await import("../src/schermi/stato.ts");
    return inSviluppo();
  };

  it("con `npm run dev` l'indirizzo apre la modalità; nella build per i tester no", async () => {
    expect(await conLIndirizzo(true)).toBe(true);
    expect(await conLIndirizzo(false)).toBe(false);
  });

  it("la voce del titolo e il pannello passano da lì, non hanno una porta loro", () => {
    const titolo = leggi("../src/schermi/titolo.ts");
    // La voce per entrare c'è solo con `npm run dev`; quella per uscire solo se ci si è dentro.
    expect(titolo).toMatch(/if \(inSviluppo\(\)\) return \{ testo: "Esci dalla Modalità Sviluppatore"/);
    expect(titolo).toMatch(/if \(import\.meta\.env\.DEV\) return \{ testo: "Modalità Sviluppatore"/);
    expect(leggi("../src/schermi/sviluppo.ts")).toMatch(/if \(!inSviluppo\(\)\) return/);
  });
});

describe("la partita con cui si entra", () => {
  const p = partitaSviluppatore(42);

  it("è valida, ha un mazzo giocabile e si rilegge uguale da un salvataggio", () => {
    expect(partitaValida(p)).toBe(true);
    const mazzo = mazzoInUso(p);
    expect(mazzo).not.toBeNull();
    expect(problemiMazzo(mazzo!, p.collezione)).toEqual([]);
    const letta = leggiSalvataggio(JSON.parse(JSON.stringify(p)));
    expect(letta.conchiglie).toBe(0);
    expect(letta.partita).toEqual(p);
  });

  it("ha tutte le carte e le cromatiche, le Conchiglie e le buste", () => {
    const c = completezza(p);
    expect(c.avute).toBe(c.totale);
    for (const id of ID_CARTE) expect(p.viste[id], id).toBe(true);
    expect(p.conchiglie).toBe(CONCHIGLIE_DI_PROVA);
    expect(p.busteDaAprire).toHaveLength(9);
    expect(p.aspetti[chiaveAspetto({ carta: "favillo", cromatico: true })]).toBe(1);
  });

  it("apre tutto: le isole, il Faro, ogni sfidante, la Bottega, la Scalata con tutte le Quote, la Seconda traversata", () => {
    for (const r of REGIONI) expect(regioneAperta(p, r).si, r.id).toBe(true);
    for (const a of AVVERSARI) expect(puoSfidare(p, a.id).si, a.id).toBe(true);
    for (const serie of ["sorgente", "abisso", "corona"] as const) expect(inVendita(p, serie).si, serie).toBe(true);
    expect(scalataAperta(p).si).toBe(true);
    expect(p.quotaAperta).toBe(QUOTA_MASSIMA);
    expect(traversataAperta(p).si).toBe(true);
  });

  it("lascia da fare la Maestria e la Seconda traversata", () => {
    expect(p.maestria).toEqual({});
    expect(p.traversata).toEqual(traversataVuota());
  });
});

describe("i pulsanti del pannello", () => {
  it("hanno id diversi, e ognuno dà una partita valida senza toccare quella che riceve", () => {
    const ids = AZIONI_SVILUPPO.flatMap((g) => g.azioni.map((a) => a.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const prima of [appenaCominciata(), partitaSviluppatore(3)]) {
      for (const id of ids) {
        const foto = JSON.stringify(prima);
        const dopo = azioneSviluppo(id).fa(prima);
        expect(JSON.stringify(prima), `${id} ha cambiato la partita che ha ricevuto`).toBe(foto);
        expect(partitaValida(JSON.parse(JSON.stringify(dopo))), id).toBe(true);
      }
    }
    expect(() => azioneSviluppo("non-esiste")).toThrow();
  });

  it("«Nessuno battuto» rifà la strada da capo e lascia la collezione", () => {
    const p = nessunoBattuto(partitaSviluppatore(5));
    const faro = REGIONI.find((r) => !r.palestre.length)!;
    expect(regioneAperta(p, faro).si).toBe(false);
    expect(scalataAperta(p).si).toBe(false);
    expect(traversataAperta(p).si).toBe(false);
    expect(p.storia["finale"]).toBeUndefined();
    expect(p.storia["mazzo-scelto"]).toBe(true);
    expect(completezza(p).avute).toBe(completezza(p).totale);
  });

  it("«Solo i sei sigilli» apre il Faro senza aver battuto nessuno", () => {
    const p = tuttiISigilli(appenaCominciata());
    const faro = REGIONI.find((r) => !r.palestre.length)!;
    expect(regioneAperta(p, faro).si).toBe(true);
    expect(inVendita(p, "corona").si).toBe(true);
    expect(p.vittorie).toEqual({});
    // Nico vuole anche i campioni battuti: lì resta chiuso, come nel gioco.
    if (avversario(FINALE).richiede?.length) expect(puoSfidare(p, FINALE).si).toBe(false);
  });

  it("«Batti tutti» dice anche che il finale c'è stato", () => {
    const p = battiTutti(appenaCominciata());
    expect(p.storia["finale"]).toBe(true);
    expect(p.storia["faro-aperto"]).toBe(true);
  });

  it("la Seconda traversata si fa tutta e si rifà da capo", () => {
    const tutta = traversataCompleta(appenaCominciata());
    const faro = REGIONI.find((r) => !r.palestre.length)!;
    expect(traversataAperta(tutta).si).toBe(true);
    expect(regioneApertaInTraversata(tutta, faro).si).toBe(true);
    expect(traversataDaCapo(tutta).traversata).toEqual(traversataVuota());
  });

  it("la Maestria sale coi premi di una run vera e scende senza toglierli", () => {
    const p0 = appenaCominciata();
    const al5 = maestriaATutte(p0, 5);
    for (const base of BASI_DEL_GIOCO) {
      expect(livelloMaestria(al5.maestria[base]), base).toBe(5);
      expect(al5.aspetti[chiaveAspetto({ carta: base, cromatico: true })], base).toBe(1);
    }
    const al2 = maestriaATutte(al5, 2);
    for (const base of BASI_DEL_GIOCO) expect(livelloMaestria(al2.maestria[base]), base).toBe(2);
    expect(al2.aspetti).toEqual(al5.aspetti);
    // Chi aveva già tutte le cromatiche prende le Conchiglie, una volta per base.
    const ricca = partitaSviluppatore(9);
    expect(maestriaATutte(ricca, 5).conchiglie).toBe(ricca.conchiglie + CONCHIGLIE_MAESTRIA * BASI_DEL_GIOCO.length);
    // Fuori scala si ferma ai bordi.
    expect(maestriaATutte(p0, 99)).toEqual(al5);
    expect(maestriaATutte(al5, -3).maestria).toEqual(Object.fromEntries(BASI_DEL_GIOCO.map((b) => [b, 0])));
  });
});

describe("dove si salta e chi si sfida", () => {
  it("ogni scorciatoia porta a una schermata che il gioco registra", () => {
    const registrate = new Set<string>();
    const gioco = leggi("../src/gioco.ts");
    for (const [, file] of gioco.matchAll(/import \* as \w+ from "\.\/schermi\/([\w-]+)\.ts"/g)) {
      const testo = leggi(`../src/schermi/${file}.ts`);
      const blocco = testo.slice(testo.indexOf("export const SCHERMATE"));
      const corpo = blocco.slice(blocco.indexOf("{") + 1, blocco.indexOf("}"));
      for (const [, nome] of corpo.matchAll(/"?([\w-]+)"?\s*(?::|,|$)/gm)) registrate.add(nome);
    }
    expect(registrate.has("duello")).toBe(true);
    for (const s of SCORCIATOIE) expect(registrate.has(s.schermo), s.testo).toBe(true);
  });

  it("il duello di prova offre ogni sfidante, una volta sola", () => {
    const offerti = sfidantiDiProva().flatMap((g) => g.sfidanti.map((a) => a.id));
    expect([...offerti].sort()).toEqual(AVVERSARI.map((a) => a.id).sort());
  });
});

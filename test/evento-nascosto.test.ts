import { describe, expect, it, vi } from "vitest";

/**
 * L'evento nascosto all'IA (brief del gameplay nuovo, §5), provato sull'accesso e non sul
 * risultato: lo stato che l'IA riceve è avvolto in un Proxy che si rompe a ogni lettura di
 * `eventoCoperto` e di `seme` (il seme porta all'evento: vedi `vistaIA` in `ia.ts`). Il test di
 * `eventi-duello.test.ts` guarda che le mosse non cambino con l'evento, e passa anche se una
 * funzione legge l'evento senza che in quei duelli cambi la mossa; questo no (revisione del passo
 * A della fase 3).
 *
 * `prepara` invece è delle regole: clona lo stato intero, seme ed evento compresi, e un Proxy non
 * si clona. Per questo, solo in questo file, la `prepara` che vede `preparaIA` riceve lo stato vero
 * al posto del Proxy (`veri`): la scelta dell'IA si fa sul Proxy, la mossa la fanno le regole.
 */
const { veri } = vi.hoisted(() => ({ veri: new WeakMap<object, object>() }));
vi.mock("../src/duello/regole.ts", async (originale) => {
  const r = await originale<typeof import("../src/duello/regole.ts")>();
  return {
    ...r,
    prepara: (s: import("../src/duello/regole.ts").StatoDuello, lato: 0 | 1, attiva: number, panchina?: number[]) =>
      r.prepara((veri.get(s) as typeof s | undefined) ?? s, lato, attiva, panchina),
  };
});

import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { CAMPI_NASCOSTI_ALL_IA, mossaIA, preparaIA, type Livello } from "../src/duello/ia.ts";
import { EVENTI, chiTocca, esegui, nuovoDuello, type StatoDuello } from "../src/duello/regole.ts";

/**
 * Lo stato dentro un Proxy che lancia a ogni lettura dei campi nascosti (`CAMPI_NASCOSTI_ALL_IA`,
 * gli stessi che salta `vistaIA`, scritti una volta sola in `ia.ts`): col nome (`get`),
 * con `in` (`has`) e con la descrizione del campo (`getOwnPropertyDescriptor`, che porta anche il
 * valore). L'elenco dei nomi (`ownKeys`) resta libero: che i campi ci siano non dice niente,
 * prima dell'annuncio c'è sempre un evento coperto.
 */
function blindato(s: StatoDuello): StatoDuello {
  const guardia = (k: PropertyKey) => {
    if (CAMPI_NASCOSTI_ALL_IA.has(k)) throw new Error(`L'IA ha letto «${String(k)}».`);
  };
  const p = new Proxy(s, {
    get: (t, k, r) => (guardia(k), Reflect.get(t, k, r)),
    has: (t, k) => (guardia(k), Reflect.has(t, k)),
    getOwnPropertyDescriptor: (t, k) => (guardia(k), Reflect.getOwnPropertyDescriptor(t, k)),
  });
  veri.set(p, s);
  return p;
}

describe("l'IA non legge l'evento coperto né il seme (brief §5)", () => {
  it("il Proxy si rompe davvero: con la copia di prima (`{ ...s }`) l'IA l'avrebbe letto", () => {
    const m = MAZZI_INIZIALI[0].carte;
    const s = blindato(nuovoDuello({ seme: 1, mazzi: [m, m], nomi: ["A", "B"], evento: "arsura" }));
    expect(() => s.eventoCoperto).toThrow(/eventoCoperto/);
    expect(() => s.seme).toThrow(/seme/);
    expect(() => "eventoCoperto" in s).toThrow();
    expect(() => ({ ...s })).toThrow();
    expect(s.turno).toBe(0);
  });

  it("preparaIA e mossaIA, a ogni livello e con ogni evento, giocano un duello intero senza leggerli", () => {
    let mosse = 0;
    for (const evento of EVENTI) {
      for (const livello of [1, 2, 3] as Livello[]) {
        for (let seme = 1; seme <= 4; seme++) {
          let s = nuovoDuello({ seme, mazzi: [MAZZI_INIZIALI[seme % 3].carte, MAZZI_INIZIALI[(seme + 1) % 3].carte], nomi: ["A", "B"], evento });
          expect(s.eventoCoperto).toBe(evento);
          s = preparaIA(blindato(s), 0, livello);
          s = preparaIA(blindato(s), 1, livello);
          // Fino all'annuncio l'evento è coperto; dopo il Proxy resta, perché il seme non si legge
          // mai, e `eventoCoperto` non c'è più.
          for (let passi = 0; passi < 600 && s.fase !== "fine"; passi++) {
            const l = chiTocca(s);
            s = esegui(s, l, mossaIA(blindato(s), l, livello));
            mosse++;
          }
          expect(s.fase, `${evento} L${livello} seme ${seme}`).toBe("fine");
          expect(s.evento, `${evento} L${livello} seme ${seme}`).toBe(s.turno > 2 ? evento : null);
        }
      }
    }
    // 48 duelli, 1528 mosse dell'IA (misurato l'08/12); la soglia sta sotto, per lasciar cambiare le carte.
    // Rimettendo la copia di prima in `vistaIA`, o una lettura del seme in `preparaIA`, si rompe qui.
    expect(mosse).toBeGreaterThan(1000);
    // 48 duelli interi, 16 col livello 3: da solo ci mette circa 1,6 secondi (1,2-1,4 prima della
    // revisione del passo B), ma nella suite intera arriva a 3,3-4, e con altri test sulla stessa
    // macchina passava i 5 secondi di default, fallendo senza un errore vero.
  }, 20_000);

  it("anche quando sceglie cosa scartare per la Nebbia, che nei mazzi dei duelli qui sopra non c'è", () => {
    // Un tavolo costruito come quello della Nebbia in `eventi-duello.test.ts`: al turno 1, con
    // l'Arsura ancora coperta, Rino scarta una carta fra Acqua di fonte e Taccuino. È il caso in cui
    // sapere l'evento cambierebbe la scelta: sotto l'Arsura la Fonte vale zero (`valoreInMano`).
    const m = MAZZI_INIZIALI[0].carte;
    for (const livello of [1, 2, 3] as Livello[]) {
      let s = nuovoDuello({ seme: 3, mazzi: [m, m], nomi: ["A", "B"], evento: "arsura" });
      s = preparaIA(preparaIA(s, 0, 2), 1, 2);
      s.turno = 1;
      s.fase = "scarto";
      s.daScartare = { lato: 1, quante: 1 };
      s.giocatori[1].mano = ["fonte", "taccuino"];
      expect(s.eventoCoperto).toBe("arsura");
      const mossa = mossaIA(blindato(s), 1, livello);
      expect(mossa.a, `livello ${livello}`).toBe("scarta");
      expect(() => esegui(s, 1, mossa), `livello ${livello}`).not.toThrow();
    }
  });
});

import { describe, expect, it } from "vitest";
/**
 * La preparazione a video (brief del gameplay nuovo, §2): dove va una base toccata o trascinata,
 * cosa dice l'invito, e che qualunque cosa faccia chi gioca, «Pronto» passa sempre da `prepara`.
 */
import { AVVERSARI } from "../src/avventura/avversari.ts";
import { carta } from "../src/carte/carte.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { preparaIA } from "../src/duello/ia.ts";
import { basiInMano, nuovoDuello, PANCHINA_GRATIS, prepara } from "../src/duello/regole.ts";
import { intero, type ConSeme } from "../src/motore/casuale.ts";
import {
  doveSta,
  indiciPosati,
  invitoPreparazione,
  motivoNonBase,
  rilasciPreparazione,
  sposta,
  toccaBase,
  type Posate,
} from "../src/schermi/duello-preparazione.ts";

const VUOTE: Posate = { attiva: null, panchina: [] };
/** I nomi delle carte nei testi: qui basta l'indice nella mano. */
const nome = (k: number) => `c${k}`;

describe("un tocco su una base", () => {
  it("la prima va all'attiva, la seconda in panchina; con la panchina piena niente", () => {
    // Una sola in panchina, per tutti e due, dal 14/12/2026 (erano 3).
    expect(PANCHINA_GRATIS).toBe(1);
    let p = VUOTE;
    for (const i of [3, 0]) p = toccaBase(p, i)!;
    expect(p).toEqual({ attiva: 3, panchina: [0] });
    expect(toccaBase(p, 4)).toBeNull();
  });

  it("su una carta posata la rimette in mano: la panchina si libera, l'attiva resta libera", () => {
    const p: Posate = { attiva: 3, panchina: [0] };
    expect(toccaBase(p, 0)).toEqual({ attiva: 3, panchina: [] });
    const senza = toccaBase(p, 3)!;
    expect(senza).toEqual({ attiva: null, panchina: [0] });
    // Il tocco dopo riempie l'attiva, non la panchina: è il posto che manca per essere pronti.
    expect(toccaBase(senza, 4)).toEqual({ attiva: 4, panchina: [0] });
    expect(toccaBase(toccaBase(senza, 0)!, 2)).toEqual({ attiva: 2, panchina: [] });
  });
});

describe("trascinare", () => {
  /** Il campo pieno della preparazione: l'attiva e l'unico posto gratis della panchina. */
  const p: Posate = { attiva: 0, panchina: [1] };
  /** Il posto della panchina ancora libero. */
  const q: Posate = { attiva: 0, panchina: [] };

  it("dalla mano a un posto occupato: chi c'era torna in mano", () => {
    expect(sposta(p, 4, "attiva")).toEqual({ attiva: 4, panchina: [1] });
    expect(sposta(p, 4, 0)).toEqual({ attiva: 0, panchina: [4] });
  });

  it("fra due posti le carte si scambiano, anche fra attiva e panchina", () => {
    expect(sposta(p, 1, "attiva")).toEqual({ attiva: 1, panchina: [0] });
    expect(sposta(p, 0, 0)).toEqual({ attiva: 1, panchina: [0] });
  });

  it("sul posto libero va in coda; un posto alla mano lo libera", () => {
    expect(sposta(q, 4, 0)).toEqual({ attiva: 0, panchina: [4] });
    expect(sposta(q, 0, 0)).toEqual({ attiva: null, panchina: [0] });
    expect(sposta({ attiva: null, panchina: [1] }, 1, "attiva")).toEqual({ attiva: 1, panchina: [] });
    expect(sposta(p, 1, "mano")).toEqual(q);
  });

  it("niente che non si possa: lo stesso posto, o il posto libero con la panchina piena", () => {
    expect(sposta(p, 0, "attiva")).toBe(p);
    expect(sposta(p, 4, 1)).toBe(p);
  });

  it("le mete: mai il posto da cui parte, la mano solo per una carta posata, il posto libero solo se c'è", () => {
    const verso = (x: Posate, i: number) => rilasciPreparazione(x, i, nome).map((r) => r.verso);
    expect(verso(p, 4)).toEqual(["attiva", 0]);
    expect(verso(p, 0)).toEqual([0, "mano"]);
    // Dalla panchina il posto libero non c'è: cambierebbe solo l'ordine.
    expect(verso(p, 1)).toEqual(["attiva", "mano"]);
    expect(verso(q, 4)).toEqual(["attiva", 0]);
    expect(verso(q, 0)).toEqual([0, "mano"]);
    expect(verso(VUOTE, 2)).toEqual(["attiva", 0]);
  });

  it("ogni meta dice cosa succede, chi arriva e chi se ne va", () => {
    const testi = (x: Posate, i: number) => Object.fromEntries(rilasciPreparazione(x, i, nome).map((r) => [r.verso, r.testo]));
    expect(testi(p, 4)).toEqual({ attiva: "c4 attiva, c0 torna in mano", 0: "c4 in panchina, c1 torna in mano" });
    expect(testi(p, 0)).toEqual({ 0: "c0 in panchina, c1 attiva", mano: "c0 torna in mano" });
    expect(testi(p, 1)).toEqual({ attiva: "c1 attiva, c0 in panchina", mano: "c1 torna in mano" });
    expect(testi(q, 0)).toEqual({ 0: "c0 in panchina: l'attiva resta da scegliere", mano: "c0 torna in mano" });
    expect(testi(VUOTE, 2).attiva).toBe("c2 sarà la tua attiva");
  });
});

describe("l'invito", () => {
  const basi = [0, 1, 2, 4];

  it("prima la regola, poi cosa manca", () => {
    expect(invitoPreparazione(VUOTE, basi, "Teo")).toBe("Tocca le basi: la prima va all'attiva, poi una in panchina. Coperte e gratis.");
    expect(invitoPreparazione({ attiva: null, panchina: [1] }, basi, "Teo")).toBe("Manca l'attiva: tocca una base della mano, o trascinaci una creatura della panchina.");
  });

  it("senza attiva e senza basi in mano non chiede di toccarne una: la creatura arriva dalla panchina", () => {
    // L'unica base è passata dall'attiva al posto libero della panchina: in mano non ce ne sono più.
    const tutteGiu: Posate = sposta(toccaBase(VUOTE, 2)!, 2, 0);
    expect(tutteGiu).toEqual({ attiva: null, panchina: [2] });
    expect(invitoPreparazione(tutteGiu, [2], "Teo")).toBe("Manca l'attiva: trascinaci una creatura della panchina, o toccala per riprenderla in mano.");
    expect(invitoPreparazione({ attiva: null, panchina: [1] }, [1], "Teo")).toMatch(/^Manca l'attiva: trascinaci/);
    // I due gesti dell'invito: trascinata sull'attiva la riempie; toccata torna in mano, e il tocco dopo la porta all'attiva.
    expect(sposta(tutteGiu, 2, "attiva")).toEqual({ attiva: 2, panchina: [] });
    const ripresa = toccaBase(tutteGiu, 2)!;
    expect(ripresa).toEqual(VUOTE);
    expect(toccaBase(ripresa, 2)).toEqual({ attiva: 2, panchina: [] });
    expect(rilasciPreparazione(tutteGiu, 2, nome).map((r) => r.verso)).toContain("attiva");
  });

  it("con basi in mano e il posto in panchina libero: adesso è gratis, dopo costa mana", () => {
    // Conta i posti, non le basi: con tre basi in mano ne va gratis comunque una sola.
    expect(invitoPreparazione({ attiva: 0, panchina: [] }, basi, "Teo")).toBe("Puoi mettere una base in panchina: adesso è gratis, dopo costa mana.");
    expect(invitoPreparazione({ attiva: 0, panchina: [] }, [0, 1], "Teo")).toBe("Puoi mettere una base in panchina: adesso è gratis, dopo costa mana.");
  });

  it("senza basi da posare, o senza posto: pronto", () => {
    expect(invitoPreparazione({ attiva: 0, panchina: [1] }, basi, "Teo")).toBe("Pronto? Le tue carte si girano insieme a quelle di Teo.");
    expect(invitoPreparazione({ attiva: 0, panchina: [] }, [0], "Teo")).toMatch(/^Pronto\?/);
  });
});

it("una carta che non è una base dice perché non va giù", () => {
  expect(motivoNonBase("taccuino")).toBe(`${carta("taccuino").nome} è un aiuto: lo giochi nei tuoi turni, col mana.`);
  expect(motivoNonBase("vorago")).toBe(`${carta("vorago").nome} è leggendaria, non una base: entra dopo, con ${carta("vorago").costo} mana.`);
});

it("qualunque sequenza di tocchi e trascinamenti resta legale per `prepara`, nell'ordine dei posti", () => {
  const mazzi = [...MAZZI_INIZIALI.map((m) => m.carte), ...AVVERSARI.map((a) => a.mazzo)];
  for (let seme = 1; seme <= 120; seme++) {
    const s0 = nuovoDuello({ seme, mazzi: [mazzi[seme % mazzi.length], mazzi[(seme * 7) % mazzi.length]], nomi: ["Tu", "Rino"] });
    const g = s0.giocatori[0];
    const basi = basiInMano(g);
    const dado: ConSeme = { seme: seme * 104729 };
    let p = VUOTE;
    for (let passo = 0; passo < 40; passo++) {
      const i = basi[intero(dado, basi.length)];
      if (intero(dado, 2) === 0) p = toccaBase(p, i) ?? p;
      else {
        const mete = rilasciPreparazione(p, i, nome);
        if (mete.length) p = sposta(p, i, mete[intero(dado, mete.length)].verso);
      }
      const posate = indiciPosati(p);
      expect(new Set(posate).size, `seme ${seme}`).toBe(posate.length);
      expect(p.panchina.length).toBeLessThanOrEqual(PANCHINA_GRATIS);
      for (const k of posate) expect(doveSta(p, k)).not.toBe("mano");
      if (p.attiva === null) continue;
      // Le carte si girano nell'ordine dei posti: l'attiva, poi la panchina da sinistra.
      const s = preparaIA(prepara(s0, 0, p.attiva, p.panchina), 1, 2);
      expect(s.giocatori[0].attiva!.carta).toBe(g.mano[p.attiva]);
      expect(s.giocatori[0].panchina.map((c) => c.carta)).toEqual(p.panchina.map((k) => g.mano[k]));
    }
  }
});

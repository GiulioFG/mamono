import { describe, expect, it, vi } from "vitest";

// Il Branco a 20 e il Focolare a 30 solo in questo file: coi numeri veri (10 a compagna, al più tre
// compagne) il tetto del Branco e quello dei bonus non tagliano mai. Un file a parte perché
// `vi.mock` vale per tutto il file.
vi.mock("../src/carte/numeri.ts", async (originale) => ({ ...(await originale<typeof import("../src/carte/numeri.ts")>()), BRANCO: 20, FOCOLARE: 30 }));

import { nomeAbilita } from "../src/carte/carte.ts";
import { forma } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { BRANCO, FOCOLARE, TETTO_BONUS, TETTO_BRANCO } from "../src/carte/numeri.ts";
import { calcolaColpo, nuovoDuello, type InGioco, type StatoDuello } from "../src/duello/regole.ts";
import { abilitaNelColpo } from "../src/schermi/duello-vista.ts";
import { annunciContro } from "./annunci-bonus.ts";

let progressivo = 1;
const inGioco = (carta: string): InGioco => ({ id: progressivo++, carta, danni: 0, veleno: false, stato: null, entrataAlTurno: 0 });

/** Tu con Fiammagno (Brace, col Branco) e `panchina`, contro Grevo (né debole né resistente alla Brace), al turno 3. */
function tavolo(panchina: string[]): StatoDuello {
  const m = MAZZI_INIZIALI[0].carte;
  const s: StatoDuello = nuovoDuello({ seme: 1, mazzi: [m, m], nomi: ["Tu", "Rino"], evento: null });
  s.fase = "turno";
  s.turno = 3;
  s.diTurno = 0;
  s.giocatori[0].attiva = inGioco("fiammagno");
  s.giocatori[0].panchina = panchina.map(inGioco);
  s.giocatori[1].attiva = inGioco("grevo");
  s.giocatori[1].panchina = [];
  return s;
}

const colpo = (s: StatoDuello) => calcolaColpo(s, 0, s.giocatori[0].attiva!, s.giocatori[1].attiva!).danno;

describe("il tetto del Branco e quello dei bonus (brief del gameplay nuovo, §1 e §6)", () => {
  it("il Branco non passa il suo tetto, e col Focolare non passano insieme quello dei bonus", () => {
    expect([BRANCO, TETTO_BRANCO, FOCOLARE, TETTO_BONUS]).toEqual([20, 30, 30, 40]);
    expect(forma("fiammagno").attacco.effetto).toEqual({ e: "branco", danno: 20, tetto: 30 });
    const base = forma("fiammagno").attacco.danno;
    // Una compagna: 20. Due: 40, tagliati a 30.
    expect(colpo(tavolo(["favillo"])) - base).toBe(20);
    expect(colpo(tavolo(["favillo", "tizzone"])) - base).toBe(30);
    // Il Tizzone risvegliato porta il Focolare ed è una Brace: Branco 20 più Focolare 30, tagliati a 40.
    expect(colpo(tavolo(["tizzone-risveglio"])) - base).toBe(40);
    // Con due compagne il Branco è già al suo tetto (30): col Focolare 60, tagliati a 40.
    expect(colpo(tavolo(["favillo", "tizzone-risveglio"])) - base).toBe(40);
  });

  it("a video il Focolare dice quello che ha aggiunto lui, non il Branco delle compagne", () => {
    // Spento il Focolare, chi lo porta resta una Brace in campo, cioè una compagna del Branco: il
    // Focolare ha aggiunto solo quello che il tetto dei bonus gli ha lasciato sopra il Branco.
    const una = tavolo(["tizzone-risveglio"]);
    expect(abilitaNelColpo(una, 0, colpo(una))!.map((x) => x.breve)).toEqual([`${nomeAbilita("focolare")} +20`]);
    const due = tavolo(["favillo", "tizzone-risveglio"]);
    expect(abilitaNelColpo(due, 0, colpo(due))!.map((x) => x.breve)).toEqual([`${nomeAbilita("focolare")} +10`]);
  });

  it("su tutti i tavoli Branco e Focolare annunciano la parte vera; quando il tetto taglia, le due parti sommano meno", () => {
    const r = annunciContro();
    expect(r.diversi).toEqual([]);
    expect(r.branco).toBeGreaterThan(0);
    expect(r.focolare).toBeGreaterThan(0);
    // È voluto (vedi `bonusPrimaDelPuntoDebole`): la parte tagliata non è di nessuno dei due da solo.
    expect(r.tagliati).toBeGreaterThan(0);
  });
});

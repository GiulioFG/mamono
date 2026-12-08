import { describe, expect, it, vi } from "vitest";

// Il Focolare a 50 solo in questo file: con i numeri veri (Carica 20, Focolare 10) il tetto non
// morde mai, e nessuna Brace ha la Carica. Un file a parte perché `vi.mock` vale per tutto il file.
vi.mock("../src/carte/numeri.ts", async (originale) => ({ ...(await originale<typeof import("../src/carte/numeri.ts")>()), FOCOLARE: 50 }));

import { FOCOLARE, TETTO_BONUS } from "../src/carte/numeri.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { calcolaColpo, nuovoDuello, type InGioco, type StatoDuello } from "../src/duello/regole.ts";
import { nomeAbilita } from "../src/carte/carte.ts";
import { abilitaNelColpo } from "../src/schermi/duello-vista.ts";
import { annunciContro } from "./annunci-bonus.ts";

let progressivo = 1;
const inGioco = (carta: string): InGioco => ({ id: progressivo++, carta, danni: 0, veleno: false, stato: null, entrataAlTurno: 0 });

/** Tu con `mio` in campo e Tizzone risvegliato (il Focolare) in panchina, contro `suo`, al turno 3. */
function colpo(mio: string, suo: string, tamburo = false): number {
  const s = tavolo(mio, suo, tamburo);
  return calcolaColpo(s, 0, s.giocatori[0].attiva!, s.giocatori[1].attiva!).danno;
}

/** Il tavolo di `colpo`, per chi deve guardarlo e non solo contarne i danni (lo schermo del duello). */
function tavolo(mio: string, suo: string, tamburo = false): StatoDuello {
  const m = MAZZI_INIZIALI[0].carte;
  const s: StatoDuello = nuovoDuello({ seme: 1, mazzi: [m, m], nomi: ["Tu", "Rino"] });
  s.fase = "turno";
  s.turno = 3;
  s.diTurno = 0;
  s.giocatori[0].attiva = inGioco(mio);
  s.giocatori[0].panchina = [inGioco("tizzone-risveglio")];
  s.giocatori[1].attiva = inGioco(suo);
  s.giocatori[1].panchina = [];
  if (tamburo) s.giocatori[0].tamburoAlTurno = 3;
  return s;
}

describe("il tetto dei bonus che non vengono dalla mossa (brief del gameplay nuovo, §1)", () => {
  it("non più di 40 in tutto; il bonus della mossa, il Tamburo e la debolezza restano fuori dal tetto", () => {
    expect([FOCOLARE, TETTO_BONUS]).toEqual([50, 40]);
    // Favillo (20) su Grevo, né debole né resistente alla brace: 20 + 40, non 20 + 50.
    expect(colpo("favillo", "grevo")).toBe(60);
    // Il Sovraccarico di Fiammardo è della mossa: 40 + 40 + 40.
    expect(colpo("fiammardo", "grevo")).toBe(120);
    // Il Tamburo (+30) si somma dopo il tetto.
    expect(colpo("favillo", "grevo", true)).toBe(90);
    // E la debolezza raddoppia il colpo già tagliato: (20 + 40) × 2.
    expect(colpo("favillo", "muschietto")).toBe(120);
  });

  it("a video il Focolare si annuncia per quello che ha fatto davvero: il tetto, non il suo numero", () => {
    // La scritta che sale sul colpo dice +40, non +50: la differenza col conto rifatto senza il campo.
    const s = tavolo("favillo", "grevo");
    expect(abilitaNelColpo(s, 0, colpo("favillo", "grevo"))!.map((x) => [x.breve, x.frase])).toEqual([
      [`${nomeAbilita("focolare")} +${TETTO_BONUS}`, `${nomeAbilita("focolare")}: ${TETTO_BONUS} danni in più.`],
    ]);
  });

  it("su tutti i tavoli il Focolare che taglia da solo annuncia la parte vera, e mai zero", () => {
    const r = annunciContro();
    expect(r.diversi).toEqual([]);
    expect(r.focolare).toBeGreaterThan(0);
  });
});

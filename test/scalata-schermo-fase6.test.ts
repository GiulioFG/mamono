import { describe, expect, it } from "vitest";
import { nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { carta } from "../src/carte/carte.ts";
import { QUOTA_MASSIMA } from "../src/scalata/numeri.ts";
import { QUOTE, quotaApertaDopo } from "../src/scalata/quote.ts";
import { prossimeTappe, scegliTappa, tipoDellaTappa, type Run } from "../src/scalata/run.ts";
import { iniziaScalata, salvaScalata } from "../src/scalata/scalata.ts";
import { comeSiApreLaProssima, duelloDellaRun, quoteDaScegliere, regoleInParole, titoloSfidante, voceScalata } from "../src/schermi/scalata-calcoli.ts";

/**
 * Lo schermo della fase 6 (passo C): i conti puri di Quote, riepilogo, diario, Maestria e Scalata
 * del giorno (`schermi/scalata-calcoli.ts`). Le frasi delle regole vengono dai dati del motore
 * (`QUOTE`): i test lo controllano confrontandole con quelli, non con un testo scritto qui, così
 * una taratura del passo B non li fa diventare rossi.
 */

const apertaCon = (compagno: string, seme = 4): Partita => ({ ...scegliMazzoIniziale(nuovaPartita(seme), compagno), vittorie: { selene: 1 } });

/** La run alla prima tappa da duello della prima riga: in duello, con lo sfidante deciso. */
function inDuello(r: Run): Run {
  const p = prossimeTappe(r);
  const k = p.tappe.find((t) => ["duello", "miniboss", "boss"].includes(tipoDellaTappa(r, p.riga, p.isola, t)))!;
  return scegliTappa(r, k);
}

describe("le Quote a video", () => {
  it("le regole di una Quota sono quelle dei dati, tutte quelle fino a lei", () => {
    expect(regoleInParole(0)).toEqual([QUOTE[0]]);
    for (let q = 1; q <= QUOTA_MASSIMA; q++) {
      const regole = regoleInParole(q);
      expect(regole).toHaveLength(q);
      expect(regole).toEqual(QUOTE.slice(1, q + 1));
      expect(regole[q - 1]).toBe(QUOTE[q]);
    }
  });

  it("la scelta: tutte le Quote, aperte fino alla più alta, ognuna con la sua regola", () => {
    const quote = quoteDaScegliere({ quotaAperta: 3 });
    expect(quote).toHaveLength(QUOTA_MASSIMA + 1);
    expect(quote.filter((q) => q.aperta).map((q) => q.numero)).toEqual([0, 1, 2, 3]);
    quote.forEach((q, n) => {
      expect(q.numero).toBe(n);
      expect(q.regola).toBe(QUOTE[n]);
    });
    expect(quoteDaScegliere({ quotaAperta: 0 }).filter((q) => q.aperta)).toHaveLength(1);
  });

  it("come si apre la prossima: la Quota da vincere è quella che per il motore la apre", () => {
    for (let a = 0; a < QUOTA_MASSIMA; a++) {
      const frase = comeSiApreLaProssima({ quotaAperta: a });
      const q = Number(/alla Quota (\d+)/.exec(frase)![1]);
      expect(frase).toContain(`si apre la ${a + 1}`);
      expect(quotaApertaDopo(a, q, true)).toBeGreaterThan(a);
      if (q > 0) expect(quotaApertaDopo(a, q - 1, true)).toBe(a);
    }
    expect(comeSiApreLaProssima({ quotaAperta: QUOTA_MASSIMA })).toMatch(/tutte/);
  });

  it("la Quota della run si vede nella voce e nel duello, e alla Quota 0 il duello resta com'era", () => {
    const p = { ...apertaCon("favillo"), quotaAperta: 3 };
    const alta = iniziaScalata(p, "favillo", 3);
    expect(alta.scalata!.quota).toBe(3);
    expect(voceScalata(alta).testo).toContain(`${carta("favillo").nome} alla Quota 3:`);
    const d = duelloDellaRun(salvaScalata(alta, inDuello(alta.scalata!)))!;
    expect(d.avversario.titolo).toMatch(/· Quota 3$/);
    expect(d.avversario.titolo).toBe(titoloSfidante(d.sfidante, 0, 3));

    const zero = iniziaScalata(p, "favillo", 0);
    expect(voceScalata(zero).testo).not.toMatch(/Quota/);
    const d0 = duelloDellaRun(salvaScalata(zero, inDuello(zero.scalata!)))!;
    expect(d0.avversario.titolo).not.toMatch(/Quota/);
    expect(d0.avversario.titolo).toBe(titoloSfidante(d0.sfidante, 0));
  });
});

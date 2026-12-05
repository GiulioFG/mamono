import { describe, expect, it } from "vitest";
import { AVVERSARI } from "../src/avventura/avversari.ts";
import { testoPremio } from "../src/avventura/economia.ts";
import { OBIETTIVI, daRiscuotere, obiettivo, riscuoti, statoObiettivo } from "../src/avventura/obiettivi.ts";
import { esitoDuello, nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { CARTE } from "../src/carte/carte.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";

function conMazzo(): Partita {
  return scegliMazzoIniziale(nuovaPartita("Prova", 5), MAZZI_INIZIALI[0].id);
}

describe("gli obiettivi", () => {
  it("hanno id diversi, un premio vero e un traguardo da raggiungere", () => {
    expect(new Set(OBIETTIVI.map((o) => o.id)).size).toBe(OBIETTIVI.length);
    expect(OBIETTIVI.length).toBeGreaterThanOrEqual(16);
    const p = nuovaPartita("Prova", 1);
    for (const o of OBIETTIVI) {
      expect(testoPremio(o.premio), o.id).not.toBe("niente");
      const m = o.misura(p);
      expect(m.totale, o.id).toBeGreaterThan(0);
      expect(m.fatto, o.id).toBeLessThan(m.totale);
      expect(statoObiettivo(p, o), o.id).toBe("in-corso");
    }
  });

  it("i traguardi che dipendono dai dati si contano sui dati, non a mano", () => {
    const p = conMazzo();
    expect(obiettivo("album-completo").misura(p).totale).toBe(Object.keys(CARTE).length);
    expect(obiettivo("meta-album").misura(p).totale).toBe(Math.ceil(Object.keys(CARTE).length / 2));
    expect(obiettivo("tutti-gli-sfidanti").misura(p).totale).toBe(AVVERSARI.length);
    // Il mazzo iniziale conta già per l'album: un salvataggio vecchio trova gli obiettivi a metà strada.
    expect(obiettivo("album-completo").misura(p).fatto).toBeGreaterThan(0);
  });

  it("si riscuotono una volta sola, e solo quando sono raggiunti", () => {
    let p = conMazzo();
    expect(riscuoti(p, "prima-vittoria")).toEqual({ partita: p, premio: null });
    p = esitoDuello(p, "teo", "vinto").partita;
    expect(statoObiettivo(p, obiettivo("prima-vittoria"))).toBe("da-riscuotere");
    expect(daRiscuotere(p)).toBe(1);
    const prima = p.conchiglie;
    const r = riscuoti(p, "prima-vittoria");
    expect(r.premio).toEqual({ conchiglie: 50 });
    expect(r.partita.conchiglie).toBe(prima + 50);
    expect(r.partita.obiettiviRiscossi["prima-vittoria"]).toBe(true);
    expect(statoObiettivo(r.partita, obiettivo("prima-vittoria"))).toBe("riscosso");
    expect(daRiscuotere(r.partita)).toBe(0);
    expect(riscuoti(r.partita, "prima-vittoria")).toEqual({ partita: r.partita, premio: null });
    // La partita di partenza resta com'era.
    expect(p.obiettiviRiscossi).toEqual({});
  });

  it("le buste dei premi vanno fra quelle da aprire", () => {
    let p = conMazzo();
    for (let i = 0; i < 10; i++) p = esitoDuello(p, "teo", "vinto").partita;
    const r = riscuoti(p, "dieci-vittorie");
    expect(r.premio).toEqual({ buste: ["sorgente"] });
    expect(r.partita.busteDaAprire).toEqual(["sorgente"]);
  });

  it("aspetti e cromatici si contano dalla collezione degli aspetti", () => {
    const p = conMazzo();
    expect(obiettivo("aspetto-alternativo").misura(p).fatto).toBe(0);
    const conTema = { ...p, aspetti: { "favillo/notturno": 1, "carta-che-non-esiste/notturno": 3 } };
    expect(statoObiettivo(conTema, obiettivo("aspetto-alternativo"))).toBe("da-riscuotere");
    expect(statoObiettivo(conTema, obiettivo("cromatico"))).toBe("in-corso");
    const cromatica = { ...p, aspetti: { "favillo/base/cromatico": 1 } };
    expect(statoObiettivo(cromatica, obiettivo("cromatico"))).toBe("da-riscuotere");
    expect(statoObiettivo(cromatica, obiettivo("aspetto-alternativo"))).toBe("in-corso");
  });

  it("anche sfide, luccichii e Conchiglie guadagnate", () => {
    const p = conMazzo();
    const q: Partita = {
      ...p,
      trovati: { a: true, b: true, c: true, d: true, e: true },
      contatori: { ...p.contatori, sfideVinte: 1, conchiglieGuadagnate: 1000 },
    };
    for (const id of ["cinque-luccichii", "prima-sfida", "mille-conchiglie"]) expect(statoObiettivo(q, obiettivo(id)), id).toBe("da-riscuotere");
    expect(statoObiettivo(q, obiettivo("dieci-sfide"))).toBe("in-corso");
  });

  it("il testo dei premi", () => {
    expect(testoPremio({ conchiglie: 70, buste: ["sorgente"] })).toBe("70 Conchiglie e una Busta Sorgente");
    expect(testoPremio({ buste: ["corona", "corona", "abisso"] })).toBe("2 Buste Corona e una Busta Abisso");
    expect(testoPremio({ conchiglie: 1 })).toBe("1 Conchiglia");
  });
});

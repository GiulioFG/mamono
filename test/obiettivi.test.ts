import { describe, expect, it } from "vitest";
import { AVVERSARI, FINALE, avversario } from "../src/avventura/avversari.ts";
import { testoPremio } from "../src/avventura/economia.ts";
import { OBIETTIVI, daRiscuotere, obiettivo, riscuoti, statoObiettivo } from "../src/avventura/obiettivi.ts";
import { esitoDuello, nuovaPartita, scegliMazzoIniziale, vieDelDuello, type Partita } from "../src/avventura/partita.ts";
import { CARTE } from "../src/carte/carte.ts";
import { idForma } from "../src/carte/forme.ts";
import type { Via } from "../src/carte/modello.ts";
import { mossaIA, preparaIA, turnoIA } from "../src/duello/ia.ts";
import { chiTocca, esegui, nuovoDuello } from "../src/duello/regole.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";

function conMazzo(): Partita {
  return scegliMazzoIniziale(nuovaPartita(5), MAZZI_INIZIALI[0].id);
}

describe("gli obiettivi", () => {
  it("hanno id diversi, un premio vero e un traguardo da raggiungere", () => {
    expect(new Set(OBIETTIVI.map((o) => o.id)).size).toBe(OBIETTIVI.length);
    expect(OBIETTIVI.length).toBeGreaterThanOrEqual(16);
    const p = nuovaPartita(1);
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
    // Tutti tranne Nico: il Faro ha il suo obiettivo.
    expect(obiettivo("tutti-gli-sfidanti").misura(p).totale).toBe(AVVERSARI.filter((a) => a.id !== FINALE).length);
    // Il mazzo iniziale conta già per l'album: un salvataggio vecchio trova gli obiettivi a metà strada.
    expect(obiettivo("album-completo").misura(p).fatto).toBeGreaterThan(0);
  });

  it("si riscuotono una volta sola, e solo quando sono raggiunti", () => {
    let p = conMazzo();
    expect(riscuoti(p, "prima-vittoria")).toEqual({ partita: p, premio: null });
    p = esitoDuello(p, "rocco", "vinto").partita;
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
    for (let i = 0; i < 10; i++) p = esitoDuello(p, "rocco", "vinto").partita;
    const r = riscuoti(p, "dieci-vittorie");
    expect(r.premio).toEqual({ buste: ["sorgente"] });
    expect(r.partita.busteDaAprire).toEqual(["sorgente"]);
  });

  it("le cromatiche si contano dalla collezione degli aspetti, e solo quelle buone", () => {
    const p = conMazzo();
    expect(obiettivo("cromatico").misura(p).fatto).toBe(0);
    // Chiavi che non sono una cromatica (o di una carta che non c'è) non contano.
    const niente = { ...p, aspetti: { "favillo/base": 1, "carta-che-non-esiste/base/cromatico": 3, "favillo/base/cromatico": 0 } };
    expect(statoObiettivo(niente, obiettivo("cromatico"))).toBe("in-corso");
    const cromatica = { ...p, aspetti: { "favillo/base/cromatico": 1 } };
    expect(statoObiettivo(cromatica, obiettivo("cromatico"))).toBe("da-riscuotere");
    expect(OBIETTIVI.some((o) => o.id === "aspetto-alternativo")).toBe(false);
  });

  it("anche sfide e Conchiglie guadagnate", () => {
    const p = conMazzo();
    const q: Partita = {
      ...p,
      contatori: { ...p.contatori, sfideVinte: 1, conchiglieGuadagnate: 1000 },
    };
    for (const id of ["prima-sfida", "mille-conchiglie"]) expect(statoObiettivo(q, obiettivo(id)), id).toBe("da-riscuotere");
    expect(statoObiettivo(q, obiettivo("dieci-sfide"))).toBe("in-corso");
  });

  it("il testo dei premi", () => {
    expect(testoPremio({ conchiglie: 70, buste: ["sorgente"] })).toBe("70 Conchiglie e una Busta Sorgente");
    expect(testoPremio({ buste: ["corona", "corona", "abisso"] })).toBe("2 Buste Corona e una Busta Abisso");
    expect(testoPremio({ conchiglie: 1 })).toBe("1 Conchiglia");
  });
});

// Una voce «evolve» del registro, come la scrive il duello: lato, forma d'arrivo.
const evolve = (lato: 0 | 1, linea: string, via: Via, fase: 1 | 2) => ({ v: "evolve" as const, lato, carta: idForma(linea, via, fase) });

describe("gli obiettivi sulle vie", () => {
  it("dal registro si contano solo le TUE evoluzioni, per via, quante arrivano alla fase 2 e i Risvegli a parte", () => {
    const registro = [
      evolve(0, "favillo", "aggro", 1),
      evolve(0, "favillo", "aggro", 2),
      evolve(0, "medusella", "utility", 2), // il salto conta come un'evoluzione sola
      evolve(1, "ciottolo", "control", 1), // dell'avversario: non conta
      // Il Risveglio passa dalla stessa voce «evolve», ma non ha una via: si conta da sé.
      { v: "evolve" as const, lato: 0 as const, carta: "tizzone-risveglio" },
      { v: "evolve" as const, lato: 1 as const, carta: "grevo-risveglio" },
      { v: "ko" as const, lato: 0 as const, carta: "favillo" },
      { v: "evolve" as const, lato: 0 as const, carta: "una-forma-che-non-esiste" },
    ];
    expect(vieDelDuello(registro)).toEqual({ evoluzioni: { aggro: 2, control: 0, utility: 1 }, fasi2: 2, risvegli: 1 });
    expect(vieDelDuello(registro, 1)).toEqual({ evoluzioni: { aggro: 0, control: 1, utility: 0 }, fasi2: 0, risvegli: 1 });
    expect(vieDelDuello([])).toEqual({ evoluzioni: { aggro: 0, control: 0, utility: 0 }, fasi2: 0, risvegli: 0 });
  });

  it("a fine duello i contatori crescono anche se perdi; la vittoria con tre vie solo se vinci", () => {
    const p = conMazzo();
    const tre = [evolve(0, "favillo", "aggro", 1), evolve(0, "ciottolo", "control", 1), evolve(0, "felcina", "utility", 2)];
    const persa = esitoDuello(p, "rocco", "perso", tre).partita;
    expect(persa.contatori.evoluzioni).toEqual({ aggro: 1, control: 1, utility: 1 });
    expect(persa.contatori.fasi2).toBe(1);
    expect(persa.contatori.risvegli).toBe(0);
    // Un Risveglio cresce il suo contatore, anche lui pure se perdi, e non tocca quelli delle vie.
    const risvegliata = esitoDuello(p, "rocco", "perso", [{ v: "evolve", lato: 0, carta: "nembino-risveglio" }]).partita;
    expect(risvegliata.contatori).toMatchObject({ risvegli: 1, evoluzioni: p.contatori.evoluzioni, fasi2: 0 });
    expect(persa.contatori.vittorieTreVie).toBe(0);
    const vinta = esitoDuello(persa, "rocco", "vinto", tre).partita;
    expect(vinta.contatori.evoluzioni).toEqual({ aggro: 2, control: 2, utility: 2 });
    expect(vinta.contatori.vittorieTreVie).toBe(1);
    // Due vie su tre in quel duello non bastano, anche se le tre le hai già fatte in passato.
    const due = esitoDuello(vinta, "rocco", "vinto", tre.slice(0, 2)).partita;
    expect(due.contatori.vittorieTreVie).toBe(1);
    // Senza registro (come le chiamate di prima) i contatori delle vie restano dove sono.
    expect(esitoDuello(p, "rocco", "vinto").partita.contatori).toMatchObject({ evoluzioni: p.contatori.evoluzioni, fasi2: 0, vittorieTreVie: 0 });
  });

  it("nei duelli veri ogni evoluzione del registro arriva a una forma, e si conta una volta", () => {
    let evoluzioni = 0;
    for (let seme = 1; seme <= 4; seme++) {
      let s = nuovoDuello({ seme, mazzi: [MAZZI_INIZIALI[0].carte, avversario("rocco").mazzo], nomi: ["A", "B"] });
      s = preparaIA(preparaIA(s, 0, 3), 1, 3);
      for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
        const l = chiTocca(s);
        s = s.fase === "turno" ? turnoIA(s, l, 3) : esegui(s, l, mossaIA(s, l, 3));
      }
      const mie = s.registro.filter((v) => v.v === "evolve" && v.lato === 0).length;
      const d = vieDelDuello(s.registro);
      // Ogni voce va in un posto solo: una via, o i Risvegli.
      expect(d.evoluzioni.aggro + d.evoluzioni.control + d.evoluzioni.utility + d.risvegli, `seme ${seme}`).toBe(mie);
      evoluzioni += mie;
    }
    expect(evoluzioni).toBeGreaterThan(0);
  });

  it("i tre obiettivi si misurano dai contatori", () => {
    let p = conMazzo();
    for (const id of ["fase-due", "tre-vie", "vittoria-tre-vie"]) expect(statoObiettivo(p, obiettivo(id)), id).toBe("in-corso");
    p = esitoDuello(p, "rocco", "perso", [evolve(0, "favillo", "aggro", 1), evolve(0, "favillo", "aggro", 2)]).partita;
    expect(statoObiettivo(p, obiettivo("fase-due"))).toBe("da-riscuotere");
    expect(obiettivo("tre-vie").misura(p)).toEqual({ fatto: 1, totale: 3 });
    // Le altre due vie in duelli diversi: «Tre strade» sì, «Tutte le strade» no.
    p = esitoDuello(p, "rocco", "vinto", [evolve(0, "ciottolo", "control", 1)]).partita;
    p = esitoDuello(p, "rocco", "vinto", [evolve(0, "ciottolo", "utility", 1)]).partita;
    expect(statoObiettivo(p, obiettivo("tre-vie"))).toBe("da-riscuotere");
    expect(statoObiettivo(p, obiettivo("vittoria-tre-vie"))).toBe("in-corso");
    p = esitoDuello(p, "rocco", "vinto", [evolve(0, "favillo", "aggro", 1), evolve(0, "ciottolo", "control", 1), evolve(0, "cenerino", "utility", 1)]).partita;
    expect(statoObiettivo(p, obiettivo("vittoria-tre-vie"))).toBe("da-riscuotere");
    // Nessuna di quelle era un Risveglio: il suo obiettivo aspetta ancora.
    expect(statoObiettivo(p, obiettivo("primo-risveglio"))).toBe("in-corso");
    p = esitoDuello(p, "rocco", "perso", [{ v: "evolve", lato: 0, carta: "corallina-risveglio" }]).partita;
    expect(statoObiettivo(p, obiettivo("primo-risveglio"))).toBe("da-riscuotere");
  });
});

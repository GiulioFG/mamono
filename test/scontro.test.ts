import { describe, expect, it } from "vitest";
import { CARTE, carta, descrivi } from "../src/dati/carte.ts";
import { CREATURE, ID_CREATURE, INIZIALI } from "../src/dati/creature.ts";
import { casuale, mescola } from "../src/motore/casuale.ts";
import {
  CARTE_PER_TURNO,
  ENERGIA_PER_TURNO,
  catturabile,
  dannoPrevisto,
  fineTurno,
  giocaCarta,
  intenzioneNemico,
  mazzoIniziale,
  nuovoScontro,
  puoGiocare,
  type StatoScontro,
} from "../src/motore/scontro.ts";
import { POCO_EFFICACE, SUPER_EFFICACE, TIPI, moltiplicatore } from "../src/motore/tipi.ts";

/** Uno scontro con la mano decisa dal test, così il risultato non dipende dal mescolamento. */
function scontroCon(mano: string[], giocatore = "favillo", nemico = "muschietto"): StatoScontro {
  const s = nuovoScontro(1, giocatore, nemico);
  s.mano = [...mano];
  return s;
}

describe("dati", () => {
  it("ogni carta citata da una creatura esiste", () => {
    for (const c of Object.values(CREATURE)) for (const id of c.carte) expect(CARTE[id], `${c.id} → ${id}`).toBeDefined();
  });

  it("ogni carta ha un testo e almeno un effetto", () => {
    for (const c of Object.values(CARTE)) {
      expect(c.effetti.length, c.id).toBeGreaterThan(0);
      expect(descrivi(c).length, c.id).toBeGreaterThan(5);
    }
  });

  it("ci sono una creatura per tipo e tre iniziali valide", () => {
    expect(new Set(Object.values(CREATURE).map((c) => c.tipo))).toEqual(new Set(TIPI));
    for (const id of INIZIALI) expect(ID_CREATURE).toContain(id);
  });
});

describe("tipi", () => {
  it("ognuno batte il successivo nel ciclo e soffre il precedente", () => {
    expect(moltiplicatore("brace", "germoglio")).toBe(SUPER_EFFICACE);
    expect(moltiplicatore("germoglio", "brace")).toBe(POCO_EFFICACE);
    expect(moltiplicatore("ombra", "brace")).toBe(SUPER_EFFICACE); // il ciclo si chiude
    expect(moltiplicatore("brace", "tuono")).toBe(1);
    expect(moltiplicatore("marea", "marea")).toBe(1);
  });

  it("ogni tipo ha esattamente un vantaggio e uno svantaggio", () => {
    for (const a of TIPI) {
      const valori = TIPI.map((d) => moltiplicatore(a, d));
      expect(valori.filter((v) => v > 1)).toHaveLength(1);
      expect(valori.filter((v) => v < 1)).toHaveLength(1);
    }
  });
});

describe("casualità con seme", () => {
  it("stesso seme, stessa sequenza", () => {
    const a = { seme: 42 };
    const b = { seme: 42 };
    expect([casuale(a), casuale(a), casuale(a)]).toEqual([casuale(b), casuale(b), casuale(b)]);
  });

  it("mescola non perde né duplica elementi", () => {
    const v = mescola({ seme: 7 }, [1, 2, 3, 4, 5, 6, 7, 8]);
    expect([...v].sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe("inizio scontro", () => {
  it("parte con 5 carte in mano, 3 di energia e PV pieni", () => {
    const s = nuovoScontro(123, "favillo", "grevo");
    expect(s.mano).toHaveLength(CARTE_PER_TURNO);
    expect(s.energia).toBe(ENERGIA_PER_TURNO);
    expect(s.mazzo.length + s.mano.length).toBe(mazzoIniziale("favillo").length);
    expect(s.giocatore.pv).toBe(CREATURE.favillo.pv);
    expect(s.nemico.pv).toBe(CREATURE.grevo.pv);
    expect(s.esito).toBe("in-corso");
  });

  it("stesso seme, stessa partita", () => {
    expect(nuovoScontro(99, "ondina", "fosco")).toEqual(nuovoScontro(99, "ondina", "fosco"));
  });
});

describe("giocare una carta", () => {
  it("il vantaggio di tipo moltiplica il danno, arrotondando per difetto", () => {
    const s = giocaCarta(scontroCon(["fiammata"], "favillo", "muschietto"), 0); // brace su germoglio
    expect(s.nemico.pv).toBe(CREATURE.muschietto.pv - Math.floor(9 * 1.5));
  });

  it("lo svantaggio di tipo lo dimezza", () => {
    const s = giocaCarta(scontroCon(["fiammata"], "favillo", "fosco"), 0); // ombra batte brace
    expect(s.nemico.pv).toBe(CREATURE.fosco.pv - Math.floor(9 * 0.5));
  });

  it("le carte neutre ignorano i tipi", () => {
    const s = giocaCarta(scontroCon(["colpo"], "favillo", "muschietto"), 0);
    expect(s.nemico.pv).toBe(CREATURE.muschietto.pv - 6);
  });

  it("il blocco della selvatica assorbe il danno per primo", () => {
    const s0 = scontroCon(["colpo"]);
    s0.nemico.blocco = 4;
    const s = giocaCarta(s0, 0);
    expect(s.nemico.blocco).toBe(0);
    expect(s.nemico.pv).toBe(CREATURE.muschietto.pv - 2);
  });

  it("consuma energia e la carta finisce negli scarti", () => {
    const s = giocaCarta(scontroCon(["brace-viva", "colpo"]), 0);
    expect(s.energia).toBe(ENERGIA_PER_TURNO - 2);
    expect(s.mano).toEqual(["colpo"]);
    expect(s.scarti).toContain("brace-viva");
  });

  it("senza energia non si gioca", () => {
    const s0 = scontroCon(["brace-viva"]);
    s0.energia = 1;
    expect(puoGiocare(s0, 0).ok).toBe(false);
    expect(() => giocaCarta(s0, 0)).toThrow();
  });

  it("la cura non supera i PV massimi", () => {
    const s0 = scontroCon(["linfa"], "muschietto", "grevo");
    s0.giocatore.pv = s0.giocatore.pvMax - 2;
    expect(giocaCarta(s0, 0).giocatore.pv).toBe(s0.giocatore.pvMax);
  });

  it("non modifica lo stato che riceve", () => {
    const s0 = scontroCon(["colpo", "difesa"]);
    const copia = structuredClone(s0);
    giocaCarta(s0, 0);
    expect(s0).toEqual(copia);
  });

  it("porta la selvatica a zero → vittoria, e il resto della mano non si gioca più", () => {
    const s0 = scontroCon(["colpo", "colpo"]);
    s0.nemico.pv = 5;
    const s = giocaCarta(s0, 0);
    expect(s.nemico.pv).toBe(0);
    expect(s.esito).toBe("vittoria");
    expect(puoGiocare(s, 0).ok).toBe(false);
  });

  it("dannoPrevisto mostra il danno già corretto dal tipo", () => {
    expect(dannoPrevisto(scontroCon([], "favillo", "muschietto"), carta("fiammata"))).toBe(13);
    expect(dannoPrevisto(scontroCon([]), carta("difesa"))).toBeNull();
  });
});

describe("cattura", () => {
  it("rifiutata finché la selvatica è sopra il 25%", () => {
    const s0 = scontroCon(["cattura"]);
    const r = puoGiocare(s0, 0);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toMatch(/25%/);
  });

  it("riesce al 25% o meno", () => {
    const s0 = scontroCon(["cattura"]);
    s0.nemico.pv = Math.floor(s0.nemico.pvMax * 0.25);
    expect(catturabile(s0)).toBe(true);
    expect(giocaCarta(s0, 0).esito).toBe("catturata");
  });
});

describe("fine turno", () => {
  it("la selvatica esegue la mossa annunciata e il tuo blocco para il colpo", () => {
    const s0 = scontroCon([], "ondina", "grevo"); // pietra su marea: nessun vantaggio
    s0.intenzione = 0; // Rotola: 8 danni
    s0.giocatore.blocco = 5;
    const s = fineTurno(s0);
    expect(s.giocatore.pv).toBe(CREATURE.ondina.pv - 3);
  });

  it("il danno della selvatica segue i tipi, e l'anteprima lo dice prima", () => {
    const s0 = scontroCon([], "muschietto", "favillo"); // brace batte germoglio
    s0.intenzione = 1; // Vampata: 11 → 16
    expect(intenzioneNemico(s0).danno).toBe(16);
    expect(fineTurno(s0).giocatore.pv).toBe(CREATURE.muschietto.pv - 16);
  });

  it("nuovo turno: mano nuova, energia piena, il tuo blocco azzerato", () => {
    const s0 = scontroCon(["colpo", "difesa"], "grevo", "ondina");
    s0.energia = 0;
    s0.giocatore.blocco = 50;
    const s = fineTurno(s0);
    expect(s.turno).toBe(s0.turno + 1);
    expect(s.energia).toBe(ENERGIA_PER_TURNO);
    expect(s.mano).toHaveLength(CARTE_PER_TURNO);
    expect(s.giocatore.blocco).toBe(0);
  });

  it("il blocco della selvatica sparisce quando tocca a lei", () => {
    const s0 = scontroCon([], "favillo", "grevo");
    s0.nemico.blocco = 20;
    s0.intenzione = 0; // Rotola: solo danno, nessun nuovo blocco
    expect(fineTurno(s0).nemico.blocco).toBe(0);
  });

  it("i tuoi PV a zero → sconfitta", () => {
    const s0 = scontroCon([], "scattino", "grevo");
    s0.giocatore.pv = 1;
    s0.intenzione = 0;
    expect(fineTurno(s0).esito).toBe("sconfitta");
  });

  it("finito il mazzo, gli scarti si rimescolano", () => {
    const s0 = scontroCon([]);
    s0.mazzo = ["colpo"];
    s0.scarti = ["difesa", "difesa", "difesa", "difesa", "difesa"];
    s0.giocatore.pv = 999;
    s0.giocatore.pvMax = 999;
    const s = fineTurno(s0);
    expect(s.mano).toHaveLength(5);
    expect(s.mano.length + s.mazzo.length + s.scarti.length).toBe(6);
  });
});

describe("una partita intera", () => {
  /** Strategia stupida ma onesta: gioca da sinistra tutto quello che può, poi passa. */
  function giocaFinoAllaFine(seme: number, giocatore: string, nemico: string): StatoScontro {
    let s = nuovoScontro(seme, giocatore, nemico);
    for (let turni = 0; turni < 100 && s.esito === "in-corso"; turni++) {
      let i = 0;
      while (i < s.mano.length && s.esito === "in-corso") {
        if (puoGiocare(s, i).ok) s = giocaCarta(s, i);
        else i++;
      }
      s = fineTurno(s);
    }
    return s;
  }

  it("ogni accoppiamento finisce in meno di 100 turni, e sempre nello stesso modo col seme", () => {
    for (const g of ID_CREATURE) {
      for (const n of ID_CREATURE) {
        const a = giocaFinoAllaFine(5, g, n);
        expect(a.esito, `${g} contro ${n}`).not.toBe("in-corso");
        expect(giocaFinoAllaFine(5, g, n)).toEqual(a);
      }
    }
  });
});

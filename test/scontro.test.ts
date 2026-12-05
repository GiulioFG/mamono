import { describe, expect, it } from "vitest";
import { CARTE, carta, descrivi, potenziata } from "../src/dati/carte.ts";
import { ATTI, BOSS, CREATURE, DI_BASE, EVOLUTE, ID_CREATURE, INIZIALI, SELVATICHE, lineaDi, stadioDi } from "../src/dati/creature.ts";
import { casuale, mescola } from "../src/motore/casuale.ts";
import {
  CARTE_PER_TURNO,
  CRESCITA_ATTO,
  ELITE,
  ENERGIA_PER_TURNO,
  catturabile,
  dannoPrevisto,
  fineTurno,
  giocaCarta,
  inCampo,
  intenzioneNemico,
  mazzoIniziale,
  membro,
  nuovoScontro,
  puoGiocare,
  selvaticaAlPiano,
  sogliaCattura,
  type StatoScontro,
} from "../src/motore/scontro.ts";
import { POCO_EFFICACE, SUPER_EFFICACE, TIPI, moltiplicatore } from "../src/motore/tipi.ts";

/** Uno scontro al piano 0 con la mano decisa dal test, così il risultato non dipende dal mescolamento. */
function scontroCon(mano: string[], giocatore = "favillo", nemico = "muschietto", squadra = [giocatore]): StatoScontro {
  const s = nuovoScontro(1, squadra.map(membro), selvaticaAlPiano(nemico, 0), mazzoIniziale(giocatore));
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

  it("18 forme di base, tre per tipo, ognuna con 3 carte sue; le iniziali sono di base", () => {
    expect(DI_BASE).toHaveLength(18);
    for (const t of TIPI) expect(DI_BASE.filter((id) => CREATURE[id].tipo === t), t).toHaveLength(3);
    const tutte = DI_BASE.flatMap((id) => CREATURE[id].carte);
    expect(new Set(tutte).size).toBe(54); // nessuna carta condivisa fra due creature
    for (const id of INIZIALI) expect(DI_BASE).toContain(id);
  });

  it("ogni forma di base ha la sua evoluzione: stesso tipo, più PV, le stesse carte in versione «+»", () => {
    expect(EVOLUTE).toHaveLength(21);
    expect(SELVATICHE).toHaveLength(39);
    for (const id of DI_BASE) {
      const base = CREATURE[id];
      const evo = CREATURE[base.evolveIn!];
      expect(evo, id).toBeDefined();
      expect(evo.evoluzioneDi).toBe(id);
      expect(evo.tipo).toBe(base.tipo);
      expect(evo.pv).toBeGreaterThan(base.pv);
      expect(evo.carte).toEqual(base.carte.map((c) => `${c}+`));
      // Le iniziali evolvono due volte, le altre una.
      expect(lineaDi(id), id).toHaveLength(INIZIALI.includes(id) ? 3 : 2);
    }
  });

  it("le tre iniziali hanno una suprema: stesso tipo, ancora più PV, le stesse carte «+» dell'evoluta", () => {
    for (const id of INIZIALI) {
      const [, evo, sup] = lineaDi(id).map((x) => CREATURE[x]);
      expect(sup.evoluzioneDi).toBe(evo.id);
      expect(sup.tipo).toBe(evo.tipo);
      expect(sup.pv).toBeGreaterThan(evo.pv);
      expect(sup.carte).toEqual(evo.carte);
      expect(sup.evolveIn).toBeUndefined();
      expect(stadioDi(sup.id)).toBe(3);
      expect(ATTI[2].abitanti).toContain(sup.id);
    }
    expect(stadioDi("favillo")).toBe(1);
    expect(stadioDi("fiammardo")).toBe(2);
  });

  it("ogni carta che una creatura porta nel mazzo esiste, e nessuna è «++»", () => {
    for (const id of ID_CREATURE) {
      for (const k of CREATURE[id].carte) {
        expect(() => carta(k), `${id}: ${k}`).not.toThrow();
        expect(k.endsWith("++"), `${id}: ${k}`).toBe(false);
      }
    }
  });

  it("la versione «+» di una carta è più forte e costa uguale (Cattura+ costa 0)", () => {
    for (const c of Object.values(CARTE).filter((x) => !x.id.endsWith("+"))) {
      const p = carta(potenziata(c.id)!);
      expect(p.nome).toBe(`${c.nome}+`);
      expect(p.costo).toBe(c.id === "cattura" ? 0 : c.costo);
      c.effetti.forEach((e, i) => {
        if ("valore" in e) expect((p.effetti[i] as { valore: number }).valore, c.id).toBeGreaterThanOrEqual(e.valore);
      });
      expect(potenziata(p.id)).toBeNull();
    }
  });

  it("tre atti, ognuno col suo boss; il terzo abitato solo da forme evolute", () => {
    expect(ATTI).toHaveLength(3);
    for (const a of ATTI) {
      expect(CREATURE[a.boss].ruolo).toBe("boss");
      expect(a.abitanti.length).toBeGreaterThanOrEqual(12);
    }
    expect(ATTI[2].abitanti.every((id) => CREATURE[id].evoluzioneDi)).toBe(true);
  });

  it("c'è almeno un boss ed è ciclico", () => {
    expect(BOSS.length).toBeGreaterThan(0);
    for (const id of BOSS) expect(CREATURE[id].ciclica).toBe(true);
  });

  it("gli id delle creature sono unici", () => {
    expect(new Set(ID_CREATURE).size).toBe(ID_CREATURE.length);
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
    const s = scontroCon([]);
    const vero = nuovoScontro(123, [membro("favillo")], selvaticaAlPiano("grevo", 0), mazzoIniziale("favillo"));
    expect(vero.mano).toHaveLength(CARTE_PER_TURNO);
    expect(vero.energia).toBe(ENERGIA_PER_TURNO);
    expect(vero.mazzo.length + vero.mano.length).toBe(mazzoIniziale("favillo").length);
    expect(inCampo(s).pv).toBe(CREATURE.favillo.pv);
    expect(vero.nemico.pv).toBe(CREATURE.grevo.pv);
    expect(vero.esito).toBe("in-corso");
  });

  it("stesso seme, stessa partita", () => {
    const fai = () => nuovoScontro(99, [membro("ondina")], selvaticaAlPiano("fosco", 2), mazzoIniziale("ondina"));
    expect(fai()).toEqual(fai());
  });

  it("entra in campo la prima creatura che può combattere", () => {
    const ko = { ...membro("favillo"), pv: 0 };
    const s = nuovoScontro(1, [ko, membro("ondina")], selvaticaAlPiano("grevo", 0), mazzoIniziale("favillo"));
    expect(inCampo(s).creatura).toBe("ondina");
  });

  it("senza nessuno in piedi non si comincia", () => {
    const ko = { ...membro("favillo"), pv: 0 };
    expect(() => nuovoScontro(1, [ko], selvaticaAlPiano("grevo", 0), [])).toThrow();
  });
});

describe("selvatiche ai piani alti", () => {
  it("più PV e più forza salendo; il boss non cresce", () => {
    const basso = selvaticaAlPiano("grevo", 0);
    const alto = selvaticaAlPiano("grevo", 6);
    expect(alto.pvMax).toBeGreaterThan(basso.pvMax);
    expect(alto.forza).toBe(6);
    expect(selvaticaAlPiano(BOSS[0], 6)).toMatchObject({ pv: CREATURE[BOSS[0]].pv, forza: 0 });
  });

  it("la forza si somma al colpo prima del moltiplicatore di tipo", () => {
    const s = scontroCon([], "muschietto", "favillo"); // brace batte germoglio
    s.nemico.forza = 2;
    s.intenzione = 1; // Vampata: (11 + 2) × 1,5 = 19
    expect(intenzioneNemico(s).danno).toBe(19);
    expect(inCampo(fineTurno(s)).pv).toBe(CREATURE.muschietto.pv - 19);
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

  it("il tipo della carta conta anche se la creatura in campo è di un altro tipo", () => {
    // Ondina in campo, ma la carta è di brace (portata da Favillo, che sta in panchina).
    const s = giocaCarta(scontroCon(["fiammata"], "ondina", "muschietto", ["ondina", "favillo"]), 0);
    expect(s.nemico.pv).toBe(CREATURE.muschietto.pv - 13);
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

  it("la cura va alla creatura in campo e non supera i suoi PV massimi", () => {
    const s0 = scontroCon(["linfa"], "muschietto", "grevo");
    inCampo(s0).pv = inCampo(s0).pvMax - 2;
    expect(inCampo(giocaCarta(s0, 0)).pv).toBe(inCampo(s0).pvMax);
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
    const r = puoGiocare(scontroCon(["cattura"]), 0);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toMatch(/25%/);
  });

  it("riesce al 25% o meno", () => {
    const s0 = scontroCon(["cattura"]);
    s0.nemico.pv = Math.floor(s0.nemico.pvMax * 0.25);
    expect(catturabile(s0)).toBe(true);
    expect(giocaCarta(s0, 0).esito).toBe("catturata");
  });

  it("il boss non si cattura", () => {
    const s0 = scontroCon(["cattura"], "favillo", BOSS[0]);
    s0.nemico.pv = 1;
    expect(catturabile(s0)).toBe(false);
    const r = puoGiocare(s0, 0);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toMatch(/non si lascia catturare/);
  });

  it("una creatura che hai già in squadra non si cattura due volte", () => {
    const s0 = scontroCon(["cattura"], "favillo", "favillo");
    s0.nemico.pv = 1;
    expect(catturabile(s0)).toBe(false);
    const r = puoGiocare(s0, 0);
    if (!r.ok) expect(r.motivo).toMatch(/Hai già/);
    expect(r.ok).toBe(false);
  });
});

describe("fine turno", () => {
  it("la selvatica esegue la mossa annunciata e il tuo blocco para il colpo", () => {
    const s0 = scontroCon([], "ondina", "grevo"); // pietra su marea: nessun vantaggio
    s0.intenzione = 0; // Rotola: 8 danni
    inCampo(s0).blocco = 5;
    expect(inCampo(fineTurno(s0)).pv).toBe(CREATURE.ondina.pv - 3);
  });

  it("il danno della selvatica segue i tipi, e l'anteprima lo dice prima", () => {
    const s0 = scontroCon([], "muschietto", "favillo"); // brace batte germoglio
    s0.intenzione = 1; // Vampata: 11 → 16
    expect(intenzioneNemico(s0).danno).toBe(16);
    expect(inCampo(fineTurno(s0)).pv).toBe(CREATURE.muschietto.pv - 16);
  });

  it("nuovo turno: mano nuova, energia piena, il tuo blocco azzerato", () => {
    const s0 = scontroCon(["colpo", "difesa"], "grevo", "ondina");
    s0.energia = 0;
    inCampo(s0).blocco = 50;
    const s = fineTurno(s0);
    expect(s.turno).toBe(s0.turno + 1);
    expect(s.energia).toBe(ENERGIA_PER_TURNO);
    expect(s.mano).toHaveLength(CARTE_PER_TURNO);
    expect(inCampo(s).blocco).toBe(0);
  });

  it("il blocco della selvatica sparisce quando tocca a lei", () => {
    const s0 = scontroCon([], "favillo", "grevo");
    s0.nemico.blocco = 20;
    s0.intenzione = 0; // Rotola: solo danno, nessun nuovo blocco
    expect(fineTurno(s0).nemico.blocco).toBe(0);
  });

  it("se la creatura in campo va KO entra la successiva", () => {
    const s0 = scontroCon([], "favillo", "grevo", ["favillo", "ondina"]);
    inCampo(s0).pv = 1;
    s0.intenzione = 0;
    const s = fineTurno(s0);
    expect(s.esito).toBe("in-corso");
    expect(s.squadra[0].pv).toBe(0);
    expect(inCampo(s).creatura).toBe("ondina");
    expect(s.registro.join(" ")).toMatch(/Entra in campo Ondina/);
  });

  it("tutta la squadra KO → sconfitta", () => {
    const s0 = scontroCon([], "scattino", "grevo");
    inCampo(s0).pv = 1;
    s0.intenzione = 0;
    expect(fineTurno(s0).esito).toBe("sconfitta");
  });

  it("il boss ripete le mosse sempre nello stesso ordine", () => {
    let s = scontroCon([], "grevo", BOSS[0]);
    inCampo(s).pv = 9999;
    inCampo(s).pvMax = 9999;
    const mosse = CREATURE[BOSS[0]].mosse.length;
    const viste: number[] = [];
    for (let i = 0; i < mosse * 2; i++) {
      viste.push(s.intenzione);
      s = fineTurno(s);
    }
    expect(viste).toEqual([...Array(mosse).keys(), ...Array(mosse).keys()]);
  });

  it("finito il mazzo, gli scarti si rimescolano", () => {
    const s0 = scontroCon([]);
    s0.mazzo = ["colpo"];
    s0.scarti = ["difesa", "difesa", "difesa", "difesa", "difesa"];
    inCampo(s0).pv = 999;
    inCampo(s0).pvMax = 999;
    const s = fineTurno(s0);
    expect(s.mano).toHaveLength(5);
    expect(s.mano.length + s.mazzo.length + s.scarti.length).toBe(6);
  });
});

describe("una partita intera", () => {
  /** Strategia stupida ma onesta: gioca da sinistra tutto quello che può, poi passa. */
  function giocaFinoAllaFine(seme: number, giocatore: string, nemico: string): StatoScontro {
    let s = nuovoScontro(seme, [membro(giocatore)], selvaticaAlPiano(nemico, 0), mazzoIniziale(giocatore));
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
    for (const g of SELVATICHE) {
      for (const n of ID_CREATURE) {
        const a = giocaFinoAllaFine(5, g, n);
        expect(a.esito, `${g} contro ${n}`).not.toBe("in-corso");
        expect(giocaFinoAllaFine(5, g, n)).toEqual(a);
      }
    }
  });
});

describe("fase 2: energia, forza, élite, atti", () => {
  it("una carta «energia» ne restituisce più di quanta costa", () => {
    const s = giocaCarta(scontroCon(["attizzare"]), 0);
    expect(s.energia).toBe(ENERGIA_PER_TURNO - 1 + 2);
  });

  it("una mossa «forza» rinforza la selvatica per il resto dello scontro, e l'intenzione lo dice", () => {
    const s = scontroCon([], "favillo", "cenerino");
    s.intenzione = CREATURE.cenerino.mosse.findIndex((m) => m.effetti.some((e) => e.tipo === "forza"));
    expect(intenzioneNemico(s).forza).toBe(2);
    const dopo = fineTurno(s);
    expect(dopo.nemico.forza).toBe(s.nemico.forza + 2);
  });

  it("le élite hanno più PV e più forza; ogni atto alza i numeri", () => {
    const normale = selvaticaAlPiano("grevo", 2);
    const elite = selvaticaAlPiano("grevo", 2, 0, true);
    expect(elite.pv).toBe(Math.round(44 * (1 + 0.12 * 2) * ELITE.pv));
    expect(elite.forza).toBe(normale.forza + ELITE.forza);
    expect(selvaticaAlPiano("grevo", 0, 1).pv).toBe(Math.round(44 * CRESCITA_ATTO[1].pv));
    expect(selvaticaAlPiano("grevo", 0, 1).forza).toBe(CRESCITA_ATTO[1].forza);
  });
});

describe("ninnoli in battaglia", () => {
  const con = (ninnoli: string[], nemico = "muschietto") =>
    nuovoScontro(1, [membro("favillo")], selvaticaAlPiano(nemico, 0), mazzoIniziale("favillo"), ninnoli);

  it("Guscio: si comincia con 8 di blocco", () => {
    expect(inCampo(con(["guscio"])).blocco).toBe(8);
    expect(inCampo(con([])).blocco).toBe(0);
  });

  it("Pietra focaia: +1 energia solo al primo turno; Cuore di vetta: +1 sempre", () => {
    const pf = con(["pietra-focaia"]);
    expect(pf.energia).toBe(ENERGIA_PER_TURNO + 1);
    expect(fineTurno(pf).energia).toBe(ENERGIA_PER_TURNO);
    const cv = con(["cuore-di-vetta"]);
    expect(cv.energia).toBe(ENERGIA_PER_TURNO + 1);
    expect(fineTurno(cv).energia).toBe(ENERGIA_PER_TURNO + 1);
  });

  it("Lente: due carte in più al primo turno; Astrolabio: una in più sempre", () => {
    expect(con(["lente"]).mano).toHaveLength(CARTE_PER_TURNO + 2);
    expect(con(["astrolabio"]).mano).toHaveLength(CARTE_PER_TURNO + 1);
  });

  it("Zanna: +2 danni prima del tipo", () => {
    const s = con(["zanna"]);
    expect(dannoPrevisto(s, carta("colpo"))).toBe(8);
    expect(dannoPrevisto(s, carta("fiammata"))).toBe(Math.floor(11 * 1.5)); // brace contro germoglio
  });

  it("Rete fine: la cattura riesce fino al 35%", () => {
    const s = con(["rete-fine"]);
    expect(sogliaCattura(s)).toBe(0.35);
    s.nemico.pv = Math.floor(s.nemico.pvMax * 0.35);
    expect(catturabile(s)).toBe(true);
    const senza = con([]);
    senza.nemico.pv = s.nemico.pv;
    expect(catturabile(senza)).toBe(false);
  });
});

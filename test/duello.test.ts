import { describe, expect, it } from "vitest";
import { CARTE, ID_AIUTI, ID_CARTE, ID_CREATURE_CARTE, cartaCreatura, eBase, testoAttacco } from "../src/carte/carte.ts";
import { BUSTE, CARTE_PER_BUSTA, apriBusta } from "../src/carte/buste.ts";
import {
  FORME,
  ID_DI_PRIMA,
  ID_FORME,
  costoEvoluzione,
  eRisvegliata,
  evoluzioniDi,
  forma,
  formaPrecedente,
  formeDellaLinea,
  idForma,
} from "../src/carte/forme.ts";
import { CARTE_PER_MAZZO, MAZZI_INIZIALI, problemiMazzo } from "../src/carte/mazzi.ts";
import type { Effetto, Ruolo, Via } from "../src/carte/modello.ts";
import {
  BASI_MINIME,
  CARICA,
  COSTO_EVOLUZIONE,
  COSTO_RISVEGLIO,
  GELO,
  MANA_PRIMO_TURNO_SECONDO,
  MANA_TOLTO_SABBIA,
  MANO_ZAINO,
  PESO,
  PV_FORME,
} from "../src/carte/numeri.ts";
import { manaPerso, mossaIA, preparaIA, turnoIA, type Livello } from "../src/duello/ia.ts";
import {
  COSTO_RITIRATA,
  MANA_MASSIMO,
  MANO_INIZIALE,
  PANCHINA_GRATIS,
  POSTI_PANCHINA,
  PREMI,
  altro,
  basiInMano,
  bersagliAttacco,
  bonusTramonto,
  calcolaColpo,
  chiTocca,
  costoEvolvere,
  costoMossa,
  dannoAtteso,
  esegui,
  manaPrevisto,
  nuovoDuello,
  possibili,
  prepara,
  type Azione,
  type InGioco,
  type Lato,
  type StatoDuello,
} from "../src/duello/regole.ts";
import { casuale, intero, mescola } from "../src/motore/casuale.ts";

let progressivo = 1000;
function inGioco(carta: string, danni = 0): InGioco {
  return { id: progressivo++, carta, danni, veleno: false, stato: null, entrataAlTurno: 0 };
}

/**
 * Un tavolo già in gioco, al turno 3, deciso dal test. Tocca a te, con `mana` da spendere (8 se il
 * test non dice altro); l'avversario ha il mana massimo a 2, quindi nel suo turno ne avrà 3.
 */
function tavolo(o: {
  mio: InGioco;
  suo: InGioco;
  manoMia?: string[];
  panchinaMia?: InGioco[];
  panchinaSua?: InGioco[];
  turno?: number;
  seme?: number;
  mana?: number;
}): StatoDuello {
  const mazzo = MAZZI_INIZIALI[0].carte;
  const s = nuovoDuello({ seme: o.seme ?? 7, mazzi: [mazzo, mazzo], nomi: ["Tu", "Rino"] });
  s.fase = "turno";
  s.turno = o.turno ?? 3;
  s.diTurno = 0;
  s.registro = [];
  const [g, a] = s.giocatori;
  g.pronto = a.pronto = true;
  g.attiva = o.mio;
  a.attiva = o.suo;
  g.panchina = o.panchinaMia ?? [];
  a.panchina = o.panchinaSua ?? [];
  g.mano = o.manoMia ?? [];
  g.mana = g.manaMassimo = o.mana ?? MANA_MASSIMO;
  a.manaMassimo = 2;
  return s;
}

/**
 * Lascia a `lato` solo `n` premi da prendere, come se ne avesse già presi `PREMI` − n: anche nel
 * conto dei presi, che è quello che decide la vittoria (le carte tolte non vanno in mano).
 */
function premiRimasti(s: StatoDuello, lato: Lato, n: number): StatoDuello {
  const g = s.giocatori[lato];
  g.premi = g.premi.slice(0, n);
  g.premiPresi = PREMI - n;
  return s;
}

const tipiMosse = (s: StatoDuello, l: Lato = 0) => new Set(possibili(s, l).map((m) => m.a));
const mana = (s: StatoDuello, l: Lato = 0) => s.giocatori[l].mana;
const evoluzioni = (s: StatoDuello, l: Lato = 0) => possibili(s, l).filter((m) => m.a === "evolvi");
/** Le mosse che giocano la carta `id` dalla mano di `l`, con tutti i loro bersagli. */
const giocate = (s: StatoDuello, id: string, l: Lato = 0) =>
  possibili(s, l).filter((m) => (m.a === "aiuto" || m.a === "panchina") && s.giocatori[l].mano[m.mano] === id);
const messaggi = (s: StatoDuello) => s.registro.filter((v) => v.v === "messaggio").map((v) => v.testo);
const dentro = (x: number, [min, max]: readonly [number, number]) => x >= min && x <= max;

/** La famiglia di ogni effetto delle forme (brief delle vie, §5): ogni via ha la sua. */
const FAMIGLIA: Partial<Record<Effetto["e"], Via>> = {
  furia: "aggro",
  branco: "aggro",
  grazia: "aggro",
  carica: "aggro",
  sfondamento: "aggro",
  panchina: "aggro",
  sovraccarico: "aggro",
  corazza: "control",
  rigenera: "control",
  gelo: "control",
  radici: "control",
  contraccolpo: "control",
  peso: "control",
  richiamo: "utility",
  regressione: "utility",
  "colpisci-e-torna": "utility",
  furto: "utility",
  studio: "utility",
  condizione: "utility",
};

/**
 * Le fasce di danno del brief delle vie (§4), per via e fase, ricopiate dal brief e non da
 * `numeri.ts`: il test serve proprio a dire se i numeri del gioco ci stanno dentro. Le fasce di
 * mana dell'attacco se ne sono andate con gli attacchi gratis (brief del gameplay nuovo, §1).
 */
const FASCE: Record<Via, Record<1 | 2, { danno: [number, number] }>> = {
  aggro: { 1: { danno: [40, 70] }, 2: { danno: [90, 130] } },
  control: { 1: { danno: [30, 40] }, 2: { danno: [60, 80] } },
  utility: { 1: { danno: [20, 40] }, 2: { danno: [60, 90] } },
};

/** Il ruolo di ogni base, ricopiato dalla tabella del brief del gameplay nuovo (§4.2). */
const RUOLI: Record<string, Ruolo> = {
  favillo: "due-evoluzioni", felcina: "due-evoluzioni", ciottolo: "due-evoluzioni",
  scattino: "due-evoluzioni", medusella: "due-evoluzioni", penombra: "due-evoluzioni",
  cenerino: "una-evoluzione", ghiandino: "una-evoluzione", basaltino: "una-evoluzione",
  volticchio: "una-evoluzione", ondina: "una-evoluzione", nebbiolo: "una-evoluzione",
  tizzone: "solo-base", muschietto: "solo-base", grevo: "solo-base",
  nembino: "solo-base", corallina: "solo-base", fosco: "solo-base",
};

/**
 * Le basi di ogni ruolo (§4.1 e §4.3 del brief nuovo), ricopiate dal brief: PV, danni, il costo
 * per evocarle e quante forme con una via hanno (la bestia nessuna: ha la risvegliata).
 */
const SCALA_RUOLI: Record<Ruolo, { pv: [number, number]; danno: [number, number]; costo: number; forme: number }> = {
  "due-evoluzioni": { pv: [50, 60], danno: [10, 20], costo: 1, forme: 6 },
  "una-evoluzione": { pv: [70, 80], danno: [20, 30], costo: 2, forme: 3 },
  "solo-base": { pv: [100, 120], danno: [40, 50], costo: 3, forme: 0 },
};

/** I PV della fase 1 dello spirito (§4.3 del brief nuovo), ricopiati dal brief. */
const PV_SPIRITO: Record<Via, [number, number]> = { aggro: [110, 140], control: [160, 190], utility: [130, 160] };

/** La tabella del brief (§4): colpi per un KO fra fasi 2, [min, max]. La riga è chi attacca. */
const COLPI_PER_KO: Record<Via, Record<Via, [number, number]>> = {
  aggro: { aggro: [2, 2], control: [2, 3], utility: [2, 3] },
  control: { aggro: [2, 3], control: [3, 5], utility: [3, 4] },
  utility: { aggro: [2, 3], control: [3, 5], utility: [2, 4] },
};

describe("le carte", () => {
  it("41 carte: 18 basi, una per famiglia e per tipo, nella scala del loro ruolo; 3 leggendarie che non evolvono; 20 aiuti da 1 a 3 mana", () => {
    expect(ID_CARTE).toHaveLength(41);
    const basi = ID_CREATURE_CARTE.filter(eBase);
    expect(basi).toHaveLength(18);
    for (const id of basi) {
      const c = cartaCreatura(id);
      const r = SCALA_RUOLI[RUOLI[id]];
      expect(c.ruolo, id).toBe(RUOLI[id]);
      expect(dentro(c.pv, r.pv), `${id}: ${c.pv} PV`).toBe(true);
      expect(dentro(c.attacco.danno, r.danno), `${id}: ${c.attacco.danno} danni`).toBe(true);
      expect(c.costo, id).toBe(r.costo);
      expect([c.fase, c.via, c.linea, c.leggendaria, c.abilita], id).toEqual([0, null, id, false, null]);
      expect(formeDellaLinea(id), id).toHaveLength(r.forme);
    }
    // Ogni tipo ha una creatura per ruolo (§4.2): la bestia, lo spirito e l'umanoide.
    for (const tipo of new Set(basi.map((id) => cartaCreatura(id).tipo))) {
      expect(basi.filter((id) => cartaCreatura(id).tipo === tipo).map((id) => RUOLI[id]).sort(), tipo).toEqual(Object.keys(SCALA_RUOLI).sort());
    }
    const leggendarie = ID_CREATURE_CARTE.filter((id) => !eBase(id));
    expect(leggendarie).toEqual(["vorago", "fornace", "tempestra"]);
    for (const id of leggendarie) {
      const c = cartaCreatura(id);
      expect(dentro(c.pv, [180, 200]), id).toBe(true);
      expect([c.costo, c.attacco.effetto?.e, c.rarita, c.ruolo], id).toEqual([6, "sovraccarico", "rara", null]);
      expect(dentro(c.attacco.danno, [100, 120]), id).toBe(true);
      expect(evoluzioniDi(id), id).toEqual([]);
      expect(formaPrecedente(id), id).toBeNull();
    }
    expect(ID_AIUTI).toHaveLength(20);
    const diPrima = ["taccuino", "borraccia", "erbe", "fischietto", "bussola", "rete", "ricordo", "fonte", "sabbia", "vento-nuovo", "esca"];
    expect(ID_AIUTI).toEqual(expect.arrayContaining(diPrima));
    for (const id of ID_AIUTI) expect(dentro(CARTE[id].costo, [1, 3]), id).toBe(true);
  });

  it("54 forme con una via (sei per umanoide, tre per spirito), nelle fasce del brief e con l'effetto della loro via; non sono carte", () => {
    expect(ID_FORME).toHaveLength(54);
    expect(new Set(ID_FORME).size).toBe(54);
    for (const id of ID_FORME) {
      const f = FORME[id];
      expect(CARTE[id], id).toBeUndefined();
      expect(eBase(f.linea), id).toBe(true);
      expect([f.tipo, f.debolezza, f.ruolo, f.abilita], id).toEqual([forma(f.linea).tipo, forma(f.linea).debolezza, forma(f.linea).ruolo, null]);
      const via = f.via!;
      const fase = f.fase as 1 | 2;
      if (f.ruolo === "due-evoluzioni") {
        expect(dentro(f.pv, PV_FORME[via][fase]), `${id}: ${f.pv} PV`).toBe(true);
        expect(dentro(f.attacco.danno, FASCE[via][fase].danno), `${id}: ${f.attacco.danno} danni`).toBe(true);
      } else {
        // Lo spirito ha la sola fase 1, fra la fase 1 e la fase 2 dell'umanoide: nei PV la sua
        // fascia (§4.3), nei danni fra quelli delle due fasi della stessa firma.
        expect([f.ruolo, fase], id).toEqual(["una-evoluzione", 1]);
        expect(dentro(f.pv, PV_SPIRITO[via]), `${id}: ${f.pv} PV`).toBe(true);
        expect(dentro(f.attacco.danno, [FASCE[via][1].danno[0], FASCE[via][2].danno[1]]), `${id}: ${f.attacco.danno} danni`).toBe(true);
      }
      expect("costo" in f.attacco, id).toBe(false);
      expect(FAMIGLIA[f.attacco.effetto!.e], id).toBe(via);
      if (fase === 2) expect(["richiamo", "regressione"], id).not.toContain(f.attacco.effetto!.e);
      // La resistenza è delle Control: le altre vie restano fragili anche nate da Grevo o Corallina.
      expect(f.resistenza !== null, id).toBe(via === "control");
      expect(testoAttacco(f.attacco), id).not.toBe("");
    }
  });

  it("delle 21 evolute e supreme di prima, le 13 che restano tengono l'id; le altre 41 forme si chiamano base-via-fase", () => {
    expect(Object.keys(ID_DI_PRIMA)).toHaveLength(21);
    // Le 8 che spariscono (brief nuovo, §4.5): le vie delle bestie e la fase 2 degli spiriti.
    const sparite = ["tizzonante", "muschione", "selvarbo", "grevone", "nembone", "marosone", "scogliera", "foscuro"];
    for (const [nuovo, vecchio] of Object.entries(ID_DI_PRIMA)) {
      const [linea, via, fase] = nuovo.split("-");
      if (sparite.includes(vecchio)) {
        expect(FORME[vecchio], vecchio).toBeUndefined();
        expect(() => forma(vecchio), vecchio).toThrow(/sconosciuta/);
        continue;
      }
      expect(idForma(linea, via as Via, Number(fase) as 1 | 2)).toBe(vecchio);
      expect(FORME[vecchio], vecchio).toBeDefined();
    }
    expect(Object.values(ID_DI_PRIMA).filter((id) => !sparite.includes(id))).toHaveLength(13);
    expect(forma("fiammagno").fase).toBe(2);
    expect([forma("fiammardo").linea, forma("fiammardo").via, forma("fiammardo").fase]).toEqual(["favillo", "aggro", 1]);
    const nuovi = ID_FORME.filter((id) => /^[a-z]+-(aggro|control|utility)-[12]$/.test(id));
    expect(nuovi).toHaveLength(41);
    expect(nuovi).toContain("favillo-control-2");
  });

  it("i colpi per un KO fra fasi 2 stanno nella tabella del brief (§4)", () => {
    const fase2 = ID_FORME.map((id) => FORME[id]).filter((f) => f.fase === 2);
    for (const a of fase2) {
      for (const d of fase2) {
        const colpi = Math.ceil(d.pv / a.attacco.danno);
        expect(dentro(colpi, COLPI_PER_KO[a.via!][d.via!]), `${a.id} contro ${d.id}: ${colpi} colpi`).toBe(true);
      }
    }
  });

  it("evolvere costa 2, 4 o 6 (il salto); dalla fase 1 solo la fase 2 della sua via; le fasi 2 non evolvono", () => {
    expect(COSTO_EVOLUZIONE).toEqual({ fase1: 2, fase2: 4, salto: 6 });
    expect(costoEvoluzione("favillo", "fiammardo")).toBe(2);
    expect(costoEvoluzione("fiammardo", "fiammagno")).toBe(4);
    expect(costoEvoluzione("favillo", "fiammagno")).toBe(6);
    expect(() => costoEvoluzione("fiammardo", "favillo-control-2")).toThrow(/non si evolve/);
    expect(() => costoEvoluzione("favillo", "muschietto-risveglio")).toThrow(/non si evolve/);
    expect(evoluzioniDi("favillo")).toEqual(formeDellaLinea("favillo"));
    expect(evoluzioniDi("fiammardo")).toEqual(["fiammagno"]);
    expect(evoluzioniDi("fiammagno")).toEqual([]);
    expect([formaPrecedente("fiammagno"), formaPrecedente("fiammardo"), formaPrecedente("favillo")]).toEqual(["fiammardo", "favillo", null]);
    for (const base of ID_CREATURE_CARTE.filter(eBase)) {
      for (const f of evoluzioniDi(base)) expect(costoEvoluzione(base, f), f).toBe(eRisvegliata(f) ? COSTO_RISVEGLIO : forma(f).fase === 1 ? 2 : 6);
    }
  });

  it("i mazzi: 20 carte tutte diverse con almeno 4 basi; le leggendarie non contano come basi ma non hanno limite", () => {
    expect(BASI_MINIME).toBe(4);
    for (const m of MAZZI_INIZIALI) {
      expect(m.carte).toHaveLength(CARTE_PER_MAZZO);
      // I mazzi iniziali restano a 6 basi (brief del gameplay nuovo, §3): il minimo è sceso, loro no.
      expect(m.carte.filter(eBase)).toHaveLength(6);
      expect(problemiMazzo(m.carte)).toEqual([]);
    }
    const iniziale = MAZZI_INIZIALI[0].carte;
    const cambia = (da: Record<string, string>) => iniziale.map((id) => da[id] ?? id);
    expect(problemiMazzo(cambia({ taccuino: "favillo" })).join(" ")).toMatch(/una copia sola/);
    expect(problemiMazzo(cambia({ favillo: "vorago", tizzone: "fornace" }))).toEqual([]);
    expect(problemiMazzo(cambia({ favillo: "vorago", tizzone: "fornace", cenerino: "tempestra" }))).toEqual([
      "Servono almeno 4 creature base (ora 3).",
    ]);
    expect(problemiMazzo(cambia({ taccuino: "vorago", erbe: "fornace", borraccia: "tempestra" }))).toEqual([]);
    expect(problemiMazzo(cambia({ taccuino: "fiammardo" }))).toEqual(["Carta sconosciuta: fiammardo."]);
    expect(problemiMazzo(iniziale.slice(0, -1))).toEqual(["Il mazzo deve avere 20 carte (ora 19)."]);
  });

  it("le buste: nessuna lista vuota, ogni carta nella sua rarità, le leggendarie solo dalla Corona", () => {
    const viste = new Set<string>();
    for (const b of Object.values(BUSTE)) {
      expect(b.schema.comuni + b.schema.noncomuni + b.schema.rare, b.id).toBe(CARTE_PER_BUSTA);
      for (const [lista, rarita] of [
        [b.comuni, "comune"],
        [b.noncomuni, "noncomune"],
        [b.rare, "rara"],
      ] as const) {
        expect(lista.length, `${b.id}: ${rarita}`).toBeGreaterThan(0);
        for (const id of lista) {
          expect(CARTE[id].rarita, `${b.id}: ${id}`).toBe(rarita);
          expect(eBase(id) || CARTE[id].genere === "aiuto", `${b.id}: ${id}`).toBe(true);
          viste.add(id);
        }
      }
      for (const id of b.leggendarie?.carte ?? []) viste.add(id);
      const s = { seme: 3 };
      for (let i = 0; i < 50; i++) {
        const carte = apriBusta(s, b.id);
        expect(carte).toHaveLength(CARTE_PER_BUSTA);
        for (const id of carte) expect(CARTE[id], id).toBeDefined();
      }
    }
    expect([...viste].sort()).toEqual([...ID_CARTE].sort());
    expect(BUSTE.corona.leggendarie?.carte).toEqual(["vorago", "fornace", "tempestra"]);
    expect(BUSTE.sorgente.leggendarie).toBeUndefined();
    expect(BUSTE.abisso.leggendarie).toBeUndefined();
  });
});

describe("inizio del duello", () => {
  it("5 carte con almeno una base, 20 in tutto coi premi; le carte in più, anche dei rimescolamenti, arrivano a campo girato", () => {
    let rimescolati = 0;
    for (let seme = 1; seme < 40; seme++) {
      const s = nuovoDuello({ seme, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte], nomi: ["Tu", "Rino"] });
      // Quante volte `l` ha rifatto la mano: lo dice il messaggio («una volta», «2 volte»).
      const volte = (l: Lato) => {
        const v = s.registro.find((x) => x.v === "messaggio" && x.lato === l && /rimescolato/.test(x.testo));
        return !v ? 0 : /una volta/.test(v.testo) ? 1 : Number(/(\d+) volte/.exec(v.testo)![1]);
      };
      for (const l of [0, 1] as Lato[]) {
        const g = s.giocatori[l];
        expect(g.mano.some(eBase)).toBe(true);
        expect(g.mano).toHaveLength(MANO_INIZIALE);
        expect(g.mano.length + g.mazzo.length + g.premi.length).toBe(CARTE_PER_MAZZO);
        expect(g.allaScoperta ?? 0).toBe(volte(altro(l)));
      }
      if (volte(0) || volte(1)) rimescolati++;
      // Pescate prima, le carte in più sarebbero state una scelta in più per la panchina gratis.
      const [primo, secondo] = [s.primo, altro(s.primo)];
      let d = prepara(s, 0, basiInMano(s.giocatori[0])[0]);
      d = prepara(d, 1, basiInMano(d.giocatori[1])[0]);
      // Chi gioca per secondo: 5 − l'attiva + la sua carta + i rimescolamenti dell'altro. Chi
      // comincia: 5 − l'attiva + i rimescolamenti dell'altro + la pescata del primo turno.
      expect(d.giocatori.map((g) => [g.mano.length, g.allaScoperta])).toEqual(
        [0, 1].map((l) => [MANO_INIZIALE + volte(altro(l as Lato)), undefined]),
      );
      expect(d.registro.slice(d.registro.findIndex((v) => v.v === "scoperta")).map((v) => [v.v, v.lato, v.v === "pesca" ? v.quante : 0])).toEqual([
        ["scoperta", null, 0],
        ...(volte(secondo) ? [["pesca", primo, volte(secondo)]] : []),
        ["pesca", secondo, 1 + volte(primo)],
        ["messaggio", null, 0],
        ["turno", primo, 0],
        ["mana", primo, 0],
        ["pesca", primo, 1],
      ]);
    }
    expect(rimescolati).toBeGreaterThan(3);
  });

  it("l'attiva e una base in panchina, gratis e coperte; si girano insieme, poi chi comincia ha 1 mana e pesca", () => {
    let s = nuovoDuello({ seme: 5, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[2].carte], nomi: ["Tu", "Rino"] });
    s.giocatori[0].mano = ["taccuino", "favillo", "tizzone", "vorago", "cenerino", "scattino"];
    expect(() => prepara(s, 0, 0)).toThrow("Come attiva si sceglie una creatura base della mano.");
    expect(() => prepara(s, 0, 1, [3])).toThrow("In panchina si mettono creature base della mano.");
    expect(() => prepara(s, 0, 1, [1])).toThrow("Una carta della mano si sceglie una volta sola.");
    // Una sola in panchina, anche con altre basi in mano (dal 14/12/2026; erano fino a 3).
    expect(() => prepara(s, 0, 1, [2, 4])).toThrow("Prima del duello in panchina se ne mette una sola.");
    s = prepara(s, 0, 1, [2]);
    // Coperte: fuori dalla mano ma non ancora in campo, e nessun mana speso. Le altre basi restano in mano.
    const g = s.giocatori[0];
    expect([g.coperte, g.mano, g.attiva, g.panchina, g.mana]).toEqual([["favillo", "tizzone"], ["taccuino", "vorago", "cenerino", "scattino"], null, [], 0]);
    expect([s.fase, s.registro.some((v) => v.v === "scoperta")]).toEqual(["preparazione", false]);
    expect(() => prepara(s, 0, 0)).toThrow("Hai già preparato il campo.");

    s = prepara(s, 1, basiInMano(s.giocatori[1])[0]);
    const rino = s.giocatori[1].attiva!.carta;
    expect([s.fase, s.turno]).toEqual(["turno", 1]);
    expect([s.giocatori[0].attiva!.carta, ...s.giocatori[0].panchina.map((ig) => ig.carta)]).toEqual(["favillo", "tizzone"]);
    expect(s.giocatori.map((x) => x.coperte)).toEqual([[], []]);
    expect(mana(s, s.primo)).toBe(1);
    expect(mana(s, altro(s.primo))).toBe(0);
    // Con questo seme comincia Rino, e tu hai rimescolato due volte: Rino pesca le sue due carte in
    // più a campo girato, poi tu la tua di chi gioca per secondo.
    expect(s.registro.slice(-7).map((v) => [v.v, v.lato])).toEqual([
      ["scoperta", null],
      ["pesca", 1],
      ["pesca", 0],
      ["messaggio", null],
      ["turno", 1],
      ["mana", 1],
      ["pesca", 1],
    ]);
    const [fa, ti, ri] = ["favillo", "tizzone", rino].map((id) => forma(id).nome);
    expect(s.registro.find((v) => v.v === "scoperta")).toMatchObject({
      lato: null,
      campi: [["favillo", "tizzone"], [rino]],
      testo: `Si girano le carte. Tu: ${fa}, e in panchina ${ti}. Rino: ${ri}.`,
    });
  });

  it("chi gioca per secondo ha 2 mana al suo primo turno, una volta sola; le penalità si tolgono da quei 2", () => {
    let s = nuovoDuello({ seme: 3, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte], nomi: ["Tu", "Rino"] });
    s = preparaIA(preparaIA(s, 0, 2), 1, 2);
    const [primo, secondo] = [s.primo, altro(s.primo)];
    const ultimoMana = (x: StatoDuello) => x.registro.filter((v) => v.v === "mana").at(-1);
    expect([MANA_PRIMO_TURNO_SECONDO, s.turno, mana(s, primo)]).toEqual([2, 1, 1]);
    // L'IA di chi comincia, che valuta Gelo e Sabbia, vede già i 2 mana dell'altro.
    expect(manaPrevisto(s, secondo)).toBe(2);

    // Una penalità arrivata nel turno 1 si toglie dai 2, non da 1.
    const rallentato = structuredClone(s);
    rallentato.giocatori[secondo].menoMana = 1;
    expect(manaPrevisto(rallentato, secondo)).toBe(1);
    const p = esegui(rallentato, primo, { a: "passa" });
    expect(ultimoMana(p)).toMatchObject({ lato: secondo, mana: 1, meno: 0 });
    expect(ultimoMana(p)!.testo).toMatch(/un mana \(1 in meno\)\.$/);

    s = esegui(s, primo, { a: "passa" });
    // Turno 2: 2 mana, ma la curva resta a 1, perché il di più vale una volta sola.
    expect([s.turno, mana(s, secondo), s.giocatori[secondo].manaMassimo]).toEqual([2, 2, 1]);
    expect(ultimoMana(s)).toMatchObject({ lato: secondo, mana: 2, meno: 0 });
    s = esegui(s, secondo, { a: "passa" });
    expect([s.turno, mana(s, primo)]).toEqual([3, 2]);
    s = esegui(s, primo, { a: "passa" });
    // Turno 4: 2, come chi comincia al suo secondo turno, e da qui la curva è la stessa.
    expect([s.turno, mana(s, secondo), s.giocatori[secondo].manaMassimo]).toEqual([4, 2, 2]);
  });

  it("l'IA prepara senza guardare il campo dell'altro: con due tue preparazioni diverse sceglie le stesse carte", () => {
    for (let seme = 1; seme <= 12; seme++) {
      const s0 = nuovoDuello({ seme, mazzi: [MAZZI_INIZIALI[seme % 3].carte, MAZZI_INIZIALI[(seme + 1) % 3].carte], nomi: ["Tu", "Rino"] });
      // Le mani le decide il test, con basi prese dal mazzo o dai premi al posto delle altre carte,
      // così le carte restano le stesse venti. La tua ne ha quattro: con le mani dei semi in 7 casi su
      // 12 avevi una base sola, le due preparazioni qui sotto erano la stessa e la panchina non
      // arrivava mai a 3. Quella di Rino ne ha cinque, una più dei posti: in 6 semi su 12 ne aveva una
      // sola e nessuna scelta da fare, quindi nessun trucco si poteva vedere; così i livelli 2 e 3
      // scelgono l'attiva e la base che resta in mano (revisione della fase 1).
      // Quattro e cinque basi anche con una panchina gratis da una sola (14/12/2026): più basi dei
      // posti vuol dire più scelte, ed è nelle scelte che un'IA che sbircia si vedrebbe.
      for (const [lato, quante] of [[0, 4], [1, 5]] as const) {
        const g = s0.giocatori[lato];
        for (let i = 0; basiInMano(g).length < quante; i++) {
          if (eBase(g.mano[i])) continue;
          const pila = [g.mazzo, g.premi].find((p) => p.some(eBase))!;
          const k = pila.findIndex(eBase);
          [g.mano[i], pila[k]] = [pila[k], g.mano[i]];
        }
        expect([basiInMano(g).length, g.mano.length + g.mazzo.length + g.premi.length], `seme ${seme}, lato ${lato}`).toEqual([quante, CARTE_PER_MAZZO]);
      }
      const basi = basiInMano(s0.giocatori[0]);
      // La sola attiva; un'altra attiva con la panchina piena.
      const tue: Array<[number, number[]]> = [
        [basi[0], []],
        [basi[PANCHINA_GRATIS], basi.slice(0, PANCHINA_GRATIS)],
      ];
      for (const livello of [1, 2, 3] as Livello[]) {
        // La scelta dell'IA quando dall'altra parte non c'è ancora niente da guardare.
        const cieca = preparaIA(s0, 1, livello).giocatori[1].coperte;
        expect(cieca.length).toBe(1 + PANCHINA_GRATIS);
        for (const [attiva, panchina] of tue) {
          const v = preparaIA(prepara(s0, 0, attiva, panchina), 1, livello).registro.find((x) => x.v === "scoperta");
          expect(v?.v === "scoperta" && v.campi[1], `seme ${seme}, livello ${livello}`).toEqual(cieca);
        }
      }
    }
  });

  it("l'IA mette giù l'attiva e una sola base in panchina, anche se ne ha altre in mano", () => {
    const s = nuovoDuello({ seme: 5, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[2].carte], nomi: ["Tu", "Rino"] });
    s.giocatori[1].mano = ["taccuino", "cenerino", "tizzone", "vorago", "favillo"];
    // L'attiva dei livelli 2 e 3 è la più robusta (Tizzone, 70 PV); il livello 1 non sceglie, prende
    // le basi nell'ordine della mano. In panchina, per i livelli 2 e 3, quella che costerebbe di più
    // evocare dopo (Cenerino e Favillo costano uguale: vince chi regge di più). La leggendaria non è
    // una base: resta in mano.
    for (const [livello, campo] of [[1, ["cenerino", "tizzone"]], [2, ["tizzone", "cenerino"]], [3, ["tizzone", "cenerino"]]] as const) {
      const g = preparaIA(s, 1, livello).giocatori[1];
      expect(g.coperte, `livello ${livello}`).toEqual(campo);
      expect(g.mano.length, `livello ${livello}`).toBe(3);
    }
    s.giocatori[1].mano = ["favillo", "tizzone", "cenerino", "scattino", "volticchio"];
    for (const livello of [1, 2, 3] as Livello[]) {
      const g = preparaIA(s, 1, livello).giocatori[1];
      expect([g.coperte.length, g.mano.length], `livello ${livello}`).toEqual([1 + PANCHINA_GRATIS, 3]);
    }
  });

  it("una leggendaria non è una base: non fa da attiva né va in panchina, e un mazzo con sole leggendarie non si gioca", () => {
    const s = nuovoDuello({ seme: 5, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[2].carte], nomi: ["Tu", "Rino"] });
    s.giocatori[0].mano = ["vorago", "favillo"];
    expect(eBase("vorago")).toBe(false);
    expect(basiInMano(s.giocatori[0])).toEqual([1]);
    expect(() => prepara(s, 0, 0)).toThrow("Come attiva si sceglie una creatura base della mano.");
    expect(() => prepara(s, 0, 1, [0])).toThrow("In panchina si mettono creature base della mano.");
    expect(prepara(s, 0, 1).giocatori[0].coperte).toEqual(["favillo"]);
    const senzaBasi = ["vorago", "fornace", "tempestra", ...ID_AIUTI.slice(0, 17)];
    expect(() => nuovoDuello({ seme: 1, mazzi: [senzaBasi, MAZZI_INIZIALI[0].carte], nomi: ["Tu", "Rino"] })).toThrow(/non ha creature base/);
  });
});

describe("le carte premio", () => {
  it("i premi sono le carte subito sotto la mano: si mettono da parte prima della carta in più di chi gioca per secondo", () => {
    let controllati = 0;
    for (let seme = 1; seme < 40; seme++) {
      const mazzi: [string[], string[]] = [MAZZI_INIZIALI[seme % 3].carte, MAZZI_INIZIALI[(seme + 1) % 3].carte];
      const s = nuovoDuello({ seme, mazzi, nomi: ["Tu", "Rino"] });
      for (const l of [0, 1] as Lato[]) {
        const g = s.giocatori[l];
        expect(g.premi).toHaveLength(PREMI);
        expect(g.premiPresi).toBe(0);
        expect([...g.mano, ...g.mazzo, ...g.premi].sort()).toEqual([...mazzi[l]].sort());
      }
      // Niente voce nel registro: i premi sono sul tavolo fin dall'inizio, non succede niente da mostrare.
      expect(s.registro.some((v) => v.v === "premio")).toBe(false);
      if (s.registro.some((v) => v.v === "messaggio" && /rimescolato/.test(v.testo))) continue;
      // Senza rimescolamenti i due mazzi mescolati si rifanno a parte (la moneta di chi comincia,
      // poi un mazzo dopo l'altro), e si vede DOVE stavano le carte: le prime della mano, le tre
      // dopo i premi, la successiva a chi gioca per secondo, che la pesca a campo girato.
      const dado = { seme };
      casuale(dado);
      const mescolati = mazzi.map((m) => mescola(dado, [...m]));
      const dopoPremi = MANO_INIZIALE + PREMI;
      for (const l of [0, 1] as Lato[]) {
        const m = mescolati[l];
        expect(s.giocatori[l].mano).toEqual(m.slice(0, MANO_INIZIALE));
        expect(s.giocatori[l].premi).toEqual(m.slice(MANO_INIZIALE, dopoPremi));
        expect(s.giocatori[l].mazzo).toEqual(m.slice(dopoPremi));
      }
      const secondo = altro(s.primo);
      let d = prepara(s, 0, basiInMano(s.giocatori[0])[0]);
      d = prepara(d, 1, basiInMano(d.giocatori[1])[0]);
      expect(d.giocatori[secondo].mano.at(-1)).toBe(mescolati[secondo][dopoPremi]);
      controllati++;
    }
    expect(controllati).toBeGreaterThan(10);
  });

  it("un mazzo che non basta per la mano e i premi non si gioca; uno che basta appena ha tutti i premi", () => {
    expect(() => nuovoDuello({ seme: 531, mazzi: [["favillo"], MAZZI_INIZIALI[1].carte], nomi: ["Tu", "Rino"] })).toThrow(
      "Il mazzo di Tu ha 1 carte: ne servono almeno 8 (5 in mano e 3 premi).",
    );
    const giusto = ["favillo", "tizzone", "cenerino", "grevo", "basaltino", "taccuino", "borraccia", "erbe"];
    expect(giusto).toHaveLength(MANO_INIZIALE + PREMI);
    expect(() => nuovoDuello({ seme: 1, mazzi: [MAZZI_INIZIALI[1].carte, giusto.slice(1)], nomi: ["Tu", "Rino"] })).toThrow(/Il mazzo di Rino ha 7 carte/);
    for (let seme = 1; seme < 20; seme++) {
      const s = nuovoDuello({ seme, mazzi: [giusto, giusto], nomi: ["Tu", "Rino"] });
      for (const g of s.giocatori) expect([g.mano.length, g.premi.length, g.mazzo.length]).toEqual([MANO_INIZIALE, PREMI, 0]);
    }
    // E se i premi mancassero lo stesso, senza prenderli non si vince: conta quanti ne hai presi.
    let s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto") });
    for (const g of s.giocatori) g.premi = [];
    s = esegui(s, 0, { a: "passa" });
    expect([s.fase, s.vincitore]).toEqual(["turno", null]);
  });

  it("ogni KO fa prendere in mano un premio a chi colpisce: una carta in più, un premio in meno", () => {
    // La Mano d'ombra di Penombra (20) sui 20 PV che restano a Muschietto.
    let s = tavolo({ mio: inGioco("penombra"), suo: inGioco("muschietto", forma("muschietto").pv - 20), panchinaSua: [inGioco("felcina")], manoMia: ["taccuino"] });
    const [primo, ...altri] = s.giocatori[0].premi;
    const mazzo = s.giocatori[0].mazzo.length;
    s = esegui(s, 0, { a: "attacca" });
    expect(s.giocatori[0].mano).toEqual(["taccuino", primo]);
    expect(s.giocatori[0].premi).toEqual(altri);
    expect(s.giocatori[0].mazzo).toHaveLength(mazzo);
    expect(s.giocatori[1].premi).toHaveLength(PREMI);
    const ko = s.registro.findIndex((v) => v.v === "ko");
    expect(s.registro[ko + 1]).toMatchObject({ v: "premio", lato: 0, restano: 2, testo: "Prendi un premio. Ne restano 2." });
    expect(s.fase).toBe("promozione");
  });

  it("chi prende l'ultimo premio vince, anche se l'altro ha ancora creature in panchina", () => {
    let s = premiRimasti(tavolo({ mio: inGioco("penombra"), suo: inGioco("muschietto", forma("muschietto").pv - 20), panchinaSua: [inGioco("felcina"), inGioco("tizzone")] }), 0, 1);
    s = esegui(s, 0, { a: "attacca" });
    expect(s.registro.find((v) => v.v === "premio")?.testo).toBe("Prendi un premio. Era l'ultimo!");
    expect([s.fase, s.vincitore, s.motivo]).toEqual(["fine", 0, "Hai preso tutti i premi."]);
    expect(s.giocatori[1].panchina).toHaveLength(2);
    s = premiRimasti(tavolo({ mio: inGioco("penombra"), suo: inGioco("muschietto", forma("muschietto").pv - 20), panchinaSua: [inGioco("felcina")] }), 0, 2);
    s = esegui(s, 0, { a: "attacca" });
    expect(s.registro.find((v) => v.v === "premio")?.testo).toBe("Prendi un premio. Ne resta uno.");
    expect(s.fase).toBe("promozione");
  });

  // Le Scintille di Cenerino: 20 all'attiva e 10 a una creatura della panchina scelta. A Grevo
  // restano 20 PV, a Ciottolo 10, Basaltino è intero. Un mana solo: niente da evolvere prima.
  const scintille = () =>
    premiRimasti(
      tavolo({ mio: inGioco("cenerino"), suo: inGioco("grevo", forma("grevo").pv - 20), panchinaSua: [inGioco("ciottolo", 40), inGioco("basaltino")], mana: 1 }),
      0,
      2,
    );

  it("due premi con un colpo solo: l'attiva e la creatura della panchina scelta, e si vince", () => {
    expect(possibili(scintille(), 0).filter((m) => m.a === "attacca")).toEqual([
      { a: "attacca", bersaglio: 0 },
      { a: "attacca", bersaglio: 1 },
    ]);
    const s = esegui(scintille(), 0, { a: "attacca", bersaglio: 0 });
    expect(s.registro.filter((v) => v.v === "premio").map((v) => v.testo)).toEqual(["Prendi un premio. Ne resta uno.", "Prendi un premio. Era l'ultimo!"]);
    expect([s.fase, s.vincitore, s.motivo]).toEqual(["fine", 0, "Hai preso tutti i premi."]);
    expect(s.giocatori[1].panchina.map((ig) => ig.carta)).toEqual(["basaltino"]);
  });

  it("l'IA vede i due premi del colpo alla panchina e sceglie il bersaglio giusto", () => {
    for (const livello of [1, 2, 3] as Livello[]) expect(mossaIA(scintille(), 0, livello), `livello ${livello}`).toEqual({ a: "attacca", bersaglio: 0 });
    const s = esegui(scintille(), 0, { a: "attacca", bersaglio: 1 });
    expect([s.fase, s.giocatori[0].premiPresi]).toEqual(["promozione", PREMI - 1]);
  });

  it("il KO del veleno a fine turno dà il premio a chi aveva davanti la creatura avvelenata", () => {
    let s = tavolo({ mio: inGioco("fosco", forma("fosco").pv - 10), suo: inGioco("muschietto"), panchinaMia: [inGioco("felcina")] });
    s.giocatori[0].attiva!.veleno = true;
    s = esegui(s, 0, { a: "passa" });
    expect(s.registro.find((v) => v.v === "premio")).toMatchObject({ lato: 1, restano: 2, testo: "Rino prende un premio. Ne restano 2." });
    expect([s.giocatori[0].premiPresi, s.giocatori[1].premiPresi]).toEqual([0, 1]);
    expect([s.fase, s.daPromuovere, s.dopoPromozione]).toEqual(["promozione", [0], "inizio-turno"]);
    s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto", forma("muschietto").pv - 10), panchinaSua: [inGioco("felcina")] });
    s.giocatori[1].attiva!.veleno = true;
    s = esegui(s, 0, { a: "passa" });
    expect(s.registro.find((v) => v.v === "premio")).toMatchObject({ lato: 0, restano: 2, testo: "Prendi un premio. Ne restano 2." });
    expect([s.giocatori[0].premiPresi, s.giocatori[1].premiPresi]).toEqual([1, 0]);
  });

  it("se tutti e due prendono l'ultimo premio con lo stesso attacco, è pareggio", () => {
    // Il Morso di Fosco (40, a cui restano 10 PV) finisce Grevo (40 PV), e il contraccolpo di Grevo (20) finisce Fosco.
    let s = tavolo({ mio: inGioco("fosco", forma("fosco").pv - 10), suo: inGioco("grevo", forma("grevo").pv - 40), panchinaMia: [inGioco("tizzone")], panchinaSua: [inGioco("tizzone")] });
    s.giocatori[1].attiva!.contraccolpo = { quanto: 20, fino: s.turno };
    s = premiRimasti(premiRimasti(s, 0, 1), 1, 1);
    s = esegui(s, 0, { a: "attacca" });
    expect([s.fase, s.vincitore, s.motivo]).toEqual(["fine", "pareggio", "Avete finito insieme."]);
    expect(s.registro.at(-1)).toMatchObject({ v: "fine", vincitore: "pareggio", testo: "Pareggio! Avete finito insieme." });
    expect(s.giocatori.map((g) => g.premiPresi)).toEqual([PREMI, PREMI]);
  });
});

describe("il mana e l'evoluzione", () => {
  it("cresce di uno a ogni tuo turno fino a 8; fuori dal tuo turno è zero", () => {
    // Senza evento: col seme 9 arriverebbe la Luna piena, che dal turno 5 aggiunge un mana
    // (provata in `eventi-duello.test.ts`). Qui si guarda la curva di base.
    let s = nuovoDuello({ seme: 9, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte], nomi: ["Tu", "Rino"], evento: null });
    s = prepara(s, 0, basiInMano(s.giocatori[0])[0]);
    s = prepara(s, 1, basiInMano(s.giocatori[1])[0]);
    const visti: number[] = [];
    while (s.fase === "turno" && visti.length < 10) {
      const l = s.diTurno;
      if (l === s.primo) visti.push(mana(s, l));
      expect(mana(s, altro(l))).toBe(0);
      s = esegui(s, l, { a: "passa" });
    }
    expect(visti).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 8, 8]);
  });

  it("evocare costa 1, 2 o 3 secondo il ruolo (6 una leggendaria); senza mana non si evoca; la panchina tiene 3 creature", () => {
    // La bestia costa 3, lo spirito 2, l'umanoide 1 (brief nuovo, §4.1): con 2 mana la bestia resta in mano.
    const due = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["tizzone", "cenerino", "ciottolo"], mana: 2 });
    expect(possibili(due, 0).filter((m) => m.a === "panchina")).toEqual([{ a: "panchina", mano: 1 }, { a: "panchina", mano: 2 }]);
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["tizzone", "cenerino", "ciottolo", "basaltino"], mana: 3 });
    expect(["tizzone", "cenerino", "ciottolo", "basaltino"].map((id) => CARTE[id].costo)).toEqual([3, 2, 1, 2]);
    expect(possibili(s, 0).filter((m) => m.a === "panchina")).toHaveLength(4);
    s = esegui(s, 0, { a: "panchina", mano: 0 });
    expect(mana(s)).toBe(0);
    expect(s.giocatori[0].panchina.map((ig) => ig.carta)).toEqual(["tizzone"]);
    expect(tipiMosse(s).has("panchina")).toBe(false);
    s.giocatori[0].mana = MANA_MASSIMO;
    s = esegui(s, 0, { a: "panchina", mano: 0 });
    s = esegui(s, 0, { a: "panchina", mano: 0 });
    expect(s.giocatori[0].panchina).toHaveLength(POSTI_PANCHINA);
    expect(tipiMosse(s).has("panchina")).toBe(false);
    const leggendaria = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["vorago"], mana: 5 });
    expect(giocate(leggendaria, "vorago")).toEqual([]);
    leggendaria.giocatori[0].mana = 6;
    expect(giocate(leggendaria, "vorago")).toEqual([{ a: "panchina", mano: 0 }]);
  });

  it("evolvere: si sceglie la forma, costa 2, 4 o 6, i danni restano e le condizioni se ne vanno", () => {
    let s = tavolo({ mio: inGioco("favillo", 30), suo: inGioco("muschietto") });
    s.giocatori[0].attiva!.veleno = true;
    s.giocatori[0].attiva!.stato = "confuso";
    expect(evoluzioni(s)).toEqual(formeDellaLinea("favillo").map((f) => ({ a: "evolvi", posto: "attiva", forma: f })));
    s = esegui(s, 0, { a: "evolvi", posto: "attiva", forma: "fiammardo" });
    const ig = s.giocatori[0].attiva!;
    expect([ig.carta, ig.danni, ig.veleno, ig.stato, ig.entrataAlTurno]).toEqual(["fiammardo", 30, false, null, 3]);
    expect(mana(s)).toBe(6);
    expect(s.registro.find((v) => v.v === "evolve")).toMatchObject({ lato: 0, carta: "fiammardo", da: "favillo", posto: "attiva", costo: 2 });
    expect(evoluzioni(s)).toEqual([{ a: "evolvi", posto: "attiva", forma: "fiammagno" }]);
    s = esegui(s, 0, { a: "evolvi", posto: "attiva", forma: "fiammagno" });
    expect([mana(s), s.giocatori[0].attiva!.carta]).toEqual([2, "fiammagno"]);
    expect(evoluzioni(s)).toEqual([]);
  });

  it("niente turno d'attesa: chi è appena arrivato in panchina può fare subito il salto", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["ciottolo"] });
    s = esegui(s, 0, { a: "panchina", mano: 0 });
    expect(mana(s)).toBe(7);
    expect(evoluzioni(s).filter((m) => m.a === "evolvi" && m.posto === 0)).toHaveLength(6);
    s = esegui(s, 0, { a: "evolvi", posto: 0, forma: "ciottolo-control-2" });
    expect([mana(s), s.giocatori[0].panchina[0].carta]).toEqual([1, "ciottolo-control-2"]);
    // Con 5 mana il salto non si paga.
    const poco = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), panchinaMia: [inGioco("ciottolo")], mana: 5 });
    expect(evoluzioni(poco).filter((m) => m.a === "evolvi" && m.posto === 0 && forma(m.forma).fase === 2)).toEqual([]);
  });

  it("la Rete da pesca non paga le evoluzioni: le altre spese la usano per prima", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["rete", "taccuino"], mana: 1 });
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect([mana(s), s.giocatori[0].manaRete]).toEqual([2, 2]);
    expect(evoluzioni(s)).toEqual([]);
    expect(giocate(s, "taccuino")).toHaveLength(1);

    s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["rete", "taccuino"], mana: 3 });
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect(mana(s)).toBe(4);
    // 2 mana per evolvere: solo le fasi 1.
    expect(evoluzioni(s).map((m) => m.a === "evolvi" && forma(m.forma).fase)).toEqual([1, 1, 1]);
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect([mana(s), s.giocatori[0].manaRete]).toEqual([3, 1]);
    s = esegui(s, 0, { a: "evolvi", posto: "attiva", forma: "fiammardo" });
    expect([mana(s), s.giocatori[0].manaRete]).toEqual([1, 1]);
    expect(evoluzioni(s)).toEqual([]);
  });

  it("chi comincia non attacca nel suo primo turno; ogni attacco è gratis, e chiude il turno", () => {
    const s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), turno: 1, mana: 1 });
    expect(tipiMosse(s).has("attacca")).toBe(false);
    s.turno = 2;
    s.giocatori[0].mana = 0;
    expect(possibili(s, 0).filter((m) => m.a === "attacca")).toEqual([{ a: "attacca" }]);
    expect(costoMossa(s, 0, { a: "attacca" })).toBe(0);
    const dopo = esegui(s, 0, { a: "attacca" });
    // Graffio rovente: 20, per 2 sulla debolezza di Muschietto alla brace.
    expect([dopo.diTurno, dopo.giocatori[1].attiva!.danni]).toEqual([1, 40]);
    expect(dopo.registro.find((v) => v.v === "attacco")).not.toHaveProperty("costo");
    for (const id of [...ID_CREATURE_CARTE, ...ID_FORME]) expect(forma(id).attacco, id).not.toHaveProperty("costo");
  });

  it("Carica: +20 danni nel turno in cui la creatura entra in campo o si evolve, poi più niente", () => {
    // Saettone (Scattino Aggro 1, tuono) su Felcina Control 1 (germoglio, resiste alla pietra): né
    // debolezza né resistenza, e 130 PV che reggono il colpo.
    const scritto = forma("saettone").attacco;
    expect([scritto.effetto, CARICA]).toEqual([{ e: "carica", danno: 20 }, 20]);
    let s = tavolo({ mio: inGioco("scattino"), suo: inGioco("felcina-control-1"), mana: 3 });
    s = esegui(s, 0, { a: "evolvi", posto: "attiva", forma: "saettone" });
    expect(dannoAtteso(s, 0)).toBe(scritto.danno + CARICA);
    s = esegui(s, 0, { a: "attacca" });
    expect(s.giocatori[1].attiva!.danni).toBe(scritto.danno + CARICA);
    // In campo da prima di questo turno: il danno scritto e basta.
    expect(dannoAtteso(tavolo({ mio: inGioco("saettone"), suo: inGioco("felcina-control-1") }), 0)).toBe(scritto.danno);
    // Conta il turno in cui si è evoluta, anche in panchina: se poi entra con la ritirata, ha la Carica.
    let p = tavolo({ mio: inGioco("favillo"), suo: inGioco("felcina-control-1"), panchinaMia: [inGioco("scattino")], mana: 3 });
    p = esegui(p, 0, { a: "evolvi", posto: 0, forma: "saettone" });
    p = esegui(p, 0, { a: "ritirata", panchina: 0 });
    expect([p.giocatori[0].attiva!.carta, dannoAtteso(p, 0)]).toEqual(["saettone", scritto.danno + CARICA]);
  });

  it("Sovraccarico: più danno adesso, un mana in meno nel tuo prossimo turno", () => {
    // Eruzione di Fornace: 110 + 40. Ciottolo Control 2 (pietra) non è né debole né resistente alla brace.
    let s = tavolo({ mio: inGioco("fornace"), suo: inGioco("ciottolo-control-2"), mana: 4 });
    s = esegui(s, 0, { a: "attacca" });
    expect(s.giocatori[1].attiva!.danni).toBe(150);
    expect(s.giocatori[0].menoMana).toBe(1);
    s = esegui(s, 1, { a: "passa" });
    expect([s.giocatori[0].manaMassimo, mana(s), s.giocatori[0].menoMana]).toEqual([5, 4, 0]);
  });

  it("Gelo toglie un mana all'avversario nel suo turno; Peso gli fa pagare un mana in più a ogni evoluzione", () => {
    let s = esegui(tavolo({ mio: inGioco("scattino-control-1"), suo: inGioco("muschietto") }), 0, { a: "attacca" });
    expect([s.diTurno, mana(s, 1)]).toEqual([1, 2]);

    // Coltre di cenere di Cenerino Control 1. Rino ha 6 mana e due basi da far crescere.
    const t = tavolo({ mio: inGioco("cenerino-control-1"), suo: inGioco("ciottolo"), panchinaSua: [inGioco("favillo")] });
    t.giocatori[1].manaMassimo = 5;
    s = esegui(t, 0, { a: "attacca" });
    expect([s.diTurno, mana(s, 1), PESO]).toEqual([1, 6, 1]);
    expect(messaggi(s)).toContain("Rino ha il peso: nel suo prossimo turno ogni evoluzione gli costa un mana in più.");
    expect(costoEvolvere(s, 1, "favillo", "fiammardo")).toBe(COSTO_EVOLUZIONE.fase1 + 1);
    // Il salto dalla base alla fase 2 è un'evoluzione sola: un mana in più, non due.
    expect(costoEvolvere(s, 1, "favillo", "fiammagno")).toBe(COSTO_EVOLUZIONE.salto + 1);
    // Il salto (7) non ci sta più nei 6 mana: restano le fasi 1, a 3 l'una.
    expect(evoluzioni(s, 1).map((m) => m.a === "evolvi" && forma(m.forma).fase)).toEqual(Array(6).fill(1));
    expect(costoMossa(s, 1, evoluzioni(s, 1)[0])).toBe(3);
    // Si paga a ogni evoluzione: due fasi 1 sono 6 mana, non 5.
    s = esegui(s, 1, { a: "evolvi", posto: "attiva", forma: "macigno" });
    s = esegui(s, 1, { a: "evolvi", posto: 0, forma: "fiammardo" });
    expect(mana(s, 1)).toBe(0);
    expect(s.registro.filter((v) => v.v === "evolve").map((v) => v.v === "evolve" && v.costo)).toEqual([3, 3]);
    // Il turno dopo il Peso non c'è più.
    s = esegui(s, 1, { a: "passa" });
    s = esegui(s, 0, { a: "passa" });
    expect(costoEvolvere(s, 1, "fiammardo", "fiammagno")).toBe(COSTO_EVOLUZIONE.fase2);

    // Niente catene anche per il Peso: rallentato nel suo ultimo turno, Rino non lo subisce.
    const catena = tavolo({ mio: inGioco("cenerino-control-1"), suo: inGioco("ciottolo") });
    catena.giocatori[1].rallentatoAlTurno = catena.turno - 1;
    s = esegui(catena, 0, { a: "attacca" });
    expect([s.giocatori[1].peso, costoEvolvere(s, 1, "ciottolo", "macigno")]).toEqual([undefined, COSTO_EVOLUZIONE.fase1]);
    expect(messaggi(s).some((t) => /già stato rallentato/.test(t))).toBe(true);
  });
});

describe("il conto dei danni (brief delle vie, §5)", () => {
  it("scritto + effetto, + Tramonto e Tamburo, ×2 con la debolezza: tutto nell'ordine", () => {
    // Tentacolo fulmineo di Medusella Aggro 1: 40, +40 di Grazia (Penombra è a metà), +80 di
    // Tramonto (9° giro: 40 dall'8°, 40 in più al 9°), +30 di Tamburo = 190; Penombra è debole alla
    // marea: 380. Con la debolezza prima dei bonus sarebbe 270.
    const s = tavolo({ mio: inGioco("medusella-aggro-1"), suo: inGioco("penombra", 30), turno: 17 });
    s.giocatori[0].tamburoAlTurno = 17;
    expect(calcolaColpo(s, 0, s.giocatori[0].attiva!, s.giocatori[1].attiva!)).toEqual({ danno: 380, effetto: "debolezza" });
  });

  it("la Carica sta col bonus dell'effetto: prima di Tramonto, Tamburo e debolezza, poi riduzioni, confusione e minimo", () => {
    // Il Lampo a zig-zag di Saettone, evoluto in questo turno: 40 + 20 di Carica, +80 di Tramonto
    // (9° giro), +30 di Tamburo = 170; Medusella (marea) è debole al tuono: 340. Con la Carica
    // sommata dopo la debolezza sarebbe 320.
    const s = tavolo({ mio: { ...inGioco("saettone"), entrataAlTurno: 17 }, suo: inGioco("medusella"), turno: 17 });
    s.giocatori[0].tamburoAlTurno = 17;
    const att = s.giocatori[0].attiva!;
    const dif = s.giocatori[1].attiva!;
    expect(calcolaColpo(s, 0, att, dif)).toEqual({ danno: 340, effetto: "debolezza" });
    // Le riduzioni si tolgono dal colpo già raddoppiato: Scudo e Corazza, 60 in tutto ma al massimo 30.
    dif.scudo = { quanto: 30, fino: 17 };
    dif.corazza = { quanto: 30, fino: 17 };
    expect(calcolaColpo(s, 0, att, dif).danno).toBe(310);
    // Poi la confusione: metà, alla decina per difetto (155 → 150).
    att.stato = "confuso";
    expect(calcolaColpo(s, 0, att, dif).danno).toBe(150);
    // E il minimo per ultimo. Contro uno Scudo da 20, a inizio duello: (40 + 20 − 20) = 40, confuso
    // 20; senza la Carica (40 − 20) = 20, confuso 10, che è anche il minimo. Lo Scudo è da 20 e non
    // al tetto di 30 da quando la Carica di fase 1 fa 40 (passo B della fase 2): col tetto i due
    // conti darebbero 10 tutti e due, e non si vedrebbe più la Carica.
    const muro = tavolo({ mio: { ...inGioco("saettone"), entrataAlTurno: 3, stato: "confuso" }, suo: inGioco("scattino-control-1") });
    const sua = muro.giocatori[1].attiva!;
    sua.scudo = { quanto: 20, fino: 3 };
    expect(calcolaColpo(muro, 0, muro.giocatori[0].attiva!, sua).danno).toBe(20);
    muro.giocatori[0].attiva!.entrataAlTurno = 2;
    expect(calcolaColpo(muro, 0, muro.giocatori[0].attiva!, sua).danno).toBe(10);
  });

  it("Corazza, Scudo e resistenza insieme tolgono al massimo 30; il colpo fa sempre almeno 10", () => {
    // Penombra (20) col Tamburo (+30) contro Ondina Control 1, che resiste all'ombra (−20), con
    // Corazza (−30) e Scudo (−30): −80, ma il tetto è 30. Senza Tamburo: 20 − 30, cioè il minimo.
    const s = tavolo({ mio: inGioco("penombra"), suo: inGioco("ondina-control-1") });
    const dif = s.giocatori[1].attiva!;
    dif.corazza = { quanto: 30, fino: 4 };
    dif.scudo = { quanto: 30, fino: 4 };
    s.giocatori[0].tamburoAlTurno = s.turno;
    expect(calcolaColpo(s, 0, s.giocatori[0].attiva!, dif)).toEqual({ danno: 20, effetto: "resistenza" });
    delete s.giocatori[0].tamburoAlTurno;
    expect(calcolaColpo(s, 0, s.giocatori[0].attiva!, dif).danno).toBe(10);
  });

  it("lo Sfondamento ignora Corazza, Scudo e resistenza", () => {
    const s = tavolo({ mio: inGioco("felcina-aggro-2"), suo: inGioco("favillo-control-1") });
    const dif = s.giocatori[1].attiva!;
    expect(forma("favillo-control-1").resistenza).toBe("germoglio");
    dif.corazza = { quanto: 30, fino: 4 };
    dif.scudo = { quanto: 30, fino: 4 };
    expect(calcolaColpo(s, 0, s.giocatori[0].attiva!, dif)).toEqual({ danno: 110, effetto: null });
  });

  it("confuso: il colpo fa metà, alla decina per difetto, mai meno di 10; poi la confusione passa", () => {
    const colpo = (att: string, dif: string) => {
      const s = tavolo({ mio: inGioco(att), suo: inGioco(dif) });
      s.giocatori[0].attiva!.stato = "confuso";
      return calcolaColpo(s, 0, s.giocatori[0].attiva!, s.giocatori[1].attiva!).danno;
    };
    expect(colpo("felcina-aggro-2", "muschietto")).toBe(50); // 110 → 55 → 50
    expect(colpo("penombra", "favillo")).toBe(20); // 20 ×2 = 40 → 20
    expect(colpo("medusella", "ciottolo")).toBe(10); // 10 → 5 → 0 → il minimo
    let s = tavolo({ mio: inGioco("penombra"), suo: inGioco("muschietto") });
    s.giocatori[0].attiva!.stato = "confuso";
    s = esegui(s, 0, { a: "attacca" });
    expect([s.giocatori[1].attiva!.danni, s.giocatori[0].attiva!.stato]).toEqual([10, null]);
    expect(s.registro.some((v) => v.v === "moneta")).toBe(false);
  });

  it("debolezza ×2 e resistenza −20", () => {
    let s = esegui(tavolo({ mio: inGioco("penombra"), suo: inGioco("favillo"), panchinaSua: [inGioco("tizzone")] }), 0, { a: "attacca" });
    expect(s.registro.find((v) => v.v === "danno")).toMatchObject({ quanto: 40, effetto: "debolezza" });
    // Il Lampo di Saettone (40) su Grevo, che resiste al tuono.
    s = esegui(tavolo({ mio: inGioco("saettone"), suo: inGioco("grevo"), panchinaSua: [inGioco("grevo")] }), 0, { a: "attacca" });
    expect(s.giocatori[1].attiva!.danni).toBe(20);
  });
});

describe("il Tramonto (brief delle vie, §7)", () => {
  it("dall'8° giro ogni attacco fa 40 in più, e 40 in più a ogni giro", () => {
    expect([14, 15, 16, 17, 19, 21, 23].map(bonusTramonto)).toEqual([0, 40, 40, 80, 120, 160, 200]);
  });

  it("si annuncia una volta sola, all'inizio dell'8° giro", () => {
    let s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto"), turno: 14 });
    s = esegui(s, 0, { a: "passa" });
    expect(s.registro.filter((v) => v.v === "tramonto")).toEqual([
      expect.objectContaining({ lato: null, bonus: 40, testo: expect.stringMatching(/Tramonta il sole/) }),
    ]);
    s = esegui(s, 1, { a: "passa" });
    s = esegui(s, 0, { a: "passa" });
    expect(s.registro.filter((v) => v.v === "tramonto")).toHaveLength(1);
  });
});

describe("regole senza fortuna (brief delle vie, §6)", () => {
  it("una cura per turno: dopo la Borraccia l'Acqua di fonte aspetta; le Erbe no, non curano danni", () => {
    let s = tavolo({ mio: inGioco("favillo", 50), suo: inGioco("muschietto"), manoMia: ["borraccia", "fonte", "erbe"] });
    s.giocatori[0].attiva!.veleno = true;
    expect(giocate(s, "fonte")).toHaveLength(1);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { posto: "attiva" } });
    expect([s.giocatori[0].attiva!.danni, s.curaFatta]).toEqual([10, true]);
    expect(giocate(s, "fonte")).toEqual([]);
    expect(giocate(s, "erbe")).toHaveLength(1);
    s = esegui(s, 0, { a: "passa" });
    s = esegui(s, 1, { a: "passa" });
    expect(s.curaFatta).toBe(false);
    expect(giocate(s, "fonte")).toHaveLength(1);
  });

  it("il sonno è certo e dura un turno; chi si è appena svegliato non si riaddormenta subito", () => {
    // Nube di cenere di Ceneraccio su Medusella Control 2 (190 PV: regge tutti i colpi del test).
    let s = tavolo({ mio: inGioco("ceneraccio"), suo: inGioco("medusella-control-2"), panchinaSua: [inGioco("ondina")] });
    const sua = () => s.giocatori[1].attiva!;
    s = esegui(s, 0, { a: "attacca" });
    expect([sua().stato, s.diTurno]).toEqual(["addormentato", 1]);
    expect(tipiMosse(s, 1).has("attacca")).toBe(false);
    expect(tipiMosse(s, 1).has("ritirata")).toBe(false);
    s = esegui(s, 1, { a: "passa" });
    expect([sua().stato, sua().dormitaAlTurno]).toEqual([null, 4]);
    s = esegui(s, 0, { a: "attacca" });
    expect(sua().stato).toBeNull();
    expect(messaggi(s).some((t) => /si è appena svegliato/.test(t))).toBe(true);
    expect(tipiMosse(s, 1).has("attacca")).toBe(true);
    s = esegui(s, 1, { a: "passa" });
    s = esegui(s, 0, { a: "attacca" });
    expect(sua().stato).toBe("addormentato");
  });

  it("Regressione: torna alla forma di prima coi danni, mai KO; non due volte di fila; niente su basi e con l'Amuleto", () => {
    // Ritorno al seme di Ghiandino Utility 1: 30 danni, e Fiammagno torna Fiammardo (110 PV, che
    // reggono tre colpi da 30).
    let s = tavolo({ mio: inGioco("ghiandino-utility-1"), suo: inGioco("fiammagno"), panchinaSua: [inGioco("ciottolo")] });
    const sua = () => s.giocatori[1].attiva!;
    s = esegui(s, 0, { a: "attacca" });
    expect([sua().carta, sua().danni]).toEqual(["fiammardo", 30]);
    expect(s.registro.find((v) => v.v === "regressione")).toMatchObject({ lato: 1, carta: "fiammardo", posto: "attiva", danni: 30 });
    s = esegui(s, 1, { a: "passa" });
    s = esegui(s, 0, { a: "attacca" });
    expect([sua().carta, sua().danni]).toEqual(["fiammardo", 60]);
    expect(messaggi(s).some((t) => /è appena regredito/.test(t))).toBe(true);
    s = esegui(s, 1, { a: "passa" });
    s = esegui(s, 0, { a: "attacca" });
    // Favillo ha 60 PV: i 90 danni diventano 50, perché la Regressione non manda KO.
    expect([sua().carta, sua().danni]).toEqual(["favillo", 50]);

    s = esegui(tavolo({ mio: inGioco("ghiandino-utility-1"), suo: inGioco("fiammagno", 110) }), 0, { a: "attacca" });
    expect([sua().carta, sua().danni]).toEqual(["fiammardo", forma("fiammardo").pv - 10]);
    s = esegui(tavolo({ mio: inGioco("ghiandino-utility-1"), suo: inGioco("favillo") }), 0, { a: "attacca" });
    expect([sua().carta, sua().danni]).toEqual(["favillo", 30]);
    expect(messaggi(s).some((t) => /non ha una forma di prima/.test(t))).toBe(true);
    const conAmuleto = tavolo({ mio: inGioco("ghiandino-utility-1"), suo: inGioco("fiammagno") });
    conAmuleto.giocatori[1].attiva!.amuletoFino = conAmuleto.turno;
    s = esegui(conAmuleto, 0, { a: "attacca" });
    expect(sua().carta).toBe("fiammagno");
    expect(messaggi(s).some((t) => /amuleto protegge/.test(t))).toBe(true);
  });

  it("i rallentamenti dello stesso turno si sommano; nel turno dopo non se ne subiscono altri", () => {
    // Pugno di sabbia (−2) e la Scarica che spegne di Scattino Control 1 (−1): Rino gioca con 0.
    // Grevo resiste al tuono, così due Scariche non lo mandano KO e il duello va avanti.
    let s = tavolo({ mio: inGioco("scattino-control-1"), suo: inGioco("grevo"), manoMia: ["sabbia", "sabbia"] });
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    s = esegui(s, 0, { a: "attacca" });
    expect([s.diTurno, mana(s, 1)]).toEqual([1, 0]);
    s = esegui(s, 1, { a: "passa" });
    expect(giocate(s, "sabbia")).toEqual([]);
    s = esegui(s, 0, { a: "attacca" });
    expect(messaggi(s).some((t) => /già stato rallentato/.test(t))).toBe(true);
    expect([s.diTurno, mana(s, 1)]).toEqual([1, 4]);
  });

  it("il veleno fa 10 a fine turno, cioè 20 a giro; niente monete nel duello", () => {
    let s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto") });
    s.giocatori[1].attiva!.veleno = true;
    s = esegui(s, 0, { a: "passa" });
    expect(s.giocatori[1].attiva!.danni).toBe(10);
    s = esegui(s, 1, { a: "passa" });
    expect(s.giocatori[1].attiva!.danni).toBe(20);
    expect(s.registro.some((v) => v.v === "moneta")).toBe(false);
  });
});

describe("gli aiuti (brief delle vie, §8)", () => {
  it("Borraccia, Fischietto, Esca, Pugno di sabbia, Bussola, ognuno al suo prezzo", () => {
    let s = tavolo({
      mio: inGioco("favillo", 40),
      suo: inGioco("muschietto"),
      panchinaMia: [inGioco("tizzone")],
      panchinaSua: [inGioco("felcina")],
      manoMia: ["borraccia", "fischietto", "esca", "sabbia", "bussola"],
    });
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { posto: "attiva" } });
    expect([s.giocatori[0].attiva!.danni, mana(s)]).toEqual([0, 7]);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { posto: 0 } });
    expect([s.giocatori[0].attiva!.carta, mana(s)]).toEqual(["tizzone", 6]);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { avversario: 0 } });
    expect([s.giocatori[1].attiva!.carta, mana(s)]).toEqual(["felcina", 3]);
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect([s.giocatori[1].menoMana, mana(s)]).toEqual([2, 1]);
    const bussole = possibili(s, 0).filter((m): m is Extract<Azione, { a: "aiuto" }> => m.a === "aiuto");
    expect(bussole.length).toBeGreaterThan(0);
    s = esegui(s, 0, bussole[0]);
    expect(mana(s)).toBe(0);
    expect(s.giocatori[0].mano).toHaveLength(1);
    expect(CARTE[s.giocatori[0].mano[0]].genere).toBe("creatura");
    expect(s.giocatori[0].scarti).toEqual(["borraccia", "fischietto", "esca", "sabbia", "bussola"]);
    s = esegui(s, 0, { a: "passa" });
    expect(mana(s, 1)).toBe(1);
  });

  it("Rete da pesca: 2 mana in più subito; Acqua di fonte: cura tutto, ma 2 mana in meno dopo", () => {
    let s = tavolo({ mio: inGioco("favillo", 40), suo: inGioco("muschietto"), manoMia: ["rete", "fonte"], mana: 3 });
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect(mana(s)).toBe(4);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { posto: "attiva" } });
    expect([s.giocatori[0].attiva!.danni, mana(s)]).toEqual([0, 1]);
    s = esegui(s, 0, { a: "passa" });
    s = esegui(s, 1, { a: "passa" });
    expect(mana(s)).toBe(4 - 2);
  });

  it("un aiuto che non farebbe niente non si gioca", () => {
    const s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["borraccia", "fischietto", "esca", "erbe", "fionda", "fonte"] });
    expect(tipiMosse(s).has("aiuto")).toBe(false);
    s.giocatori[0].mazzo = ["taccuino"];
    s.giocatori[0].mano = ["lente", "seme"];
    expect(tipiMosse(s).has("aiuto")).toBe(false);
  });

  it("Lente: le prime 3 carte del mazzo, nell'ordine che vuoi", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["lente"] });
    s.giocatori[0].mazzo = ["tizzone", "taccuino", "erbe", "cenerino"];
    expect(giocate(s, "lente")).toHaveLength(6);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { ordine: [2, 0, 1] } });
    expect(s.giocatori[0].mazzo).toEqual(["erbe", "tizzone", "taccuino", "cenerino"]);
    expect(mana(s)).toBe(7);
  });

  it("Ancora: fino al tuo prossimo turno né l'Esca né il Richiamo ti spostano l'attiva", () => {
    const conAncora = (ancora: boolean) => {
      let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("basaltone"), panchinaMia: [inGioco("tizzone")], manoMia: ancora ? ["ancora"] : [] });
      if (ancora) s = esegui(s, 0, { a: "aiuto", mano: 0 });
      s = esegui(s, 0, { a: "passa" });
      s.giocatori[1].mano = ["esca"];
      return s;
    };
    expect(giocate(conAncora(false), "esca", 1)).toEqual([{ a: "aiuto", mano: 0, bersaglio: { avversario: 0 } }]);
    expect(bersagliAttacco(conAncora(false), 1)).toEqual([undefined, 0]);
    expect(giocate(conAncora(true), "esca", 1)).toEqual([]);
    expect(bersagliAttacco(conAncora(true), 1)).toEqual([undefined]);
  });

  it("Amuleto: fino al tuo prossimo turno gli effetti degli attacchi non toccano la tua attiva (i danni sì)", () => {
    const nube = (amuleto: boolean) => {
      let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("felcina"), manoMia: amuleto ? ["amuleto"] : [] });
      if (amuleto) s = esegui(s, 0, { a: "aiuto", mano: 0 });
      s = esegui(s, 0, { a: "passa" });
      return esegui(s, 1, { a: "attacca" });
    };
    expect(nube(false).giocatori[0].attiva!.veleno).toBe(true);
    const s = nube(true);
    expect([s.giocatori[0].attiva!.veleno, s.giocatori[0].attiva!.danni]).toEqual([false, 10]);
    expect(messaggi(s).some((t) => /amuleto protegge/.test(t))).toBe(true);
  });

  it("Fionda: 20 danni a una creatura della panchina avversaria, e il KO conta subito", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), panchinaSua: [inGioco("ciottolo", 30), inGioco("grevo")], manoMia: ["fionda"] });
    expect(giocate(s, "fionda")).toEqual([
      { a: "aiuto", mano: 0, bersaglio: { avversario: 0 } },
      { a: "aiuto", mano: 0, bersaglio: { avversario: 1 } },
    ]);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { avversario: 0 } });
    expect(s.giocatori[1].panchina.map((ig) => ig.carta)).toEqual(["grevo"]);
    expect([s.giocatori[0].premiPresi, s.fase, mana(s)]).toEqual([1, "turno", 7]);
    expect(s.giocatori[1].scarti).toEqual(["ciottolo"]);
  });

  it("Ricordo riprende una creatura dagli scarti; Vento nuovo ripesca tante carte quante ne rimette", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["ricordo", "vento-nuovo", "taccuino", "erbe"] });
    s.giocatori[0].scarti = ["taccuino", "tizzone"];
    expect(giocate(s, "ricordo")).toEqual([{ a: "aiuto", mano: 0, bersaglio: { indice: 1 } }]);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { indice: 1 } });
    expect(s.giocatori[0].mano).toEqual(["vento-nuovo", "taccuino", "erbe", "tizzone"]);
    const mazzo = s.giocatori[0].mazzo.length;
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect([s.giocatori[0].mano.length, s.giocatori[0].mazzo.length]).toEqual([3, mazzo]);
    expect(s.giocatori[0].scarti).toEqual(["taccuino", "ricordo", "vento-nuovo"]);
  });

  it("Scudo: fino al tuo prossimo turno la tua attiva subisce 30 in meno", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["scudo"] });
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect(mana(s)).toBe(6);
    s = esegui(s, 0, { a: "passa" });
    s = esegui(s, 1, { a: "attacca" });
    // La Frustata di Muschietto (50) meno i 30 dello Scudo.
    expect(s.giocatori[0].attiva!.danni).toBe(forma("muschietto").attacco.danno - 30);
  });

  it("Seme: una base dal mazzo in panchina (non una leggendaria), se c'è posto", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["seme"] });
    s.giocatori[0].mazzo = ["vorago", "taccuino", "tizzone", "erbe"];
    expect(giocate(s, "seme")).toEqual([{ a: "aiuto", mano: 0, bersaglio: { indice: 2 } }]);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { indice: 2 } });
    expect(s.giocatori[0].panchina.map((ig) => ig.carta)).toEqual(["tizzone"]);
    expect([...s.giocatori[0].mazzo].sort()).toEqual(["erbe", "taccuino", "vorago"]);
    const piena = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["seme"], panchinaMia: [inGioco("ondina"), inGioco("fosco"), inGioco("grevo")] });
    expect(giocate(piena, "seme")).toEqual([]);
  });

  it("Tamburo: +30 all'attacco di questo turno, una volta, e solo quando si può attaccare", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("grevo"), manoMia: ["tamburo", "tamburo"] });
    expect(dannoAtteso(s, 0)).toBe(20);
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect(dannoAtteso(s, 0)).toBe(50);
    expect(giocate(s, "tamburo")).toEqual([]);
    expect(giocate(tavolo({ mio: inGioco("favillo"), suo: inGioco("grevo"), manoMia: ["tamburo"], turno: 1 }), "tamburo")).toEqual([]);

    // Revisione della fase 1: non con l'attiva addormentata. Dagli attacchi gratis non serve più
    // tenere da parte il mana dell'attacco: bastano i 2 del Tamburo.
    const fiammagno = (mana: number, stato: InGioco["stato"] = null) =>
      tavolo({ mio: { ...inGioco("fiammagno"), stato }, suo: inGioco("grevo"), manoMia: ["tamburo"], mana, turno: 6 });
    expect(giocate(fiammagno(8, "addormentato"), "tamburo")).toEqual([]);
    expect(giocate(fiammagno(1), "tamburo")).toEqual([]);
    expect(giocate(fiammagno(2), "tamburo")).toEqual([{ a: "aiuto", mano: 0 }]);
    for (const livello of [1, 2, 3] as Livello[]) expect(mossaIA(fiammagno(3, "addormentato"), 0, livello), `livello ${livello}`).toEqual({ a: "passa" });

    // E l'IA non lo suona per un attacco che non farà: Fiammagno a 10 PV contro il contraccolpo di
    // Grevo regalerebbe a Rino l'ultimo premio. Il Tamburo le regole lo offrono, ma resta in mano.
    const inutile = premiRimasti(
      tavolo({ mio: inGioco("fiammagno", forma("fiammagno").pv - 10), suo: inGioco("grevo"), panchinaSua: [inGioco("tizzone")], manoMia: ["tamburo"], mana: 5, turno: 6 }),
      1,
      1,
    );
    inutile.giocatori[1].attiva!.contraccolpo = { quanto: 20, fino: inutile.turno };
    expect(giocate(inutile, "tamburo")).toEqual([{ a: "aiuto", mano: 0 }]);
    for (const livello of [2, 3] as Livello[]) expect(mossaIA(inutile, 0, livello), `livello ${livello}`).toEqual({ a: "passa" });
  });

  it("Zaino: peschi finché hai 5 carte in mano", () => {
    const s = esegui(tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["zaino", "taccuino"] }), 0, { a: "aiuto", mano: 0 });
    expect(s.giocatori[0].mano).toHaveLength(MANO_ZAINO);
  });

  it("Nebbia: l'avversario sceglie 2 carte da scartare, poi il turno riprende; con 2 carte o meno le perde tutte", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["nebbia"] });
    s.giocatori[1].mano = ["taccuino", "taccuino", "erbe", "favillo"];
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect([s.fase, s.daScartare, chiTocca(s), s.diTurno]).toEqual(["scarto", { lato: 1, quante: 2 }, 1, 0]);
    expect(possibili(s, 0)).toEqual([]);
    expect(possibili(s, 1)).toEqual([
      { a: "scarta", mano: 0 },
      { a: "scarta", mano: 2 },
      { a: "scarta", mano: 3 },
    ]);
    s = esegui(s, 1, { a: "scarta", mano: 3 });
    expect(s.fase).toBe("scarto");
    s = esegui(s, 1, { a: "scarta", mano: 2 });
    expect([s.fase, s.daScartare, chiTocca(s), s.diTurno]).toEqual(["turno", null, 0, 0]);
    expect(s.giocatori[1].mano).toEqual(["taccuino", "taccuino"]);
    expect(s.giocatori[1].scarti).toEqual(["favillo", "erbe"]);
    expect(tipiMosse(s).has("attacca")).toBe(true);

    s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["nebbia"] });
    s.giocatori[1].mano = ["erbe", "favillo"];
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect([s.fase, s.giocatori[1].mano, s.giocatori[1].scarti]).toEqual(["turno", [], ["erbe", "favillo"]]);
  });
});

describe("gli effetti delle forme (brief delle vie, §5)", () => {
  it("Corazza: chi attacca si copre di 30 fino al suo prossimo turno", () => {
    // Il Morso ardente di Tizzone (40, brace su brace): 10 con la Corazza.
    let s = tavolo({ mio: inGioco("favillo-control-1"), suo: inGioco("tizzone") });
    expect(dannoAtteso(s, 1)).toBe(40);
    s = esegui(s, 0, { a: "attacca" });
    expect(dannoAtteso(s, 1)).toBe(10);
    s = esegui(s, 1, { a: "passa" });
    expect(dannoAtteso(s, 1)).toBe(40);
  });

  it("Rigenera: chi attacca recupera 30 PV", () => {
    // Felcina Control 2 su Ondina Control 1, che regge il colpo: nessuno dei due è debole all'altro.
    const s = esegui(tavolo({ mio: inGioco("felcina-control-2", 50), suo: inGioco("ondina-control-1") }), 0, { a: "attacca" });
    expect(s.giocatori[0].attiva!.danni).toBe(20);
  });

  it("Radici: nel suo prossimo turno l'attiva colpita non si ritira (il Fischietto invece sì)", () => {
    const s = esegui(tavolo({ mio: inGioco("quercione"), suo: inGioco("fosco"), panchinaSua: [inGioco("nebbiolo")] }), 0, { a: "attacca" });
    s.giocatori[1].mano = ["fischietto"];
    expect(tipiMosse(s, 1).has("ritirata")).toBe(false);
    expect(giocate(s, "fischietto", 1)).toEqual([{ a: "aiuto", mano: 0, bersaglio: { posto: 0 } }]);
  });

  it("Contraccolpo: chi la attacca nel suo turno subisce 20", () => {
    let s = esegui(tavolo({ mio: inGioco("ciottolo-control-1"), suo: inGioco("fosco") }), 0, { a: "attacca" });
    s = esegui(s, 1, { a: "attacca" });
    expect(s.giocatori[1].attiva!.danni).toBe(30 + 20);
  });

  it("Contraccolpo: chi la manda KO subisce i 20 lo stesso (colpisce mentre cade), e l'IA lo mette nel conto", () => {
    // Deciso nella revisione della fase 1 (brief, §16): il KO non ferma il contraccolpo.
    // Il Morso di Fosco (40) sugli ultimi 40 PV di Grevo.
    let s = tavolo({ mio: inGioco("fosco"), suo: inGioco("grevo", forma("grevo").pv - 40), panchinaSua: [inGioco("tizzone")] });
    s.giocatori[1].attiva!.contraccolpo = { quanto: 20, fino: s.turno };
    s = esegui(s, 0, { a: "attacca" });
    expect([s.fase, s.giocatori[1].attiva, s.giocatori[0].premiPresi, s.giocatori[0].attiva!.danni]).toEqual(["promozione", null, 1, 20]);
    expect(messaggi(s)).toContain("grevo di Rino ricambia il colpo.");
    // Con 10 PV Fosco manderebbe KO Grevo (un premio dei tre) e il contraccolpo darebbe a Rino l'ultimo.
    const ultimo = premiRimasti(
      tavolo({ mio: inGioco("fosco", forma("fosco").pv - 10), suo: inGioco("grevo", forma("grevo").pv - 40), panchinaMia: [inGioco("tizzone")], panchinaSua: [inGioco("tizzone")], mana: 1 }),
      1,
      1,
    );
    ultimo.giocatori[1].attiva!.contraccolpo = { quanto: 20, fino: ultimo.turno };
    // Il livello 1 non si ritira (§12 del brief del gameplay): passa.
    expect(mossaIA(ultimo, 0, 1)).toEqual({ a: "passa" });
    for (const livello of [2, 3] as Livello[]) expect(mossaIA(ultimo, 0, livello), `livello ${livello}`).not.toEqual({ a: "attacca" });
    expect(esegui(ultimo, 0, { a: "attacca" })).toMatchObject({ fase: "fine", vincitore: 1 });
    // Con l'attacco gratis i livelli 2 e 3 fanno di meglio che passare: l'unico mana paga la
    // ritirata, ed entra Tizzone, che finisce Grevo e regge il contraccolpo.
    for (const livello of [2, 3] as Livello[]) {
      expect(mossaIA(ultimo, 0, livello), `livello ${livello}`).toEqual({ a: "ritirata", panchina: 0 });
      const dopo = turnoIA(ultimo, 0, livello);
      expect([dopo.fase, dopo.giocatori[0].premiPresi, dopo.giocatori[0].attiva!.carta, dopo.giocatori[0].attiva!.danni]).toEqual(["promozione", 1, "tizzone", 20]);
    }
  });

  it("Richiamo: si può tirare in campo una creatura della panchina avversaria prima del colpo", () => {
    const s0 = tavolo({ mio: inGioco("basaltone"), suo: inGioco("fosco"), panchinaSua: [inGioco("ondina"), inGioco("nembino")] });
    expect(bersagliAttacco(s0, 0)).toEqual([undefined, 0, 1]);
    const s = esegui(s0, 0, { a: "attacca", bersaglio: 1 });
    // Il Magnete di lava (30) colpisce Nembino, debole alla pietra.
    expect([s.giocatori[1].attiva!.carta, s.giocatori[1].attiva!.danni]).toEqual(["nembino", 60]);
    expect(s.giocatori[1].panchina.map((ig) => ig.carta)).toEqual(["ondina", "fosco"]);
  });

  it("Colpisci e torna: dopo il colpo l'attiva torna in panchina per forza, se c'è qualcuno", () => {
    const s0 = tavolo({ mio: inGioco("ciottolo-utility-1"), suo: inGioco("grevo"), panchinaMia: [inGioco("favillo"), inGioco("cenerino")] });
    expect(bersagliAttacco(s0, 0)).toEqual([0, 1]);
    const s = esegui(s0, 0, { a: "attacca", bersaglio: 1 });
    expect(s.giocatori[0].attiva!.carta).toBe("cenerino");
    expect(s.giocatori[0].panchina.map((ig) => ig.carta)).toEqual(["favillo", "ciottolo-utility-1"]);
    expect(bersagliAttacco(tavolo({ mio: inGioco("ciottolo-utility-1"), suo: inGioco("grevo") }), 0)).toEqual([undefined]);
  });

  it("Furto: nessuna forma lo porta più, perché stava solo sulle forme sparite (brief nuovo, §4.5)", () => {
    // Era delle vie di Tizzone e Fosco e delle fasi 2 di Volticchio e Nebbiolo: con la fase 2 del
    // brief nuovo se ne sono andate tutte. Le regole e l'IA lo sanno ancora fare, e la prova del
    // colpo sta in `furto.test.ts`, che lo presta a una forma finta; se torna su una forma vera,
    // quella prova si può riportare qui.
    expect(ID_FORME.filter((id) => FORME[id].attacco.effetto?.e === "furto")).toEqual([]);
  });

  it("Studio: dopo il colpo peschi finché hai 4 carte", () => {
    // Grevo ha 120 PV: i 90 danni di Studio non lo mandano KO, e nessun premio finisce in mano.
    const s = esegui(tavolo({ mio: inGioco("favillo-utility-2"), suo: inGioco("grevo"), manoMia: ["taccuino"] }), 0, { a: "attacca" });
    expect(s.giocatori[0].mano).toHaveLength(4);
    expect(s.giocatori[1].attiva!.danni).toBe(90);
  });

  it("Schegge: 20 anche a una creatura della panchina avversaria", () => {
    // Cenerino Aggro 1 (70): fino alla fase 3 le Schegge le provava Fiammagno, che ora ha il Branco.
    const s0 = tavolo({ mio: inGioco("cenerino-aggro-1"), suo: inGioco("ciottolo-control-2"), panchinaSua: [inGioco("ciottolo")] });
    expect(bersagliAttacco(s0, 0)).toEqual([0]);
    const s = esegui(s0, 0, { a: "attacca", bersaglio: 0 });
    expect([s.giocatori[1].attiva!.danni, s.giocatori[1].panchina[0].danni]).toEqual([70, 20]);
  });

  it("Furia: +30 se chi attacca è già ferito", () => {
    expect(dannoAtteso(tavolo({ mio: inGioco("macigno"), suo: inGioco("grevo") }), 0)).toBe(40);
    expect(dannoAtteso(tavolo({ mio: inGioco("macigno", 10), suo: inGioco("grevo") }), 0)).toBe(70);
  });

  it("gli effetti delle basi: Chiamata (una base, mai una leggendaria), Pesca, Veleno", () => {
    let s = tavolo({ mio: inGioco("ghiandino"), suo: inGioco("grevo") });
    s.giocatori[0].mazzo = ["vorago", "taccuino", "tizzone"];
    s = esegui(s, 0, { a: "attacca" });
    expect(s.giocatori[0].panchina.map((ig) => ig.carta)).toEqual(["tizzone"]);
    s = esegui(tavolo({ mio: inGioco("volticchio"), suo: inGioco("grevo"), manoMia: ["taccuino"] }), 0, { a: "attacca" });
    expect(s.giocatori[0].mano).toHaveLength(2);
    // La Nube di spore (10) è doppia su Grevo, debole al germoglio; poi 10 di veleno a fine turno.
    s = esegui(tavolo({ mio: inGioco("felcina"), suo: inGioco("grevo") }), 0, { a: "attacca" });
    expect([s.giocatori[1].attiva!.veleno, s.giocatori[1].attiva!.danni]).toEqual([true, 20 + 10]);
  });
});

describe("il turno", () => {
  it("una forma messa KO porta negli scarti la sua carta, cioè la base", () => {
    // La Scossa di Scattino (20) è doppia sulla marea: 40 sui 30 PV che restano a Medusella Aggro 2.
    const s = esegui(tavolo({ mio: inGioco("scattino"), suo: inGioco("medusella-aggro-2", forma("medusella-aggro-2").pv - 30), panchinaSua: [inGioco("ondina")] }), 0, { a: "attacca" });
    expect(s.giocatori[1].scarti).toEqual(["medusella"]);
    expect(s.registro.find((v) => v.v === "ko")).toMatchObject({ lato: 1, carta: "medusella-aggro-2" });
  });

  it("KO: chi colpisce prende un premio, l'altro sceglie la nuova attiva, poi tocca a lui", () => {
    let s = tavolo({ mio: inGioco("penombra"), suo: inGioco("muschietto", forma("muschietto").pv - 20), panchinaSua: [inGioco("felcina"), inGioco("tizzone")] });
    s = esegui(s, 0, { a: "attacca" });
    expect(s.giocatori[0].premi).toHaveLength(PREMI - 1);
    expect([s.fase, s.daPromuovere, chiTocca(s)]).toEqual(["promozione", [1], 1]);
    s = esegui(s, 1, { a: "promuovi", panchina: 1 });
    expect([s.giocatori[1].attiva!.carta, s.diTurno, s.fase, mana(s, 1)]).toEqual(["tizzone", 1, "turno", 3]);
  });

  it("si vince con l'ultimo premio, col campo vuoto dell'altro, o quando l'altro non può pescare", () => {
    let s = premiRimasti(tavolo({ mio: inGioco("penombra"), suo: inGioco("muschietto", forma("muschietto").pv - 20), panchinaSua: [inGioco("felcina")] }), 0, 1);
    s = esegui(s, 0, { a: "attacca" });
    expect([s.vincitore, s.motivo]).toEqual([0, "Hai preso tutti i premi."]);
    s = esegui(tavolo({ mio: inGioco("penombra"), suo: inGioco("muschietto", forma("muschietto").pv - 20) }), 0, { a: "attacca" });
    expect(s.vincitore).toBe(0);
    expect(s.motivo).toMatch(/più creature in campo/);
    s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto") });
    s.giocatori[1].mazzo = [];
    s = esegui(s, 0, { a: "passa" });
    expect(s.vincitore).toBe(0);
    expect(s.motivo).toMatch(/pescare/);
  });

  it("ritirata: costa 1 mana, toglie le condizioni, una volta a turno; non con le radici", () => {
    let s = tavolo({ mio: inGioco("grevo"), suo: inGioco("muschietto"), panchinaMia: [inGioco("favillo"), inGioco("tizzone")], mana: 3 });
    s.giocatori[0].attiva!.veleno = true;
    s = esegui(s, 0, { a: "ritirata", panchina: 0 });
    expect(mana(s)).toBe(3 - COSTO_RITIRATA);
    const tornato = s.giocatori[0].panchina[0];
    expect([tornato.carta, tornato.veleno, s.giocatori[0].attiva!.carta]).toEqual(["grevo", false, "favillo"]);
    expect(tipiMosse(s).has("ritirata")).toBe(false);
    const senza = tavolo({ mio: inGioco("grevo"), suo: inGioco("muschietto"), panchinaMia: [inGioco("favillo")], mana: 0 });
    expect(tipiMosse(senza).has("ritirata")).toBe(false);
    const radici = tavolo({ mio: inGioco("grevo"), suo: inGioco("muschietto"), panchinaMia: [inGioco("favillo")] });
    radici.giocatori[0].attiva!.radiciAlTurno = radici.turno;
    expect(tipiMosse(radici).has("ritirata")).toBe(false);
  });
});

/**
 * Un duello giocato con mosse a caso (ma legali), per cercare stati impossibili: le carte si
 * contano (una creatura in campo è una carta, qualunque forma abbia, e una coperta anche), il mazzo
 * non si allunga mai (nessun aiuto rimette carte nel mazzo per sempre), c'è una moneta sola (chi
 * comincia) e il Tramonto si annuncia al più una volta.
 *
 * Anche la preparazione è a caso: l'attiva e, fra le altre basi della mano, una panchina da vuota a
 * piena; le carte si contano già fra le due preparazioni, quando quelle del primo sono coperte.
 * Prima si preparava la sola attiva, e né la panchina gratis né il passaggio da `coperte` al campo
 * passavano di qui (revisione della fase 1).
 */
function duelloACaso(seme: number, mazzi: [string[], string[]]): StatoDuello {
  let s = nuovoDuello({ seme, mazzi, nomi: ["Tu", "Rino"] });
  const dado = { seme: seme * 31 + 7 };
  const carte = (g: StatoDuello["giocatori"][Lato]) =>
    g.mazzo.length + g.mano.length + g.scarti.length + g.premi.length + [g.attiva, ...g.panchina].filter(Boolean).length + g.coperte.length;
  for (const l of [0, 1] as Lato[]) {
    const [attiva, ...altre] = mescola(dado, basiInMano(s.giocatori[l]));
    s = prepara(s, l, attiva, altre.slice(0, intero(dado, Math.min(PANCHINA_GRATIS, altre.length) + 1)));
    for (const g of s.giocatori) expect(carte(g)).toBe(CARTE_PER_MAZZO);
  }
  const mazzoPrima = s.giocatori.map((g) => g.mazzo.length);
  for (let passi = 0; passi < 3000 && s.fase !== "fine"; passi++) {
    const l = chiTocca(s);
    const mosse = possibili(s, l);
    s = esegui(s, l, mosse[intero(dado, mosse.length)]);
    for (const k of [0, 1] as Lato[]) {
      const g = s.giocatori[k];
      expect(carte(g)).toBe(CARTE_PER_MAZZO);
      expect(g.mazzo.length).toBeLessThanOrEqual(mazzoPrima[k]);
      mazzoPrima[k] = g.mazzo.length;
      expect(g.panchina.length).toBeLessThanOrEqual(POSTI_PANCHINA);
      expect(g.mana).toBeGreaterThanOrEqual(0);
      expect(g.manaRete).toBeLessThanOrEqual(g.mana);
      expect(g.manaMassimo).toBeLessThanOrEqual(MANA_MASSIMO);
      if (s.fase !== "fine") expect(g.premi.length).toBeGreaterThan(0);
    }
  }
  expect(s.registro.filter((v) => v.v === "moneta")).toHaveLength(1);
  expect(s.registro.filter((v) => v.v === "tramonto")).toHaveLength(s.turno >= 15 ? 1 : 0);
  return s;
}

describe("partite intere", () => {
  it("300 duelli a mosse casuali finiscono senza stati impossibili", () => {
    for (let seme = 1; seme <= 300; seme++) {
      const a = MAZZI_INIZIALI[seme % 3].carte;
      const b = MAZZI_INIZIALI[(seme + 1) % 3].carte;
      expect(duelloACaso(seme, [a, b]).fase).toBe("fine");
    }
  }, 60_000);

  it("stesso seme, stesso duello", () => {
    const a = duelloACaso(42, [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte]);
    const b = duelloACaso(42, [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte]);
    expect(a.registro.map((v) => v.testo)).toEqual(b.registro.map((v) => v.testo));
  });
});

/**
 * Due avversari guidati dal gioco uno contro l'altro. La parola va a chi tocca: dopo una Nebbia
 * tocca scartare a chi non è di turno, e lì si chiede una mossa sola.
 */
export function duelloIA(seme: number, mazzi: [string[], string[]], livelli: [Livello, Livello]): StatoDuello {
  let s = nuovoDuello({ seme, mazzi, nomi: ["A", "B"] });
  s = preparaIA(s, 0, livelli[0]);
  s = preparaIA(s, 1, livelli[1]);
  for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
    const l = chiTocca(s);
    s = s.fase === "turno" ? turnoIA(s, l, livelli[l]) : esegui(s, l, mossaIA(s, l, livelli[l]));
  }
  return s;
}

describe("l'avversario guidato dal gioco", () => {
  it("finisce i duelli, e il livello 2 batte il livello 1 più spesso che no", () => {
    let vinteDal2 = 0;
    const N = 60;
    for (let seme = 1; seme <= N; seme++) {
      const m = MAZZI_INIZIALI[seme % 3].carte;
      const s = duelloIA(seme, [m, m], [2, 1]);
      expect(s.fase).toBe("fine");
      if (s.vincitore === 0) vinteDal2++;
    }
    expect(vinteDal2 / N).toBeGreaterThan(0.5);
  }, 30_000);

  it("i duelli non si trascinano: in media meno di 24 turni in tutto", () => {
    const turni: number[] = [];
    for (let seme = 1; seme <= 40; seme++) {
      const s = duelloIA(seme, [MAZZI_INIZIALI[seme % 3].carte, MAZZI_INIZIALI[(seme + 1) % 3].carte], [2, 2]);
      turni.push(s.turno);
    }
    const media = turni.reduce((a, b) => a + b, 0) / turni.length;
    console.log(`Turni per duello (somma dei due giocatori): media ${media.toFixed(1)}, da ${Math.min(...turni)} a ${Math.max(...turni)}`);
    expect(media).toBeLessThan(24);
  }, 30_000);

  it("i tre mazzi iniziali si battono a vicenda (nessuno vince sempre)", () => {
    // 200 per coppia: con 80 lo scarto casuale spostava una coppia di 8-9 punti, e un ritocco
    // qualunque dell'IA bastava a far diventare rosso il test senza che l'equilibrio cambiasse.
    const N = 200;
    const tabella: string[] = [];
    let mazzoVuoto = 0;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (i === j) continue;
        let vinte = 0;
        for (let seme = 1; seme <= N; seme++) {
          const s = duelloIA(seme * 13 + i * 3 + j, [MAZZI_INIZIALI[i].carte, MAZZI_INIZIALI[j].carte], [2, 2]);
          if (s.vincitore === 0) vinte++;
          if (/pescare/.test(s.motivo ?? "")) mazzoVuoto++;
        }
        tabella.push(`${MAZZI_INIZIALI[i].nome} contro ${MAZZI_INIZIALI[j].nome}: ${Math.round((vinte / N) * 100)}%`);
        expect(vinte / N).toBeGreaterThan(0.15);
        expect(vinte / N).toBeLessThan(0.85);
      }
    }
    console.log(`${tabella.join("\n")}\nFiniti a mazzo vuoto: ${mazzoVuoto} su ${6 * N}`);
  }, 90_000);

  it("l'IA evolve: anche il livello 1, appena può pagare; e nei duelli veri arriva alle fasi 2", () => {
    const m = mossaIA(tavolo({ mio: inGioco("favillo"), suo: inGioco("grevo"), mana: 2 }), 0, 1);
    expect(m.a === "evolvi" && forma(m.forma).fase).toBe(1);
    let evoluzioniViste = 0;
    let fasi2 = 0;
    for (let seme = 1; seme <= 10; seme++) {
      const d = duelloIA(seme, [MAZZI_INIZIALI[seme % 3].carte, MAZZI_INIZIALI[(seme + 1) % 3].carte], [2, 2]);
      for (const v of d.registro) {
        if (v.v !== "evolve") continue;
        evoluzioniViste++;
        if (forma(v.carta).fase === 2) fasi2++;
      }
    }
    expect(evoluzioniViste).toBeGreaterThan(10);
    expect(fasi2).toBeGreaterThan(0);
  }, 30_000);

  it("una mossa che vince subito si fa: la Fionda sull'ultimo premio, con qualunque attiva", () => {
    // Revisione della fase 1: manca un premio, in mano c'è solo la Fionda e nella panchina di Rino
    // una creatura a 10 PV; Favillo Control 2 (230 PV) non va KO in questo turno. A duello finito
    // l'attacco migliore vale 0, quindi la Fionda sembrava costare l'attacco: ai livelli 2 e 3
    // l'IA evolveva (Favillo, Ondina) o attaccava (Fiammardo) invece di vincere.
    for (const [attiva, mana] of [["favillo", 5], ["fiammardo", 3], ["ondina", 2]] as const) {
      const s = premiRimasti(
        tavolo({ mio: inGioco(attiva), suo: inGioco("favillo-control-2"), panchinaSua: [inGioco("felcina", 40)], manoMia: ["fionda"], mana }),
        0,
        1,
      );
      for (const livello of [1, 2, 3] as Livello[]) {
        const m = mossaIA(s, 0, livello);
        expect(m, `${attiva}, livello ${livello}`).toEqual({ a: "aiuto", mano: 0, bersaglio: { avversario: 0 } });
        expect(esegui(s, 0, m)).toMatchObject({ fase: "fine", vincitore: 0 });
      }
    }
  });

  it("anche il livello 1 prende la vittoria che ha davanti, prima di ogni altra mossa", () => {
    // Muschietto ha 10 PV e manca l'ultimo premio. Quando l'attacco costava, il livello 1 evolveva
    // Favillo coi suoi 2 mana e poi non poteva più attaccare: ingenuo nello spendere sì, cieco
    // davanti alla vittoria no. Adesso l'attacco è gratis, ma la vittoria si prende lo stesso subito.
    const s = premiRimasti(tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto", forma("muschietto").pv - 10), panchinaSua: [inGioco("tizzone")], mana: 2 }), 0, 1);
    for (const livello of [1, 2, 3] as Livello[]) expect(mossaIA(s, 0, livello), `livello ${livello}`).toEqual({ a: "attacca" });
  });
});

describe("Gelo, Peso e Sabbia per l'IA: la crescita che tolgono davvero (revisione della fase 1)", () => {
  interface Rino {
    attiva?: string;
    panchina?: string[];
    /** La curva di Rino: il suo prossimo turno ne ha uno in più. */
    massimo?: number;
    /** Le penalità già segnate per il suo prossimo turno. */
    meno?: number;
    mano?: string[];
  }
  /**
   * Tocca a te, con la Sabbia in mano e Ciottolo Control 1, il cui attacco (Contraccolpo, 30) non
   * dipende dal mana di Rino e non manda KO nessuna delle sue basi. Rino, se il test non dice
   * altro, ha il prossimo turno a 3 mana, la mano del seme (5 carte) e tre basi da far crescere a 2
   * mana l'una: niente bestie, che col Risveglio a 4 crescerebbero a un altro prezzo.
   */
  const rino = (o: Rino = {}) => {
    const s = tavolo({
      mio: inGioco("ciottolo-control-1"),
      suo: inGioco(o.attiva ?? "felcina"),
      panchinaSua: (o.panchina ?? ["favillo", "ondina"]).map((id) => inGioco(id)),
      manoMia: ["sabbia"],
    });
    const a = s.giocatori[1];
    a.manaMassimo = o.massimo ?? 2;
    a.menoMana = o.meno ?? 0;
    if (o.mano) a.mano = o.mano;
    return s;
  };

  it("la Sabbia toglie quello che c'è: 2 a 3 mana, 1 a 1, niente a 0; il Gelo dopo una Sabbia dello stesso turno pure", () => {
    const conti = [0, 2, 3].map((meno) => {
      const s = rino({ meno });
      return [manaPrevisto(s, 1), manaPerso(s, 1, MANA_TOLTO_SABBIA)];
    });
    expect(conti).toEqual([
      [3, 2],
      [1, 1],
      [0, 0],
    ]);
    // Le due penalità dello stesso turno si sommano, ma sotto lo 0 non si va: da 3 mana la Sabbia
    // porta Rino a 1 e il Gelo gli toglie l'ultimo; da 2 lo porta a 0, e il Gelo non toglie più
    // niente (prima valeva un mana lo stesso).
    for (const [massimo, gelo] of [
      [2, 1],
      [1, 0],
    ]) {
      const s = esegui(rino({ massimo }), 0, { a: "aiuto", mano: 0 });
      expect([manaPrevisto(s, 1), manaPerso(s, 1, GELO)], `prossimo turno a ${massimo + 1}`).toEqual([massimo - 1, gelo]);
    }
  });

  it("l'IA tiene in mano la Sabbia che non toglie niente, e la gioca quando morde", () => {
    // Rino ha già 3 mana in meno segnati (Acqua di fonte e Sovraccarico): il suo prossimo turno è a
    // 0. Prima l'IA la giocava lo stesso, e il segno delle catene proteggeva Rino anche dal Gelo, dal
    // Peso e dalla Sabbia del turno dopo. Il livello 1 non la gioca mai: è un aiuto «cattivo».
    for (const livello of [2, 3] as Livello[]) {
      const vuota = turnoIA(rino({ meno: 3 }), 0, livello);
      expect([vuota.giocatori[0].mano.includes("sabbia"), vuota.giocatori[1].rallentatoAlTurno], `livello ${livello}`).toEqual([true, undefined]);
      // Il controllo: con Rino a 3 mana la Sabbia gliene toglie 2, e si gioca.
      const morde = turnoIA(rino(), 0, livello);
      expect([morde.giocatori[0].scarti.includes("sabbia"), manaPrevisto(morde, 1)], `livello ${livello}`).toEqual([true, 1]);
    }
  });

  it("il Peso vale le evoluzioni che l'avversario farebbe davvero: niente se non le pagherebbe comunque", () => {
    const peso = (o: Rino) => manaPerso(rino({ panchina: [], ...o }), 1, 0, PESO);
    // Il caso di tutti i giorni: 4 mana e una base da far crescere a 2. Col Peso l'evoluzione costa
    // 3, e per le carte gli resta un mana invece di due.
    expect(peso({ massimo: 3 })).toBe(1);
    // 3 mana e una fase 1, che evolve a 4: non la pagherebbe nemmeno senza Peso (prima valeva 1).
    expect(peso({ attiva: "favillo-control-1" })).toBe(0);
    // 2 mana e una base: col Peso l'evoluzione costa 3 e salta. Con le carte in mano i 2 mana li
    // spende lì; con la mano vuota gli resta solo la carta che pesca, e un mana va perso (prima
    // valeva 0 in tutti e due i casi).
    expect([peso({ massimo: 1 }), peso({ massimo: 1, mano: [] })]).toEqual([0, 1]);
    // 6 mana e due basi: le evolve tutte e due, e il Peso lo paga due volte.
    expect(peso({ massimo: 5, panchina: ["favillo"] })).toBe(2);
    // 5 mana, la mano vuota, una fase 1 (4) e una base (2): fa il 4 e la carta che pesca, e col Peso
    // la carta salta. Prendendo le evoluzioni dalla più economica avrebbe fatto il 2 e la carta, e
    // il Peso sarebbe valso 0 (`cresce` in `ia.ts`).
    expect(peso({ massimo: 4, attiva: "favillo-control-1", panchina: ["ondina"], mano: [] })).toBe(1);
  });

  it("la fase 2 in un turno solo: Peso e Gelo che la tolgono valgono quello che costa", () => {
    // 6 mana e una base: arriva in fase 2 col salto (6) o in due passi (2 e 4), tutti e due nello
    // stesso turno. Col Peso il salto costa 7 e i due passi 8, col Gelo ha 5 mana: resta alla fase 1
    // e con la mano vuota gli avanzano 3 mana per la sola carta che pesca. Con una carta in mano ne
    // gioca due. Quando il conto vedeva solo la forma più economica valevano 0 tutti e due (seconda
    // revisione della fase 1).
    const conti = [[], ["taccuino"]].map((mano) => {
      const s = rino({ panchina: [], massimo: 5, mano });
      return [manaPrevisto(s, 1), manaPerso(s, 1, 0, PESO), manaPerso(s, 1, GELO)];
    });
    expect(conti).toEqual([
      [6, 3, 3],
      [6, 2, 2],
    ]);
  });
});

describe("i KO che ci si fa da soli, e il mana quando l'attacco chiude il turno", () => {
  // Fosco con 10 PV contro Grevo col contraccolpo (20): il Morso non manda KO Grevo, il
  // contraccolpo manda KO Fosco. Un mana solo, che paga la ritirata: con `radici` nemmeno quella,
  // e resta da scegliere fra attaccare e passare.
  const contraccolpo = (koSuoi: number, panchina: InGioco[] = [], radici = false) => {
    const s = tavolo({ mio: inGioco("fosco", forma("fosco").pv - 10), suo: inGioco("grevo"), panchinaMia: panchina, panchinaSua: [inGioco("tizzone")], mana: 1 });
    s.giocatori[1].attiva!.contraccolpo = { quanto: 20, fino: s.turno };
    if (radici) s.giocatori[0].attiva!.radiciAlTurno = s.turno;
    return premiRimasti(s, 1, PREMI - koSuoi);
  };

  it("l'IA non usa un attacco che regala all'avversario l'ultimo premio", () => {
    // Se il premio non è l'ultimo, il Morso vale Fosco; ma potendo ritirarsi è meglio far entrare
    // Tizzone, che il contraccolpo non manda KO.
    expect(mossaIA(contraccolpo(0, [inGioco("tizzone")], true), 0, 2)).toEqual({ a: "attacca" });
    expect(mossaIA(contraccolpo(0, [inGioco("tizzone")]), 0, 2)).toEqual({ a: "ritirata", panchina: 0 });
    for (const livello of [1, 2, 3] as Livello[]) expect(mossaIA(contraccolpo(2), 0, livello), `livello ${livello}`).toEqual({ a: "passa" });
    const s = esegui(contraccolpo(2), 0, { a: "attacca" });
    expect([s.fase, s.vincitore]).toEqual(["fine", 1]);
  });

  it("chi perde per un KO dato a sé non si sente dire che l'altro l'ha mandato KO", () => {
    const s = esegui(contraccolpo(2, [inGioco("tizzone")]), 0, { a: "attacca" });
    expect([s.fase, s.vincitore, s.motivo]).toEqual(["fine", 1, "Rino ha preso tutti i premi."]);
    expect(s.registro.find((v) => v.v === "premio")?.testo).toBe("Rino prende un premio. Era l'ultimo!");
  });

  it("avvelenata, con l'avversario a un premio dalla fine, l'IA si ritira invece di attaccare", () => {
    // Fosco con 10 PV e il veleno: a fine turno cade, che attacchi o che passi, e Rino prende
    // l'ultimo premio. Ritirarsi costa 1 mana e toglie il veleno; Ondina regge la Frustata.
    const veleno = () => {
      const s = premiRimasti(tavolo({ mio: inGioco("fosco", forma("fosco").pv - 10), suo: inGioco("muschietto"), panchinaMia: [inGioco("ondina")], mana: 1 }), 1, 1);
      s.giocatori[0].attiva!.veleno = true;
      return s;
    };
    for (const livello of [2, 3] as Livello[]) expect(mossaIA(veleno(), 0, livello), `livello ${livello}`).toEqual({ a: "ritirata", panchina: 0 });
    const perso = esegui(veleno(), 0, { a: "attacca" });
    expect([perso.fase, perso.vincitore, perso.motivo]).toEqual(["fine", 1, "Rino ha preso tutti i premi."]);
    const salvo = turnoIA(veleno(), 0, 2);
    expect([salvo.fase, salvo.diTurno]).toEqual(["turno", 1]);
    expect(salvo.giocatori[0].panchina.map((ig) => [ig.carta, ig.veleno])).toEqual([["fosco", false]]);
  });

  it("col veleno che regala l'ultimo premio, l'IA non si consola mandando KO l'attiva avversaria", () => {
    // Il Morso di Fosco manda KO Muschietto (40 PV): un premio, ma ne servono tre, e poi il veleno
    // finisce Fosco. Nebbiolo in panchina non regge la Frustata: ritirarsi vale poco, perdere meno.
    const veleno = () => {
      const s = premiRimasti(
        tavolo({ mio: inGioco("fosco", forma("fosco").pv - 10), suo: inGioco("muschietto", forma("muschietto").pv - 40), panchinaMia: [inGioco("nebbiolo", 30)], panchinaSua: [inGioco("felcina")], mana: 1 }),
        1,
        1,
      );
      s.giocatori[0].attiva!.veleno = true;
      return s;
    };
    for (const livello of [2, 3] as Livello[]) expect(mossaIA(veleno(), 0, livello), `livello ${livello}`).toEqual({ a: "ritirata", panchina: 0 });
    let s = esegui(veleno(), 0, { a: "attacca" });
    expect([s.fase, s.giocatori[0].premiPresi]).toEqual(["promozione", 1]);
    s = esegui(s, 1, { a: "promuovi", panchina: 0 });
    expect([s.fase, s.vincitore]).toEqual(["fine", 1]);
  });

  it("il mana avanzato si perde quando l'attacco chiude il turno, anche se prima l'altro sceglie la nuova attiva", () => {
    const s = esegui(tavolo({ mio: inGioco("fosco"), suo: inGioco("tizzone", 50), panchinaSua: [inGioco("tizzone")] }), 0, { a: "attacca" });
    expect([s.fase, s.daPromuovere, mana(s)]).toEqual(["promozione", [1], 0]);
  });

  it("a duello finito non resta nessun mana né nessuna penalità per un turno che non verrà", () => {
    const s0 = premiRimasti(tavolo({ mio: inGioco("fosco"), suo: inGioco("tizzone", 50), panchinaSua: [inGioco("tizzone")] }), 0, 1);
    s0.giocatori[0].menoMana = 1;
    s0.giocatori[1].menoMana = 2;
    const s = esegui(s0, 0, { a: "attacca" });
    expect([s.fase, s.vincitore]).toEqual(["fine", 0]);
    expect(s.giocatori.map((g) => [g.mana, g.menoMana])).toEqual([
      [0, 0],
      [0, 0],
    ]);
  });

  it("solo la voce di una penalità è segnata come tale: la Rete con una penalità in sospeso no", () => {
    let s = tavolo({ mio: inGioco("favillo", 40), suo: inGioco("muschietto"), manoMia: ["fonte", "rete"], mana: 5 });
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { posto: "attiva" } });
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    const voci = s.registro.filter((v) => v.v === "mana");
    expect(voci.map((v) => [v.v === "mana" && v.meno, v.v === "mana" && !!v.penalita])).toEqual([
      [2, true],
      [2, false],
    ]);
  });
});

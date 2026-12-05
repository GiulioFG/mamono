import { describe, expect, it } from "vitest";
import { AVVERSARI, avversario } from "../src/avventura/avversari.ts";
import { esitoDuello, nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import {
  SFIDE_AL_GIORNO,
  fissaGiorno,
  oggi,
  sfideDelGiorno,
  tipoUnico,
  tuoiTurni,
  valutaSfida,
  vinciSfida,
  vinta,
  type Regola,
  type Sfida,
} from "../src/avventura/sfide.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { mossaIA, preparaIA, turnoIA } from "../src/duello/ia.ts";
import { esegui, nuovoDuello, type Lato, type StatoDuello, type Voce } from "../src/duello/regole.ts";

const GIORNO = "2026-12-05";

function conMazzo(seme = 3): Partita {
  return scegliMazzoIniziale(nuovaPartita("Prova", seme), MAZZI_INIZIALI[0].id);
}

/** Una partita che ha già battuto questi sfidanti. */
function chiHaBattuto(...ids: string[]): Partita {
  let p = conMazzo();
  for (const id of ids) p = esitoDuello(p, id, "vinto").partita;
  return p;
}

/** Uno stato di fine duello con solo quello che `valutaSfida` guarda. */
function finale(o: { vincitore?: Lato | "pareggio" | null; turno?: number; primo?: Lato; registro?: Array<Pick<Voce, "v" | "lato">> }): StatoDuello {
  const s = nuovoDuello({ seme: 1, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte], nomi: ["A", "B"], premi: 3 });
  s.fase = "fine";
  s.vincitore = o.vincitore === undefined ? 0 : o.vincitore;
  s.turno = o.turno ?? 9;
  s.primo = o.primo ?? 0;
  s.registro = (o.registro ?? []).map((v) => ({ ...v, testo: "" }) as Voce);
  return s;
}

const sfida = (regola: Regola): Sfida => ({ id: `${GIORNO}/0`, giorno: GIORNO, avversario: "teo", regola, premio: { conchiglie: 40 } });

describe("le sfide del giorno", () => {
  it("la data è quella dell'orologio di chi gioca, non UTC", () => {
    expect(oggi(new Date(2026, 11, 5, 23, 59))).toBe("2026-12-05");
    expect(oggi(new Date(2027, 0, 1, 0, 0))).toBe("2027-01-01");
  });

  it("senza nessuno sfidante battuto non ce ne sono", () => {
    const p = conMazzo();
    expect(sfideDelGiorno(p, GIORNO)).toEqual([]);
    const q = fissaGiorno(p, GIORNO);
    expect(q.sfide).toEqual({ giorno: GIORNO, avversari: [], vinte: [] });
  });

  it("sono tre, con regole diverse, contro sfidanti già battuti, e l'ultima dà anche una busta", () => {
    const p = chiHaBattuto("teo", "nico", "rocco", "lia");
    const elenco = sfideDelGiorno(p, GIORNO);
    expect(elenco).toHaveLength(SFIDE_AL_GIORNO);
    expect(elenco.map((s) => s.id)).toEqual([`${GIORNO}/0`, `${GIORNO}/1`, `${GIORNO}/2`]);
    expect(new Set(elenco.map((s) => s.regola.r)).size).toBe(SFIDE_AL_GIORNO);
    for (const s of elenco) {
      expect(["teo", "nico", "rocco", "lia"]).toContain(s.avversario);
      expect(s.premio.conchiglie).toBeGreaterThan(0);
    }
    expect(new Set(elenco.map((s) => s.avversario)).size).toBe(SFIDE_AL_GIORNO);
    expect(elenco[2].premio.buste).toEqual(["sorgente"]);
    expect(elenco[0].premio.buste).toBeUndefined();
  });

  it("dipendono dalla data: stesso giorno stesse sfide, e le regole sono uguali per tutti", () => {
    const a = chiHaBattuto("teo", "nico", "rocco");
    const b = chiHaBattuto("gemma", "ugo", "dante", "olga");
    expect(sfideDelGiorno(a, GIORNO)).toEqual(sfideDelGiorno(structuredClone(a), GIORNO));
    expect(sfideDelGiorno(a, GIORNO).map((s) => s.regola)).toEqual(sfideDelGiorno(b, GIORNO).map((s) => s.regola));
    // In un mese escono tutte le regole, e i giorni non sono tutti uguali.
    const regole = new Set<string>();
    const giorni = new Set<string>();
    for (let g = 1; g <= 30; g++) {
      const giorno = `2026-11-${String(g).padStart(2, "0")}`;
      const e = sfideDelGiorno(a, giorno);
      for (const s of e) regole.add(JSON.stringify(s.regola));
      giorni.add(JSON.stringify(e.map((s) => [s.avversario, s.regola])));
    }
    expect(regole.size).toBe(6);
    expect(giorni.size).toBeGreaterThan(20);
  });

  it("con un solo sfidante battuto le tre sfide sono contro di lui", () => {
    const elenco = sfideDelGiorno(chiHaBattuto("teo"), GIORNO);
    expect(elenco.map((s) => s.avversario)).toEqual(["teo", "teo", "teo"]);
  });

  it("uno sfidante importante (maestro, guardiano) vale qualcosa in più", () => {
    // Stessa data, stesse regole: cambia solo lo sfidante.
    const facile = sfideDelGiorno(chiHaBattuto("teo"), GIORNO);
    const maestro = sfideDelGiorno(chiHaBattuto("brunilde"), GIORNO);
    for (let i = 0; i < SFIDE_AL_GIORNO; i++) expect(maestro[i].premio.conchiglie!).toBeGreaterThan(facile[i].premio.conchiglie!);
  });

  it("una volta fissate non cambiano se a metà giornata batti qualcun altro; il giorno dopo ripartono", () => {
    let p = fissaGiorno(chiHaBattuto("teo"), GIORNO);
    expect(fissaGiorno(p, GIORNO)).toBe(p);
    const prima = sfideDelGiorno(p, GIORNO);
    p = esitoDuello(p, "nico", "vinto").partita;
    p = esitoDuello(p, "rocco", "vinto").partita;
    expect(fissaGiorno(p, GIORNO)).toBe(p);
    expect(sfideDelGiorno(p, GIORNO)).toEqual(prima);

    p = vinciSfida(p, prima[0]).partita;
    expect(vinta(p, prima[0])).toBe(true);
    const domani = fissaGiorno(p, "2026-12-06");
    expect(domani.sfide.giorno).toBe("2026-12-06");
    expect(domani.sfide.vinte).toEqual([]);
    expect(domani.sfide.avversari).toHaveLength(SFIDE_AL_GIORNO);
    expect(vinta(domani, prima[0])).toBe(false);
  });

  it("se ieri non avevi battuto nessuno, appena vinci le sfide di oggi compaiono", () => {
    let p = fissaGiorno(conMazzo(), GIORNO);
    p = esitoDuello(p, "teo", "vinto").partita;
    const q = fissaGiorno(p, GIORNO);
    expect(q.sfide.avversari).toEqual(["teo", "teo", "teo"]);
  });
});

describe("com'è andata una sfida", () => {
  it("vinci: basta vincere; perdere, pareggiare o arrendersi no", () => {
    expect(valutaSfida(sfida({ r: "vinci" }), finale({}), []).riuscita).toBe(true);
    for (const vincitore of [1, "pareggio", null] as const) {
      expect(valutaSfida(sfida({ r: "vinci" }), finale({ vincitore }), []).riuscita, String(vincitore)).toBe(false);
    }
  });

  it("entro N turni: contano solo i tuoi, chiunque abbia cominciato", () => {
    const r: Regola = { r: "turni", max: 8 };
    expect(valutaSfida(sfida(r), finale({ primo: 0, turno: 15 }), []).riuscita).toBe(true); // 8 tuoi
    expect(valutaSfida(sfida(r), finale({ primo: 0, turno: 17 }), [])).toEqual({ riuscita: false, perche: expect.stringMatching(/9 turni/) });
    expect(valutaSfida(sfida(r), finale({ primo: 1, turno: 16 }), []).riuscita).toBe(true); // 8 tuoi
    expect(valutaSfida(sfida(r), finale({ primo: 1, turno: 18 }), []).riuscita).toBe(false); // 9 tuoi
  });

  it("i tuoi turni contati così sono proprio quelli giocati (duelli veri fra due avversari automatici)", () => {
    const [a, b] = [MAZZI_INIZIALI[0].carte, avversario("rocco").mazzo];
    for (let seme = 1; seme <= 6; seme++) {
      let s = nuovoDuello({ seme, mazzi: [a, b], nomi: ["A", "B"], premi: 3 });
      s = preparaIA(s, 0, 2);
      s = preparaIA(s, 1, 2);
      for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
        const l: Lato = s.fase === "promozione" ? s.daPromuovere[0] : s.diTurno;
        s = s.fase === "promozione" ? esegui(s, l, mossaIA(s, l, 2)) : turnoIA(s, l, 2);
      }
      expect(s.fase).toBe("fine");
      expect(tuoiTurni(s), `seme ${seme}`).toBe(s.registro.filter((v) => v.v === "turno" && v.lato === 0).length);
    }
  });

  it("senza perdite: nessuna TUA creatura KO (quelle dell'avversario sì, ovviamente)", () => {
    const r: Regola = { r: "senza-perdite" };
    expect(valutaSfida(sfida(r), finale({ registro: [{ v: "ko", lato: 1 }, { v: "ko", lato: 1 }] }), []).riuscita).toBe(true);
    expect(valutaSfida(sfida(r), finale({ registro: [{ v: "ko", lato: 1 }, { v: "ko", lato: 0 }] }), []).riuscita).toBe(false);
  });

  it("un tipo solo: creature ed energie dello stesso tipo, gli aiuti non contano", () => {
    const r: Regola = { r: "un-tipo" };
    const solo = avversario("rocco").mazzo; // tutto brace, con aiuti
    expect(tipoUnico(solo)).toBe("brace");
    expect(valutaSfida(sfida(r), finale({}), solo).riuscita).toBe(true);
    expect(tipoUnico(MAZZI_INIZIALI[0].carte)).toBeNull();
    expect(valutaSfida(sfida(r), finale({}), MAZZI_INIZIALI[0].carte).riuscita).toBe(false);
    // Un'energia di un altro tipo basta a rompere la regola.
    expect(tipoUnico([...solo.slice(1), "energia-marea"])).toBeNull();
  });

  it("senza aiuti: solo quelli giocati da te", () => {
    const r: Regola = { r: "senza-aiuti" };
    expect(valutaSfida(sfida(r), finale({ registro: [{ v: "aiuto", lato: 1 }] }), []).riuscita).toBe(true);
    expect(valutaSfida(sfida(r), finale({ registro: [{ v: "aiuto", lato: 0 }] }), []).riuscita).toBe(false);
  });
});

describe("il premio di una sfida", () => {
  it("si prende una volta sola, solo nel suo giorno, e conta fra le sfide vinte", () => {
    const p = fissaGiorno(chiHaBattuto("teo"), GIORNO);
    const [s] = sfideDelGiorno(p, GIORNO);
    const r = vinciSfida(p, s);
    expect(r.premio).toEqual(s.premio);
    expect(r.partita.conchiglie).toBe(p.conchiglie + s.premio.conchiglie!);
    expect(r.partita.contatori.sfideVinte).toBe(1);
    expect(r.partita.sfide.vinte).toEqual([s.id]);
    expect(vinciSfida(r.partita, s)).toEqual({ partita: r.partita, premio: null });
    // Le sfide salvate sono già di domani: quella di ieri non paga più.
    const domani = fissaGiorno(p, "2026-12-06");
    expect(vinciSfida(domani, s).premio).toBeNull();
    // E la partita di partenza non è stata toccata.
    expect(p.sfide.vinte).toEqual([]);
  });

  it("l'ultima sfida mette la busta fra quelle da aprire", () => {
    const p = fissaGiorno(chiHaBattuto("teo"), GIORNO);
    const ultima = sfideDelGiorno(p, GIORNO)[SFIDE_AL_GIORNO - 1];
    expect(vinciSfida(p, ultima).partita.busteDaAprire).toEqual(["sorgente"]);
  });

  it("ogni sfidante delle sfide esiste (niente id scritti male)", () => {
    const p = chiHaBattuto(...AVVERSARI.map((a) => a.id));
    for (let g = 1; g <= 28; g++) for (const s of sfideDelGiorno(p, `2026-02-${String(g).padStart(2, "0")}`)) expect(() => avversario(s.avversario)).not.toThrow();
  });
});

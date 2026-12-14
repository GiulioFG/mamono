import { describe, expect, it } from "vitest";
import { carta, cartaCreatura } from "../src/carte/carte.ts";
import { ID_FORME, forma, idForma } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { mossaIA, preparaIA, type Livello } from "../src/duello/ia.ts";
import type { Via } from "../src/carte/modello.ts";
import {
  EVENTI,
  basiInMano,
  calcolaColpo,
  chiTocca,
  costoMossa,
  danniAFineTurno,
  esegui,
  eventoInVigore,
  manaPrevisto,
  nuovoDuello,
  possibili,
  prepara,
  pvRimasti,
  type Evento,
  type InGioco,
  type Lato,
  type StatoDuello,
  type Voce,
} from "../src/duello/regole.ts";
import { ULTIMO_TURNO, duelloConPiani } from "./vie.ts";

/**
 * Gli eventi del duello (brief del gameplay nuovo, §5) e il Branco (§6). I numeri attesi sono
 * ricopiati dal brief, non da `numeri.ts`: il test serve a dire se il gioco fa quello che il brief
 * chiede. Il tetto del Branco dentro quello dei bonus sta in `branco-tetto.test.ts`, che deve
 * alzare i numeri con `vi.mock` per tutto il file.
 */

let progressivo = 7000;
function inGioco(carta: string, danni = 0): InGioco {
  return { id: progressivo++, carta, danni, veleno: false, stato: null, entrataAlTurno: 0 };
}

/**
 * Un tavolo già in gioco col suo evento già annunciato e arrivato (o nessuno): tocca a te (lato 0)
 * al turno 9 con 8 mana, se il test non dice altro; l'avversario ha il mana massimo a 2. Come
 * quelli di `duello.test.ts` e `risveglio.test.ts`, che da un altro file di test non si importano.
 */
function tavolo(o: {
  evento: Evento | null;
  mio: InGioco;
  suo: InGioco;
  manoMia?: string[];
  panchinaMia?: InGioco[];
  panchinaSua?: InGioco[];
  turno?: number;
  mana?: number;
}): StatoDuello {
  const mazzo = MAZZI_INIZIALI[0].carte;
  const s = nuovoDuello({ seme: 7, mazzi: [mazzo, mazzo], nomi: ["Tu", "Rino"], evento: o.evento });
  delete s.eventoCoperto;
  s.evento = o.evento;
  s.fase = "turno";
  s.turno = o.turno ?? 9;
  s.diTurno = 0;
  s.registro = [];
  const [g, a] = s.giocatori;
  g.pronto = a.pronto = true;
  g.attiva = o.mio;
  a.attiva = o.suo;
  g.panchina = o.panchinaMia ?? [];
  a.panchina = o.panchinaSua ?? [];
  g.mano = o.manoMia ?? [];
  g.mana = g.manaMassimo = o.mana ?? 8;
  a.manaMassimo = 2;
  return s;
}

/** Un duello appena preparato (la prima base di ognuno in campo, niente panchina), con l'evento imposto. */
function preparato(seme: number, evento?: Evento | null): StatoDuello {
  let s = nuovoDuello({ seme, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte], nomi: ["Tu", "Rino"], evento });
  for (const l of [0, 1] as Lato[]) s = prepara(s, l, basiInMano(s.giocatori[l])[0]);
  return s;
}

/** Passa i turni finché comincia il turno `turno`. */
function finoAlTurno(s: StatoDuello, turno: number): StatoDuello {
  while (s.fase === "turno" && s.turno < turno) s = esegui(s, s.diTurno, { a: "passa" });
  return s;
}

const vociEvento = (s: StatoDuello) => s.registro.filter((v): v is Extract<Voce, { v: "evento" }> => v.v === "evento");
/** La forma col Branco di un tipo: una per tipo (brief §6), qualunque sia. */
const conBranco = (tipo: string) => ID_FORME.find((id) => forma(id).tipo === tipo && forma(id).attacco.effetto?.e === "branco")!;

describe("quale evento (brief §5)", () => {
  it("lo sceglie un seme derivato: stesso seme stesso evento, i quattro alla pari, e chi comincia non lo dice", () => {
    // 4000 semi: ognuno dei quattro deve stare vicino al 25% (fra il 22 e il 28%, più di quattro
    // deviazioni standard), anche fra i duelli dove comincia l'uno o l'altro. Il seme derivato e
    // quello della moneta sono due flussi diversi dello stesso generatore: se si somigliassero,
    // chi comincia direbbe qualcosa dell'evento.
    const conti = { tutti: new Map<Evento, number>(), primo0: new Map<Evento, number>(), primo1: new Map<Evento, number>() };
    let primo0 = 0;
    const m = MAZZI_INIZIALI[0].carte;
    for (let seme = 1; seme <= 4000; seme++) {
      const s = nuovoDuello({ seme, mazzi: [m, m], nomi: ["Tu", "Rino"] });
      const e = s.eventoCoperto!;
      expect(s.evento).toBeNull();
      if (seme <= 20) expect(nuovoDuello({ seme, mazzi: [m, m], nomi: ["Tu", "Rino"] }).eventoCoperto).toBe(e);
      conti.tutti.set(e, (conti.tutti.get(e) ?? 0) + 1);
      const per = s.primo === 0 ? conti.primo0 : conti.primo1;
      per.set(e, (per.get(e) ?? 0) + 1);
      if (s.primo === 0) primo0++;
    }
    for (const e of EVENTI) {
      expect(conti.tutti.get(e)! / 4000, e).toBeGreaterThan(0.22);
      expect(conti.tutti.get(e)! / 4000, e).toBeLessThan(0.28);
      expect(conti.primo0.get(e)! / primo0, e).toBeGreaterThan(0.21);
      expect(conti.primo0.get(e)! / primo0, e).toBeLessThan(0.29);
      expect(conti.primo1.get(e)! / (4000 - primo0), e).toBeGreaterThan(0.21);
      expect(conti.primo1.get(e)! / (4000 - primo0), e).toBeLessThan(0.29);
    }
  });

  it("i mescolamenti non cambiano: gli stessi duelli pescano le stesse carte del codice di prima degli eventi", () => {
    // Le impronte di 30 duelli giocati con una regola fissa (niente IA, così il Branco e i conti
    // dell'IA non c'entrano) fino all'inizio del turno 5, cioè finché l'evento non agisce: la
    // moneta, le mani, i premi, i mazzi, ogni frase del registro (tolte quelle dell'evento) e le
    // carte a inizio turno 5. Le impronte attese le ha calcolate la stessa procedura sul codice
    // del commit 93a421b, l'ultimo senza eventi (08/12/2026).
    //
    // Dal 14/12/2026 in panchina, nella preparazione, va una base sola: la procedura ne mette una
    // (`basi.slice(1, 2)`) invece di tre, e le impronte sono state RICALCOLATE su 93a421b così, dove
    // una panchina da una era già legale. Sullo stesso commit, con tre, la procedura ridava al
    // carattere le impronte di prima: il confronto resta quello col codice senza eventi.
    const ATTESE = [
      "ed8e94b0", "7a791be5", "62c01653", "61399e35", "f9d04bb1", "364333d4", "bf8c884d", "1638a8c9", "51304bae", "bdb35fca",
      "b2ca7668", "423a1469", "99b66c61", "30bc3040", "3535c4f3", "f0788b2d", "c7835a40", "3aa31094", "3f135028", "07ca53e8",
      "4220c8f7", "02fcc954", "954db965", "727cd85b", "7c831520", "ee40df35", "79af8281", "ca093419", "1a544a24", "96e918af",
    ];
    const fnv = (x: string) => {
      let h = 0x811c9dc5;
      for (let i = 0; i < x.length; i++) {
        h ^= x.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
      }
      return h.toString(16).padStart(8, "0");
    };
    // I tre mazzi iniziali e i primi sei sfidanti, in coppie che cambiano col seme.
    const mazzi = [...MAZZI_INIZIALI.map((m) => m.carte), ...SFIDANTI];
    const impronte: string[] = [];
    for (let seme = 1; seme <= 30; seme++) {
      let s = nuovoDuello({ seme, mazzi: [mazzi[seme % mazzi.length], mazzi[(seme * 7 + 3) % mazzi.length]], nomi: ["A", "B"] });
      const inizio = JSON.stringify([s.seme, s.primo, s.giocatori.map((g) => [g.mazzo, g.mano, g.premi, g.allaScoperta ?? 0])]);
      for (const l of [0, 1] as Lato[]) {
        const basi = basiInMano(s.giocatori[l]);
        s = prepara(s, l, basi[0], basi.slice(1, 2));
      }
      for (let passi = 0; passi < 500 && s.fase !== "fine" && s.turno < 5; passi++) {
        const l = chiTocca(s);
        const m = possibili(s, l);
        s = esegui(s, l, m.find((x) => x.a === "attacca") ?? m.find((x) => x.a === "panchina") ?? m.find((x) => x.a === "promuovi" || x.a === "scarta") ?? { a: "passa" });
      }
      const fino = s.registro.findIndex((v) => v.v === "turno" && v.turno === 5);
      const testi = s.registro.slice(0, fino < 0 ? undefined : fino).filter((v) => v.v !== "evento").map((v) => v.testo);
      const fine = JSON.stringify([s.seme, s.turno, s.giocatori.map((g) => [g.mazzo, g.mano, g.premi, g.scarti])]);
      impronte.push(fnv(inizio + "|" + JSON.stringify(testi) + "|" + fine));
    }
    expect(impronte).toEqual(ATTESE);
  });
});

/** I mazzi dei primi sei sfidanti, come li ha usati la procedura delle impronte. */
const SFIDANTI: string[][] = await import("../src/avventura/avversari.ts").then((m) => m.AVVERSARI.slice(0, 6).map((a) => a.mazzo));

describe("annuncio e arrivo", () => {
  it("si annuncia alla fine del turno 2 e arriva alla fine del turno 4; vale dal turno 5, per tutti e due", () => {
    for (const e of EVENTI) {
      let s = finoAlTurno(preparato(3, e), 2);
      expect([s.evento, s.eventoCoperto], e).toEqual([null, e]);
      s = finoAlTurno(s, 3);
      expect([s.evento, s.eventoCoperto], e).toEqual([e, undefined]);
      expect("eventoCoperto" in s, e).toBe(false);
      // L'annuncio è l'ultima voce del turno 2, prima del «Tocca a…» del turno 3.
      const annuncio = s.registro.findIndex((v) => v.v === "evento");
      expect(s.registro[annuncio], e).toMatchObject({ v: "evento", lato: null, evento: e, momento: "annuncio" });
      expect(s.registro[annuncio].testo, e).toMatch(/^Fra un giro: /);
      expect(s.registro[annuncio + 1], e).toMatchObject({ v: "turno", turno: 3 });
      s = finoAlTurno(s, 4);
      expect(eventoInVigore(s, e), e).toBe(false);
      s = finoAlTurno(s, 5);
      expect(vociEvento(s).map((v) => v.momento), e).toEqual(["annuncio", "arrivo"]);
      expect(vociEvento(s)[1].evento, e).toBe(e);
      expect(eventoInVigore(s, e), e).toBe(true);
      expect(EVENTI.filter((x) => eventoInVigore(s, x)), e).toEqual([e]);
    }
    expect(vociEvento(finoAlTurno(preparato(3, "arsura"), 5)).map((v) => v.testo)).toEqual([
      // Nel registro la frase corta (12/12/2026): la regola intera la dice il segno dell'evento.
      "Fra un giro: Arsura (niente cure).",
      "Arriva l'Arsura!",
    ]);
    // Le Stelle cadenti dall'08/12 danno solo il mana (scelta dell'utente, brief §5): l'annuncio
    // non deve promettere una carta che non arriva.
    expect(vociEvento(finoAlTurno(preparato(3, "stelle-cadenti"), 5)).map((v) => v.testo)).toEqual([
      "Fra un giro: Stelle cadenti (un mana in più a chi subisce un KO).",
      "Arrivano le Stelle cadenti!",
    ]);
  });
});

describe("l'evento coperto e l'IA (brief §5: «finché non è annunciato, non sta nella parte dello stato che l'IA legge»)", () => {
  /** Le frasi del registro di un duello fra IA, fino all'annuncio dell'evento (escluso). */
  function finoAllAnnuncio(seme: number, livello: Livello, evento: Evento): string[] {
    let s = nuovoDuello({ seme, mazzi: [MAZZI_INIZIALI[seme % 3].carte, MAZZI_INIZIALI[(seme + 1) % 3].carte], nomi: ["A", "B"], evento });
    s = preparaIA(preparaIA(s, 0, livello), 1, livello);
    for (let passi = 0; passi < 200 && s.fase !== "fine" && !vociEvento(s).length; passi++) {
      const l = chiTocca(s);
      s = esegui(s, l, mossaIA(s, l, livello));
    }
    const fino = s.registro.findIndex((v) => v.v === "evento");
    return s.registro.slice(0, fino < 0 ? undefined : fino).map((v) => v.testo);
  }

  it("con i quattro eventi gioca le stesse mosse fino all'annuncio, a ogni livello", () => {
    for (let seme = 1; seme <= 8; seme++) {
      for (const livello of [1, 2, 3] as Livello[]) {
        const [primo, ...altri] = EVENTI.map((e) => finoAllAnnuncio(seme, livello, e));
        // Il duello arriva davvero all'annuncio: due turni, non zero mosse.
        expect(primo.filter((t) => /^Tocca/.test(t)).length, `seme ${seme}`).toBe(2);
        for (const x of altri) expect(x, `seme ${seme}, livello ${livello}`).toEqual(primo);
      }
    }
  });

  it("non legge né l'evento coperto né il seme, che porterebbe all'evento: cambiandoli la mossa resta quella", () => {
    // In ogni momento di un duello vero prima dell'annuncio: lo stesso stato con un altro evento
    // coperto e un altro seme dà la stessa mossa.
    let s = nuovoDuello({ seme: 11, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[2].carte], nomi: ["A", "B"], evento: "burrasca" });
    s = preparaIA(preparaIA(s, 0, 3), 1, 3);
    let prove = 0;
    while (s.fase !== "fine" && s.evento === null) {
      const l = chiTocca(s);
      const m = mossaIA(s, l, 3);
      for (const e of EVENTI) expect(mossaIA({ ...s, eventoCoperto: e, seme: s.seme ^ 0x5a5a5a5a }, l, 3)).toEqual(m);
      prove++;
      s = esegui(s, l, m);
    }
    expect(prove).toBeGreaterThan(3);
  });
});

describe("Luna piena", () => {
  it("un mana in più a ogni turno dal 3° giro, per tutti e due, dopo le penalità, fino a 9", () => {
    let s = preparato(9, "luna-piena");
    const visti: number[][] = [[], []];
    while (s.fase === "turno" && visti[1].length < 10) {
      visti[s.diTurno === s.primo ? 0 : 1].push(s.giocatori[s.diTurno].mana);
      // Le previsioni dell'IA dicono lo stesso: il prossimo turno dell'altro, con la Luna dentro.
      const altro = s.diTurno === 0 ? 1 : 0;
      const previsto = manaPrevisto(s, altro);
      s = esegui(s, s.diTurno, { a: "passa" });
      if (s.fase === "turno") expect(s.giocatori[altro].mana, `turno ${s.turno}`).toBe(previsto);
    }
    // Chi comincia: 1, 2 come sempre, poi dal turno 5 la curva più uno, fino a 9.
    expect(visti[0]).toEqual([1, 2, 4, 5, 6, 7, 8, 9, 9, 9]);
    // Chi gioca per secondo: i 2 del primo turno, poi 2 al turno 4, poi più uno dal turno 6.
    expect(visti[1]).toEqual([2, 2, 4, 5, 6, 7, 8, 9, 9, 9]);
  });

  it("si aggiunge dopo le penalità: un Gelo da 2 su 8 lascia 7, non 6; e la frase lo dice", () => {
    const s = tavolo({ evento: "luna-piena", mio: inGioco("favillo"), suo: inGioco("grevo") });
    s.giocatori[1].manaMassimo = 8;
    s.giocatori[1].menoMana = 2;
    expect(manaPrevisto(s, 1)).toBe(7);
    const t = esegui(s, 0, { a: "passa" });
    expect(t.giocatori[1].mana).toBe(7);
    expect(t.registro.find((v) => v.v === "mana" && v.lato === 1)!.testo).toBe("Rino ha 7 mana (2 in meno, uno in più per la Luna piena).");
    // Con le penalità che portano a 0, la Luna ridà comunque il suo.
    s.giocatori[1].menoMana = 9;
    expect([manaPrevisto(s, 1), esegui(s, 0, { a: "passa" }).giocatori[1].mana]).toEqual([1, 1]);
  });
});

describe("Burrasca", () => {
  it("la ritirata è gratis, ma una per turno; Radici e Sonno la bloccano ancora", () => {
    const s = tavolo({ evento: "burrasca", mio: inGioco("favillo"), suo: inGioco("grevo"), panchinaMia: [inGioco("tizzone"), inGioco("cenerino")], mana: 0 });
    const ritirate = (x: StatoDuello) => possibili(x, 0).filter((m) => m.a === "ritirata");
    expect(ritirate(s)).toHaveLength(2);
    expect(costoMossa(s, 0, { a: "ritirata", panchina: 0 })).toBe(0);
    const dopo = esegui(s, 0, { a: "ritirata", panchina: 0 });
    expect(dopo.giocatori[0].mana).toBe(0);
    expect(ritirate(dopo)).toEqual([]);
    const radici = structuredClone(s);
    radici.giocatori[0].attiva!.radiciAlTurno = radici.turno;
    expect(ritirate(radici)).toEqual([]);
    const sonno = structuredClone(s);
    sonno.giocatori[0].attiva!.stato = "addormentato";
    expect(ritirate(sonno)).toEqual([]);
    // Senza la Burrasca la stessa ritirata, senza mana, non si fa.
    expect(ritirate(tavolo({ evento: null, mio: inGioco("favillo"), suo: inGioco("grevo"), panchinaMia: [inGioco("tizzone")], mana: 0 }))).toEqual([]);
    // Prima che arrivi (turno 4) costa ancora.
    expect(ritirate(tavolo({ evento: "burrasca", turno: 4, mio: inGioco("favillo"), suo: inGioco("grevo"), panchinaMia: [inGioco("tizzone")], mana: 0 }))).toEqual([]);
  });

  it("a fine turno l'attiva di chi ha giocato prende 10, dopo il veleno e prima della pioggia; l'altra no", () => {
    // Tu: Favillo avvelenato a 30 PV, Nembino risvegliato in panchina. Rino: Grevo intatto.
    const mia = { ...inGioco("favillo", forma("favillo").pv - 30), veleno: true };
    const sua = inGioco("grevo");
    const s = tavolo({ evento: "burrasca", mio: mia, suo: sua, panchinaMia: [inGioco("nembino-risveglio")] });
    expect([danniAFineTurno(s, 0, 0, mia, true), danniAFineTurno(s, 0, 1, sua, true)]).toEqual([mia.danni + 20, 10]);
    const t = esegui(s, 0, { a: "passa" });
    const passi = t.registro.flatMap((v) => (v.v === "danno" ? [`${v.lato} ${v.quanto}`] : v.v === "messaggio" && v.evento ? [`evento ${v.evento}`] : []));
    expect(passi).toEqual(["0 10", "evento burrasca", "0 10", "1 10"]);
    expect([t.giocatori[0].attiva!.danni, t.giocatori[1].attiva!.danni]).toEqual([mia.danni + 20, 10]);
    expect(pvRimasti(t.giocatori[0].attiva!)).toBe(10);
  });

  it("non soffia su chi il veleno ha già portato a 0 PV: niente frase, niente danno, un premio solo", () => {
    const mia = { ...inGioco("favillo", forma("favillo").pv - 10), veleno: true };
    const s = tavolo({ evento: "burrasca", mio: mia, suo: inGioco("grevo"), panchinaMia: [inGioco("tizzone")] });
    expect(danniAFineTurno(s, 0, 0, mia, true)).toBe(forma("favillo").pv);
    const t = esegui(s, 0, { a: "passa" });
    expect(t.registro.filter((v) => v.v === "messaggio" && v.evento)).toEqual([]);
    expect(t.registro.filter((v) => v.v === "danno").map((v) => v.quanto)).toEqual([10]);
    expect(t.giocatori[1].premiPresi).toBe(1);
  });
});

describe("Arsura", () => {
  it("niente cure: Rigenera e Fotosintesi non tolgono danni, Borraccia e Acqua di fonte non si giocano; le Erbe sì", () => {
    const rigenera = idForma("felcina", "control", 2);
    expect(forma(rigenera).attacco.effetto?.e).toBe("rigenera");
    const mia = { ...inGioco(rigenera, 50), veleno: true };
    const s = tavolo({ evento: "arsura", mio: mia, suo: inGioco("tizzone"), manoMia: ["borraccia", "fonte", "erbe"], panchinaMia: [inGioco("muschietto-risveglio"), inGioco("felcina", 20)] });
    const aiuti = possibili(s, 0).filter((m) => m.a === "aiuto").map((m) => s.giocatori[0].mano[(m as { mano: number }).mano]);
    expect(aiuti).toEqual(["erbe"]);
    // Con le Erbe il veleno se ne va: non sono una cura, tolgono condizioni.
    const erbe = esegui(s, 0, { a: "aiuto", mano: 2 });
    expect(erbe.giocatori[0].attiva!.veleno).toBe(false);
    // Il Rigenera colpisce e non cura; a fine turno la Fotosintesi non cura (e non si nomina).
    const t = esegui(erbe, 0, { a: "attacca" });
    expect(t.registro.filter((v) => v.v === "cura")).toEqual([]);
    expect(t.registro.some((v) => v.v === "messaggio" && v.evento === "arsura")).toBe(true);
    expect(t.registro.some((v) => v.v === "messaggio" && v.abilita === "fotosintesi")).toBe(false);
    expect(t.giocatori[0].attiva!.danni).toBe(50);
    expect(t.giocatori[0].panchina[1].danni).toBe(20);
    // Le previsioni dicono lo stesso.
    expect(danniAFineTurno(erbe, 0, 0, erbe.giocatori[0].panchina[1], false)).toBe(20);
    // Senza l'Arsura: Borraccia e Acqua di fonte si giocano, e il Rigenera cura.
    const senza = tavolo({ evento: null, mio: { ...mia }, suo: inGioco("tizzone"), manoMia: ["borraccia", "fonte", "erbe"] });
    expect(possibili(senza, 0).filter((m) => m.a === "aiuto").length).toBeGreaterThan(1);
    expect(esegui(senza, 0, { a: "attacca" }).registro.some((v) => v.v === "cura")).toBe(true);
  });

  it("la Regressione tiene i danni dentro i PV come sempre: non è una cura, evita un KO senza attacco", () => {
    const regressione = idForma("ghiandino", "utility", 1);
    const fase1 = idForma("favillo", "control", 1);
    const s = tavolo({ evento: "arsura", mio: inGioco(regressione), suo: inGioco(fase1, forma(fase1).pv - 40) });
    const t = esegui(s, 0, { a: "attacca" });
    const sua = t.giocatori[1].attiva!;
    expect(sua.carta).toBe("favillo");
    expect(sua.danni).toBe(forma("favillo").pv - 10);
  });
});

describe("Stelle cadenti", () => {
  it("chi subisce un KO ha un mana in più nel suo prossimo turno, uno solo anche dopo due KO, fino a 9, e non pesca", () => {
    // Le Schegge di Cenerino finiscono la creatura in panchina, il colpo l'attiva: due KO, e i due
    // premi vanno a te.
    const schegge = idForma("cenerino", "aggro", 1);
    expect(forma(schegge).attacco.effetto?.e).toBe("panchina");
    const s = tavolo({ evento: "stelle-cadenti", mio: inGioco(schegge), suo: inGioco("grevo", forma("grevo").pv - 10), panchinaSua: [inGioco("favillo", forma("favillo").pv - 10), inGioco("tizzone")] });
    const mano = s.giocatori[1].mano.length;
    const t = esegui(s, 0, { a: "attacca", bersaglio: 0 });
    // Rino promuove Tizzone, poi la fine del turno: KO, premi, Stelle cadenti.
    expect(t.fase).toBe("promozione");
    const u = esegui(t, 1, { a: "promuovi", panchina: 0 });
    expect(u.registro.filter((v) => v.v === "ko").length).toBe(2);
    const stelle = u.registro.findIndex((v) => v.v === "messaggio" && v.evento === "stelle-cadenti");
    expect(u.registro[stelle]).toMatchObject({ lato: 1, testo: "Stelle cadenti: Rino avrà un mana in più nel suo prossimo turno." });
    // Dopo la frase delle Stelle viene il turno di Rino, senza carte pescate in mezzo.
    expect(u.registro[stelle + 1]).toMatchObject({ v: "turno", lato: 1 });
    // Solo la carta del turno; il mana: 3 della curva più uno, non due.
    expect(u.giocatori[1].mano.length).toBe(mano + 1);
    expect(u.giocatori[1].mana).toBe(4);
    expect(u.giocatori[1].stelle).toBeUndefined();
    // Fino a 9: con la curva a 8 il mana in più è uno.
    const pieno = structuredClone(s);
    pieno.giocatori[1].manaMassimo = 8;
    const v = esegui(esegui(pieno, 0, { a: "attacca", bersaglio: 0 }), 1, { a: "promuovi", panchina: 0 });
    expect(v.giocatori[1].mana).toBe(9);
  });

  it("a mazzo vuoto il KO non fa perdere e il mana in più arriva lo stesso: si perde solo pescando a inizio turno", () => {
    // Il tuo Favillo avvelenato cade a fine del TUO turno, e il tuo mazzo è vuoto.
    const s = tavolo({ evento: "stelle-cadenti", mio: { ...inGioco("favillo", forma("favillo").pv - 10), veleno: true }, suo: inGioco("grevo"), panchinaMia: [inGioco("tizzone")] });
    s.giocatori[0].mazzo = [];
    const t = esegui(s, 0, { a: "passa" });
    expect(t.fase).toBe("promozione");
    const u = esegui(t, 0, { a: "promuovi", panchina: 0 });
    expect(u.registro.some((v) => v.v === "messaggio" && v.evento === "stelle-cadenti")).toBe(true);
    expect(u.registro.filter((v) => v.v === "pesca" && v.lato === 0)).toEqual([]);
    expect([u.fase, u.diTurno, u.vincitore]).toEqual(["turno", 1, null]);
    expect(u.giocatori[0].stelle).toBe(true);
  });
});

describe("la fine del turno con gli eventi (brief §5: l'ordine fisso)", () => {
  it("Fotosintesi, veleno, Burrasca, pioggia, sveglia, KO e premi; poi le Stelle cadenti; poi annuncio e arrivo", () => {
    // Con la Burrasca: Felcina Control 1 tua, avvelenata e addormentata, a 30 PV; in panchina
    // Muschietto e Nembino risvegliati. La Fotosintesi la porta a 40, il veleno a 30, la
    // Burrasca a 20: resta in piedi. Rino: Favillo a 10 PV, che la pioggia manda KO.
    const mia = { ...inGioco("felcina-control-1", forma("felcina-control-1").pv - 30), veleno: true, stato: "addormentato" as const };
    const sua = inGioco("favillo", forma("favillo").pv - 10);
    const s = tavolo({ evento: "burrasca", mio: mia, suo: sua, panchinaMia: [inGioco("muschietto-risveglio"), inGioco("nembino-risveglio")], panchinaSua: [inGioco("grevo")] });
    const previste = [danniAFineTurno(s, 0, 0, mia, true), danniAFineTurno(s, 0, 1, sua, true)];
    const t = esegui(s, 0, { a: "passa" });
    const passo = (v: Voce): string[] => {
      if (v.v === "cura") return ["fotosintesi"];
      if (v.v === "messaggio" && /veleno/.test(v.testo)) return ["veleno"];
      if (v.v === "messaggio" && v.evento) return [v.evento];
      if (v.v === "messaggio" && v.abilita === "piove-su-di-te") return ["pioggia"];
      if (v.v === "condizione" && v.condizione === "guarita") return ["sveglia"];
      if (v.v === "ko" || v.v === "premio") return [v.v];
      if (v.v === "evento") return [v.momento];
      return [];
    };
    expect(t.registro.flatMap(passo)).toEqual(["fotosintesi", "veleno", "burrasca", "pioggia", "sveglia", "ko", "premio"]);
    expect(previste).toEqual([mia.danni - 10 + 10 + 10, forma("favillo").pv]);
    expect(t.giocatori[0].attiva!.danni).toBe(previste[0]);

    // Con le Stelle cadenti: il KO, il premio, poi le Stelle (la frase, e nessuna carta pescata).
    const stelle = tavolo({ evento: "stelle-cadenti", mio: inGioco("nembino-risveglio"), suo: inGioco("favillo", forma("favillo").pv - 10), panchinaSua: [inGioco("grevo")] });
    const u = esegui(esegui(stelle, 0, { a: "passa" }), 1, { a: "promuovi", panchina: 0 });
    const ordine = u.registro.flatMap((v) => (v.v === "pesca" && v.lato === 1 && u.registro.indexOf(v) < u.registro.findIndex((x) => x.v === "turno") ? ["pesca"] : passo(v)));
    expect(ordine).toEqual(["pioggia", "ko", "premio", "stelle-cadenti"]);

    // L'annuncio dopo i KO della fine del turno 2, l'arrivo dopo quelli della fine del turno 4.
    for (const [turno, momento] of [[2, "annuncio"], [4, "arrivo"]] as const) {
      const x = tavolo({ evento: null, turno, mio: inGioco("nembino-risveglio"), suo: inGioco("favillo", forma("favillo").pv - 10), panchinaSua: [inGioco("grevo")] });
      if (momento === "annuncio") x.eventoCoperto = "arsura";
      else x.evento = "arsura";
      const y = esegui(x, 0, { a: "passa" });
      expect(y.registro.flatMap(passo)).toEqual(["pioggia", "ko", "premio", momento]);
      expect(y.fase).toBe("promozione");
    }
  });

  it("se le ultime creature di tutti e due cadono insieme è pareggio, anche per la Burrasca", () => {
    // Le ultime due: il tuo Favillo a 10 PV prende la Burrasca, il Favillo di Rino la pioggia.
    const s = tavolo({ evento: "burrasca", mio: inGioco("nembino-risveglio", forma("nembino-risveglio").pv - 10), suo: inGioco("favillo", forma("favillo").pv - 10) });
    const t = esegui(s, 0, { a: "passa" });
    expect([t.fase, t.vincitore, t.motivo]).toEqual(["fine", "pareggio", "Avete finito insieme."]);
  });
});

describe("il Branco (brief §6)", () => {
  it("una forma per tipo, Aggro, e sostituisce un effetto che resta altrove nel gioco", () => {
    const forme = ID_FORME.filter((id) => forma(id).attacco.effetto?.e === "branco");
    expect(forme.map((id) => forma(id).tipo).sort()).toEqual(["brace", "germoglio", "marea", "ombra", "pietra", "tuono"]);
    for (const id of forme) expect(forma(id).via, id).toBe("aggro");
  });

  it("10 in più per ogni ALTRA tua creatura in campo dello stesso tipo, panchina compresa, fino a 30", () => {
    const att = conBranco("brace");
    const base = forma(att).attacco.danno;
    // Contro Grevo (pietra): né debolezza né resistenza per una Brace.
    const colpo = (panchina: string[], panchinaSua: string[] = []) => {
      const s = tavolo({ evento: null, turno: 3, mio: inGioco(att), suo: inGioco("grevo"), panchinaMia: panchina.map((x) => inGioco(x)), panchinaSua: panchinaSua.map((x) => inGioco(x)) });
      return calcolaColpo(s, 0, s.giocatori[0].attiva!, s.giocatori[1].attiva!).danno - base;
    };
    expect(colpo([])).toBe(0);
    expect(colpo(["favillo"])).toBe(10);
    expect(colpo(["favillo", "tizzone"])).toBe(20);
    // La leggendaria conta come le altre: il campo pieno di Brace fa il massimo.
    expect(cartaCreatura("fornace").leggendaria).toBe(true);
    expect(colpo(["favillo", "tizzone", "fornace"])).toBe(30);
    // Gli altri tipi non contano, e nemmeno le Brace dell'avversario.
    expect(colpo(["muschietto", "grevo"])).toBe(0);
    expect(colpo([], ["favillo", "tizzone"])).toBe(0);
    // Attiva o panchina è lo stesso: la Brace col Branco in panchina, chiamata da lì.
    const s = tavolo({ evento: null, turno: 3, mio: inGioco("favillo"), suo: inGioco("grevo"), panchinaMia: [inGioco(att), inGioco("tizzone")] });
    expect(calcolaColpo(s, 0, s.giocatori[0].panchina[0], s.giocatori[1].attiva!).danno - base).toBe(20);
  });

  it("l'IA tiene in campo il tipo del Branco e, a parità, manda avanti chi ce l'ha", () => {
    // Le due scelte sono pari in tutto tranne il tipo, e si provano nei due ordini: senza il Branco
    // l'IA prende la prima che trova (la parità si vede), col Branco la stessa nei due ordini.
    // Grevo (Pietra) e Tizzone (Brace) sono due bestie da 120 PV e 40 danni; davanti c'è un'Ondina
    // con una compagna in panchina, così il colpo non chiude il duello e conviene evocare prima.
    // Né la Pietra né la Brace sono deboli alla Marea o le resistono.
    const pietra = conBranco("pietra");
    const evoca = (mio: string, mano: string[], livello: Livello) => {
      const s = tavolo({ evento: null, mio: inGioco(mio), suo: inGioco("ondina"), panchinaSua: [inGioco("ondina")], manoMia: mano, mana: 3 });
      const m = mossaIA(s, 0, livello);
      return m.a === "panchina" ? s.giocatori[0].mano[m.mano] : m.a;
    };
    for (const livello of [2, 3] as Livello[]) {
      for (const mano of [["tizzone", "grevo"], ["grevo", "tizzone"]]) {
        expect(evoca(pietra, mano, livello), `livello ${livello}, ${mano}`).toBe("grevo");
        expect(evoca(idForma("penombra", "control", 1), mano, livello), `livello ${livello}, ${mano}`).toBe(mano[0]);
      }
    }
    // Dopo un KO, fra le fasi 2 Aggro di Scattino e di Ciottolo (tutte e due col Branco, 140 PV e
    // 90 danni) promuove quella che ha una compagna del suo tipo in panchina; davanti c'è Tizzone,
    // che non è forte né debole contro nessuna delle due.
    const promuove = (panchina: string[], livello: Livello) => {
      const s = tavolo({ evento: null, mio: inGioco("favillo"), suo: inGioco("tizzone"), panchinaSua: [inGioco("ondina")], panchinaMia: panchina.map((x) => inGioco(x)) });
      s.giocatori[0].attiva = null;
      s.fase = "promozione";
      s.daPromuovere = [0];
      s.dopoPromozione = "inizio-turno";
      const m = mossaIA(s, 0, livello);
      return m.a === "promuovi" ? panchina[m.panchina] : m.a;
    };
    const tuono = conBranco("tuono");
    expect([forma(tuono).pv, forma(tuono).attacco.danno]).toEqual([forma(pietra).pv, forma(pietra).attacco.danno]);
    for (const livello of [2, 3] as Livello[]) {
      for (const coppia of [[tuono, pietra], [pietra, tuono]]) {
        expect(promuove([...coppia, "grevo"], livello), `livello ${livello}, ${coppia}`).toBe(pietra);
        expect(promuove([...coppia, "tizzone"], livello), `livello ${livello}, ${coppia}`).toBe(coppia[0]);
      }
    }
  });
});

describe("le correzioni della revisione del passo A (L1 e L2)", () => {
  it("con la via fissa il Branco che la creatura potrebbe prendere conta solo se è nella sua via", () => {
    // Ciottolo e Scattino sono due umanoidi base pari in tutto tranne il tipo; in panchina c'è
    // Grevo, una Pietra. Ciottolo prende il Branco con la sua fase 2 Aggro, e con Grevo in campo
    // varrebbe 10 a colpo. Con 1 mana si può solo evocare un umanoide: niente evoluzioni né
    // Risveglio. Un'IA fissa su Control non arriverà mai a quel Branco: per lei i due sono pari,
    // e prende il primo che trova.
    const evoca = (mano: string[], piano?: Via, fissa = false) => {
      const s = tavolo({ evento: null, mio: inGioco(idForma("penombra", "control", 1)), suo: inGioco("ondina"), panchinaSua: [inGioco("ondina")], panchinaMia: [inGioco("grevo")], manoMia: mano, mana: 1 });
      const m = mossaIA(s, 0, 2, piano, fissa);
      return m.a === "panchina" ? s.giocatori[0].mano[m.mano] : m.a;
    };
    expect([forma("ciottolo").pv, carta("ciottolo").costo]).toEqual([forma("scattino").pv, carta("scattino").costo]);
    for (const mano of [["scattino", "ciottolo"], ["ciottolo", "scattino"]]) {
      expect(evoca(mano), `${mano}`).toBe("ciottolo");
      expect(evoca(mano, "control"), `${mano}, control non fissa`).toBe("ciottolo");
      expect(evoca(mano, "aggro", true), `${mano}, aggro fissa`).toBe("ciottolo");
      expect(evoca(mano, "control", true), `${mano}, control fissa`).toBe(mano[0]);
    }
  });

  it("per la Nebbia una cura vale zero se nel prossimo turno di chi scarta c'è l'Arsura", () => {
    // Acqua di fonte (3 mana) vale più del Taccuino (1): senza l'Arsura si scarta il Taccuino.
    // La Nebbia la gioca l'altro, quindi il prossimo turno di chi scarta è il `turno + 1`: al turno
    // 3 la Fonte si può ancora giocare al 4, dal turno 4 in poi non più.
    const scarta = (evento: Evento | null, turno: number) => {
      const s = tavolo({ evento, turno, mio: inGioco("favillo"), suo: inGioco("grevo") });
      s.giocatori[1].mano = ["fonte", "taccuino"];
      s.fase = "scarto";
      s.daScartare = { lato: 1, quante: 1 };
      const m = mossaIA(s, 1, 2);
      return m.a === "scarta" ? s.giocatori[1].mano[m.mano] : m.a;
    };
    expect(scarta(null, 9)).toBe("taccuino");
    expect(scarta("luna-piena", 9)).toBe("taccuino");
    expect(scarta("arsura", 3)).toBe("taccuino");
    expect(scarta("arsura", 4)).toBe("fonte");
    expect(scarta("arsura", 9)).toBe("fonte");
  });
});

describe("un duello per evento (brief §9: nei test un duello per evento, la misura vera nello script)", () => {
  it("con ognuno dei quattro il duello si annuncia, arriva e finisce entro il 12° turno di chi gioca per secondo", () => {
    for (const e of EVENTI) {
      const s = duelloConPiani(42, [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[2].carte], undefined, undefined, undefined, e);
      expect(s.fase, e).toBe("fine");
      expect(s.turno, e).toBeLessThanOrEqual(ULTIMO_TURNO);
      expect(vociEvento(s).map((v) => [v.evento, v.momento]), e).toEqual([[e, "annuncio"], [e, "arrivo"]]);
    }
  });
});

describe("le previsioni della fine del turno con gli eventi (brief §5: le previsioni dell'IA usano lo stesso ordine)", () => {
  it("nei duelli veri, con ognuno dei quattro, i danni previsti e il mana previsto sono quelli delle regole", () => {
    // Come il test di `risveglio.test.ts`, ma con l'evento imposto: prima di ogni mossa dell'IA, cosa
    // direbbe `danniAFineTurno` se il turno finisse adesso, e cosa fa davvero la fine del turno; e il
    // mana che `manaPrevisto` dà all'altro per il suo turno, contro quello che ha davvero (quando
    // non c'è una promozione in mezzo e la fine del turno non manda KO nessuno: quei KO le
    // previsioni non li sanno, e con le Stelle cadenti cambiano il mana). Il mana delle Stelle si
    // vede quasi solo dopo un KO, cioè dalla promozione: lì la previsione si confronta col turno
    // che comincia appena tutti hanno promosso. Si contano le volte in cui l'evento c'entrava: la
    // Burrasca su un'attiva, l'Arsura su una Germoglio ferita con la Fotosintesi in campo, il mana
    // della Luna piena e delle Stelle cadenti.
    const conti = { confronti: 0, burrasca: 0, arsura: 0, luna: 0, stelle: 0, mana: 0 };
    for (const e of EVENTI) {
      for (let seme = 1; seme <= 10; seme++) {
        const mazzi: [string[], string[]] = [MAZZI_INIZIALI[seme % 3].carte, MAZZI_INIZIALI[(seme + 1) % 3].carte];
        let s = nuovoDuello({ seme, mazzi, nomi: ["A", "B"], evento: e });
        s = preparaIA(preparaIA(s, 0, 2), 1, 2);
        for (let passi = 0; passi < 600 && s.fase !== "fine"; passi++) {
          const l = chiTocca(s);
          if (s.fase === "turno") {
            const finito = esegui(s, l, { a: "passa" });
            for (const lato of [0, 1] as Lato[]) {
              const g = s.giocatori[lato];
              for (const ig of [g.attiva, ...g.panchina]) {
                if (!ig) continue;
                const attiva = ig === g.attiva;
                const prevista = danniAFineTurno(s, l, lato, ig, attiva);
                const dopo = [finito.giocatori[lato].attiva, ...finito.giocatori[lato].panchina].find((x) => x?.id === ig.id);
                if (dopo) expect(dopo.danni, `${e}, seme ${seme}, ${ig.carta}`).toBe(prevista);
                else expect(prevista, `${e}, seme ${seme}, ${ig.carta} è caduta`).toBeGreaterThanOrEqual(forma(ig.carta).pv);
                conti.confronti++;
                if (attiva && lato === l && eventoInVigore(s, "burrasca")) conti.burrasca++;
                const fotosintesi = [g.attiva, ...g.panchina].some((x) => x && forma(x.carta).abilita === "fotosintesi");
                if (lato === l && eventoInVigore(s, "arsura") && fotosintesi && ig.danni > 0 && forma(ig.carta).tipo === "germoglio") conti.arsura++;
              }
            }
            const altro: Lato = l === 0 ? 1 : 0;
            const nuove = finito.registro.slice(s.registro.length);
            if (finito.fase === "turno" && finito.diTurno === altro && !nuove.some((v) => v.v === "ko")) {
              expect(finito.giocatori[altro].mana, `${e}, seme ${seme}, turno ${finito.turno}`).toBe(manaPrevisto(s, altro));
              conti.mana++;
              const nota = nuove.find((v) => v.v === "mana")?.testo ?? "";
              if (/Luna piena/.test(nota)) conti.luna++;
              if (/Stelle cadenti/.test(nota)) conti.stelle++;
            }
          }
          const t = esegui(s, l, mossaIA(s, l, 2));
          if (s.fase === "promozione" && t.fase === "turno" && t.turno === s.turno + 1) {
            expect(t.giocatori[t.diTurno].mana, `${e}, seme ${seme}, turno ${t.turno}`).toBe(manaPrevisto(s, t.diTurno));
            conti.mana++;
            const nota = t.registro.slice(s.registro.length).find((v) => v.v === "mana")?.testo ?? "";
            if (/Luna piena/.test(nota)) conti.luna++;
            if (/Stelle cadenti/.test(nota)) conti.stelle++;
          }
          s = t;
        }
        expect(s.fase, `${e}, seme ${seme}`).toBe("fine");
      }
    }
    // Il confronto non è a vuoto per nessun evento. Misurati l'08/12/2026 coi 40 duelli qui sopra,
    // con le Stelle cadenti che danno solo il mana: 5137 confronti dei danni, 154 con la Burrasca,
    // 19 con l'Arsura; 1168 del mana, 300 con la Luna piena e 19 con le Stelle cadenti. Le soglie
    // stanno sotto, per lasciar cambiare le carte.
    expect(conti.confronti).toBeGreaterThan(4000);
    expect(conti.burrasca).toBeGreaterThan(100);
    expect(conti.arsura).toBeGreaterThan(10);
    expect(conti.mana).toBeGreaterThan(800);
    expect(conti.luna).toBeGreaterThan(200);
    expect(conti.stelle).toBeGreaterThan(10);
  }, 30_000);
});

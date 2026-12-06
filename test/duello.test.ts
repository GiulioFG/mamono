import { describe, expect, it } from "vitest";
import { CARTE, ID_CARTE, cartaCreatura, costoEvoluzione, eBase, testoAttacco } from "../src/carte/carte.ts";
import { BUSTE, CARTE_PER_BUSTA, apriBusta } from "../src/carte/buste.ts";
import { CARTE_PER_MAZZO, MAZZI_INIZIALI, problemiMazzo } from "../src/carte/mazzi.ts";
import { mossaIA, preparaIA, turnoIA, type Livello } from "../src/duello/ia.ts";
import {
  COSTO_RITIRATA,
  MANA_MASSIMO,
  MANO_INIZIALE,
  POSTI_PANCHINA,
  PREMI,
  altro,
  basiInMano,
  esegui,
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
  return { id: progressivo++, carta, sotto: [], danni, veleno: false, stato: null, entrataAlTurno: 0 };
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

describe("le carte", () => {
  it("53 carte, ogni evoluta ha la sua base, ogni suprema la sua evoluta, e ogni costo sta nel mana", () => {
    expect(ID_CARTE).toHaveLength(53);
    for (const id of ID_CARTE) {
      const c = CARTE[id];
      expect(c.costo, id).toBeGreaterThanOrEqual(0);
      expect(c.costo, id).toBeLessThanOrEqual(MANA_MASSIMO);
      if (c.genere !== "creatura") continue;
      if (c.stadio === "base") expect(c.evolveDa, id).toBeUndefined();
      if (c.stadio === "evoluta") expect(eBase(c.evolveDa!)).toBe(true);
      if (c.stadio === "suprema") {
        expect(cartaCreatura(c.evolveDa!).stadio, id).toBe("evoluta");
        expect(cartaCreatura(c.evolveDa!).tipo, id).toBe(c.tipo);
        expect(c.rarita, id).toBe("rara");
        expect(c.pv, id).toBeGreaterThan(cartaCreatura(c.evolveDa!).pv);
      }
      expect(c.debolezza).not.toBe(c.tipo);
      for (const a of c.attacchi) {
        expect(a.costo, `${id}: ${a.nome}`).toBeGreaterThanOrEqual(0);
        expect(a.costo, `${id}: ${a.nome}`).toBeLessThanOrEqual(MANA_MASSIMO);
        if (a.effetti.length) expect(testoAttacco(a)).not.toBe("");
      }
    }
  });

  it("l'evoluta sopra la sua linea costa la differenza, mai zero e sempre meno del prezzo pieno", () => {
    expect([CARTE.favillo.costo, CARTE.fiammardo.costo, CARTE.fiammagno.costo]).toEqual([1, 3, 6]);
    expect(costoEvoluzione("fiammardo")).toBe(2);
    expect(costoEvoluzione("fiammagno")).toBe(3);
    for (const id of ID_CARTE) {
      const c = CARTE[id];
      if (c.genere !== "creatura" || !c.evolveDa) continue;
      expect(costoEvoluzione(id), id).toBeGreaterThanOrEqual(1);
      expect(costoEvoluzione(id), id).toBeLessThan(c.costo);
    }
  });

  it("i mazzi iniziali sono validi e le buste hanno le loro carte", () => {
    for (const m of MAZZI_INIZIALI) {
      expect(m.carte).toHaveLength(CARTE_PER_MAZZO);
      expect(problemiMazzo(m.carte)).toEqual([]);
    }
    for (const serie of Object.keys(BUSTE) as Array<keyof typeof BUSTE>) {
      const s = { seme: 3 };
      for (let i = 0; i < 50; i++) {
        const carte = apriBusta(s, serie);
        expect(carte).toHaveLength(CARTE_PER_BUSTA);
        for (const id of carte) expect(CARTE[id]).toBeDefined();
      }
    }
  });

  it("le tre iniziali hanno una suprema, e le buste la danno (Sorgente e Corona)", () => {
    const supreme = ID_CARTE.filter((id) => CARTE[id].genere === "creatura" && cartaCreatura(id).stadio === "suprema");
    expect(supreme).toEqual(["fiammagno", "selvarbo", "marosone"]);
    for (const id of supreme) {
      expect(BUSTE.sorgente.rare, id).toContain(id);
      expect(BUSTE.corona.rare, id).toContain(id);
    }
    const s = { seme: 11 };
    const uscite = new Set<string>();
    for (let i = 0; i < 300; i++) for (const id of apriBusta(s, "sorgente")) uscite.add(id);
    for (const id of supreme) expect(uscite, id).toContain(id);
  });

  it("un mazzo con due copie della stessa carta, con meno di 4 Base o senza 20 carte non va", () => {
    const doppia = [...MAZZI_INIZIALI[0].carte];
    doppia[doppia.indexOf("taccuino")] = "favillo";
    expect(problemiMazzo(doppia).join(" ")).toMatch(/una copia sola/);
    const pocheBasi = MAZZI_INIZIALI[0].carte.map((id) => ({ favillo: "fonte", tizzone: "sabbia", cenerino: "esca" })[id] ?? id);
    expect(problemiMazzo(pocheBasi).join(" ")).toMatch(/almeno 4 creature Base \(ora 3\)/);
    expect(problemiMazzo(MAZZI_INIZIALI[0].carte.slice(1)).join(" ")).toMatch(/20 carte/);
  });
});

describe("inizio del duello", () => {
  it("5 carte con almeno una Base, una in più a chi gioca per secondo, 20 in tutto coi premi", () => {
    let controllati = 0;
    for (let seme = 1; seme < 40; seme++) {
      const s = nuovoDuello({ seme, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte], nomi: ["Tu", "Rino"] });
      const rimescolato = s.registro.some((v) => v.v === "messaggio" && /rimescolato/.test(v.testo));
      for (const l of [0, 1] as Lato[]) {
        const g = s.giocatori[l];
        expect(g.mano.some(eBase)).toBe(true);
        expect(g.mano.length + g.mazzo.length + g.premi.length).toBe(CARTE_PER_MAZZO);
        if (!rimescolato) expect(g.mano).toHaveLength(MANO_INIZIALE + (l === s.primo ? 0 : 1));
      }
      if (!rimescolato) controllati++;
    }
    expect(controllati).toBeGreaterThan(10);
  });

  it("si sceglie solo l'attiva, ed è gratis; poi chi comincia ha 1 mana e pesca", () => {
    let s = nuovoDuello({ seme: 5, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[2].carte], nomi: ["Tu", "Rino"] });
    const nonBase = s.giocatori[0].mano.findIndex((id) => !eBase(id));
    if (nonBase >= 0) expect(() => prepara(s, 0, nonBase)).toThrow(/Base/);
    s = prepara(s, 0, basiInMano(s.giocatori[0])[0]);
    expect(s.giocatori[0].attiva).not.toBeNull();
    expect(s.giocatori[0].panchina).toEqual([]);
    expect(s.fase).toBe("preparazione");
    s = preparaIA(s, 1, 2);
    expect(s.fase).toBe("turno");
    expect(s.turno).toBe(1);
    expect(mana(s, s.primo)).toBe(1);
    expect(mana(s, altro(s.primo))).toBe(0);
    expect(s.registro.slice(-4).map((v) => v.v)).toEqual(["messaggio", "turno", "mana", "pesca"]);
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
      // dopo i premi, la successiva a chi gioca per secondo. Con l'ordine opposto (premi dopo la
      // carta in più) chi gioca per secondo avrebbe in mano la sesta carta e fra i premi la nona.
      const dado = { seme };
      casuale(dado);
      const mescolati = mazzi.map((m) => mescola(dado, [...m]));
      const dopoPremi = MANO_INIZIALE + PREMI;
      for (const l of [0, 1] as Lato[]) {
        const m = mescolati[l];
        const extra = l === s.primo ? 0 : 1;
        expect(s.giocatori[l].mano).toEqual([...m.slice(0, MANO_INIZIALE), ...m.slice(dopoPremi, dopoPremi + extra)]);
        expect(s.giocatori[l].premi).toEqual(m.slice(MANO_INIZIALE, dopoPremi));
        expect(s.giocatori[l].mazzo).toEqual(m.slice(dopoPremi + extra));
      }
      controllati++;
    }
    expect(controllati).toBeGreaterThan(10);
  });

  it("un mazzo che non basta per la mano e i premi non si gioca; uno che basta appena ha tutti i premi", () => {
    // Il caso della revisione: una Base sola. Prima i premi restavano vuoti e si vinceva al primo
    // controllo dei KO, senza averne fatto nessuno.
    expect(() => nuovoDuello({ seme: 531, mazzi: [["favillo"], MAZZI_INIZIALI[1].carte], nomi: ["Tu", "Rino"] })).toThrow(
      "Il mazzo di Tu ha 1 carte: ne servono almeno 8 (5 in mano e 3 premi).",
    );
    const giusto = ["favillo", "tizzone", "cenerino", "grevo", "fiammardo", "taccuino", "borraccia", "erbe"];
    expect(giusto).toHaveLength(MANO_INIZIALE + PREMI);
    expect(() => nuovoDuello({ seme: 1, mazzi: [MAZZI_INIZIALI[1].carte, giusto.slice(1)], nomi: ["Tu", "Rino"] })).toThrow(/Il mazzo di Rino ha 7 carte/);
    for (let seme = 1; seme < 20; seme++) {
      const s = nuovoDuello({ seme, mazzi: [giusto, giusto], nomi: ["Tu", "Rino"] });
      for (const g of s.giocatori) {
        // Chi gioca per secondo non trova la carta in più (il mazzo è finito), ma i premi sono tre:
        // si mettono da parte prima. Il duello finirà per il mazzo vuoto, non per premi mai presi.
        expect([g.mano.length, g.premi.length, g.mazzo.length]).toEqual([MANO_INIZIALE, PREMI, 0]);
      }
    }
    // E se i premi mancassero lo stesso, senza prenderli non si vince: conta quanti ne hai presi.
    let s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto") });
    for (const g of s.giocatori) g.premi = [];
    s = esegui(s, 0, { a: "passa" });
    expect([s.fase, s.vincitore]).toEqual(["turno", null]);
  });

  it("ogni KO fa prendere in mano un premio a chi colpisce: una carta in più, un premio in meno", () => {
    let s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto", 50), panchinaSua: [inGioco("felcina")], manoMia: ["taccuino"] });
    const [primo, ...altri] = s.giocatori[0].premi;
    const mazzo = s.giocatori[0].mazzo.length;
    s = esegui(s, 0, { a: "attacca", attacco: 0 });
    expect(s.giocatori[0].mano).toEqual(["taccuino", primo]);
    expect(s.giocatori[0].premi).toEqual(altri);
    expect(s.giocatori[0].mazzo).toHaveLength(mazzo);
    // I premi di chi ha perso la creatura non si toccano.
    expect(s.giocatori[1].premi).toHaveLength(PREMI);
    const ko = s.registro.findIndex((v) => v.v === "ko");
    expect(s.registro[ko + 1]).toMatchObject({ v: "premio", lato: 0, restano: 2, testo: "Prendi un premio. Ne restano 2." });
    expect(s.fase).toBe("promozione");
  });

  it("chi prende l'ultimo premio vince, anche se l'altro ha ancora creature in panchina", () => {
    let s = premiRimasti(tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto", 50), panchinaSua: [inGioco("felcina"), inGioco("tizzone")] }), 0, 1);
    s = esegui(s, 0, { a: "attacca", attacco: 0 });
    expect(s.registro.find((v) => v.v === "premio")?.testo).toBe("Prendi un premio. Era l'ultimo!");
    expect([s.fase, s.vincitore, s.motivo]).toEqual(["fine", 0, "Hai preso tutti i premi."]);
    expect(s.giocatori[0].premi).toEqual([]);
    expect(s.giocatori[1].panchina).toHaveLength(2);
    // Con due premi da prendere, lo stesso colpo non basta.
    s = premiRimasti(tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto", 50), panchinaSua: [inGioco("felcina")] }), 0, 2);
    s = esegui(s, 0, { a: "attacca", attacco: 0 });
    expect(s.registro.find((v) => v.v === "premio")?.testo).toBe("Prendi un premio. Ne resta uno.");
    expect(s.fase).toBe("promozione");
  });

  // Fiammagno: Corona ardente (2 mana) fa 40 all'attiva e 10 a ogni creatura della panchina
  // avversaria; Incendio maestoso (3 mana) fa 90 all'attiva sola. Grevo con 30 PV, Ciottolo con 10.
  const corona = () =>
    premiRimasti(
      tavolo({ mio: inGioco("fiammagno"), suo: inGioco("grevo", 40), panchinaSua: [inGioco("ciottolo", 30), inGioco("basaltino")] }),
      0,
      2,
    );

  it("due premi con un colpo solo: l'attiva e una creatura della panchina, e si vince", () => {
    const s = esegui(corona(), 0, { a: "attacca", attacco: 0 });
    expect(s.registro.filter((v) => v.v === "premio").map((v) => v.testo)).toEqual(["Prendi un premio. Ne resta uno.", "Prendi un premio. Era l'ultimo!"]);
    expect([s.fase, s.vincitore, s.motivo]).toEqual(["fine", 0, "Hai preso tutti i premi."]);
    expect(s.giocatori[0].premiPresi).toBe(PREMI);
    // Basaltino è ancora in panchina: si vince per i premi, non per il campo vuoto.
    expect(s.giocatori[1].panchina.map((ig) => ig.carta)).toEqual(["basaltino"]);
  });

  it("l'IA vede i due premi del colpo alla panchina: preferisce la vittoria a 90 danni", () => {
    for (const livello of [1, 2, 3] as Livello[]) expect(mossaIA(corona(), 0, livello), `livello ${livello}`).toEqual({ a: "attacca", attacco: 0 });
    // Ed ecco cosa sceglieva prima: Incendio manda KO solo l'attiva, un premio, e il duello va avanti.
    const s = esegui(corona(), 0, { a: "attacca", attacco: 1 });
    expect([s.fase, s.giocatori[0].premiPresi]).toEqual(["promozione", PREMI - 1]);
  });

  it("il KO del veleno a fine turno dà il premio a chi aveva davanti la creatura avvelenata", () => {
    // Avvelenata la tua attiva con 10 PV: passi, il veleno la finisce, e il premio lo prende Rino.
    let s = tavolo({ mio: inGioco("fosco", 40), suo: inGioco("muschietto"), panchinaMia: [inGioco("felcina")] });
    s.giocatori[0].attiva!.veleno = true;
    s = esegui(s, 0, { a: "passa" });
    expect(s.registro.find((v) => v.v === "premio")).toMatchObject({ lato: 1, restano: 2, testo: "Rino prende un premio. Ne restano 2." });
    expect([s.giocatori[0].premiPresi, s.giocatori[1].premiPresi]).toEqual([0, 1]);
    expect([s.fase, s.daPromuovere, s.dopoPromozione]).toEqual(["promozione", [0], "inizio-turno"]);
    // E al contrario: avvelenata quella di Rino, il premio è tuo anche se a fine turno non hai colpito.
    s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto", 50), panchinaSua: [inGioco("felcina")] });
    s.giocatori[1].attiva!.veleno = true;
    s = esegui(s, 0, { a: "passa" });
    expect(s.registro.find((v) => v.v === "premio")).toMatchObject({ lato: 0, restano: 2, testo: "Prendi un premio. Ne restano 2." });
    expect([s.giocatori[0].premiPresi, s.giocatori[1].premiPresi]).toEqual([1, 0]);
  });

  it("se tutti e due prendono l'ultimo premio con lo stesso attacco, è pareggio", () => {
    // Rogo di Tizzonante (20 PV): 70 a Favillo, che cade, e 20 a sé, che cade anche lui. Un premio a testa.
    let s = tavolo({ mio: inGioco("tizzonante", 70), suo: inGioco("favillo"), panchinaMia: [inGioco("tizzone")], panchinaSua: [inGioco("tizzone")] });
    s = premiRimasti(premiRimasti(s, 0, 1), 1, 1);
    s = esegui(s, 0, { a: "attacca", attacco: 1 });
    expect([s.fase, s.vincitore, s.motivo]).toEqual(["fine", "pareggio", "Avete finito insieme."]);
    expect(s.registro.at(-1)).toMatchObject({ v: "fine", vincitore: "pareggio", testo: "Pareggio! Avete finito insieme." });
    expect(s.giocatori.map((g) => g.premiPresi)).toEqual([PREMI, PREMI]);
  });
});

describe("il mana", () => {
  it("cresce di uno a ogni tuo turno fino a 8; fuori dal tuo turno è zero", () => {
    let s = nuovoDuello({ seme: 9, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte], nomi: ["Tu", "Rino"] });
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

  it("evocare costa il costo della carta; senza mana non si evoca; la panchina tiene 3 creature", () => {
    // Tizzone 2, Cenerino 1, Grevo 2, Basaltino 2.
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["tizzone", "cenerino", "grevo", "basaltino"], mana: 2 });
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
  });

  it("l'evoluzione costa la differenza, anche su chi è appena arrivato; la suprema solo sopra l'evoluta", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["fiammagno", "fiammardo"], mana: 5 });
    const evolvi = () => possibili(s, 0).filter((m) => m.a === "evolvi").map((m) => s.giocatori[0].mano[(m as { mano: number }).mano]);
    expect(evolvi()).toEqual(["fiammardo"]);
    s.giocatori[0].attiva!.veleno = true;
    s = esegui(s, 0, { a: "evolvi", mano: 1, posto: "attiva" });
    expect(mana(s)).toBe(3);
    expect(s.giocatori[0].attiva!.veleno).toBe(false);
    expect(evolvi()).toEqual(["fiammagno"]);
    s = esegui(s, 0, { a: "evolvi", mano: 0, posto: "attiva" });
    expect(mana(s)).toBe(0);
    expect(s.giocatori[0].attiva!.carta).toBe("fiammagno");
    expect(s.giocatori[0].attiva!.sotto).toEqual(["favillo", "fiammardo"]);
  });

  it("un'evoluta si può anche evocare da sola, ma a prezzo pieno", () => {
    const s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["fiammardo"], mana: 2 });
    expect(tipiMosse(s).has("evolvi")).toBe(true);
    expect(tipiMosse(s).has("panchina")).toBe(false);
    s.giocatori[0].mana = 3;
    expect(tipiMosse(s).has("panchina")).toBe(true);
  });

  it("chi comincia non attacca nel suo primo turno; un attacco si paga col suo costo", () => {
    const s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), turno: 1, mana: 1 });
    expect(tipiMosse(s).has("attacca")).toBe(false);
    s.turno = 2;
    expect(possibili(s, 0).filter((m) => m.a === "attacca")).toEqual([{ a: "attacca", attacco: 0 }, { a: "attacca", attacco: 1 }]);
    s.giocatori[0].mana = 0;
    expect(possibili(s, 0).filter((m) => m.a === "attacca")).toEqual([{ a: "attacca", attacco: 0 }]);
  });

  it("Potenzia spende il mana avanzato: Onda con 4 mana fa 40 e ne lascia 1", () => {
    // Grevo (pietra) non è né debole né resistente alla marea.
    const s = esegui(tavolo({ mio: inGioco("ondina"), suo: inGioco("grevo"), mana: 4 }), 0, { a: "attacca", attacco: 1 });
    expect(s.giocatori[1].attiva!.danni).toBe(40);
    const spesa = s.registro.find((v) => v.v === "mana" && v.lato === 0);
    expect(spesa && spesa.v === "mana" && spesa.mana).toBe(1);
  });

  it("Sovraccarico: il tuo prossimo turno parte con meno mana", () => {
    let s = tavolo({ mio: inGioco("fiammardo"), suo: inGioco("grevo"), mana: 4 });
    s = esegui(s, 0, { a: "attacca", attacco: 1 });
    expect(s.giocatori[0].menoMana).toBe(1);
    s = esegui(s, 1, { a: "passa" });
    expect(s.giocatori[0].manaMassimo).toBe(5);
    expect(mana(s)).toBe(4);
    expect(s.giocatori[0].menoMana).toBe(0);
  });

  it("Onda di ritorno: con testa l'altro ha un mana in meno nel suo turno", () => {
    const visti = new Set<boolean>();
    for (let seme = 1; seme < 30 && visti.size < 2; seme++) {
      const s = esegui(tavolo({ seme, mio: inGioco("marosone"), suo: inGioco("grevo") }), 0, { a: "attacca", attacco: 0 });
      const m = s.registro.find((v) => v.v === "moneta");
      if (!m || m.v !== "moneta") throw new Error("nessuna moneta");
      visti.add(m.testa);
      expect(s.diTurno).toBe(1);
      expect(mana(s, 1)).toBe(m.testa ? 2 : 3);
    }
    expect(visti.size).toBe(2);
  });
});

describe("il turno", () => {
  it("una suprema messa KO porta negli scarti tutta la sua linea", () => {
    const linea = { ...inGioco("marosone", 120), sotto: ["ondina", "ondalta"] };
    let s = tavolo({ mio: inGioco("scattino"), suo: linea, panchinaSua: [inGioco("ondina")] });
    s = esegui(s, 0, { a: "attacca", attacco: 1 });
    expect(s.giocatori[1].scarti).toEqual(expect.arrayContaining(["marosone", "ondalta", "ondina"]));
  });

  it("debolezza ×2 e resistenza −20", () => {
    // Fosco (ombra) morde Favillo (brace, debole all'ombra): 10 → 20.
    let s = tavolo({ mio: inGioco("fosco"), suo: inGioco("favillo"), panchinaSua: [inGioco("tizzone")] });
    s = esegui(s, 0, { a: "attacca", attacco: 0 });
    const danno = s.registro.find((v) => v.v === "danno");
    expect(danno && danno.v === "danno" && danno.quanto).toBe(20);
    // Grevone (pietra) resiste al tuono: Saetta da 40 fa 20.
    s = tavolo({ mio: inGioco("scattino"), suo: inGioco("grevone"), panchinaSua: [inGioco("grevo")] });
    s = esegui(s, 0, { a: "attacca", attacco: 1 });
    expect(s.giocatori[1].attiva!.danni).toBe(20);
  });

  it("KO: chi colpisce prende un premio, l'altro sceglie la nuova attiva, poi tocca a lui", () => {
    let s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto", 50), panchinaSua: [inGioco("felcina"), inGioco("tizzone")] });
    s = esegui(s, 0, { a: "attacca", attacco: 0 });
    expect(s.giocatori[0].premi).toHaveLength(PREMI - 1);
    expect(s.registro.some((v) => v.v === "premio" && v.lato === 0 && v.restano === PREMI - 1)).toBe(true);
    expect(s.fase).toBe("promozione");
    expect(s.daPromuovere).toEqual([1]);
    s = esegui(s, 1, { a: "promuovi", panchina: 1 });
    expect(s.giocatori[1].attiva!.carta).toBe("tizzone");
    expect(s.diTurno).toBe(1);
    expect(s.fase).toBe("turno");
    expect(mana(s, 1)).toBe(3);
  });

  it("si vince con l'ultimo premio, col campo vuoto dell'altro, o quando l'altro non può pescare", () => {
    let s = premiRimasti(tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto", 50), panchinaSua: [inGioco("felcina")] }), 0, 1);
    s = esegui(s, 0, { a: "attacca", attacco: 0 });
    expect(s.vincitore).toBe(0);
    expect(s.motivo).toBe("Hai preso tutti i premi.");

    s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto", 50) });
    s = esegui(s, 0, { a: "attacca", attacco: 0 });
    expect(s.vincitore).toBe(0);
    expect(s.motivo).toMatch(/più creature in campo/);

    s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto") });
    s.giocatori[1].mazzo = [];
    s = esegui(s, 0, { a: "passa" });
    expect(s.vincitore).toBe(0);
    expect(s.motivo).toMatch(/pescare/);
  });

  it("veleno a fine turno; paralisi che blocca un turno e poi passa", () => {
    let s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto") });
    s.giocatori[1].attiva!.veleno = true;
    s = esegui(s, 0, { a: "passa" });
    expect(s.giocatori[1].attiva!.danni).toBe(10);

    s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto"), panchinaSua: [inGioco("felcina")] });
    s.giocatori[1].attiva!.stato = "paralizzato";
    s.giocatori[1].attiva!.paralisiFinoAlTurno = s.turno + 1;
    s = esegui(s, 0, { a: "passa" });
    expect(s.diTurno).toBe(1);
    expect(tipiMosse(s, 1).has("attacca")).toBe(false);
    expect(tipiMosse(s, 1).has("ritirata")).toBe(false);
    s = esegui(s, 1, { a: "passa" });
    expect(s.giocatori[1].attiva!.stato).toBe(null);
  });

  it("confusione: con croce si fa 20 danni e l'attacco salta", () => {
    let visti = 0;
    for (let seme = 1; seme < 60 && visti < 3; seme++) {
      let s = tavolo({ seme, mio: inGioco("fosco"), suo: inGioco("muschietto") });
      s.giocatori[0].attiva!.stato = "confuso";
      s = esegui(s, 0, { a: "attacca", attacco: 0 });
      const moneta = s.registro.find((v) => v.v === "moneta");
      if (moneta && moneta.v === "moneta" && !moneta.testa) {
        visti++;
        expect(s.giocatori[0].attiva!.danni).toBe(20);
        expect(s.giocatori[1].attiva!.danni).toBe(0);
      }
    }
    expect(visti).toBeGreaterThan(0);
  });

  it("ritirata: costa 1 mana, toglie le condizioni, una volta a turno", () => {
    let s = tavolo({ mio: inGioco("grevo"), suo: inGioco("muschietto"), panchinaMia: [inGioco("favillo"), inGioco("tizzone")], mana: 3 });
    s.giocatori[0].attiva!.veleno = true;
    s = esegui(s, 0, { a: "ritirata", panchina: 0 });
    expect(mana(s)).toBe(3 - COSTO_RITIRATA);
    const tornato = s.giocatori[0].panchina[0];
    expect(tornato.carta).toBe("grevo");
    expect(tornato.veleno).toBe(false);
    expect(s.giocatori[0].attiva!.carta).toBe("favillo");
    expect(tipiMosse(s).has("ritirata")).toBe(false);
    const senza = tavolo({ mio: inGioco("grevo"), suo: inGioco("muschietto"), panchinaMia: [inGioco("favillo")], mana: 0 });
    expect(tipiMosse(senza).has("ritirata")).toBe(false);
  });

  it("aiuti: Borraccia, Fischietto, Esca, Pugno di sabbia, Bussola, ognuno al suo prezzo", () => {
    let s = tavolo({
      mio: inGioco("favillo", 40),
      suo: inGioco("muschietto"),
      panchinaMia: [inGioco("tizzone")],
      panchinaSua: [inGioco("felcina")],
      manoMia: ["borraccia", "fischietto", "esca", "sabbia", "bussola"],
      mana: 6,
    });
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { posto: "attiva" } });
    expect(s.giocatori[0].attiva!.danni).toBe(10);
    expect(mana(s)).toBe(6);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { posto: 0 } });
    expect(s.giocatori[0].attiva!.carta).toBe("tizzone");
    expect(mana(s)).toBe(5);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { avversario: 0 } });
    expect(s.giocatori[1].attiva!.carta).toBe("felcina");
    expect(mana(s)).toBe(3);
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect(s.giocatori[1].menoMana).toBe(2);
    expect(mana(s)).toBe(1);
    const bussole = possibili(s, 0).filter((m): m is Extract<Azione, { a: "aiuto" }> => m.a === "aiuto");
    expect(bussole.length).toBeGreaterThan(0);
    s = esegui(s, 0, bussole[0]);
    expect(mana(s)).toBe(0);
    expect(s.giocatori[0].mano).toHaveLength(1);
    expect(CARTE[s.giocatori[0].mano[0]].genere).toBe("creatura");
    expect(s.giocatori[0].scarti).toEqual(["borraccia", "fischietto", "esca", "sabbia", "bussola"]);
    // Il Pugno di sabbia si sente nel turno di Rino: 3 mana meno 2.
    s = esegui(s, 0, { a: "passa" });
    expect(mana(s, 1)).toBe(1);
  });

  it("Rete da pesca: 2 mana in più subito; Acqua di fonte: cura tutto, ma 2 mana in meno dopo", () => {
    let s = tavolo({ mio: inGioco("favillo", 40), suo: inGioco("muschietto"), manoMia: ["rete", "fonte"], mana: 3 });
    s = esegui(s, 0, { a: "aiuto", mano: 0 });
    expect(mana(s)).toBe(4);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { posto: "attiva" } });
    expect(s.giocatori[0].attiva!.danni).toBe(0);
    expect(mana(s)).toBe(3);
    s = esegui(s, 0, { a: "passa" });
    s = esegui(s, 1, { a: "passa" });
    expect(mana(s)).toBe(4 - 2);
  });

  it("un aiuto che non farebbe niente non si gioca (niente da curare, panchina vuota)", () => {
    const s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["borraccia", "fischietto", "esca", "erbe"] });
    expect(tipiMosse(s).has("aiuto")).toBe(false);
  });
});

/** Un duello giocato con mosse a caso (ma legali), per cercare stati impossibili. */
function duelloACaso(seme: number, mazzi: [string[], string[]]): StatoDuello {
  let s = nuovoDuello({ seme, mazzi, nomi: ["Tu", "Rino"] });
  const dado = { seme: seme * 31 + 7 };
  for (const l of [0, 1] as Lato[]) {
    const basi = basiInMano(s.giocatori[l]);
    s = prepara(s, l, basi[intero(dado, basi.length)]);
  }
  for (let passi = 0; passi < 3000 && s.fase !== "fine"; passi++) {
    const l: Lato = s.fase === "promozione" ? s.daPromuovere[0] : s.diTurno;
    const mosse = possibili(s, l);
    s = esegui(s, l, mosse[intero(dado, mosse.length)]);
    for (const g of s.giocatori) {
      const inCampo = [g.attiva, ...g.panchina].filter(Boolean) as InGioco[];
      const carteInCampo = inCampo.reduce((n, ig) => n + 1 + ig.sotto.length, 0);
      expect(g.mazzo.length + g.mano.length + g.scarti.length + g.premi.length + carteInCampo).toBe(CARTE_PER_MAZZO);
      expect(g.panchina.length).toBeLessThanOrEqual(POSTI_PANCHINA);
      expect(g.mana).toBeGreaterThanOrEqual(0);
      expect(g.manaMassimo).toBeLessThanOrEqual(MANA_MASSIMO);
      if (s.fase !== "fine") expect(g.premi.length).toBeGreaterThan(0);
    }
  }
  return s;
}

describe("partite intere", () => {
  it("300 duelli a mosse casuali finiscono senza stati impossibili", () => {
    for (let seme = 1; seme <= 300; seme++) {
      const a = MAZZI_INIZIALI[seme % 3].carte;
      const b = MAZZI_INIZIALI[(seme + 1) % 3].carte;
      const s = duelloACaso(seme, [a, b]);
      expect(s.fase).toBe("fine");
    }
  }, 30_000);

  it("stesso seme, stesso duello", () => {
    const a = duelloACaso(42, [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte]);
    const b = duelloACaso(42, [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte]);
    expect(a.registro.map((v) => v.testo)).toEqual(b.registro.map((v) => v.testo));
  });
});

/** Due avversari guidati dal gioco uno contro l'altro. */
export function duelloIA(seme: number, mazzi: [string[], string[]], livelli: [Livello, Livello]): StatoDuello {
  let s = nuovoDuello({ seme, mazzi, nomi: ["A", "B"] });
  s = preparaIA(s, 0, livelli[0]);
  s = preparaIA(s, 1, livelli[1]);
  for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
    const l: Lato = s.fase === "promozione" ? s.daPromuovere[0] : s.diTurno;
    s = s.fase === "promozione" ? esegui(s, l, mossaIA(s, l, livelli[l])) : turnoIA(s, l, livelli[l]);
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

  it("i duelli sono corti: in media una manciata di turni a testa", () => {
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
    // 200 per coppia, non 80: Favillo contro Muschietto vince il 75-76% (misurato su 400), e con 80
    // duelli lo scarto casuale lo portava all'84-85%, a un duello dalla soglia. Un test così diventa
    // rosso per un ritocco qualunque dell'IA senza che l'equilibrio sia cambiato davvero.
    const N = 200;
    const tabella: string[] = [];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (i === j) continue;
        let vinte = 0;
        for (let seme = 1; seme <= N; seme++) {
          const s = duelloIA(seme * 13 + i * 3 + j, [MAZZI_INIZIALI[i].carte, MAZZI_INIZIALI[j].carte], [2, 2]);
          if (s.vincitore === 0) vinte++;
        }
        tabella.push(`${MAZZI_INIZIALI[i].nome} contro ${MAZZI_INIZIALI[j].nome}: ${Math.round((vinte / N) * 100)}%`);
        expect(vinte / N).toBeGreaterThan(0.15);
        expect(vinte / N).toBeLessThan(0.85);
      }
    }
    console.log(tabella.join("\n"));
  }, 60_000);

  it("ogni creatura ha un attacco economico: le Base ne hanno uno da 0-1 mana, le altre da 2 al massimo", () => {
    for (const id of ID_CARTE) {
      const c = CARTE[id];
      if (c.genere !== "creatura" || c.leggendaria) continue;
      expect(Math.min(...cartaCreatura(id).attacchi.map((a) => a.costo)), id).toBeLessThanOrEqual(c.stadio === "base" ? 1 : 2);
    }
  });
});

describe("i KO che ci si fa da soli, e il mana quando l'attacco chiude il turno", () => {
  // Tizzonante: Rogo costa 3, fa 70 e 20 a sé. Con 20 PV rimasti si manda KO da solo.
  const rogo = (koSuoi: number) => {
    const s = tavolo({
      mio: inGioco("tizzonante", 70),
      suo: inGioco("favillo"),
      panchinaMia: [inGioco("tizzone")],
      panchinaSua: [inGioco("tizzone")],
    });
    return premiRimasti(s, 1, PREMI - koSuoi);
  };

  it("l'IA non usa un attacco che regala all'avversario l'ultimo premio", () => {
    // Controllo: quando il KO dato a sé non decide niente, Rogo (che manda KO Favillo) va bene.
    expect(mossaIA(rogo(0), 0, 2)).toEqual({ a: "attacca", attacco: 1 });
    // Con un premio solo da prendere per l'avversario, glielo darebbe Tizzonante stesso.
    for (const livello of [1, 2, 3] as Livello[]) expect(mossaIA(rogo(2), 0, livello), `livello ${livello}`).not.toEqual({ a: "attacca", attacco: 1 });
    // Ed ecco perché: Favillo cade (un premio a testa), ma l'ultimo dell'avversario arriva prima del nostro secondo.
    const s = esegui(rogo(2), 0, { a: "attacca", attacco: 1 });
    expect([s.fase, s.vincitore]).toEqual(["fine", 1]);
  });

  it("vale anche per il colpo alla propria panchina (Terremoto di Grevone)", () => {
    const terremoto = (koSuoi: number) => {
      const s = tavolo({
        mio: inGioco("grevone"),
        suo: inGioco("scattino"),
        panchinaMia: [inGioco("grevo", 60)],
        panchinaSua: [inGioco("scattino")],
      });
      return premiRimasti(s, 1, PREMI - koSuoi);
    };
    expect(mossaIA(terremoto(0), 0, 2)).toEqual({ a: "attacca", attacco: 1 });
    expect(mossaIA(terremoto(2), 0, 2)).not.toEqual({ a: "attacca", attacco: 1 });
  });

  it("avvelenata, con l'avversario a un premio dalla fine, l'IA si ritira invece di attaccare", () => {
    // Fosco con 10 PV e il veleno: a fine turno cade, che attacchi o che passi, e Rino prende
    // l'ultimo premio. Ritirarsi costa 1 mana e toglie il veleno; Felcina ha 40 PV (la regola di
    // sempre ne voleva più di 40) ma regge i 10 di Muschietto. Il livello 1 non si ritira mai.
    const veleno = () => {
      const s = premiRimasti(tavolo({ mio: inGioco("fosco", 40), suo: inGioco("muschietto"), panchinaMia: [inGioco("felcina")], mana: 3 }), 1, 1);
      s.giocatori[0].attiva!.veleno = true;
      return s;
    };
    for (const livello of [2, 3] as Livello[]) expect(mossaIA(veleno(), 0, livello), `livello ${livello}`).toEqual({ a: "ritirata", panchina: 0 });
    // Ed ecco perché: il Morso non manda KO nessuno, il veleno sì, e Rino vince.
    const perso = esegui(veleno(), 0, { a: "attacca", attacco: 0 });
    expect([perso.fase, perso.vincitore, perso.motivo]).toEqual(["fine", 1, "Rino ha preso tutti i premi."]);
    // Col turno intero dell'IA il duello va avanti, e Fosco aspetta in panchina senza veleno.
    const salvo = turnoIA(veleno(), 0, 2);
    expect([salvo.fase, salvo.diTurno]).toEqual(["turno", 1]);
    expect(salvo.giocatori[0].panchina.map((ig) => [ig.carta, ig.veleno])).toEqual([["fosco", false]]);
  });

  it("col veleno che regala l'ultimo premio, l'IA non si consola mandando KO l'attiva avversaria", () => {
    // Un mana solo. Il Morso di Fosco manda KO Muschietto (10 PV): un premio, ma ne servono tre, e
    // poi il veleno finisce Fosco. Nebbiolo in panchina ha 10 PV e non regge la Frustata: ritirarsi
    // vale poco, ma perdere adesso vale meno.
    const veleno = () => {
      const s = premiRimasti(
        tavolo({ mio: inGioco("fosco", 40), suo: inGioco("muschietto", 50), panchinaMia: [inGioco("nebbiolo", 30)], panchinaSua: [inGioco("felcina")], mana: 1 }),
        1,
        1,
      );
      s.giocatori[0].attiva!.veleno = true;
      return s;
    };
    for (const livello of [2, 3] as Livello[]) expect(mossaIA(veleno(), 0, livello), `livello ${livello}`).toEqual({ a: "ritirata", panchina: 0 });
    let s = esegui(veleno(), 0, { a: "attacca", attacco: 0 });
    expect([s.fase, s.giocatori[0].premiPresi]).toEqual(["promozione", 1]);
    s = esegui(s, 1, { a: "promuovi", panchina: 0 });
    expect([s.fase, s.vincitore]).toEqual(["fine", 1]);
  });

  it("chi perde per un KO dato a sé non si sente dire che l'altro l'ha mandato KO", () => {
    // Rogo su una creatura che non cade: l'unico KO è quello di Tizzonante, e dà all'altro l'ultimo premio.
    const s0 = premiRimasti(tavolo({ mio: inGioco("tizzonante", 70), suo: inGioco("tizzonante"), panchinaMia: [inGioco("tizzone")] }), 1, 1);
    const s = esegui(s0, 0, { a: "attacca", attacco: 1 });
    expect([s.fase, s.vincitore, s.motivo]).toEqual(["fine", 1, "Rino ha preso tutti i premi."]);
    expect(s.registro.find((v) => v.v === "premio")?.testo).toBe("Rino prende un premio. Era l'ultimo!");
  });

  it("il mana avanzato si perde quando l'attacco chiude il turno, anche se prima l'altro sceglie la nuova attiva", () => {
    const s0 = tavolo({ mio: inGioco("tizzonante"), suo: inGioco("tizzone", 50), panchinaSua: [inGioco("tizzone")] });
    const s = esegui(s0, 0, { a: "attacca", attacco: 0 });
    expect(s.fase).toBe("promozione");
    expect(s.daPromuovere).toEqual([1]);
    expect(mana(s)).toBe(0);
  });

  it("a duello finito non resta nessun mana né nessuna penalità per un turno che non verrà", () => {
    const s0 = tavolo({ mio: inGioco("tizzonante"), suo: inGioco("tizzone", 50), panchinaSua: [inGioco("tizzone")] });
    premiRimasti(s0, 0, 1);
    s0.giocatori[0].menoMana = 1;
    s0.giocatori[1].menoMana = 2;
    const s = esegui(s0, 0, { a: "attacca", attacco: 0 });
    expect([s.fase, s.vincitore]).toEqual(["fine", 0]);
    expect(s.giocatori.map((g) => [g.mana, g.menoMana])).toEqual([[0, 0], [0, 0]]);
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

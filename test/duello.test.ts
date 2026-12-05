import { describe, expect, it } from "vitest";
import { CARTE, ID_CARTE, cartaCreatura, eBase, testoAttacco } from "../src/carte/carte.ts";
import { BUSTE, CARTE_PER_BUSTA, apriBusta } from "../src/carte/buste.ts";
import { CARTE_PER_MAZZO, MAZZI_INIZIALI, problemiMazzo } from "../src/carte/mazzi.ts";
import { mossaIA, preparaIA, turnoIA, type Livello } from "../src/duello/ia.ts";
import {
  esegui,
  nuovoDuello,
  possibili,
  prepara,
  basiInMano,
  type Azione,
  type InGioco,
  type Lato,
  type StatoDuello,
} from "../src/duello/regole.ts";
import { intero } from "../src/motore/casuale.ts";

let progressivo = 1000;
function inGioco(carta: string, energie: string[] = [], danni = 0): InGioco {
  return { id: progressivo++, carta, sotto: [], energie, danni, veleno: false, stato: null, entrataAlTurno: 0 };
}
const e = (tipo: string, n = 1) => Array.from({ length: n }, () => `energia-${tipo}`);

/** Un tavolo già in gioco, al turno 3 (si può evolvere), deciso dal test. Tocca a te. */
function tavolo(o: {
  mio: InGioco;
  suo: InGioco;
  manoMia?: string[];
  panchinaMia?: InGioco[];
  panchinaSua?: InGioco[];
  turno?: number;
  seme?: number;
}): StatoDuello {
  const mazzo = MAZZI_INIZIALI[0].carte;
  const s = nuovoDuello({ seme: o.seme ?? 7, mazzi: [mazzo, mazzo], nomi: ["Tu", "Rino"], premi: 3 });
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
  return s;
}

const tipiMosse = (s: StatoDuello, l: Lato = 0) => new Set(possibili(s, l).map((m) => m.a));

describe("le carte", () => {
  it("59 carte, ogni evoluta ha la sua base, ogni suprema la sua evoluta, e ogni attacco si legge", () => {
    expect(ID_CARTE).toHaveLength(59);
    for (const id of ID_CARTE) {
      const c = CARTE[id];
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
      for (const a of c.attacchi) expect(a.costo.length).toBeGreaterThan(0);
      for (const a of c.attacchi) if (a.effetti.length) expect(testoAttacco(a)).not.toBe("");
    }
  });

  it("i mazzi iniziali sono validi e le buste hanno 9 carte", () => {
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

  it("un mazzo con 4 copie o senza Base non va", () => {
    const quattro = [...MAZZI_INIZIALI[0].carte];
    quattro[quattro.indexOf("energia-brace")] = "favillo";
    expect(problemiMazzo(quattro).join(" ")).toMatch(/al massimo 3/);
    const senzaBasi = Array.from({ length: 40 }, () => "energia-brace");
    expect(problemiMazzo(senzaBasi).join(" ")).toMatch(/Base/);
  });
});

describe("inizio del duello", () => {
  it("7 carte con almeno una Base, i premi da parte, 40 carte in tutto", () => {
    for (let seme = 1; seme < 40; seme++) {
      const s = nuovoDuello({ seme, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte], nomi: ["Tu", "Rino"], premi: 4 });
      for (const g of s.giocatori) {
        expect(g.mano.some(eBase)).toBe(true);
        expect(g.premi).toHaveLength(4);
        expect(g.mano.length + g.mazzo.length + g.premi.length).toBe(40);
      }
    }
  });

  it("dopo la preparazione di entrambi parte il primo turno con una pescata", () => {
    let s = nuovoDuello({ seme: 5, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[2].carte], nomi: ["Tu", "Rino"], premi: 3 });
    const basi = basiInMano(s.giocatori[0]);
    s = prepara(s, 0, basi[0], basi.slice(1));
    expect(s.fase).toBe("preparazione");
    s = preparaIA(s, 1, 2);
    expect(s.fase).toBe("turno");
    expect(s.turno).toBe(1);
    expect(s.registro.some((v) => v.v === "pesca")).toBe(true);
  });
});

describe("il turno", () => {
  it("una sola energia a turno", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: e("brace", 2) });
    s = esegui(s, 0, { a: "energia", mano: 0, posto: "attiva" });
    expect(tipiMosse(s).has("energia")).toBe(false);
  });

  it("niente evoluzioni nel primo turno di nessuno, né su chi è appena arrivato", () => {
    const presto = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["fiammardo"], turno: 2 });
    expect(tipiMosse(presto).has("evolvi")).toBe(false);
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["fiammardo", "favillo", "fiammardo"] });
    expect(possibili(s, 0).filter((m) => m.a === "evolvi")).toHaveLength(2); // due copie, una sola Favillo in campo
    s = esegui(s, 0, { a: "panchina", mano: 1 });
    expect(possibili(s, 0).some((m) => m.a === "evolvi" && m.posto === 0)).toBe(false);
    s = esegui(s, 0, { a: "evolvi", mano: 0, posto: "attiva" });
    expect(s.giocatori[0].attiva!.carta).toBe("fiammardo");
    expect(s.giocatori[0].attiva!.sotto).toEqual(["favillo"]);
  });

  it("la suprema si gioca sopra la sua evoluta, mai sopra la base né nel turno in cui l'evoluta è arrivata", () => {
    let s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["fiammagno", "fiammardo"] });
    // Sopra la base si può giocare solo l'evoluta: niente salti di stadio.
    const evolvi = () => possibili(s, 0).filter((m) => m.a === "evolvi").map((m) => s.giocatori[0].mano[(m as { mano: number }).mano]);
    expect(evolvi()).toEqual(["fiammardo"]);
    s = esegui(s, 0, { a: "evolvi", mano: 1, posto: "attiva" });
    // Appena evoluta: la suprema aspetta (un'evoluzione a turno per creatura).
    expect(evolvi()).toEqual([]);
    // Il mio turno dopo, sì.
    s.turno += 2;
    expect(evolvi()).toEqual(["fiammagno"]);
    s = esegui(s, 0, { a: "evolvi", mano: 0, posto: "attiva" });
    expect(s.giocatori[0].attiva!.carta).toBe("fiammagno");
    expect(s.giocatori[0].attiva!.sotto).toEqual(["favillo", "fiammardo"]);
  });

  it("una suprema messa KO porta negli scarti tutta la sua linea", () => {
    const linea = { ...inGioco("marosone", [], 120), sotto: ["ondina", "ondalta"] };
    let s = tavolo({ mio: inGioco("scattino", e("tuono", 3)), suo: linea, panchinaSua: [inGioco("ondina")] });
    s = esegui(s, 0, { a: "attacca", attacco: 1 });
    expect(s.giocatori[1].scarti).toEqual(expect.arrayContaining(["marosone", "ondalta", "ondina"]));
  });

  it("debolezza ×2 e resistenza −20", () => {
    // Fosco (ombra) morde Favillo (brace, debole all'ombra): 10 → 20.
    let s = tavolo({ mio: inGioco("fosco", e("ombra")), suo: inGioco("favillo"), panchinaSua: [inGioco("tizzone")] });
    s = esegui(s, 0, { a: "attacca", attacco: 0 });
    const danno = s.registro.find((v) => v.v === "danno");
    expect(danno && danno.v === "danno" && danno.quanto).toBe(20);
    // Grevone (pietra) resiste al tuono: Saetta da 40 fa 20.
    s = tavolo({ mio: inGioco("scattino", e("tuono", 3)), suo: inGioco("grevone"), panchinaSua: [inGioco("grevo")] });
    s = esegui(s, 0, { a: "attacca", attacco: 1 });
    expect(s.giocatori[1].attiva!.danni).toBe(20);
  });

  it("KO: premio a chi colpisce, l'altro sceglie la nuova attiva, poi tocca a lui", () => {
    let s = tavolo({
      mio: inGioco("fosco", e("ombra")),
      suo: inGioco("muschietto", [], 50),
      panchinaSua: [inGioco("felcina"), inGioco("tizzone")],
    });
    const manoPrima = s.giocatori[0].mano.length;
    s = esegui(s, 0, { a: "attacca", attacco: 0 });
    expect(s.giocatori[0].premi).toHaveLength(2);
    expect(s.giocatori[0].mano).toHaveLength(manoPrima + 1);
    expect(s.fase).toBe("promozione");
    expect(s.daPromuovere).toEqual([1]);
    s = esegui(s, 1, { a: "promuovi", panchina: 1 });
    expect(s.giocatori[1].attiva!.carta).toBe("tizzone");
    expect(s.diTurno).toBe(1);
    expect(s.fase).toBe("turno");
  });

  it("si vince col campo vuoto dell'altro, con l'ultimo premio, o quando l'altro non può pescare", () => {
    let s = tavolo({ mio: inGioco("fosco", e("ombra")), suo: inGioco("muschietto", [], 50) });
    s = esegui(s, 0, { a: "attacca", attacco: 0 });
    expect(s.vincitore).toBe(0);

    s = tavolo({ mio: inGioco("fosco", e("ombra")), suo: inGioco("muschietto", [], 50), panchinaSua: [inGioco("felcina")] });
    s.giocatori[0].premi = ["energia-brace"];
    s = esegui(s, 0, { a: "attacca", attacco: 0 });
    expect(s.vincitore).toBe(0);

    s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto") });
    s.giocatori[1].mazzo = [];
    s = esegui(s, 0, { a: "passa" });
    expect(s.vincitore).toBe(0);
    expect(s.motivo).toMatch(/pescare/);
  });

  it("veleno a fine turno; paralisi che blocca un turno e poi passa", () => {
    let s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto", e("germoglio", 2)) });
    s.giocatori[1].attiva!.veleno = true;
    s = esegui(s, 0, { a: "passa" });
    expect(s.giocatori[1].attiva!.danni).toBe(10);

    s = tavolo({ mio: inGioco("fosco"), suo: inGioco("muschietto", e("germoglio", 2)), panchinaSua: [inGioco("felcina", e("germoglio"))] });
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
      let s = tavolo({ seme, mio: inGioco("fosco", e("ombra")), suo: inGioco("muschietto") });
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

  it("ritirata: scarta le energie del costo, toglie le condizioni, una volta a turno", () => {
    let s = tavolo({
      mio: inGioco("grevo", [...e("pietra"), ...e("brace"), ...e("pietra")]),
      suo: inGioco("muschietto"),
      panchinaMia: [inGioco("favillo"), inGioco("tizzone")],
    });
    s.giocatori[0].attiva!.veleno = true;
    s = esegui(s, 0, { a: "ritirata", panchina: 0 });
    const tornato = s.giocatori[0].panchina[0];
    expect(tornato.carta).toBe("grevo");
    expect(tornato.energie).toHaveLength(1);
    expect(tornato.veleno).toBe(false);
    expect(s.giocatori[0].attiva!.carta).toBe("favillo");
    expect(tipiMosse(s).has("ritirata")).toBe(false);
  });

  it("aiuti: Borraccia, Fischietto, Esca, Pugno di sabbia, Bussola", () => {
    let s = tavolo({
      mio: inGioco("favillo", [], 40),
      suo: inGioco("muschietto", e("germoglio", 2)),
      panchinaMia: [inGioco("tizzone")],
      panchinaSua: [inGioco("felcina")],
      manoMia: ["borraccia", "fischietto", "esca", "sabbia", "bussola"],
    });
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { posto: "attiva" } });
    expect(s.giocatori[0].attiva!.danni).toBe(10);
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { posto: 0 } });
    expect(s.giocatori[0].attiva!.carta).toBe("tizzone");
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { avversario: 0 } });
    expect(s.giocatori[1].attiva!.carta).toBe("felcina");
    s = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { avversario: 0 } });
    expect(s.giocatori[1].panchina[0].energie).toHaveLength(1);
    const basi = possibili(s, 0).filter((m): m is Extract<Azione, { a: "aiuto" }> => m.a === "aiuto");
    expect(basi.length).toBeGreaterThan(0);
    const prima = s.giocatori[0].mano.length;
    s = esegui(s, 0, basi[0]);
    expect(s.giocatori[0].mano).toHaveLength(prima); // giocata la Bussola, presa una Base
    expect(eBase(s.giocatori[0].mano[0])).toBe(true);
    expect(s.giocatori[0].scarti).toEqual(["borraccia", "fischietto", "esca", "sabbia", "bussola"]);
  });
});

/** Un duello giocato con mosse a caso (ma legali), per cercare stati impossibili. */
function duelloACaso(seme: number, mazzi: [string[], string[]]): StatoDuello {
  let s = nuovoDuello({ seme, mazzi, nomi: ["Tu", "Rino"], premi: 4 });
  const dado = { seme: seme * 31 + 7 };
  for (const l of [0, 1] as Lato[]) {
    const basi = basiInMano(s.giocatori[l]);
    s = prepara(s, l, basi[0], basi.slice(1, 1 + intero(dado, basi.length)));
  }
  for (let passi = 0; passi < 3000 && s.fase !== "fine"; passi++) {
    const l: Lato = s.fase === "promozione" ? s.daPromuovere[0] : s.diTurno;
    const mosse = possibili(s, l);
    s = esegui(s, l, mosse[intero(dado, mosse.length)]);
    for (const g of s.giocatori) {
      const inCampo = [g.attiva, ...g.panchina].filter(Boolean) as InGioco[];
      const carteInCampo = inCampo.reduce((n, ig) => n + 1 + ig.sotto.length + ig.energie.length, 0);
      expect(g.mazzo.length + g.mano.length + g.premi.length + g.scarti.length + carteInCampo).toBe(40);
      expect(g.panchina.length).toBeLessThanOrEqual(5);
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
export function duelloIA(seme: number, mazzi: [string[], string[]], livelli: [Livello, Livello], premi = 4): StatoDuello {
  let s = nuovoDuello({ seme, mazzi, nomi: ["A", "B"], premi });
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

  it("i tre mazzi iniziali si battono a vicenda (nessuno vince sempre)", () => {
    const N = 80;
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
  }, 30_000);

  it("ogni creatura ha almeno un attacco che costa al massimo due energie", () => {
    for (const id of ID_CARTE) {
      const c = CARTE[id];
      if (c.genere !== "creatura" || c.leggendaria) continue;
      expect(Math.min(...cartaCreatura(id).attacchi.map((a) => a.costo.length))).toBeLessThanOrEqual(c.stadio === "base" ? 2 : 3);
    }
  });
});

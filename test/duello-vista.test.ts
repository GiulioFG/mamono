import { describe, expect, it } from "vitest";
import { AVVERSARI, avversario } from "../src/avventura/avversari.ts";
import { forma } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { mossaIA, preparaIA, type Livello } from "../src/duello/ia.ts";
import {
  chiTocca,
  esegui,
  nuovoDuello,
  possibili,
  stessaAzione,
  type Azione,
  type InGioco,
  type Lato,
  type StatoDuello,
  type Voce,
} from "../src/duello/regole.ts";
import { casuale, type ConSeme } from "../src/motore/casuale.ts";
import {
  applicaVoce,
  durataVoce,
  motivoBloccata,
  opzioneRitirata,
  opzioniAttacco,
  primaDelleVoci,
  rilasciMano,
  rilasciPanchina,
  scelteMano,
  scelteSuCreatura,
  suonoDi,
} from "../src/schermi/duello-vista.ts";

/**
 * Quello che si vede sul tavolo di un lato. `soloQuante`: le carte in mano e nel mazzo si contano
 * soltanto. `conMana`: il mana da spendere si confronta solo a turno in corso, perché a fine turno
 * le regole lo azzerano senza una voce (si perde e basta) e lo schermo lo azzera alla voce «turno»
 * dopo: in mezzo, in una promozione o a duello finito, i due possono differire senza che si veda.
 */
function firma(s: StatoDuello, soloQuante: [boolean, boolean], conMana: boolean) {
  const creatura = (ig: InGioco | null) =>
    ig && { id: ig.id, carta: ig.carta, danni: ig.danni, veleno: ig.veleno, stato: ig.stato };
  return {
    turno: s.turno,
    lati: s.giocatori.map((g, l) => ({
      mano: soloQuante[l] ? g.mano.length : [...g.mano].sort(),
      mazzo: soloQuante[l] ? g.mazzo.length : [...g.mazzo].sort(),
      mana: conMana ? g.mana : null,
      manaMassimo: g.manaMassimo,
      menoMana: g.menoMana,
      premi: [...g.premi],
      premiPresi: g.premiPresi,
      scarti: [...g.scarti].sort(),
      attiva: creatura(g.attiva),
      panchina: g.panchina.map(creatura),
    })),
  };
}

/** Le voci di una mossa e se, in quella mossa, un lato ha rimescolato la mano nel mazzo. */
function rimescolati(voci: Voce[]): [boolean, boolean] {
  const r: [boolean, boolean] = [false, false];
  for (const v of voci) if (v.v === "aiuto" && v.carta === "vento-nuovo" && v.lato !== null) r[v.lato] = true;
  return r;
}

/**
 * Un duello fra due mazzi di avversari (pieni di aiuti), metà mosse dall'avversario guidato dal
 * gioco e metà a caso: così passano anche le mosse strane (ritirate inutili, aiuti sprecati).
 * Chiama `controlla` prima di ogni mossa.
 */
function giocaDuello(seme: number, mazzi: [string[], string[]], controlla: (s: StatoDuello, lato: Lato) => void, dopo: (s0: StatoDuello, s1: StatoDuello, m: { lato: Lato; az: Azione }) => void): StatoDuello {
  const dado: ConSeme = { seme: seme * 7919 };
  let s = nuovoDuello({ seme, mazzi, nomi: ["Tu", "Rino"] });
  s = preparaIA(s, 0, 2);
  s = preparaIA(s, 1, 2);
  for (let passi = 0; passi < 900 && s.fase !== "fine"; passi++) {
    const lato: Lato = chiTocca(s);
    controlla(s, lato);
    const mosse = possibili(s, lato);
    const livello = ((seme % 3) + 1) as Livello;
    const az = casuale(dado) < 0.5 ? mossaIA(s, lato, livello) : mosse[Math.floor(casuale(dado) * mosse.length)];
    const s1 = esegui(s, lato, az);
    dopo(s, s1, { lato, az });
    s = s1;
  }
  return s;
}

const COPPIE: Array<[string, string]> = [
  ["nico-faro", "gaspare"],
  ["selene", "aurelio"],
  ["ardesio", "marina"],
  ["corvina", "folco"],
  ["silvano", "nives"],
  ["remo", "brunilde"],
];

/** Un tavolo al turno 3, tocca a te: Favillo contro Muschietto, mano e mana li decide il test. */
function tavoloVista(): StatoDuello {
  const mazzo = MAZZI_INIZIALI[0].carte;
  const s = nuovoDuello({ seme: 3, mazzi: [mazzo, mazzo], nomi: ["Tu", "Rino"] });
  s.fase = "turno";
  s.turno = 3;
  s.diTurno = 0;
  s.giocatori[0].attiva = { id: 1, carta: "favillo", danni: 0, veleno: false, stato: null, entrataAlTurno: 0 };
  s.giocatori[1].attiva = { id: 2, carta: "muschietto", danni: 0, veleno: false, stato: null, entrataAlTurno: 0 };
  return s;
}

describe("la vista del tavolo segue le voci del registro", () => {
  it("dopo ogni mossa, applicare le voci nuove allo stato di prima dà quello che si vede nello stato vero", () => {
    let mosse = 0;
    for (let seme = 1; seme <= 120; seme++) {
      const [x, y] = COPPIE[seme % COPPIE.length];
      giocaDuello(
        seme,
        [avversario(x).mazzo, avversario(y).mazzo],
        () => {},
        (s0, s1, m) => {
          const voci = s1.registro.slice(s0.registro.length);
          const vista = structuredClone(s0);
          for (const v of voci) applicaVoce(vista, v, m);
          const q = rimescolati(voci);
          const conMana = s1.fase === "turno";
          expect(firma(vista, q, conMana), `seme ${seme}, mossa ${JSON.stringify(m)}, voci ${voci.map((v) => v.v).join(",")}`).toEqual(firma(s1, q, conMana));
          mosse++;
        },
      );
    }
    expect(mosse).toBeGreaterThan(3000);
    // 120 duelli interi: da solo ci mette 3-4 secondi, ma con la suite in parallelo (o altri test
    // che girano sulla stessa macchina) passava i 5 secondi di default e falliva senza un errore vero.
  }, 20_000);

  it("dopo la preparazione: tolti il primo turno, il primo mana e la prima pescata, le voci li rifanno uguali", () => {
    for (let seme = 1; seme <= 40; seme++) {
      const mazzo = MAZZI_INIZIALI[seme % 3].carte;
      let s = nuovoDuello({ seme, mazzi: [mazzo, AVVERSARI[seme % AVVERSARI.length].mazzo], nomi: ["Tu", "Rino"] });
      s = preparaIA(s, 0, 1);
      const prima = s.registro.length;
      s = preparaIA(s, 1, 2);
      const voci = s.registro.slice(prima);
      expect(voci.map((v) => v.v)).toEqual(["messaggio", "turno", "mana", "pesca"]);
      const vista = primaDelleVoci(s, voci);
      expect(vista.turno).toBe(0);
      expect(vista.giocatori.map((g) => g.mana)).toEqual([0, 0]);
      for (const v of voci) applicaVoce(vista, v, null);
      expect(firma(vista, [false, false], true)).toEqual(firma(s, [false, false], true));
    }
  });
});

describe("i menu delle carte", () => {
  it("mano, attacchi, ritirata e «passa» coprono esattamente le mosse legali, senza inventarne", () => {
    let controllati = 0;
    for (let seme = 1; seme <= 60; seme++) {
      const [x, y] = COPPIE[seme % COPPIE.length];
      giocaDuello(
        seme,
        [avversario(x).mazzo, avversario(y).mazzo],
        (s, lato) => {
          if (s.fase !== "turno") return;
          const legali = possibili(s, lato);
          const dalMenu: Azione[] = [{ a: "passa" }];
          s.giocatori[lato].mano.forEach((_, i) => {
            const scelte = scelteMano(s, lato, i);
            const bloccata = motivoBloccata(s, lato, i);
            expect(bloccata === null).toBe(legali.some((m) => "mano" in m && m.mano === i));
            for (const c of scelte) {
              if (c.azione) dalMenu.push(c.azione);
              for (const b of c.bersagli ?? []) dalMenu.push(b.azione);
              if (!c.azione && !c.bersagli) expect(c.spenta).toBe(true);
              if (c.bersagli) expect(c.bersagli.length).toBeGreaterThan(1);
            }
          });
          for (const o of opzioniAttacco(s, lato)) {
            if (o.azione) dalMenu.push(o.azione);
            else if (o.bersagli) for (const b of o.bersagli) dalMenu.push(b.azione);
            else expect(o.motivo).toBeTruthy();
          }
          const r = opzioneRitirata(s, lato);
          if (r) {
            for (const m of r.mosse) dalMenu.push(m.azione);
            if (!r.mosse.length) expect(r.motivo).toBeTruthy();
          }
          // Toccare una creatura propone solo mosse legali; le evoluzioni si trovano solo lì (gli aiuti
          // su di lei sono gli stessi del menu della mano, e non si contano due volte).
          const g = s.giocatori[lato];
          for (const posto of [...(g.attiva ? (["attiva"] as const) : []), ...g.panchina.map((_, i) => i)]) {
            for (const c of scelteSuCreatura(s, lato, posto)) {
              expect(legali.some((m) => stessaAzione(m, c.azione!))).toBe(true);
              if (c.azione?.a === "evolvi") dalMenu.push(c.azione);
            }
          }
          expect(dalMenu).toHaveLength(legali.length);
          for (const m of legali) expect(dalMenu.some((d) => stessaAzione(d, m)), JSON.stringify(m)).toBe(true);
          controllati++;
        },
        () => {},
      );
    }
    expect(controllati).toBeGreaterThan(1000);
  });

  it("dice perché una carta non si gioca: il mana, la cura già fatta, la panchina vuota, il turno", () => {
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.mano = ["tizzone", "borraccia", "fischietto", "vorago"];
    g.mana = 1;
    expect(motivoBloccata(s, 0, 0)).toBe("Costa 2 mana: ne hai 1.");
    expect(motivoBloccata(s, 0, 1)).toBe("Nessuna tua creatura ha danni da togliere.");
    expect(motivoBloccata(s, 0, 2)).toBe("Non hai creature in panchina.");
    expect(motivoBloccata(s, 0, 3)).toBe("Costa 6 mana: ne hai 1.");
    g.attiva!.danni = 20;
    s.curaFatta = true;
    expect(motivoBloccata(s, 0, 1)).toBe("Una cura sola per turno: l'hai già fatta.");
    g.mana = 2;
    expect(motivoBloccata(s, 0, 0)).toBeNull();
    // Dalla mano una creatura si evoca e basta: evolvere non è una carta.
    expect(scelteMano(s, 0, 0).map((c) => [c.testo, c.nota])).toEqual([["Evoca in panchina", "2 mana"]]);
    s.diTurno = 1;
    expect(motivoBloccata(s, 0, 0)).toMatch(/turno/);
  });

  it("si evolve dal menu della creatura: una voce per forma, col costo, la via, i PV e l'attacco", () => {
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.mana = 1;
    expect(scelteSuCreatura(s, 0, "attiva")).toEqual([]);
    g.mana = 2;
    const nota = (id: string, costo: number, via: string) => `${costo} mana · ${via} · PV ${forma(id).pv} · ${forma(id).attacco.nome}`;
    expect(scelteSuCreatura(s, 0, "attiva").map((c) => [c.testo, c.nota, c.azione])).toEqual([
      ["Evolvi in fiammardo", nota("fiammardo", 2, "Aggro 1"), { a: "evolvi", posto: "attiva", forma: "fiammardo" }],
      ["Evolvi in favillo-control-1", nota("favillo-control-1", 2, "Control 1"), { a: "evolvi", posto: "attiva", forma: "favillo-control-1" }],
      ["Evolvi in favillo-utility-1", nota("favillo-utility-1", 2, "Utility 1"), { a: "evolvi", posto: "attiva", forma: "favillo-utility-1" }],
    ]);
    // Con 6 mana anche il salto alla fase 2.
    g.mana = 6;
    expect(scelteSuCreatura(s, 0, "attiva").map((c) => c.testo)).toEqual([
      "Evolvi in fiammardo",
      "Evolvi in fiammagno",
      "Evolvi in favillo-control-1",
      "Evolvi in favillo-control-2",
      "Evolvi in favillo-utility-1",
      "Evolvi in favillo-utility-2",
    ]);
    expect(scelteSuCreatura(s, 0, "attiva")[1].nota).toBe(nota("fiammagno", 6, "Aggro 2"));
  });

  it("l'attacco dice quanto farà e quanto mana manca; se chiede un bersaglio, li elenca", () => {
    const s = tavoloVista();
    s.giocatori[0].mana = 0;
    const [graffio] = opzioniAttacco(s, 0);
    expect(opzioniAttacco(s, 0)).toHaveLength(1);
    // Graffio rovente: 20, sul germoglio di Muschietto (debole alla brace) 40.
    expect(graffio.azione).toBeUndefined();
    expect(graffio.effetto).toBe("debolezza");
    expect(graffio.previsto).toBe(40);
    expect(graffio.manca).toBe(1);
    expect(graffio.motivo).toBe("Costa 1 mana: ne hai 0.");
    s.giocatori[0].mana = 1;
    expect(opzioniAttacco(s, 0)[0].azione).toEqual({ a: "attacca" });
    s.turno = 1;
    expect(opzioniAttacco(s, 0)[0].motivo).toBe("Chi comincia non attacca nel suo primo turno.");
    // Le Scintille di Cenerino colpiscono anche la panchina: si sceglie chi.
    s.turno = 3;
    s.giocatori[0].attiva!.carta = "cenerino";
    s.giocatori[1].panchina = [
      { id: 5, carta: "felcina", danni: 0, veleno: false, stato: null, entrataAlTurno: 0 },
      { id: 6, carta: "fosco", danni: 0, veleno: false, stato: null, entrataAlTurno: 0 },
    ];
    const [scintille] = opzioniAttacco(s, 0);
    expect(scintille.azione).toBeUndefined();
    expect(scintille.bersagli!.map((b) => b.azione)).toEqual([
      { a: "attacca", bersaglio: 0 },
      { a: "attacca", bersaglio: 1 },
    ]);
  });
});

describe("il trascinamento", () => {
  it("ogni mossa con una carta della mano ha un posto dove lasciarla, e ogni posto fa una mossa legale", () => {
    let controllati = 0;
    for (let seme = 1; seme <= 50; seme++) {
      const [x, y] = COPPIE[seme % COPPIE.length];
      giocaDuello(
        seme,
        [avversario(x).mazzo, avversario(y).mazzo],
        (s, lato) => {
          const legali = possibili(s, lato);
          const g = s.giocatori[lato];
          const dalTrascinamento: Azione[] = [];
          g.mano.forEach((_, i) => {
            const rilasci = rilasciMano(s, lato, i);
            // Si trascina esattamente quello che si può giocare (il resto dice perché no).
            expect(rilasci.length > 0, `carta ${g.mano[i]}`).toBe(motivoBloccata(s, lato, i) === null);
            const approdi = new Set<string>();
            for (const r of rilasci) {
              // Due mosse diverse non stanno nello stesso posto: lasciarla lì non deve essere ambiguo.
              const chiave = JSON.stringify(r.approdo);
              expect(approdi.has(chiave), `${g.mano[i]} → ${chiave}`).toBe(false);
              approdi.add(chiave);
              if (r.azione) dalTrascinamento.push(r.azione);
              for (const b of r.bersagli ?? []) dalTrascinamento.push(b.azione);
              expect(Boolean(r.azione) !== Boolean(r.bersagli)).toBe(true);
              if (r.approdo.su === "creatura") {
                const sul = s.giocatori[r.approdo.lato];
                expect(r.approdo.posto === "attiva" ? sul.attiva : sul.panchina[r.approdo.posto]).toBeTruthy();
              }
            }
          });
          g.panchina.forEach((_, i) => {
            for (const r of rilasciPanchina(s, lato, i)) {
              expect(r.approdo).toEqual({ su: "attiva" });
              dalTrascinamento.push(r.azione!);
            }
          });
          // Tutte le mosse con una carta della mano, le ritirate e le promozioni: né una di più né una di meno.
          // (Lo scarto per la Nebbia si sceglie dal suo foglio, non trascinando: non conta.)
          const attese = legali.filter((m) => ("mano" in m && m.a !== "scarta") || m.a === "ritirata" || m.a === "promuovi");
          expect(dalTrascinamento).toHaveLength(attese.length);
          for (const m of attese) expect(dalTrascinamento.some((d) => stessaAzione(d, m)), JSON.stringify(m)).toBe(true);
          controllati++;
        },
        () => {},
      );
    }
    expect(controllati).toBeGreaterThan(1000);
  });

  it("una creatura va solo in panchina (evolvere non si trascina), e il testo dice quanto costa; la ritirata pure", () => {
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.panchina = [{ id: 3, carta: "muschietto", danni: 0, veleno: false, stato: null, entrataAlTurno: 0 }];
    g.mano = ["tizzone"];
    g.mana = 6;
    expect(rilasciMano(s, 0, 0)).toEqual([{ approdo: { su: "panchina" }, azione: { a: "panchina", mano: 0 }, testo: "tizzone va in panchina · 2 mana" }]);
    expect(rilasciPanchina(s, 0, 0)).toEqual([{ approdo: { su: "attiva" }, azione: { a: "ritirata", panchina: 0 }, testo: "Ritirata: entra muschietto · 1 mana" }]);
  });
});

describe("suoni e tempi", () => {
  it("ogni voce ha il suo suono, il colpo sul punto debole è più forte, la guarigione è muta", () => {
    const v = (x: Partial<Voce> & Pick<Voce, "v">) => ({ lato: 0, testo: "", ...x }) as Voce;
    expect(suonoDi(v({ v: "pesca", quante: 1 }))).toBe("pesca");
    expect(suonoDi(v({ v: "in-campo", carta: "favillo", posto: 0 }))).toBe("carta");
    expect(suonoDi(v({ v: "mana", mana: 2, meno: 0 }))).toBe("energia");
    expect(suonoDi(v({ v: "evolve", carta: "fiammardo", posto: "attiva", costo: 2 }))).toBe("evoluzione");
    expect(suonoDi(v({ v: "regressione", carta: "favillo", posto: "attiva", danni: 0 }))).toBe("evoluzione");
    expect(suonoDi(v({ v: "scarta", carta: "taccuino" }))).toBe("carta");
    expect(suonoDi(v({ v: "tramonto", bonus: 30 }))).toBeNull();
    expect(suonoDi(v({ v: "attacco", carta: "favillo", attacco: "Graffio rovente", costo: 1 }))).toBe("attacco");
    expect(suonoDi(v({ v: "danno", posto: "attiva", quanto: 20, effetto: null }))).toBe("colpo");
    expect(suonoDi(v({ v: "danno", posto: "attiva", quanto: 40, effetto: "debolezza" }))).toBe("colpo-forte");
    expect(suonoDi(v({ v: "ko", carta: "favillo", posto: "attiva" }))).toBe("ko");
    expect(suonoDi(v({ v: "moneta", testa: true }))).toBe("moneta");
    expect(suonoDi(v({ v: "premio", restano: 2 }))).toBe("premio");
    expect(suonoDi(v({ v: "condizione", condizione: "avvelenato" }))).toBe("condizione");
    expect(suonoDi(v({ v: "condizione", condizione: "guarita" }))).toBeNull();
    expect(suonoDi(v({ v: "cura", posto: "attiva", quanto: 30 }))).toBe("cura");
    expect(suonoDi(v({ v: "turno", turno: 2 }))).toBeNull();
    const ko = v({ v: "ko", carta: "favillo", posto: "attiva" });
    expect(durataVoce(ko, true)).toBe(durataVoce(ko, false));
    const mana = v({ v: "mana", mana: 3, meno: 0 });
    expect(durataVoce(mana, true)).toBeLessThan(durataVoce(mana, false));
    // La penalità si legge anche quando è tua: non va svelta.
    const penalita = v({ v: "mana", mana: 1, meno: 1, penalita: true });
    expect(durataVoce(penalita, true)).toBe(durataVoce(penalita, false));
    // La Rete con una penalità già in sospeso porta `meno` > 0, ma non annuncia niente: va svelta.
    const rete = v({ v: "mana", mana: 5, meno: 1 });
    expect(durataVoce(rete, true)).toBeLessThan(durataVoce(rete, false));
  });
});

import { describe, expect, it } from "vitest";
import { AVVERSARI, avversario } from "../src/avventura/avversari.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { mossaIA, preparaIA, type Livello } from "../src/duello/ia.ts";
import {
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
    ig && { id: ig.id, carta: ig.carta, sotto: ig.sotto, danni: ig.danni, veleno: ig.veleno, stato: ig.stato, protetta: ig.protettaFinoAlTurno ?? null };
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
    const lato: Lato = s.fase === "promozione" ? (s.daPromuovere[0] as Lato) : s.diTurno;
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
  s.giocatori[0].attiva = { id: 1, carta: "favillo", sotto: [], danni: 0, veleno: false, stato: null, entrataAlTurno: 0 };
  s.giocatori[1].attiva = { id: 2, carta: "muschietto", sotto: [], danni: 0, veleno: false, stato: null, entrataAlTurno: 0 };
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
            else expect(o.motivo).toBeTruthy();
          }
          const r = opzioneRitirata(s, lato);
          if (r) {
            for (const m of r.mosse) dalMenu.push(m.azione);
            if (!r.mosse.length) expect(r.motivo).toBeTruthy();
          }
          expect(dalMenu).toHaveLength(legali.length);
          for (const m of legali) expect(dalMenu.some((d) => stessaAzione(d, m)), JSON.stringify(m)).toBe(true);
          // Toccare una creatura propone solo mosse legali.
          const g = s.giocatori[lato];
          for (const posto of [...(g.attiva ? (["attiva"] as const) : []), ...g.panchina.map((_, i) => i)]) {
            for (const c of scelteSuCreatura(s, lato, posto)) expect(legali.some((m) => stessaAzione(m, c.azione!))).toBe(true);
          }
          controllati++;
        },
        () => {},
      );
    }
    expect(controllati).toBeGreaterThan(1000);
  });

  it("dice perché una carta non si gioca, col prezzo scontato se la sua linea è in campo", () => {
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.mano = ["fiammardo", "grevone", "borraccia", "fischietto"];
    g.mana = 1;
    // Nei test asset/nomi.txt non si legge: le carte si chiamano col loro id.
    expect(motivoBloccata(s, 0, 0)).toBe("Su favillo costa 2 mana: ne hai 1.");
    expect(motivoBloccata(s, 0, 1)).toBe("Costa 4 mana: ne hai 1.");
    expect(motivoBloccata(s, 0, 2)).toBe("Nessuna tua creatura ha danni da togliere.");
    expect(motivoBloccata(s, 0, 3)).toBe("Non hai creature in panchina.");
    g.mana = 2;
    expect(motivoBloccata(s, 0, 0)).toBeNull();
    expect(scelteMano(s, 0, 0).map((c) => c.testo)).toEqual(["Evolvi favillo (attiva)"]);
    g.mana = 3;
    expect(scelteMano(s, 0, 0).map((c) => [c.testo, c.nota])).toEqual([
      ["Evoca in panchina", "3 mana"],
      ["Evolvi favillo (attiva)", "2 mana · PV 50/50"],
    ]);
    s.diTurno = 1;
    expect(motivoBloccata(s, 0, 0)).toMatch(/turno/);
  });

  it("l'attacco dice quanto farà e quanto mana manca", () => {
    const s = tavoloVista();
    s.giocatori[0].mana = 0;
    const [graffio, vampata] = opzioniAttacco(s, 0);
    expect(graffio.azione).toEqual({ a: "attacca", attacco: 0 });
    expect(graffio.effetto).toBe("debolezza");
    expect(graffio.previsto).toBe(20);
    expect(vampata.azione).toBeUndefined();
    expect(vampata.manca).toBe(1);
    expect(vampata.motivo).toBe("Costa 1 mana: ne hai 0.");
    s.turno = 1;
    expect(opzioniAttacco(s, 0)[0].motivo).toBe("Chi comincia non attacca nel suo primo turno.");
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
          const attese = legali.filter((m) => "mano" in m || m.a === "ritirata" || m.a === "promuovi");
          expect(dalTrascinamento).toHaveLength(attese.length);
          for (const m of attese) expect(dalTrascinamento.some((d) => stessaAzione(d, m)), JSON.stringify(m)).toBe(true);
          controllati++;
        },
        () => {},
      );
    }
    expect(controllati).toBeGreaterThan(1000);
  });

  it("una creatura va in panchina o sopra la sua linea, e il testo dice quanto costa; la ritirata pure", () => {
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.panchina = [{ id: 3, carta: "muschietto", sotto: [], danni: 0, veleno: false, stato: null, entrataAlTurno: 0 }];
    g.mano = ["fiammardo", "tizzone"];
    g.mana = 3;
    expect(rilasciMano(s, 0, 0)).toEqual([
      { approdo: { su: "panchina" }, azione: { a: "panchina", mano: 0 }, testo: "fiammardo va in panchina · 3 mana" },
      { approdo: { su: "creatura", lato: 0, posto: "attiva" }, azione: { a: "evolvi", mano: 0, posto: "attiva" }, testo: "favillo (attiva) si evolve in fiammardo · 2 mana" },
    ]);
    expect(rilasciMano(s, 0, 1)).toEqual([{ approdo: { su: "panchina" }, azione: { a: "panchina", mano: 1 }, testo: "tizzone va in panchina · 2 mana" }]);
    expect(rilasciPanchina(s, 0, 0)).toEqual([{ approdo: { su: "attiva" }, azione: { a: "ritirata", panchina: 0 }, testo: "Ritirata: entra muschietto · 1 mana" }]);
  });
});

describe("suoni e tempi", () => {
  it("ogni voce ha il suo suono, il colpo sul punto debole è più forte, la guarigione è muta", () => {
    const v = (x: Partial<Voce> & Pick<Voce, "v">) => ({ lato: 0, testo: "", ...x }) as Voce;
    expect(suonoDi(v({ v: "pesca", quante: 1 }))).toBe("pesca");
    expect(suonoDi(v({ v: "in-campo", carta: "favillo", posto: 0 }))).toBe("carta");
    expect(suonoDi(v({ v: "mana", mana: 2, meno: 0 }))).toBe("energia");
    expect(suonoDi(v({ v: "evolve", carta: "fiammardo", posto: "attiva" }))).toBe("evoluzione");
    expect(suonoDi(v({ v: "attacco", carta: "favillo", attacco: "Vampata" }))).toBe("attacco");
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

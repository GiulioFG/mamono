import { describe, expect, it } from "vitest";
import { AVVERSARI, PALESTRE, avversario } from "../src/avventura/avversari.ts";
import { nomeAbilita, nomeTipo } from "../src/carte/carte.ts";
import { evoluzioniDi, forma } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { mossaIA, preparaIA, type Livello } from "../src/duello/ia.ts";
import {
  calcolaColpo,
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
  COLPO_MINIMO,
  COSTO_RISVEGLIO,
  DANNO_VELENO,
  FOCOLARE,
  RISVEGLIO,
  RISVEGLIO_DAL_TURNO,
  RIDUZIONE_SCUDO,
  ROCCIA_MADRE,
  TRAMONTO_DAL_GIRO,
  TRAMONTO_PER_GIRO,
} from "../src/carte/numeri.ts";
import type { Abilita } from "../src/carte/modello.ts";
import { htmlSegnoVia } from "../src/schermi/carta-vista.ts";
import {
  DURATA_ABILITA,
  abilitaDellaVoce,
  abilitaNelColpo,
  applicaVoce,
  debolezzaResistenza,
  durataVoce,
  formeRaggiungibili,
  indicatoreGiro,
  motivoBloccata,
  notaRisveglio,
  opzioneEvolvi,
  opzioneRitirata,
  opzioniAttacco,
  passoDelColpo,
  perCheNonEvolve,
  portatori,
  primaDelleVoci,
  rilasciMano,
  rilasciPanchina,
  scelteMano,
  scelteSuCreatura,
  scrittaTramonto,
  spiegaCondizione,
  suonoDi,
  tipoArena,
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

  it("dopo la preparazione: tolti il primo turno, il primo mana e le prime pescate, le voci li rifanno uguali", () => {
    // Le carte coperte si girano con la voce «scoperta», che è di tutti e due (lato null): lo
    // schermo la lascia passare, e il campo è già quello girato. Poi chi gioca per secondo pesca
    // la sua carta in più, e prima di lui chi comincia le sue, se l'altro ha rimescolato la mano.
    for (let seme = 1; seme <= 40; seme++) {
      const mazzo = MAZZI_INIZIALI[seme % 3].carte;
      let s = nuovoDuello({ seme, mazzi: [mazzo, AVVERSARI[seme % AVVERSARI.length].mazzo], nomi: ["Tu", "Rino"] });
      const alPrimo = s.giocatori[s.primo].allaScoperta ? ["pesca"] : [];
      s = preparaIA(s, 0, 1);
      const prima = s.registro.length;
      s = preparaIA(s, 1, 2);
      const voci = s.registro.slice(prima);
      expect(voci.map((v) => v.v)).toEqual(["scoperta", ...alPrimo, "pesca", "messaggio", "turno", "mana", "pesca"]);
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
          // Toccare una creatura propone solo mosse legali (gli aiuti su di lei sono gli stessi del
          // menu della mano, e non si contano due volte); le evoluzioni stanno nel foglio «Evolvi», e
          // lì una forma senza mossa è spenta col suo motivo.
          const g = s.giocatori[lato];
          for (const posto of [...(g.attiva ? (["attiva"] as const) : []), ...g.panchina.map((_, i) => i)]) {
            for (const c of scelteSuCreatura(s, lato, posto)) expect(legali.some((m) => stessaAzione(m, c.azione!))).toBe(true);
            for (const f of opzioneEvolvi(s, lato, posto)?.forme ?? []) {
              if (f.azione) dalMenu.push(f.azione);
              else expect(f.motivo).toBeTruthy();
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
    // 60 duelli interi, un terzo col livello 3: da solo ci mette circa 2,5 secondi (1,8-2,0 prima
    // della revisione del passo B), ma nella suite intera arriva a 4-4,3, l'83-86% dei 5 secondi di
    // default, e con altri test sulla stessa macchina li passava, fallendo senza un errore vero.
  }, 20_000);

  it("dice perché una carta non si gioca: il mana, la cura già fatta, la panchina vuota, il turno", () => {
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.mano = ["tizzone", "borraccia", "fischietto", "vorago"];
    g.mana = 1;
    expect(motivoBloccata(s, 0, 0)).toBe("Costa 3 mana: ne hai 1.");
    expect(motivoBloccata(s, 0, 1)).toBe("Nessuna tua creatura ha danni da togliere.");
    expect(motivoBloccata(s, 0, 2)).toBe("Non hai creature in panchina.");
    expect(motivoBloccata(s, 0, 3)).toBe("Costa 6 mana: ne hai 1.");
    g.attiva!.danni = 20;
    s.curaFatta = true;
    expect(motivoBloccata(s, 0, 1)).toBe("Una cura sola per turno: l'hai già fatta.");
    g.mana = 3;
    expect(motivoBloccata(s, 0, 0)).toBeNull();
    // Dalla mano una creatura si evoca e basta: evolvere non è una carta.
    expect(scelteMano(s, 0, 0).map((c) => [c.testo, c.nota])).toEqual([["Evoca in panchina", "3 mana"]]);
    s.diTurno = 1;
    expect(motivoBloccata(s, 0, 0)).toMatch(/turno/);
  });

  it("dice perché il Tamburo non si suona: il mana, o l'attiva che dorme", () => {
    // Revisione della fase 1: prima con l'attiva addormentata il motivo era «Non hai una creatura
    // attiva.». Il caso «pagato il Tamburo non resta il mana dell'attacco» se n'è andato con gli
    // attacchi gratis.
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.mano = ["tamburo"];
    g.attiva = { ...g.attiva!, carta: "fiammagno" };
    g.mana = 1;
    expect(motivoBloccata(s, 0, 0)).toBe("Costa 2 mana: ne hai 1.");
    g.mana = 2;
    expect(motivoBloccata(s, 0, 0)).toBeNull();
    g.attiva.stato = "addormentato";
    expect(motivoBloccata(s, 0, 0)).toBe("La tua creatura attiva dorme: in questo turno non attacca.");
  });

  it("il foglio «Evolvi» di una base: le tre fasi 1 da 2 mana, spente col motivo finché il mana non basta", () => {
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.mana = 1;
    g.manaMassimo = 3;
    const poco = opzioneEvolvi(s, 0, "attiva")!;
    expect(poco.forme.map((f) => [f.forma, f.costo, f.azione, f.motivo])).toEqual([
      ["fiammardo", 2, undefined, "Costa 2 mana: ne hai 1."],
      ["favillo-control-1", 2, undefined, "Costa 2 mana: ne hai 1."],
      ["favillo-utility-1", 2, undefined, "Costa 2 mana: ne hai 1."],
    ]);
    expect(poco.si).toBe(false);
    expect(poco.nota).toBe("Aggro, Control o Utility · 2 mana · Costa 2 mana: ne hai 1.");
    // Le evoluzioni non stanno più nel menu della creatura: lì c'è solo la voce che apre il foglio.
    expect(scelteSuCreatura(s, 0, "attiva")).toEqual([]);
    g.mana = 2;
    const si = opzioneEvolvi(s, 0, "attiva")!;
    expect(si.forme.map((f) => f.azione)).toEqual([
      { a: "evolvi", posto: "attiva", forma: "fiammardo" },
      { a: "evolvi", posto: "attiva", forma: "favillo-control-1" },
      { a: "evolvi", posto: "attiva", forma: "favillo-utility-1" },
    ]);
    expect(si).toMatchObject({ si: true, nota: "Aggro, Control o Utility · 2 mana" });
  });

  it("dal mana del salto anche le tre fasi 2, dopo le fasi 1: accese con 6 mana, spente col Gelo o con la Rete", () => {
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.manaMassimo = 6;
    g.mana = 6;
    const pieno = opzioneEvolvi(s, 0, "attiva")!;
    expect(pieno.forme.map((f) => [f.forma, f.costo, !!f.azione])).toEqual([
      ["fiammardo", 2, true],
      ["favillo-control-1", 2, true],
      ["favillo-utility-1", 2, true],
      ["fiammagno", 6, true],
      ["favillo-control-2", 6, true],
      ["favillo-utility-2", 6, true],
    ]);
    expect(pieno.nota).toBe("Aggro, Control o Utility · 2 mana · fase 2 col salto: 6");
    // Un Gelo ha tolto mana a questo turno: il massimo è 6, quindi il salto si vede, ma spento.
    g.mana = 4;
    expect(opzioneEvolvi(s, 0, "attiva")!.forme.slice(3).map((f) => f.motivo)).toEqual(Array(3).fill("Costa 6 mana: ne hai 4."));
    // La Rete dà mana che le evoluzioni non prendono: il motivo lo dice.
    g.mana = 6;
    g.manaRete = 2;
    const rete = opzioneEvolvi(s, 0, "attiva")!;
    expect(rete.forme.filter((f) => f.azione).map((f) => f.forma)).toEqual(["fiammardo", "favillo-control-1", "favillo-utility-1"]);
    expect(rete.forme[3].motivo).toBe("Costa 6 mana: per evolvere ne hai 4, la Rete non paga.");
    // Sotto il salto, sia il mana di adesso sia quello del turno: le fasi 2 non si mostrano.
    g.manaRete = 0;
    g.manaMassimo = 5;
    g.mana = 5;
    expect(opzioneEvolvi(s, 0, "attiva")!.forme).toHaveLength(3);
  });

  it("una fase 1 va solo alla fase 2 della sua via, a 4 mana; le fasi 2 e le leggendarie non hanno foglio", () => {
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.attiva!.carta = "favillo-control-1";
    g.mana = 3;
    const fase1 = opzioneEvolvi(s, 0, "attiva")!;
    expect(fase1.forme.map((f) => [f.forma, f.costo, f.motivo])).toEqual([["favillo-control-2", 4, "Costa 4 mana: ne hai 3."]]);
    expect(fase1.nota).toBe("Control 2 · 4 mana · Costa 4 mana: ne hai 3.");
    g.mana = 4;
    expect(opzioneEvolvi(s, 0, "attiva")!.forme[0].azione).toEqual({ a: "evolvi", posto: "attiva", forma: "favillo-control-2" });
    g.attiva!.carta = "favillo-control-2";
    expect(opzioneEvolvi(s, 0, "attiva")).toBeNull();
    g.attiva!.carta = "vorago";
    expect(opzioneEvolvi(s, 0, "attiva")).toBeNull();
    expect(opzioneEvolvi(s, 0, 0)).toBeNull();
  });

  it("col Peso dell'avversario il foglio «Evolvi» scrive i prezzi veri, Peso compreso, e dice perché", () => {
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.mana = 2;
    g.peso = { mana: 1, alTurno: s.turno };
    const pesante = opzioneEvolvi(s, 0, "attiva")!;
    expect(pesante.forme.map((f) => [f.forma, f.costo, f.motivo])).toEqual([
      ["fiammardo", 3, "Costa 3 mana: ne hai 2."],
      ["favillo-control-1", 3, "Costa 3 mana: ne hai 2."],
      ["favillo-utility-1", 3, "Costa 3 mana: ne hai 2."],
    ]);
    expect(pesante.nota).toBe("Aggro, Control o Utility · 2 mana · Peso: +1 a evoluzione · Costa 3 mana: ne hai 2.");
    g.mana = 3;
    expect(opzioneEvolvi(s, 0, "attiva")).toMatchObject({ si: true, nota: "Aggro, Control o Utility · 2 mana · Peso: +1 a evoluzione" });
    // Il Peso vale solo nel turno segnato.
    g.peso.alTurno = s.turno - 2;
    expect(opzioneEvolvi(s, 0, "attiva")!.nota).toBe("Aggro, Control o Utility · 2 mana");
  });

  it("fuori dal tuo turno il foglio si apre lo stesso, tutto spento: «Non è il tuo turno.»", () => {
    const s = tavoloVista();
    s.giocatori[0].mana = 6;
    s.diTurno = 1;
    const o = opzioneEvolvi(s, 0, "attiva")!;
    expect(o.si).toBe(false);
    expect(o.forme.every((f) => !f.azione && f.motivo === "Non è il tuo turno.")).toBe(true);
  });

  it("l'attacco dice quanto farà ed è gratis, anche senza mana; se chiede un bersaglio, li elenca", () => {
    const s = tavoloVista();
    s.giocatori[0].mana = 0;
    const [graffio] = opzioniAttacco(s, 0);
    expect(opzioniAttacco(s, 0)).toHaveLength(1);
    // Graffio rovente: 20, sul germoglio di Muschietto (debole alla brace) 40.
    expect(graffio.azione).toEqual({ a: "attacca" });
    expect(graffio.effetto).toBe("debolezza");
    expect(graffio.previsto).toBe(40);
    expect(graffio.motivo).toBeUndefined();
    expect(graffio).not.toHaveProperty("manca");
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
    // 50 duelli interi: da solo ci mette 3 s, e con la macchina carica superava i 5 s di Vitest.
  }, 20_000);

  it("una creatura va solo in panchina (evolvere non si trascina), e il testo dice quanto costa; la ritirata pure", () => {
    const s = tavoloVista();
    const g = s.giocatori[0];
    g.panchina = [{ id: 3, carta: "muschietto", danni: 0, veleno: false, stato: null, entrataAlTurno: 0 }];
    g.mano = ["tizzone"];
    g.mana = 6;
    expect(rilasciMano(s, 0, 0)).toEqual([{ approdo: { su: "panchina" }, azione: { a: "panchina", mano: 0 }, testo: "tizzone va in panchina · 3 mana" }]);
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
    expect(suonoDi(v({ v: "scoperta", lato: null, campi: [["favillo"], ["tizzone"]] }))).toBe("carta");
    expect(suonoDi(v({ v: "tramonto", bonus: 30 }))).toBeNull();
    expect(suonoDi(v({ v: "attacco", carta: "favillo", attacco: "Graffio rovente" }))).toBe("attacco");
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

describe("i segni del duello a video", () => {
  it("il dettaglio dice la debolezza di adesso: con Ombra qualsiasi in campo un'Ombra non ne ha", () => {
    const s = tavoloVista();
    const ig = (id: number, carta: string): InGioco => ({ id, carta, danni: 0, veleno: false, stato: null, entrataAlTurno: 0 });
    s.giocatori[0].attiva = ig(1, "penombra");
    s.giocatori[1].attiva = ig(2, "penombra");
    const debole = `debole a ${nomeTipo("marea")} (×2)`;
    expect(debolezzaResistenza(s, 0, "penombra")).toBe(debole);
    // Fosco risvegliato nella tua panchina: la tua Penombra non è più debole, e il dettaglio lo dice.
    s.giocatori[0].panchina = [ig(3, "fosco-risveglio"), ig(4, "favillo")];
    expect(debolezzaResistenza(s, 0, "penombra")).toBe(`nessuna debolezza: ${nomeAbilita("ombra-qualsiasi")} toglie quella a ${nomeTipo("marea")}`);
    expect(debolezzaResistenza(s, 0, "fosco-risveglio")).toMatch(/^nessuna debolezza/);
    // Le creature degli altri tipi restano deboli; e quella dell'altro lato non ne approfitta.
    expect(debolezzaResistenza(s, 0, "favillo")).toBe(`debole a ${nomeTipo("ombra")} (×2)`);
    expect(debolezzaResistenza(s, 1, "penombra")).toBe(debole);
  });

  it("il segno della via: sagoma, lettera e pallini diversi per via e fase, e il nome intero per chi non vede i colori", () => {
    const sagoma = (h: string) => h.match(/<(path|circle) class="segno-via-sagoma"[^>]*>/)![0];
    const pallini = (h: string) => h.match(/segno-via-fase/g)!.length;
    const segni = (["aggro", "control", "utility"] as const).map((via) => htmlSegnoVia(via, 1));
    expect(new Set(segni.map(sagoma)).size).toBe(3);
    expect(segni.map((h) => h.match(/>(\w)<\/text>/)![1])).toEqual(["A", "C", "U"]);
    expect(segni.map((h) => h.match(/title="([^"]+)"/)![1])).toEqual(["Aggro, fase 1", "Control, fase 1", "Utility, fase 1"]);
    expect(pallini(segni[0])).toBe(1);
    const fase2 = htmlSegnoVia("control", 2, "cr-via");
    expect(pallini(fase2)).toBe(2);
    expect(fase2).toContain('class="segno-via segno-via--control cr-via" role="img" aria-label="Control, fase 2"');
  });

  it("le condizioni si spiegano in una riga: cosa fanno e quando passano", () => {
    expect(spiegaCondizione("avvelenato")).toBe(`Avvelenata: perde ${DANNO_VELENO} PV alla fine di ogni turno, finché non torna in panchina, si evolve o prende le Erbe.`);
    expect(spiegaCondizione("addormentato")).toMatch(/non attacca e non si ritira.*si sveglia/);
    expect(spiegaCondizione("confuso")).toMatch(/prossimo attacco fa metà danni/);
  });

  it("il giro e il Tramonto: prima solo il giro, dal giro del Tramonto il bonus, che cresce a ogni giro", () => {
    const inizio = 2 * TRAMONTO_DAL_GIRO - 1;
    expect(indicatoreGiro(0)).toBeNull();
    expect(indicatoreGiro(1)).toMatchObject({ giro: 1, bonus: 0 });
    expect(indicatoreGiro(inizio - 1)).toEqual({
      giro: TRAMONTO_DAL_GIRO - 1,
      bonus: 0,
      titolo: `Giro ${TRAMONTO_DAL_GIRO - 1}. Il Tramonto comincia col giro ${TRAMONTO_DAL_GIRO}.`,
    });
    expect(indicatoreGiro(inizio)).toEqual({
      giro: TRAMONTO_DAL_GIRO,
      bonus: TRAMONTO_PER_GIRO,
      titolo: `Giro ${TRAMONTO_DAL_GIRO}. Tramonto: ogni attacco fa ${TRAMONTO_PER_GIRO} danni in più, e ${TRAMONTO_PER_GIRO} in più a ogni giro.`,
    });
    // Il turno dopo è lo stesso giro (tocca all'altro); quello dopo ancora, il bonus sale.
    expect(indicatoreGiro(inizio + 1)!.bonus).toBe(TRAMONTO_PER_GIRO);
    expect(indicatoreGiro(inizio + 2)).toMatchObject({ giro: TRAMONTO_DAL_GIRO + 1, bonus: 2 * TRAMONTO_PER_GIRO });
    expect(scrittaTramonto(TRAMONTO_PER_GIRO)).toEqual({
      titolo: "Tramonto",
      sotto: `Ogni attacco fa ${TRAMONTO_PER_GIRO} danni in più, e ${TRAMONTO_PER_GIRO} in più a ogni giro.`,
    });
  });

  it("il Tramonto arriva nel registro una volta sola, al suo primo turno, col bonus; e non cambia il tavolo", () => {
    let s = tavoloVista();
    s.turno = 2 * TRAMONTO_DAL_GIRO - 2;
    s.giocatori[0].attiva!.danni = 0;
    const prima = s.registro.length;
    s = esegui(s, 0, { a: "passa" });
    const tramonti = s.registro.slice(prima).filter((v) => v.v === "tramonto");
    expect(tramonti).toEqual([expect.objectContaining({ v: "tramonto", bonus: TRAMONTO_PER_GIRO })]);
    const vista = structuredClone(s);
    applicaVoce(vista, tramonti[0], null);
    expect(vista).toEqual(s);
    const dopo = s.registro.length;
    s = esegui(s, 1, { a: "passa" });
    expect(s.registro.slice(dopo).some((v) => v.v === "tramonto")).toBe(false);
  });

  it("un'evoluzione nel registro dice la via e la fase: anche quella dell'avversario si legge", () => {
    const s = tavoloVista();
    s.giocatori[0].mana = 2;
    const prima = s.registro.length;
    const dopo = esegui(s, 0, { a: "evolvi", posto: "attiva", forma: "favillo-utility-1" });
    const v = dopo.registro.slice(prima).find((x) => x.v === "evolve")!;
    expect(v.testo).toMatch(new RegExp(` si evolve in ${forma("favillo-utility-1").nome}: via Utility, fase 1!$`));
  });
});

describe("le forme da preparare prima dell'evoluzione", () => {
  it("da chi è in campo, dei due lati: le sei da una base a due vie, la fase 2 da una fase 1, la risvegliata da una bestia, niente dalle altre", () => {
    const s = tavoloVista();
    const creatura = (id: number, carta: string): InGioco => ({ id, carta, danni: 0, veleno: false, stato: null, entrataAlTurno: 0 });
    s.giocatori[0].panchina = [creatura(3, "macigno"), creatura(4, "vorago"), creatura(6, "tizzone")];
    s.giocatori[1].attiva = creatura(2, "favillo-control-2");
    // Non vanno oltre né la fase 1 di uno spirito (lo spirito ha solo quella) né una risvegliata.
    s.giocatori[1].panchina = [creatura(5, "favillo"), creatura(7, "cenerino-aggro-1"), creatura(8, "grevo-risveglio")];
    const forme = formeRaggiungibili(s);
    expect(forme.filter((f) => f.lato === 0).map((f) => f.id)).toEqual([
      ...evoluzioniDi("favillo"),
      "ciottolo-aggro-2",
      "tizzone-risveglio",
    ]);
    expect(forme.filter((f) => f.lato === 1).map((f) => f.id)).toEqual(evoluzioniDi("favillo"));
    expect(evoluzioniDi("favillo")).toHaveLength(6);
    expect(evoluzioniDi("favillo")).toContain("fiammagno");
    // Senza nessuno in campo, niente da preparare.
    s.giocatori.forEach((g) => {
      g.attiva = null;
      g.panchina = [];
    });
    expect(formeRaggiungibili(s)).toEqual([]);
  });
});

/*
 * Il Risveglio e le abilità a video (passo C del brief del gameplay nuovo, §13): il foglio
 * «Evolvi» della bestia, la voce spenta di chi non cresce più, e le abilità che lo schermo deve
 * spiegare mentre rigioca il registro. I tavoli sono quelli di `tavoloVista`, turno 3, prima del
 * Tramonto; i numeri attesi vengono da `numeri.ts`, che il passo B può ritoccare.
 */
describe("il Risveglio e le abilità, a video", () => {
  const creatura = (id: number, carta: string, danni = 0): InGioco => ({ id, carta, danni, veleno: false, stato: null, entrataAlTurno: 0 });
  /** `tavoloVista` con le attive e le panchine decise dal test. */
  const campo = (mia: string, sua: string, panchinaMia: string[] = [], panchinaSua: string[] = []) => {
    const s = tavoloVista();
    s.registro = [];
    s.giocatori[0].attiva = creatura(1, mia);
    s.giocatori[1].attiva = creatura(2, sua);
    s.giocatori[0].panchina = panchinaMia.map((c, k) => creatura(10 + k, c));
    s.giocatori[1].panchina = panchinaSua.map((c, k) => creatura(20 + k, c));
    return s;
  };

  it("il foglio della bestia: una forma sola, la risvegliata, e la nota dice costo, PV, danni e abilità", () => {
    const s = campo("tizzone", "ondina");
    // Il tuo n° turno è il giro n: chi comincia gioca i turni dispari, quindi il suo 5° è il 9.
    s.turno = 2 * RISVEGLIO_DAL_TURNO - 1;
    const g = s.giocatori[0];
    g.manaMassimo = 5;
    g.mana = COSTO_RISVEGLIO - 1;
    const poco = opzioneEvolvi(s, 0, "attiva")!;
    const cosa = `+${RISVEGLIO.pv} PV, +${RISVEGLIO.danno} danni, ${nomeAbilita("focolare")}`;
    const manca = `Costa ${COSTO_RISVEGLIO} mana: ne hai ${COSTO_RISVEGLIO - 1}.`;
    expect(notaRisveglio("tizzone")).toBe(cosa);
    expect(poco.forme.map((f) => [f.forma, f.costo, f.motivo])).toEqual([["tizzone-risveglio", COSTO_RISVEGLIO, manca]]);
    expect(poco.nota).toBe(`Risveglio · ${COSTO_RISVEGLIO} mana · ${cosa} · ${manca}`);
    g.mana = COSTO_RISVEGLIO;
    const si = opzioneEvolvi(s, 0, "attiva")!;
    expect(si).toMatchObject({ si: true, nota: `Risveglio · ${COSTO_RISVEGLIO} mana · ${cosa}` });
    expect(si.forme[0].azione).toEqual({ a: "evolvi", posto: "attiva", forma: "tizzone-risveglio" });
    expect(perCheNonEvolve(s, 0, "attiva")).toBeNull();
  });

  it("prima del suo turno il Risveglio resta nel foglio, spento, col giro da cui si apre", () => {
    const s = campo("tizzone", "ondina");
    const g = s.giocatori[0];
    g.manaMassimo = 5;
    g.mana = 5;
    s.turno = 2 * RISVEGLIO_DAL_TURNO - 3;
    const presto = opzioneEvolvi(s, 0, "attiva")!;
    const perche = `Il Risveglio si fa dal tuo ${RISVEGLIO_DAL_TURNO}° turno (giro ${RISVEGLIO_DAL_TURNO}): ora è il giro ${RISVEGLIO_DAL_TURNO - 1}.`;
    expect(presto.si).toBe(false);
    expect(presto.forme.map((f) => [f.forma, f.costo, f.azione, f.motivo])).toEqual([["tizzone-risveglio", COSTO_RISVEGLIO, undefined, perche]]);
    expect(presto.nota.endsWith(perche)).toBe(true);
    // Il menu non lo nasconde: «Evolvi…» resta acceso e apre il foglio, che dice il perché.
    expect(perCheNonEvolve(s, 0, "attiva")).toBeNull();
    // Il mana basterebbe: il perché è il turno, non il mana.
    expect(presto.nota).not.toMatch(/ne hai/);
    // E se il mana mancasse, il perché resta il turno: «Costa 2 mana: ne hai 1.» farebbe credere
    // che con un mana in più si possa già. Il mana si cita solo quando è l'unico ostacolo.
    g.mana = COSTO_RISVEGLIO - 1;
    const povero = opzioneEvolvi(s, 0, "attiva")!;
    expect(povero.forme[0].motivo).toBe(perche);
    expect(povero.nota).not.toMatch(/ne hai/);
    g.mana = 5;
    // Al giro giusto la forma si sblocca da sola.
    s.turno = 2 * RISVEGLIO_DAL_TURNO - 1;
    expect(opzioneEvolvi(s, 0, "attiva")!.forme[0].azione).toEqual({ a: "evolvi", posto: "attiva", forma: "tizzone-risveglio" });
  });

  it("chi non cresce più ha il suo perché: la leggendaria, la risvegliata, l'ultima forma", () => {
    const s = campo("vorago", "ondina", ["tizzone-risveglio", "favillo-control-2", "cenerino-aggro-1", "favillo"]);
    expect(perCheNonEvolve(s, 0, "attiva")).toBe("Le leggendarie non si evolvono e non si risvegliano.");
    expect(perCheNonEvolve(s, 0, 0)).toBe("Si è già risvegliata: il Risveglio è uno solo.");
    expect(perCheNonEvolve(s, 0, 1)).toBe("È già alla sua ultima forma.");
    // Lo spirito si ferma alla fase 1: anche per lui è l'ultima.
    expect(perCheNonEvolve(s, 0, 2)).toBe("È già alla sua ultima forma.");
    // Una base che cresce ha il foglio, non un perché; un posto vuoto nessuno dei due.
    expect(perCheNonEvolve(s, 0, 3)).toBeNull();
    expect(perCheNonEvolve(s, 0, 4)).toBeNull();
  });

  it("le abilità che le regole raccontano con un messaggio si riconoscono dal campo, e chi le porta si trova", () => {
    const mie = (s: StatoDuello, az: Azione) => {
      const dopo = esegui(s, 0, az);
      return dopo.registro.map((v) => [abilitaDellaVoce(v), v.lato]).filter(([a]) => a);
    };
    // Fotosintesi: a fine turno la tua Germoglio ferita si riprende.
    expect(mie(campo("muschietto-risveglio", "ondina"), { a: "passa" }).length).toBe(0);
    const ferita = campo("muschietto-risveglio", "ondina");
    ferita.giocatori[0].attiva!.danni = 30;
    expect(mie(ferita, { a: "passa" })).toEqual([["fotosintesi", 0]]);
    // Piove su di te, anche dalla panchina: il messaggio è di chi porta l'abilità.
    const pioggia = campo("favillo", "ondina", ["favillo-control-1", "nembino-risveglio"]);
    expect(mie(pioggia, { a: "passa" })).toEqual([["piove-su-di-te", 0]]);
    expect(portatori(pioggia, 0, "piove-su-di-te")).toEqual([1]);
    // Pesciolini pulitori: la Marea avversaria non prende la condizione, e il messaggio è suo.
    const pulita = campo("medusella", "corallina-risveglio");
    expect(forma("medusella").attacco.effetto?.e).toBe("condizione");
    expect(mie(pulita, possibili(pulita, 0).find((m) => m.a === "attacca")!)).toEqual([["pesciolini-pulitori", 1]]);
    expect(portatori(pulita, 1, "pesciolini-pulitori")).toEqual(["attiva"]);
    // Il Risveglio annuncia la sua abilità; un'evoluzione con una via e i messaggi qualunque no.
    const v = (x: Partial<Voce> & Pick<Voce, "v">) => ({ lato: 0, testo: "", ...x }) as Voce;
    expect(abilitaDellaVoce(v({ v: "evolve", carta: "grevo-risveglio", da: "grevo", posto: "attiva", costo: 4 }))).toBe("roccia-madre");
    expect(abilitaDellaVoce(v({ v: "evolve", carta: "fiammardo", da: "favillo", posto: "attiva", costo: 2 }))).toBeNull();
    expect(abilitaDellaVoce(v({ v: "messaggio", testo: "Passi il turno." }))).toBeNull();
    // Conta il campo scritto dalle regole, non la frase: una frase che comincia col nome
    // dell'abilità ma non porta il campo non accende niente, e il campo vale anche con un'altra frase.
    expect(abilitaDellaVoce(v({ v: "messaggio", testo: `${nomeAbilita("focolare")}: una frase qualunque.` }))).toBeNull();
    expect(abilitaDellaVoce(v({ v: "messaggio", testo: "Le Germoglio si riprendono.", abilita: "fotosintesi" }))).toBe("fotosintesi");
  });

  it("le abilità dentro il colpo: Focolare (anche dalla panchina), Roccia madre, Ombra qualsiasi, coi numeri veri", () => {
    // Focolare sulla stessa risvegliata: Ondina non ha né debolezza né resistenza al fuoco.
    const fuoco = campo("tizzone-risveglio", "ondina");
    const colpo = (s: StatoDuello) => calcolaColpoVista(s);
    expect(abilitaNelColpo(fuoco, 0, colpo(fuoco))).toEqual([
      { abilita: "focolare", lato: 0, frase: `${nomeAbilita("focolare")}: ${FOCOLARE} danni in più.`, breve: `${nomeAbilita("focolare")} +${FOCOLARE}` },
    ]);
    // Dalla panchina vale per l'attiva Brace.
    const panchina = campo("favillo", "ondina", ["tizzone-risveglio"]);
    expect(abilitaNelColpo(panchina, 0, colpo(panchina))!.map((x) => [x.abilita, x.lato])).toEqual([["focolare", 0]]);
    expect(portatori(panchina, 0, "focolare")).toEqual([0]);
    // Roccia madre: la Pietra colpita subisce meno; chi la porta è l'altro lato.
    const roccia = campo("ondina", "ciottolo", [], ["grevo-risveglio"]);
    expect(abilitaNelColpo(roccia, 0, colpo(roccia))).toEqual([
      { abilita: "roccia-madre", lato: 1, frase: `${nomeAbilita("roccia-madre")}: ${ROCCIA_MADRE} danni in meno.`, breve: `${nomeAbilita("roccia-madre")} −${ROCCIA_MADRE}` },
    ]);
    // Ombra qualsiasi: la Penombra colpita da una Marea non prende il ×2.
    const ombra = campo("ondina", "penombra", [], ["fosco-risveglio"]);
    expect(abilitaNelColpo(ombra, 0, colpo(ombra))).toEqual([
      { abilita: "ombra-qualsiasi", lato: 1, frase: `${nomeAbilita("ombra-qualsiasi")}: niente punto debole.`, breve: nomeAbilita("ombra-qualsiasi") },
    ]);
    // Insieme, dai due lati: Focolare di chi colpisce e Roccia madre di chi è colpito.
    const due = campo("tizzone-risveglio", "grevo-risveglio");
    expect(abilitaNelColpo(due, 0, colpo(due))!.map((x) => x.abilita)).toEqual(["focolare", "roccia-madre"]);
  });

  it("un'abilità in campo che non cambia niente non si nomina; un conto che non torna non si spiega", () => {
    // Roccia madre in campo, ma la colpita non è una Pietra.
    const altroTipo = campo("ondina", "favillo", [], ["grevo-risveglio"]);
    expect(abilitaNelColpo(altroTipo, 0, calcolaColpoVista(altroTipo))).toEqual([]);
    // Il colpo è già al minimo: con o senza Roccia madre fa gli stessi danni.
    const minimo = campo("medusella", "grevo-risveglio");
    expect(abilitaNelColpo(minimo, 0, calcolaColpoVista(minimo))).toEqual([]);
    // Lo stesso per Focolare: Favillo (20) col Focolare dalla panchina contro uno Scudo da 30 fa
    // 30 − 30, senza Focolare 20 − 30; tutti e due finiscono al colpo minimo.
    const scudoFuoco = campo("favillo", "ondina", ["tizzone-risveglio"]);
    scudoFuoco.giocatori[1].attiva!.scudo = { quanto: RIDUZIONE_SCUDO, fino: scudoFuoco.turno + 1 };
    expect(calcolaColpoVista(scudoFuoco)).toBe(COLPO_MINIMO);
    expect(abilitaNelColpo(scudoFuoco, 0, COLPO_MINIMO)).toEqual([]);
    // Lo Sfondamento salta le riduzioni, Roccia madre compresa: la Pietra colpita la porta in campo,
    // ma il colpo è quello di sempre.
    // (Fino alla fase 3 lo provava Scattino Aggro 2, che ora ha il Branco: lo Sfondamento è
    // rimasto a Felcina Aggro 2.)
    const sfonda = campo("felcina-aggro-2", "ciottolo", [], ["grevo-risveglio"]);
    expect(forma("felcina-aggro-2").attacco.effetto?.e).toBe("sfondamento");
    expect(abilitaNelColpo(sfonda, 0, calcolaColpoVista(sfonda))).toEqual([]);
    // La vista non sa qualcosa che le regole sapevano: meglio niente che una spiegazione sbagliata.
    const fuoco = campo("tizzone-risveglio", "ondina");
    expect(abilitaNelColpo(fuoco, 0, calcolaColpoVista(fuoco) + 10)).toBeNull();
  });

  it("Ombra qualsiasi si nomina solo se il punto debole tolto cambiava i danni", () => {
    // Medusella (10) su Penombra, debole alla Marea: col punto debole 20, senza 10. Qui si nomina.
    const nuda = campo("medusella", "penombra", [], ["fosco-risveglio"]);
    expect(abilitaNelColpo(nuda, 0, calcolaColpoVista(nuda))!.map((x) => x.abilita)).toEqual(["ombra-qualsiasi"]);
    // Dietro lo Scudo (−30): 20 − 30 e 10 − 30 finiscono tutti e due al colpo minimo.
    const scudo = campo("medusella", "penombra", [], ["fosco-risveglio"]);
    scudo.giocatori[1].attiva!.scudo = { quanto: RIDUZIONE_SCUDO, fino: scudo.turno + 1 };
    expect(calcolaColpoVista(scudo)).toBe(COLPO_MINIMO);
    expect(abilitaNelColpo(scudo, 0, COLPO_MINIMO)).toEqual([]);
    // Medusella confusa: 20 diventa 10, 10 diventa 0 e poi il minimo. Stessi danni, niente nome.
    const confusa = campo("medusella", "penombra", [], ["fosco-risveglio"]);
    confusa.giocatori[0].attiva!.stato = "confuso";
    expect(calcolaColpoVista(confusa)).toBe(COLPO_MINIMO);
    expect(abilitaNelColpo(confusa, 0, COLPO_MINIMO)).toEqual([]);
  });

  it("il filo del colpo: l'attacco lo apre, il primo danno lo chiude, ed è il colpo solo sull'attiva dell'altro", () => {
    const v = (x: Partial<Voce> & Pick<Voce, "v">) => ({ lato: 0, testo: "", ...x }) as Voce;
    const attacco = v({ v: "attacco", lato: 1, carta: "favillo", attacco: "x" });
    expect(passoDelColpo(attacco, null)).toEqual({ chi: 1, colpo: null });
    // Il Richiamo scambia prima del colpo: lo scambio non chiude il filo.
    expect(passoDelColpo(v({ v: "scambio", lato: 0, panchina: 0 }), 1)).toEqual({ chi: 1, colpo: null });
    expect(passoDelColpo(v({ v: "danno", lato: 0, posto: "attiva", quanto: 30, effetto: null }), 1)).toEqual({ chi: null, colpo: 1 });
    // Un danno senza attacco prima (veleno, pioggia) non è un colpo.
    expect(passoDelColpo(v({ v: "danno", lato: 0, posto: "attiva", quanto: 10, effetto: null }), null)).toEqual({ chi: null, colpo: null });
    // Il primo danno sull'attaccante stesso chiude il filo senza colpo.
    expect(passoDelColpo(v({ v: "danno", lato: 1, posto: "attiva", quanto: 10, effetto: null }), 1)).toEqual({ chi: null, colpo: null });
  });

  it("un'abilità che scatta resta a schermo di più, e il tuo Risveglio non va svelto", () => {
    const v = (x: Partial<Voce> & Pick<Voce, "v">) => ({ lato: 0, testo: "", ...x }) as Voce;
    const pioggia = v({ v: "messaggio", testo: `${nomeAbilita("piove-su-di-te")}: piove su ondina.`, abilita: "piove-su-di-te" });
    expect(durataVoce(pioggia, false)).toBe(DURATA_ABILITA);
    expect(durataVoce(v({ v: "messaggio", testo: "Passi il turno." }), false)).toBeLessThan(DURATA_ABILITA);
    const risveglio = v({ v: "evolve", carta: "tizzone-risveglio", da: "tizzone", posto: "attiva", costo: 4 });
    expect(durataVoce(risveglio, true)).toBe(DURATA_ABILITA);
    const evoluzione = v({ v: "evolve", carta: "fiammardo", da: "favillo", posto: "attiva", costo: 2 });
    expect(durataVoce(evoluzione, true)).toBeLessThan(durataVoce(evoluzione, false));
  });

  it("in duelli interi: ogni colpo si rispiega sulla vista, e tutte e sei le abilità si fanno vedere", () => {
    const viste = new Map<Abilita, number>();
    const segna = (a: Abilita) => viste.set(a, (viste.get(a) ?? 0) + 1);
    let colpi = 0;
    // Le nove coppie dei mazzi iniziali, poi altri duelli fra Muschietto e Ondina: Ombra qualsiasi
    // cambia un colpo solo quando una Marea colpisce un'Ombra con Fosco risvegliato in campo.
    for (let seme = 1; seme <= 60; seme++) {
      const i = seme <= 36 ? seme % 3 : 1 + (seme % 2);
      const j = seme <= 36 ? Math.floor(seme / 3) % 3 : 2 - (seme % 2);
      giocaDuello(
        seme,
        [MAZZI_INIZIALI[i].carte, MAZZI_INIZIALI[j].carte],
        () => {},
        (s0, s1, m) => {
          const vista = structuredClone(s0);
          let chi: Lato | null = null;
          for (const v of s1.registro.slice(s0.registro.length)) {
            const passo = passoDelColpo(v, chi);
            chi = passo.chi;
            if (passo.colpo !== null && v.v === "danno") {
              const spiegate = abilitaNelColpo(vista, passo.colpo, v.quanto);
              expect(spiegate, `seme ${seme}: ${v.testo}`).not.toBeNull();
              for (const x of spiegate!) segna(x.abilita);
              colpi++;
            }
            const a = v.v === "messaggio" ? abilitaDellaVoce(v) : null;
            if (a) segna(a);
            // Le regole segnano il campo su ogni messaggio che nomina un'abilità, e solo su quelli.
            if (v.v === "messaggio") {
              const nominata = ["focolare", "fotosintesi", "roccia-madre", "piove-su-di-te", "pesciolini-pulitori", "ombra-qualsiasi"].find((x) => v.testo.includes(nomeAbilita(x as Abilita)));
              expect(a, v.testo).toBe(nominata ?? null);
            }
            applicaVoce(vista, v, m);
          }
        },
      );
    }
    // 60 duelli fanno circa 500 colpi: il numero serve a dire che il test ha guardato davvero qualcosa.
    expect(colpi).toBeGreaterThan(400);
    expect([...viste.keys()].sort()).toEqual(["focolare", "fotosintesi", "ombra-qualsiasi", "pesciolini-pulitori", "piove-su-di-te", "roccia-madre"]);
  }, 20_000);
});

describe("il colore dell'arena", () => {
  it("un maestro e i membri della sua palestra giocano sul colore della palestra", () => {
    expect(tipoArena(avversario("brunilde"))).toBe("brace");
    expect(tipoArena(avversario("rocco"))).toBe("brace");
    expect(tipoArena(avversario("nives"))).toBe("ombra");
  });

  it("ogni avversario di una palestra ha il tipo della sua palestra", () => {
    for (const a of AVVERSARI) {
      const p = PALESTRE.find((x) => x.id === a.luogo);
      if (p) expect(tipoArena(a), a.id).toBe(p.tipo);
    }
  });

  it("un campione gioca sul primo tipo della sua regione", () => {
    expect(tipoArena(avversario("gaspare"))).toBe("brace");
    expect(tipoArena(avversario("selene"))).toBe("germoglio");
    expect(tipoArena(avversario("aurelio"))).toBe("marea");
  });

  it("al Faro, che ha tutti i tipi, e in un luogo che non c'è resta la notte", () => {
    expect(tipoArena(avversario("nico-faro"))).toBeNull();
    expect(tipoArena({ luogo: "scalata" })).toBeNull();
  });
});

/** Il colpo dell'attiva del lato 0 sull'attiva del lato 1, com'è adesso (quello che il registro scriverebbe). */
function calcolaColpoVista(s: StatoDuello): number {
  return calcolaColpo(s, 0, s.giocatori[0].attiva!, s.giocatori[1].attiva!, s.turno).danno;
}

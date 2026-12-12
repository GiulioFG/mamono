import { describe, expect, it } from "vitest";
import { ID_CARTE, eBase } from "../src/carte/carte.ts";
import { ID_FORME, forma, idRisveglio } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { BRANCO, FOCOLARE, MANA_MASSIMO_EVENTI, TETTO_BRANCO } from "../src/carte/numeri.ts";
import { mossaIA, preparaIA } from "../src/duello/ia.ts";
import {
  EVENTI,
  basiInMano,
  breveEvento,
  calcolaColpo,
  chiTocca,
  costoRitirata,
  esegui,
  nuovoDuello,
  prepara,
  testoEvento,
  type Azione,
  altro as altroLato,
  type Evento,
  type InGioco,
  type Lato,
  type StatoDuello,
  type Voce,
} from "../src/duello/regole.ts";
import {
  abilitaNelColpo,
  applicaVoce,
  brancoNelColpo,
  debolezzaResistenza,
  gemmeMana,
  motivoBloccata,
  notaArsura,
  opzioneRitirata,
  opzioniAttacco,
  passoDelColpo,
  rilasciMano,
  scelteMano,
  scelteSuCreatura,
  scrittaEvento,
  segnoEvento,
  spiegaEvento,
} from "../src/schermi/duello-vista.ts";
import { annunciContro } from "./annunci-bonus.ts";

/**
 * Gli eventi e il Branco A VIDEO (fase 3, passo C): le funzioni pure che lo schermo del duello
 * legge per il segno dell'evento, le due scritte, le gemme del mana, la ritirata stampata e il
 * Branco che cambia un colpo. Le regole stanno in `eventi-duello.test.ts`; qui si controlla che lo
 * schermo le racconti giuste, e che prima dell'annuncio non racconti niente.
 */

let progressivo = 9000;
function inGioco(carta: string, danni = 0): InGioco {
  return { id: progressivo++, carta, danni, veleno: false, stato: null, entrataAlTurno: 0 };
}

/**
 * Un tavolo già in gioco col suo evento annunciato (o nessuno): tocca a te (lato 0) al turno 9 con
 * 8 mana, se il test non dice altro. Lo stesso di `eventi-duello.test.ts`, che da un altro file di
 * test non si importa.
 */
function tavolo(o: {
  evento: Evento | null;
  mio: InGioco;
  suo: InGioco;
  manoMia?: string[];
  panchinaMia?: InGioco[];
  turno?: number;
  mana?: number;
  manaMassimo?: number;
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
  a.panchina = [];
  g.mano = o.manoMia ?? [];
  g.mana = o.mana ?? 8;
  g.manaMassimo = o.manaMassimo ?? 8;
  a.mana = 0;
  a.manaMassimo = 8;
  return s;
}

/** Un duello appena preparato (la prima base di ognuno in campo), con l'evento imposto o quello del seme. */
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
const conBranco = (tipo: string) => ID_FORME.find((id) => forma(id).tipo === tipo && forma(id).attacco.effetto?.e === "branco")!;

describe("le due scritte dell'evento", () => {
  it("all'annuncio «Alla fine del prossimo giro: …», all'arrivo la frase del registro senza il punto esclamativo", () => {
    const arrivi: Record<Evento, string> = {
      "luna-piena": "Arriva la Luna piena",
      burrasca: "Arriva la Burrasca",
      arsura: "Arriva l'Arsura",
      "stelle-cadenti": "Arrivano le Stelle cadenti",
    };
    const nomi: Record<Evento, string> = { "luna-piena": "Luna piena", burrasca: "Burrasca", arsura: "Arsura", "stelle-cadenti": "Stelle cadenti" };
    for (const e of EVENTI) {
      const [annuncio, arrivo] = vociEvento(finoAlTurno(preparato(3, e), 5));
      expect(annuncio.momento).toBe("annuncio");
      expect(scrittaEvento(annuncio).titolo).toBe(`Alla fine del prossimo giro: ${nomi[e]}`);
      expect(scrittaEvento(arrivo).titolo).toBe(arrivi[e]);
      for (const x of [annuncio, arrivo]) {
        const { sotto } = scrittaEvento(x);
        // Una frase intera: maiuscola, col punto, e mai due volte i due punti di fila.
        expect(sotto, e).toMatch(/^[A-ZÈ].*\.$/);
        expect(sotto, e).not.toMatch(/:[^:]*:[^:]*:/);
      }
      expect(scrittaEvento(arrivo).sotto).toContain("fino alla fine del duello");
      // In poche parole (12/12/2026): la regola intera sta nel riquadro dell'evento, non qui.
      expect(breveEvento(e).length, e).toBeLessThan(testoEvento(e).length);
      expect(scrittaEvento(annuncio).sotto).toBe(`${breveEvento(e)[0].toUpperCase()}${breveEvento(e).slice(1)}.`);
      expect(annuncio.testo).toBe(`Alla fine del prossimo giro: ${nomi[e]} (${breveEvento(e)}).`);
    }
    // Le Stelle danno solo il mana (dall'08/12): nessuna scritta parla di carte.
    const stelle = vociEvento(finoAlTurno(preparato(3, "stelle-cadenti"), 5));
    for (const v of stelle) expect(scrittaEvento(v).sotto).not.toMatch(/cart[ae]|pesc/i);
  });
});

describe("il segno dell'evento accanto al giro", () => {
  it("nessuno prima dell'annuncio, tratteggiato fino all'arrivo, pieno da lì alla fine", () => {
    let s = preparato(5, "burrasca");
    expect(segnoEvento(s)).toBeNull();
    s = finoAlTurno(s, 2);
    expect(segnoEvento(s)).toBeNull();
    s = finoAlTurno(s, 3);
    expect(segnoEvento(s)).toEqual({ evento: "burrasca", arrivato: false, etichetta: "Evento: Burrasca, arriva alla fine del giro 2. Tocca per sapere cosa fa." });
    s = finoAlTurno(s, 4);
    expect(segnoEvento(s)!.arrivato).toBe(false);
    // Mentre lo schermo rigioca la voce dell'arrivo la vista è ancora al turno 4.
    expect(segnoEvento(s, true)!.arrivato).toBe(true);
    s = finoAlTurno(s, 5);
    expect(segnoEvento(s)).toEqual({ evento: "burrasca", arrivato: true, etichetta: "Evento: Burrasca, vale fino alla fine del duello. Tocca per sapere cosa fa." });
  });

  it("la promozione che chiude il turno dell'arrivo lo vede già arrivato; quella dentro il turno no", () => {
    const s = finoAlTurno(preparato(5, "luna-piena"), 4);
    s.fase = "promozione";
    s.dopoPromozione = "inizio-turno";
    expect(segnoEvento(s)!.arrivato).toBe(true);
    s.dopoPromozione = "fine-turno";
    expect(segnoEvento(s)!.arrivato).toBe(false);
  });

  it("il foglio: cosa fa, da quando, il Tramonto e dove si vede; per le Stelle mai le carte", () => {
    for (const e of EVENTI) {
      let s = preparato(5, e);
      expect(spiegaEvento(s)).toBeNull();
      s = finoAlTurno(s, 3);
      const prima = spiegaEvento(s)!;
      expect(prima.stato, e).toBe("in arrivo");
      expect(prima.righe[1]).toBe("Arriva alla fine di questo giro (il 2°) e da lì vale per tutti e due fino alla fine del duello.");
      // Prima dell'arrivo la riga del tavolo parla al futuro: l'evento non vale ancora.
      expect(prima.righe[3], e).toMatch(/^(Dall'arrivo|Accanto al tuo mana la gemma della luna è tratteggiata: dall'arrivo)/);
      for (const r of prima.righe) expect(r, e).toMatch(/^[A-ZÈ].*\.$/);
      if (e === "stelle-cadenti") for (const r of prima.righe) expect(r).not.toMatch(/cart[ae]|pesc/i);
      if (e === "arsura") expect(prima.righe[3]).toBe("Dall'arrivo Borraccia e Acqua di fonte resteranno spente in mano: fino ad allora si giocano.");
      if (e === "burrasca") expect(prima.righe[3]).toBe("Dall'arrivo le carte segneranno la ritirata a 0.");
      s = finoAlTurno(s, 5);
      const dopo = spiegaEvento(s)!;
      expect(dopo.stato, e).toBe("in vigore");
      expect(dopo.righe[1]).toBe("È arrivato alla fine del giro 2: vale per tutti e due fino alla fine del duello.");
      expect(dopo.righe[2]).toBe("Dal giro 8 vale insieme al Tramonto.");
      expect(dopo.righe).toHaveLength(4);
      expect(dopo.righe[3], e).not.toMatch(/dall'arrivo/i);
      if (e === "arsura") expect(dopo.righe[3]).toBe("Borraccia e Acqua di fonte restano spente in mano.");
      for (const r of dopo.righe) expect(r, e).toMatch(/^[A-ZÈ].*\.$/);
      if (e === "stelle-cadenti") for (const r of dopo.righe) expect(r).not.toMatch(/cart[ae]|pesc/i);
    }
    // Annunciato ma ancora nella promozione del turno 2: l'arrivo è nel prossimo giro.
    const s = finoAlTurno(preparato(5, "arsura"), 2);
    s.evento = "arsura";
    s.fase = "promozione";
    expect(spiegaEvento(s)!.righe[1]).toContain("del prossimo giro (il 2°)");
  });

  it("aperto durante la scritta dell'arrivo dice «in vigore»: la vista è ancora al turno 4, lo schermo passa l'arrivo mostrato", () => {
    for (const e of EVENTI) {
      const s = finoAlTurno(preparato(5, e), 4);
      const s1 = esegui(s, s.diTurno, { a: "passa" });
      const vista = structuredClone(s);
      let visto = false;
      for (const v of s1.registro.slice(s.registro.length)) {
        applicaVoce(vista, v, null);
        if (v.v !== "evento" || v.momento !== "arrivo") continue;
        visto = true;
        expect(vista.turno).toBe(4);
        // Da sola la vista direbbe «annunciato»: è il motivo del flag dello schermo.
        expect(segnoEvento(vista)!.arrivato).toBe(false);
        expect(segnoEvento(vista, true)!.arrivato).toBe(true);
        const foglio = spiegaEvento(vista, true)!;
        expect(foglio.stato, e).toBe("in vigore");
        expect(spiegaEvento(vista)!.stato, e).toBe("in arrivo");
        expect(foglio.righe[1], e).toBe("È arrivato alla fine del giro 2: vale per tutti e due fino alla fine del duello.");
        expect(foglio.righe[3], e).not.toMatch(/dall'arrivo/i);
        expect(foglio).toEqual(spiegaEvento(s1)!);
      }
      expect(visto, e).toBe(true);
    }
  });
});

describe("prima dell'annuncio niente tradisce l'evento coperto", () => {
  it("segno, foglio, gemme, ritirata, menu della mano e degli attacchi: uguali qualunque evento arrivi", () => {
    let guardati = 0;
    for (let seme = 1; seme <= 16; seme++) {
      let s = preparato(seme);
      expect(s.eventoCoperto).toBeDefined();
      for (const turno of [1, 2]) {
        s = finoAlTurno(s, turno);
        expect(s.evento).toBeNull();
        const risposte = EVENTI.map((e) => {
          const x = structuredClone(s);
          x.eventoCoperto = e;
          const l = x.diTurno;
          const mano = x.giocatori[l].mano;
          return JSON.stringify({
            segno: segnoEvento(x),
            foglio: spiegaEvento(x),
            gemme: [gemmeMana(x, 0), gemmeMana(x, 1)],
            ritirata: costoRitirata(x, l),
            opzioneRitirata: opzioneRitirata(x, l),
            attacchi: opzioniAttacco(x, l),
            bloccate: mano.map((_, i) => motivoBloccata(x, l, i)),
            scelte: mano.map((_, i) => scelteMano(x, l, i)),
            nota: [...new Set([x.giocatori[0].attiva?.carta, x.giocatori[1].attiva?.carta])].map((id) => id && notaArsura(x, id)),
          });
        });
        expect(new Set(risposte).size, `seme ${seme}, turno ${turno}`).toBe(1);
        guardati++;
      }
    }
    expect(guardati).toBe(32);
  });

  /**
   * Lo stato dentro un Proxy che si rompe a ogni lettura di `eventoCoperto` (col nome, con `in`, con
   * la descrizione del campo), come quello dell'IA in `evento-nascosto.test.ts`. Il confronto qui
   * sopra prende solo quello che in quei duelli cambia la risposta: una nota dell'Arsura letta dal
   * coperto restava muta finché nessuna attiva aveva il Rigenera o la Fotosintesi (revisione del
   * passo C). Così una lettura sullo stato che lo schermo riceve si vede anche quando non cambia
   * niente. Una su una COPIA no: a differenza di quello dell'IA, l'elenco dei campi (`ownKeys`) lo
   * nasconde, perché lo schermo copia lo stato con `{ ...s }` per rifare i conti dei colpi e la
   * copia senza il campo è quello che deve vedere; ma lì la lettura dà undefined e non si rompe.
   * Le letture sulle copie le prende il test dopo questo, col confronto (ricontrollo del passo C).
   */
  function blindato(s: StatoDuello): StatoDuello {
    const guardia = (k: PropertyKey) => {
      if (k === "eventoCoperto") throw new Error("Lo schermo ha letto «eventoCoperto».");
    };
    return new Proxy(s, {
      get: (x, k, r) => (guardia(k), Reflect.get(x, k, r)),
      has: (x, k) => (guardia(k), Reflect.has(x, k)),
      getOwnPropertyDescriptor: (x, k) => (guardia(k), Reflect.getOwnPropertyDescriptor(x, k)),
      ownKeys: (x) => Reflect.ownKeys(x).filter((k) => k !== "eventoCoperto"),
    });
  }

  /** Tutto quello che lo schermo calcola da uno stato per disegnarlo e per i menu, sul lato di turno. */
  function tuttoLoSchermo(s: StatoDuello): unknown {
    const l = s.diTurno;
    const g = s.giocatori[l];
    const creature = ([0, 1] as Lato[]).flatMap((lato) => [s.giocatori[lato].attiva, ...s.giocatori[lato].panchina].flatMap((ig) => (ig ? [{ lato, id: ig.carta }] : [])));
    const posti = (["attiva", ...g.panchina.map((_, k) => k)] as const).filter((p) => p !== "attiva" || g.attiva);
    const avversaria = s.giocatori[altroLato(l)].attiva;
    return {
      segno: segnoEvento(s),
      foglio: spiegaEvento(s),
      gemme: [gemmeMana(s, 0), gemmeMana(s, 1)],
      ritirata: costoRitirata(s, l),
      opzioneRitirata: opzioneRitirata(s, l),
      attacchi: opzioniAttacco(s, l),
      bloccate: g.mano.map((_, i) => motivoBloccata(s, l, i)),
      scelte: g.mano.map((_, i) => scelteMano(s, l, i)),
      rilasci: g.mano.map((_, i) => rilasciMano(s, l, i)),
      suCreature: posti.map((p) => scelteSuCreatura(s, l, p)),
      note: creature.map((c) => notaArsura(s, c.id)),
      deboli: creature.map((c) => debolezzaResistenza(s, c.lato, c.id)),
      // Col danno vero del colpo, così i due conti arrivano a rifarlo sulla copia dello stato.
      colpo: g.attiva && avversaria ? [abilitaNelColpo(s, l, calcolaColpo(s, l, g.attiva, avversaria, s.turno).danno), brancoNelColpo(s, l, calcolaColpo(s, l, g.attiva, avversaria, s.turno).danno)] : null,
    };
  }

  it("le funzioni dello schermo non leggono mai l'evento coperto, nemmeno con il Rigenera e la Fotosintesi in campo", () => {
    const rigenera = ID_FORME.find((id) => forma(id).attacco.effetto?.e === "rigenera")!;
    const fotosintesi = idRisveglio("muschietto");
    expect(forma(fotosintesi).abilita).toBe("fotosintesi");
    const stati: StatoDuello[] = [];
    for (let seme = 1; seme <= 16; seme++) {
      let s = preparato(seme);
      for (const turno of [1, 2]) stati.push((s = finoAlTurno(s, turno)));
    }
    for (const [mio, suo] of [
      [rigenera, fotosintesi],
      [fotosintesi, rigenera],
    ]) {
      for (const turno of [1, 2]) {
        const s = tavolo({ evento: null, turno, mio: inGioco(mio, 30), suo: inGioco(suo, 30), panchinaMia: [inGioco(fotosintesi, 20)], manoMia: ["borraccia", "fonte"], mana: 3, manaMassimo: 2 });
        s.eventoCoperto = "arsura";
        stati.push(s);
      }
    }
    for (const s of stati) {
      expect(s.evento).toBeNull();
      expect(s.eventoCoperto).toBeDefined();
      for (const e of EVENTI) {
        const x = structuredClone(s);
        x.eventoCoperto = e;
        expect(() => tuttoLoSchermo(blindato(x)), `turno ${x.turno}, ${e}`).not.toThrow();
      }
    }
    // Il Proxy si rompe davvero, e le note dell'Arsura ci sono: senza, il test non guarderebbe niente.
    expect(() => blindato(stati[0]).eventoCoperto).toThrow(/eventoCoperto/);
    const arrivata = tavolo({ evento: "arsura", mio: inGioco(rigenera, 30), suo: inGioco(fotosintesi, 30) });
    expect((tuttoLoSchermo(blindato(arrivata)) as { note: Array<string | null> }).note.filter(Boolean)).toHaveLength(2);
    expect(stati).toHaveLength(36);
  });

  // I due conti che lo schermo rifà su una copia dello stato (`brancoNelColpo`, e `abilitaNelColpo`
  // per il Focolare), sui tavoli dove contano davvero: due compagne dello stesso tipo e chi porta il
  // Focolare in panchina, contro ogni base. Una lettura del coperto lì dentro sfugge al Proxy qui
  // sopra; il confronto la prende se cambia una risposta (ricontrollo del passo C).
  it("Branco e Focolare, rifatti su una copia dello stato, rispondono uguale qualunque evento sia coperto", () => {
    let tavoli = 0;
    let branco = 0;
    let focolare = 0;
    for (const id of ID_FORME.filter((f) => forma(f).attacco.effetto?.e === "branco")) {
      const compagne = ID_CARTE.filter((c) => eBase(c) && forma(c).tipo === forma(id).tipo).slice(0, 2);
      for (const dif of ID_CARTE.filter(eBase)) {
        const s = tavolo({ evento: null, turno: 2, mio: inGioco(id), suo: inGioco(dif), panchinaMia: [...compagne.map((c) => inGioco(c)), inGioco(idRisveglio("tizzone"))] });
        const risposte = EVENTI.map((e) => {
          const x = structuredClone(s);
          x.eventoCoperto = e;
          const quanto = calcolaColpo(x, 0, x.giocatori[0].attiva!, x.giocatori[1].attiva!, x.turno).danno;
          const b = brancoNelColpo(x, 0, quanto);
          const a = abilitaNelColpo(x, 0, quanto);
          if (e === EVENTI[0]) {
            if (b) branco++;
            if (a?.some((y) => y.abilita === "focolare")) focolare++;
          }
          return JSON.stringify([b, a, opzioniAttacco(x, 0)]);
        });
        expect(new Set(risposte).size, `${id} contro ${dif}`).toBe(1);
        tavoli++;
      }
    }
    // I numeri dicono che i due conti sulla copia sono partiti davvero, non solo che le risposte sono uguali.
    expect(tavoli).toBeGreaterThan(50);
    expect(branco).toBeGreaterThan(50);
    expect(focolare).toBeGreaterThan(0);
  });
});

describe("le gemme del mana", () => {
  const favillo = () => inGioco("favillo");
  const grevo = () => inGioco("grevo");

  it("senza eventi: otto gemme, accese quelle da spendere", () => {
    const g = gemmeMana(tavolo({ evento: null, mio: favillo(), suo: grevo(), mana: 5, manaMassimo: 7 }), 0);
    expect(g.evento).toBeNull();
    expect(g.normali).toEqual(["piena", "piena", "piena", "piena", "piena", "vuota", "vuota", "chiusa"]);
    expect(g.etichetta).toBe("Mana 5 su 7.");
  });

  it("Luna piena: la gemma in più è la luna, accesa per ultima nel tuo turno, spenta nell'altro, tratteggiata prima dell'arrivo", () => {
    const s = tavolo({ evento: "luna-piena", mio: favillo(), suo: grevo(), mana: 9 });
    const mia = gemmeMana(s, 0);
    expect(mia.evento).toEqual({ evento: "luna-piena", stato: "piena" });
    expect(mia.normali).toEqual(Array(8).fill("piena"));
    expect(mia.etichetta).toBe("Mana 9 su 9, uno è della Luna piena.");
    s.giocatori[0].mana = 3;
    expect(gemmeMana(s, 0).normali.filter((x) => x === "piena")).toHaveLength(2);
    // Il «su» resta quello del turno mentre si spende (revisione del passo C).
    expect(gemmeMana(s, 0).etichetta).toBe("Mana 3 su 9, uno è della Luna piena.");
    s.giocatori[0].mana = 0;
    expect(gemmeMana(s, 0).evento!.stato).toBe("vuota");
    expect(gemmeMana(s, 0).etichetta).toBe("Mana 0 su 9.");
    // L'avversario fuori dal suo turno: la luna c'è, spenta, e il suo massimo è quello della curva.
    expect(gemmeMana(s, 1).evento).toEqual({ evento: "luna-piena", stato: "vuota" });
    expect(gemmeMana(s, 1).etichetta).toBe("Mana 0 su 8.");
    // Con un massimo sotto 8 la gemma in più non è la nona: «4 su 4», poi «1 su 4».
    const presto = tavolo({ evento: "luna-piena", mio: favillo(), suo: grevo(), turno: 5, mana: 4, manaMassimo: 3 });
    expect(gemmeMana(presto, 0).etichetta).toBe("Mana 4 su 4, uno è della Luna piena.");
    presto.giocatori[0].mana = 1;
    expect(gemmeMana(presto, 0).etichetta).toBe("Mana 1 su 4, uno è della Luna piena.");
    // La promozione che chiude il turno dell'arrivo: il segno è pieno, ma la Luna non ha dato niente.
    const promozione = tavolo({ evento: "luna-piena", mio: favillo(), suo: grevo(), turno: 4, mana: 0, manaMassimo: 2 });
    promozione.fase = "promozione";
    promozione.dopoPromozione = "inizio-turno";
    expect(gemmeMana(promozione, 0).etichetta).toBe("Mana 0 su 2.");
    const annunciata = tavolo({ evento: "luna-piena", mio: favillo(), suo: grevo(), turno: 3, mana: 2, manaMassimo: 2 });
    expect(gemmeMana(annunciata, 0).evento!.stato).toBe("attesa");
    expect(gemmeMana(annunciata, 0).etichetta).toBe("Mana 2 su 2, dal giro 3 uno in più per la Luna piena.");
  });

  it("Stelle cadenti: tratteggiata con la promessa, e la penalità del prossimo turno si dice", () => {
    const s = tavolo({ evento: "stelle-cadenti", mio: favillo(), suo: grevo(), mana: 4 });
    expect(gemmeMana(s, 0).evento).toBeNull();
    s.giocatori[1].stelle = true;
    expect(gemmeMana(s, 1).evento).toEqual({ evento: "stelle-cadenti", stato: "attesa" });
    expect(gemmeMana(s, 1).etichetta).toContain("nel prossimo turno uno in più per le Stelle cadenti");
    s.giocatori[0].menoMana = 2;
    expect(gemmeMana(s, 0).etichetta).toBe("Mana 4 su 8, 2 in meno al prossimo turno.");
  });

  it("durante la scritta dell'arrivo la luna smette di essere tratteggiata, ma non si accende: il mana la Luna lo dà dal turno dopo", () => {
    const s = finoAlTurno(preparato(5, "luna-piena"), 4);
    const s1 = esegui(s, s.diTurno, { a: "passa" });
    const vista = structuredClone(s);
    let visto = false;
    for (const v of s1.registro.slice(s.registro.length)) {
      applicaVoce(vista, v, null);
      if (v.v !== "evento" || v.momento !== "arrivo") continue;
      visto = true;
      const l = vista.diTurno;
      // La vista, che azzera il mana solo al turno dopo, ha ancora quello avanzato a chi giocava:
      // con il solo segno arrivato la luna si sarebbe accesa con un mana che la Luna non ha dato.
      expect(vista.giocatori[l].mana).toBeGreaterThan(0);
      expect(gemmeMana(vista, l, s1.registro).evento!.stato).toBe("attesa");
      for (const lato of [0, 1] as Lato[]) {
        const g = gemmeMana(vista, lato, s1.registro, true);
        expect(g.evento, `lato ${lato}`).toEqual({ evento: "luna-piena", stato: "vuota" });
        expect(g.etichetta, `lato ${lato}`).not.toMatch(/Luna/);
      }
    }
    expect(visto).toBe(true);
  });

  it("il «su» resta quello del turno anche sopra il massimo senza eventi: il primo turno di chi gioca per secondo, e la Rete", () => {
    // Al turno 2 chi gioca per secondo ha 2 mana col massimo a 1: diceva «2 su 2», poi «0 su 1».
    const secondo = finoAlTurno(preparato(5, null), 2);
    const l = secondo.diTurno;
    expect([secondo.giocatori[l].mana, secondo.giocatori[l].manaMassimo]).toEqual([2, 1]);
    expect(gemmeMana(secondo, l).etichetta).toBe("Mana 2 su 2.");
    secondo.giocatori[l].mana = 0;
    expect(gemmeMana(secondo, l).etichetta).toBe("Mana 0 su 2.");
    // La Rete giocata col mana pieno porta sopra il massimo, e il «su» resta lì mentre si spende.
    const s = finoAlTurno(preparato(5, null), 7);
    const m = s.diTurno;
    s.giocatori[m].mano.push("rete");
    const s1 = esegui(s, m, { a: "aiuto", mano: s.giocatori[m].mano.length - 1 });
    const dopo = s1.giocatori[m].mana;
    expect(dopo).toBeGreaterThan(s1.giocatori[m].manaMassimo);
    expect(gemmeMana(s1, m).etichetta).toBe(`Mana ${dopo} su ${dopo}.`);
    s1.giocatori[m].mana = 1;
    expect(gemmeMana(s1, m).etichetta).toBe(`Mana 1 su ${dopo}.`);
    // Rigiocata, la Rete non si legge nel «su» prima della sua voce: il registro vero, che lo
    // schermo passa per le Stelle, ce l'ha già.
    const vista = structuredClone(s);
    let prima = 0;
    for (const v of s1.registro.slice(s.registro.length)) {
      if (v.v === "mana") {
        expect(gemmeMana(vista, m, s1.registro).etichetta).toMatch(new RegExp(` su ${s.giocatori[m].manaMassimo}\\.$`));
        prima++;
      }
      applicaVoce(vista, v, null);
    }
    expect(prima).toBe(1);
  });
});

/**
 * Un duello mossa per mossa fra due avversari automatici sulla via Aggro (quella delle forme col
 * Branco), con l'evento imposto; `dopo` vede lo stato prima e dopo ogni mossa.
 */
function duelloAMosse(seme: number, evento: Evento, dopo: (s0: StatoDuello, s1: StatoDuello, m: { lato: Lato; az: Azione }) => void): void {
  const i = seme % 3;
  const j = Math.floor(seme / 3) % 3;
  let s = nuovoDuello({ seme, mazzi: [MAZZI_INIZIALI[i].carte, MAZZI_INIZIALI[j].carte], nomi: ["Tu", "Rino"], evento });
  s = preparaIA(s, 0, 2);
  s = preparaIA(s, 1, 2);
  for (let passi = 0; passi < 900 && s.fase !== "fine"; passi++) {
    const lato = chiTocca(s);
    const az = mossaIA(s, lato, 2, "aggro");
    const s1 = esegui(s, lato, az);
    dopo(s, s1, { lato, az });
    s = s1;
  }
}

describe("in duelli interi, come li rigioca lo schermo", () => {
  it("la stella accesa a inizio turno se e solo se il mana del turno dice le Stelle; la promessa segue lo stato vero", () => {
    let conStelle = 0;
    let promesse = 0;
    for (let seme = 1; seme <= 24; seme++) {
      duelloAMosse(seme, "stelle-cadenti", (s0, s1, m) => {
        const vista = structuredClone(s0);
        let inizio: Lato | null = null;
        for (const v of s1.registro.slice(s0.registro.length)) {
          applicaVoce(vista, v, m);
          if (v.v === "turno") inizio = v.lato;
          else if (v.v === "mana" && v.lato !== null && v.lato === inizio) {
            // Lo schermo passa il registro VERO, più avanti della vista: non deve contare.
            const gemme = gemmeMana(vista, v.lato, s1.registro);
            const dice = v.testo.includes("per le Stelle cadenti");
            expect(gemme.evento?.stato === "piena", `seme ${seme}: ${v.testo}`).toBe(dice);
            // Il «su» del turno comprende la stella: spendendo non cambia.
            const g = vista.giocatori[v.lato];
            const su = dice ? Math.min(MANA_MASSIMO_EVENTI, g.manaMassimo + 1) : g.manaMassimo;
            expect(gemme.etichetta, `seme ${seme}: ${v.testo}`).toMatch(new RegExp(`^Mana ${g.mana} su ${Math.max(g.mana, su)}[,.]`));
            if (dice) conStelle++;
            inizio = null;
          }
          if (v.v === "messaggio" && v.evento === "stelle-cadenti" && v.lato !== null) {
            expect(gemmeMana(vista, v.lato, s1.registro).evento).toEqual({ evento: "stelle-cadenti", stato: "attesa" });
            promesse++;
          }
        }
        for (const l of [0, 1] as Lato[]) expect(!!vista.giocatori[l].stelle, `seme ${seme}`).toBe(!!s1.giocatori[l].stelle);
      });
    }
    // Il numero dice che il test ha guardato davvero qualcosa: in 24 duelli i KO sono decine.
    expect(conStelle).toBeGreaterThan(20);
    expect(promesse).toBeGreaterThanOrEqual(conStelle);
  }, 20_000);

  it("il Branco si annuncia quando cambia il colpo, e il conto sulla vista torna", () => {
    let colpi = 0;
    let annunciati = 0;
    for (let seme = 1; seme <= 24; seme++) {
      duelloAMosse(seme, EVENTI[seme % 4], (s0, s1, m) => {
        const vista = structuredClone(s0);
        let chi: Lato | null = null;
        for (const v of s1.registro.slice(s0.registro.length)) {
          const passo = passoDelColpo(v, chi);
          chi = passo.chi;
          if (passo.colpo !== null && v.v === "danno") {
            colpi++;
            const b = brancoNelColpo(vista, passo.colpo, v.quanto);
            const att = vista.giocatori[passo.colpo].attiva!;
            if (forma(att.carta).attacco.effetto?.e !== "branco") expect(b).toBeNull();
            if (b) {
              annunciati++;
              expect(b.n).toBe(Math.min(TETTO_BRANCO, BRANCO * b.compagne.length));
              expect(b.compagne.length).toBeGreaterThan(0);
              for (const k of b.compagne) expect(forma(vista.giocatori[passo.colpo].panchina[k].carta).tipo).toBe(forma(att.carta).tipo);
            }
          }
          applicaVoce(vista, v, m);
        }
      });
    }
    expect(colpi).toBeGreaterThan(150);
    expect(annunciati).toBeGreaterThan(0);
  }, 20_000);
});

describe("il Branco nel colpo", () => {
  const att = conBranco("brace");
  const colpo = (s: StatoDuello) => calcolaColpo(s, 0, s.giocatori[0].attiva!, s.giocatori[1].attiva!).danno;

  it("dice quanto ha aggiunto e chi in panchina, solo se ha cambiato i danni", () => {
    const s = tavolo({ evento: null, turno: 3, mio: inGioco(att), suo: inGioco("grevo"), panchinaMia: [inGioco("muschietto"), inGioco("favillo")] });
    const b = brancoNelColpo(s, 0, colpo(s))!;
    expect(b).toEqual({ n: 10, lato: 0, compagne: [1], frase: "Branco: 10 danni in più.", breve: "Branco +10" });
    // Un danno che non è quello del colpo (il registro dice altro): nessuna spiegazione inventata.
    expect(brancoNelColpo(s, 0, colpo(s) + 10)).toBeNull();
    // Senza compagne dello stesso tipo, o con un attacco senza Branco: niente.
    const sola = tavolo({ evento: null, turno: 3, mio: inGioco(att), suo: inGioco("grevo"), panchinaMia: [inGioco("muschietto")] });
    expect(brancoNelColpo(sola, 0, colpo(sola))).toBeNull();
    const senza = tavolo({ evento: null, turno: 3, mio: inGioco("favillo"), suo: inGioco("grevo"), panchinaMia: [inGioco("tizzone")] });
    expect(brancoNelColpo(senza, 0, colpo(senza))).toBeNull();
  });

  it("sul punto debole dice il bonus della regola, non il doppio: «Branco +30» con tre compagne, mai +60", () => {
    let provati = 0;
    for (const id of ID_FORME.filter((f) => forma(f).attacco.effetto?.e === "branco")) {
      const tipo = forma(id).tipo;
      const debole = ID_CARTE.find((c) => eBase(c) && forma(c).debolezza === tipo)!;
      const compagne = ID_CARTE.filter((c) => eBase(c) && forma(c).tipo === tipo).slice(0, 3);
      expect(compagne, tipo).toHaveLength(3);
      for (const quante of [1, 3]) {
        const s = tavolo({ evento: null, turno: 3, mio: inGioco(id), suo: inGioco(debole), panchinaMia: compagne.slice(0, quante).map((c) => inGioco(c)) });
        const vero = calcolaColpo(s, 0, s.giocatori[0].attiva!, s.giocatori[1].attiva!);
        expect(vero.effetto, `${id} contro ${debole}`).toBe("debolezza");
        const b = brancoNelColpo(s, 0, vero.danno)!;
        const n = Math.min(TETTO_BRANCO, BRANCO * quante);
        expect(b, `${id} contro ${debole}`).toMatchObject({ n, frase: `Branco: ${n} danni in più.`, breve: `Branco +${n}` });
        // Il colpo è cresciuto del doppio: il raddoppio lo dice il «Punto debole!».
        const senza = tavolo({ evento: null, turno: 3, mio: inGioco(id), suo: inGioco(debole) });
        expect(vero.danno - colpo(senza), `${id} contro ${debole}`).toBe(2 * n);
        provati++;
      }
    }
    expect(provati).toBe(12);
  });

  it("anche il Focolare sul punto debole dice +10, non +20", () => {
    const focolare = idRisveglio("tizzone");
    const debole = ID_CARTE.find((c) => eBase(c) && forma(c).debolezza === "brace")!;
    const s = tavolo({ evento: null, turno: 3, mio: inGioco("favillo"), suo: inGioco(debole), panchinaMia: [inGioco(focolare)] });
    const vero = calcolaColpo(s, 0, s.giocatori[0].attiva!, s.giocatori[1].attiva!);
    expect(vero.effetto).toBe("debolezza");
    const senza = tavolo({ evento: null, turno: 3, mio: inGioco("favillo"), suo: inGioco(debole), panchinaMia: [inGioco("tizzone")] });
    expect(vero.danno - colpo(senza)).toBe(2 * FOCOLARE);
    expect(abilitaNelColpo(s, 0, vero.danno)).toEqual([
      { abilita: "focolare", lato: 0, frase: `Focolare: ${FOCOLARE} danni in più.`, breve: `Focolare +${FOCOLARE}` },
    ]);
    // Senza il punto debole il conto è lo stesso di prima.
    const neutro = ID_CARTE.find((c) => eBase(c) && forma(c).debolezza !== "brace" && forma(c).resistenza !== "brace" && forma(c).tipo !== "pietra" && forma(c).tipo !== "ombra")!;
    const s2 = tavolo({ evento: null, turno: 3, mio: inGioco("favillo"), suo: inGioco(neutro), panchinaMia: [inGioco(focolare)] });
    expect(abilitaNelColpo(s2, 0, colpo(s2))![0].breve).toBe(`Focolare +${FOCOLARE}`);
  });

  it("col Focolare in panchina il Branco conta solo il suo: la Brace che porta il Focolare è anche una compagna", () => {
    const focolare = idRisveglio("tizzone");
    expect(forma(focolare)).toMatchObject({ tipo: "brace", abilita: "focolare" });
    const s = tavolo({ evento: null, turno: 3, mio: inGioco(att), suo: inGioco("grevo"), panchinaMia: [inGioco(focolare)] });
    const b = brancoNelColpo(s, 0, colpo(s))!;
    expect(b.n).toBe(10);
    expect(b.compagne).toEqual([0]);
  });

  it("su tutti i tavoli Branco e Focolare annunciano la parte che le regole mettono davvero prima del ×2", () => {
    const r = annunciContro();
    expect(r.diversi).toEqual([]);
    expect(r.branco).toBeGreaterThan(0);
    expect(r.focolare).toBeGreaterThan(0);
    expect(r.insieme).toBeGreaterThan(0);
    // Coi numeri di oggi il tetto non taglia mai: Branco e Focolare insieme sommano proprio quello
    // che mettono. Se un giorno taglia, va riletto il Focolare «sempre +10» del README.
    expect(r.tagliati).toBe(0);
  });
});

describe("l'Arsura sulle cure", () => {
  const rigenera = ID_FORME.find((id) => forma(id).attacco.effetto?.e === "rigenera")!;
  const fotosintesi = idRisveglio("muschietto");

  it("Borraccia e Acqua di fonte dicono l'Arsura anche senza mana; prima dell'arrivo il motivo resta il mana", () => {
    const s = tavolo({ evento: "arsura", mio: inGioco("favillo", 30), suo: inGioco("grevo"), manoMia: ["borraccia", "fonte"], mana: 0 });
    expect(motivoBloccata(s, 0, 0)).toBe("C'è l'Arsura: niente cure fino alla fine del duello.");
    expect(motivoBloccata(s, 0, 1)).toBe("C'è l'Arsura: niente cure fino alla fine del duello.");
    const prima = tavolo({ evento: "arsura", mio: inGioco("favillo", 30), suo: inGioco("grevo"), manoMia: ["borraccia"], mana: 0, turno: 3 });
    expect(motivoBloccata(prima, 0, 0)).toMatch(/^Costa \d mana: ne hai 0\.$/);
  });

  it("il Rigenera e la Fotosintesi non promettono una cura che non c'è", () => {
    const s = tavolo({ evento: "arsura", mio: inGioco(rigenera), suo: inGioco("grevo") });
    expect(notaArsura(s, rigenera)).toBe("C'è l'Arsura: il Rigenera non toglie danni.");
    expect(notaArsura(s, fotosintesi)).toBe("C'è l'Arsura: la Fotosintesi non cura.");
    expect(notaArsura(s, "favillo")).toBeNull();
    expect(opzioniAttacco(s, 0)[0].testo).toContain("C'è l'Arsura: il Rigenera non toglie danni.");
    const senza = tavolo({ evento: "burrasca", mio: inGioco(rigenera), suo: inGioco("grevo") });
    expect(notaArsura(senza, rigenera)).toBeNull();
    expect(opzioniAttacco(senza, 0)[0].testo).not.toContain("Arsura");
  });
});

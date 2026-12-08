import { describe, expect, it } from "vitest";
import { AVVERSARI, MAESTRI, PALESTRE, SIGILLI_PER_IL_FARO, avversario, sfidantiDi } from "../src/avventura/avversari.ts";
import { REGIONI } from "../src/avventura/regioni.ts";
import {
  apriBustaPartita,
  esitoDuello,
  nuovaPartita,
  partitaValida,
  puoSfidare,
  salvaMazzo,
  scegliMazzoIniziale,
  semeDuello,
  type Partita,
} from "../src/avventura/partita.ts";
import { CARTE_PER_BUSTA } from "../src/carte/buste.ts";
import { CARTE_PER_MAZZO, MAZZI_INIZIALI, problemiMazzo } from "../src/carte/mazzi.ts";
import { chiTocca, esegui, nuovoDuello } from "../src/duello/regole.ts";
import { mossaIA, preparaIA, turnoIA, type Livello } from "../src/duello/ia.ts";
import type { Via } from "../src/carte/modello.ts";
import { TIPI } from "../src/motore/tipi.ts";
import { ULTIMO_TURNO, finitoAMazzoVuoto } from "./vie.ts";

describe("gli avversari", () => {
  it("hanno mazzi validi, un posto (palestra o regione) e richieste che portano da qualche parte", () => {
    const ids = new Set(AVVERSARI.map((a) => a.id));
    expect(ids.size).toBe(AVVERSARI.length);
    for (const a of AVVERSARI) {
      expect(problemiMazzo(a.mazzo), a.id).toEqual([]);
      expect(PALESTRE.some((x) => x.id === a.luogo) || REGIONI.some((r) => r.id === a.luogo), a.id).toBe(true);
      for (const r of a.richiede ?? []) expect(ids.has(r), `${a.id} richiede ${r}`).toBe(true);
      expect(a.buste.length, a.id).toBeGreaterThan(0);
    }
  });

  it("ogni palestra ha due membri e un maestro che dà il sigillo del suo tipo", () => {
    for (const l of PALESTRE) {
      const qui = sfidantiDi(l.id);
      expect(qui, l.id).toHaveLength(3);
      const maestri = qui.filter((a) => a.sigillo);
      expect(maestri, l.id).toHaveLength(1);
      expect(maestri[0].sigillo).toBe(l.tipo);
      expect([...(maestri[0].richiede ?? [])].sort()).toEqual(qui.filter((a) => !a.sigillo).map((a) => a.id).sort());
    }
    expect(new Set(MAESTRI.map((m) => m.sigillo)).size).toBe(TIPI.length);
    expect(SIGILLI_PER_IL_FARO).toBe(TIPI.length);
  });
});

/** Batte tutti nell'ordine in cui la storia li apre; restituisce la partita e l'ordine seguito. */
function giocaTutto(p0: Partita): { partita: Partita; ordine: string[] } {
  let p = p0;
  const ordine: string[] = [];
  const restanti = new Set(AVVERSARI.map((a) => a.id));
  while (restanti.size) {
    const prossimo = [...restanti].find((id) => puoSfidare(p, id).si);
    if (!prossimo) throw new Error(`Bloccato: nessuno sfidabile fra ${[...restanti].join(", ")}`);
    p = esitoDuello(p, prossimo, "vinto").partita;
    ordine.push(prossimo);
    restanti.delete(prossimo);
  }
  return { partita: p, ordine };
}

describe("la strada dell'avventura", () => {
  const conMazzo = () => scegliMazzoIniziale(nuovaPartita(7), "ondina");

  it("senza un mazzo non si sfida nessuno", () => {
    const p = nuovaPartita(7);
    const r = puoSfidare(p, "rocco");
    expect(r.si).toBe(false);
    if (!r.si) expect(r.perche).toMatch(/Mazzi/);
  });

  it("il maestro aspetta i suoi membri, il campione i due sigilli della regione, Nico tutti e sei", () => {
    const p = conMazzo();
    expect(puoSfidare(p, "rocco").si).toBe(true);
    const no = puoSfidare(p, "brunilde");
    expect(no.si).toBe(false);
    if (!no.si) expect(no.perche).toMatch(/Rocco e Lia/);
    const campione = puoSfidare(p, "gaspare");
    expect(campione.si).toBe(false);
    if (!campione.si) expect(campione.perche).toBe("Servono i 2 sigilli della regione: ne hai 0.");
    const nico = puoSfidare(p, "nico-faro");
    expect(nico.si).toBe(false);
    if (!nico.si) expect(nico.perche).toBe("Servono tutti e sei i sigilli: ne hai 0.");
    let q = esitoDuello(p, "rocco", "vinto").partita;
    q = esitoDuello(q, "lia", "vinto").partita;
    expect(puoSfidare(q, "brunilde").si).toBe(true);
    q = esitoDuello(q, "brunilde", "vinto").partita;
    const mezzo = puoSfidare(q, "gaspare");
    if (!mezzo.si) expect(mezzo.perche).toBe("Servono i 2 sigilli della regione: ne hai 1.");
    expect(mezzo.si).toBe(false);
    // Un campione chiede i sigilli della SUA regione: quelli delle altre non bastano.
    q = { ...q, sigilli: ["brace", "germoglio", "marea", "tuono", "ombra"] };
    expect(puoSfidare(q, "gaspare").si).toBe(false);
    expect(puoSfidare(q, "selene").si).toBe(true);
    expect(puoSfidare(q, "nico-faro").si).toBe(false);
  });

  it("si può arrivare fino in cima: sei sigilli, il Faro si apre, il finale si segna", () => {
    const { partita, ordine } = giocaTutto(conMazzo());
    expect(ordine.slice(-4)).toEqual(["gaspare", "selene", "aurelio", "nico-faro"]);
    expect([...partita.sigilli].sort()).toEqual([...TIPI].sort());
    expect(partita.storia["faro-aperto"]).toBe(true);
    expect(partita.storia["finale"]).toBe(true);
  });

  it("vittoria, rivincita, sconfitta: buste e sigilli giusti", () => {
    let p = conMazzo();
    p = esitoDuello(p, "rocco", "vinto").partita;
    p = esitoDuello(p, "lia", "vinto").partita;
    const prima = esitoDuello(p, "brunilde", "vinto");
    expect(prima.primaVittoria).toBe(true);
    expect(prima.sigillo).toBe("brace");
    expect(prima.buste).toEqual(avversario("brunilde").buste);
    const rivincita = esitoDuello(prima.partita, "brunilde", "vinto");
    expect(rivincita.primaVittoria).toBe(false);
    expect(rivincita.sigillo).toBeNull();
    expect(rivincita.buste).toEqual([avversario("brunilde").rivincita]);
    expect(rivincita.partita.sigilli).toEqual(["brace"]);
    const persa = esitoDuello(p, "brunilde", "perso");
    expect(persa.buste).toEqual([]);
    expect(persa.partita.sconfitte["brunilde"]).toBe(1);
    expect(esitoDuello(p, "brunilde", "pareggio").buste).toEqual([]);
  });

  it("le buste entrano nella collezione, e la stessa partita apre le stesse carte", () => {
    const p = conMazzo();
    const a = apriBustaPartita(p, "sorgente");
    const b = apriBustaPartita(p, "sorgente");
    expect(a.carte).toEqual(b.carte);
    expect(a.carte).toHaveLength(CARTE_PER_BUSTA);
    expect(a.partita.busteAperte).toBe(1);
    // Una copia per carta: quelle della busta ora le hai una volta sola, e i doppioni sono già Conchiglie.
    for (const id of a.carte) expect(a.partita.collezione[id], id).toBe(1);
    expect(a.partita.conchiglie - p.conchiglie).toBe(a.doppioni.reduce((n, d) => n + d, 0));
    const seconda = apriBustaPartita(a.partita, "sorgente");
    expect(seconda.carte).not.toEqual(a.carte);
  });

  it("un mazzo si salva solo con carte che hai", () => {
    const p = conMazzo();
    const iniziale = p.mazzi[0].carte;
    const conUnaRara = [...iniziale.slice(0, CARTE_PER_MAZZO - 1), "vorago"];
    expect(salvaMazzo(p, 1, "Prova", conUnaRara).problemi.join(" ")).toMatch(/vorago/);
    const r = salvaMazzo(p, 1, "  ", [...iniziale].reverse());
    expect(r.problemi).toEqual([]);
    expect(r.partita.mazzi[1].nome).toBe("Mazzo 2");
  });

  it("i semi dei duelli cambiano a ogni duello, e la partita torna valida da JSON", () => {
    const p = conMazzo();
    const uno = semeDuello(p);
    const due = semeDuello(uno.partita);
    expect(uno.seme).not.toBe(due.seme);
    expect(partitaValida(JSON.parse(JSON.stringify(due.partita)))).toBe(true);
    expect(partitaValida({ ...p, mazzi: [] })).toBe(false);
    expect(partitaValida(null)).toBe(false);
  });
});

/**
 * Un duello fra due avversari automatici, come nel gioco: l'avversario (lato 1) gioca col suo
 * piano. La parola va a chi tocca (`chiTocca`): dopo una Nebbia tocca scartare a chi non è di turno.
 */
function duello(seme: number, mazzi: [string[], string[]], livelli: [Livello, Livello], piano?: Via) {
  let s = nuovoDuello({ seme, mazzi, nomi: ["giocatore", "avversario"] });
  s = preparaIA(s, 0, livelli[0]);
  s = preparaIA(s, 1, livelli[1]);
  for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
    const l = chiTocca(s);
    const p = l === 1 ? piano : undefined;
    s = s.fase === "turno" ? turnoIA(s, l, livelli[l], p) : esegui(s, l, mossaIA(s, l, livelli[l], p));
  }
  return s;
}

describe("la curva di difficoltà", () => {
  /**
   * Ogni mazzo iniziale (giocato dall'avversario automatico di livello 2, al posto della persona)
   * contro ogni avversario, col suo livello. Una persona gioca meglio, quindi sono pavimenti. Il controllo: i membri delle palestre (livello 1, il primo gradino ora che il
   * duello di prova non c'è più) si battono in media almeno due volte su tre, nessuno di loro è un
   * ostacolo, e nessun avversario è un muro (né una passeggiata) in media sui tre mazzi.
   *
   * Misurato il 06/12/2026 (fase 2, mana fino a 8), su questi semi: i membri in media il 75%, il più
   * duro (Gemma) il 58%. Rimisurato lo stesso giorno con le carte premio (3 a testa con tutti invece
   * di 2, 3 o 4 KO secondo l'avversario, brief §16): membri 72% (prima 76%, il più duro Lia col
   * 58%), maestri 50% (56%), campioni e Nico 40% (41%). Le soglie non sono cambiate e i mazzi
   * nemmeno. Le soglie stanno sotto con margine: 12 duelli per mazzo sono pochi.
   *
   * Dopo le correzioni della revisione (i premi messi da parte prima della carta in più, brief
   * §16): membri 67% (il più duro Rocco col 56%), maestri 49%, campioni e Nico 42%. Il margine dei
   * membri sulla soglia del 65% è sceso a meno di due punti, ma per i semi e non per la regola: il
   * nuovo ordine cambia quali carte finiscono nei premi, e su altri semi i due ordini danno lo stesso.
   *
   * Si stampano anche i duelli finiti a mazzo vuoto: con tre carte in meno da pescare (17) sono
   * passati da 21 a 181 su 792 (163 dopo la revisione), quasi tutti a un premio dalla fine (vedi il
   * brief, §16).
   *
   * Con le regole delle vie (passo A del brief delle vie, stesse soglie, stessi semi): coi mazzi
   * dei membri rifatti alla prima maniera (tre tipi e le cure) i membri scendevano al 58%, Nadia al
   * 44%. Quasi tutte le loro vittorie arrivavano dal mazzo finito di chi li sfida: le cure
   * allungavano i duelli fin lì. Tolte le cure ai membri e cambiati i tipi di Olga, Gemma e Nadia
   * (`avventura/avversari.ts`): membri 67% (il più duro, Ugo, 61%), maestri 42%, campioni e Nico
   * 44%. I duelli a mazzo vuoto sono 290 su 792, turni medi 18,5 (prima 15,1): portarli sotto il
   * 10% è il lavoro del passo B (brief delle vie, §14).
   *
   * Dopo il passo B (l'intelligenza che conta i colpi e guarda il mazzo, il Tramonto dall'8° giro
   * a +40, i mazzi degli sfidanti rifatti col piano, stesse soglie e stessi semi): membri 78% (il
   * più duro Ugo, 67%), maestri 54% (Brunilde 39%), campioni e Nico 50% (Selene 42%). A mazzo
   * vuoto 6 duelli su 792, turni medi 17,3, il più lungo al 23° turno: da qui il test controlla
   * anche le ultime due righe del §14. Con altri semi e il doppio dei duelli
   * (`scripts/misure-vie.ts`) i membri stanno al 74–75%, i maestri al 49–50%, i campioni al 45–48%.
   *
   * Col gameplay nuovo (08/12/2026, fase 1 del brief del gameplay: attacchi gratis, panchina
   * coperta, il livello 1 con l'ingenuità nuova; stesse soglie e stessi semi): membri 78% (i più
   * duri Olga e Gemma, 72%), maestri 43% (Brunilde 28%), campioni e Nico 48% (Gaspare 44%); nessun
   * duello a mazzo vuoto, il più lungo al 21° turno. Con l'ingenuità del livello 1 che evolveva solo
   * dopo aver giocato tutte le carte della mano i membri erano all'89% e Remo al 97%, oltre il tetto
   * del 95%. Con altri tre gruppi di semi i membri stanno fra il 71% e il 75%, i maestri fra il 38%
   * e il 44% (il più duro, Brunilde, scende fino al 17% in un gruppo).
   *
   * Coi 2 mana al primo turno di chi gioca per secondo e l'Utility con 10 PV in più (lo stesso
   * giorno, passo B-bis del brief del gameplay; stesse soglie e stessi semi): membri 82% (il più
   * duro Ugo, 72%), maestri 42% (Brunilde 19%), campioni e Nico 39% (Gaspare 28%); nessun duello a
   * mazzo vuoto, il più lungo al 22° turno. Chi comincia vince il 53%, e da qui il test lo tiene fra
   * il 40 e il 60% (brief del gameplay, §9). Con altri tre gruppi di semi i membri stanno fra il 73%
   * e il 78%, i maestri fra il 38% e il 42% (Brunilde fra il 19% e il 33%), campioni e Nico fra il
   * 43% e il 47%, chi comincia fra il 47% e il 53%. Coi danni del Control più bassi al posto dei PV
   * dell'Utility, Brunilde scendeva al 14%, sotto il 15% del test.
   *
   * Coi ruoli e il Risveglio (passo A della fase 2 del brief del gameplay, §13; i mazzi degli
   * sfidanti com'erano, stesse soglie e stessi semi): membri 71% (la più dura Vera, 58%), maestri
   * 44% (Folco 36%), campioni e Nico 40% (Nico 36%); nessun duello a mazzo vuoto, il più lungo al
   * 21° turno; chi comincia vince il 49%. Con altri tre gruppi di semi i membri stanno fra il 71% e
   * il 75% (il più duro fino al 56%), i maestri fra il 32% e il 45% (Ardesio scende al 22% in un
   * gruppo), campioni e Nico fra il 43% e il 45%, chi comincia fra il 41% e il 50%.
   *
   * Con la taratura dei ruoli (passo B della fase 2, §13: la bestia a 120 PV e 40 danni, il
   * Risveglio dal tuo 5° turno a 2 mana, la Carica di fase 1 a 40; stesse soglie e stessi semi; con
   * le correzioni della sua revisione, nell'IA la ritirata che salva una risvegliata viene prima di
   * un'evoluzione che le toglierebbe il mana): membri 72% (la più dura Olga, 56%), maestri 47%
   * (Brunilde 33%), campioni e Nico 31% (Nico 25%);
   * nessun duello a mazzo vuoto, il più lungo al 21° turno; chi comincia vince il 50%. Il più facile
   * è Nives, all'89%. Con altri quattro gruppi di semi i membri stanno fra il 70% e il 74% (il più
   * duro fino al 56%), i maestri fra il 36% e il 43% (Silvano e Ardesio fino al 25%), campioni e Nico
   * fra il 40% e il 42%, chi comincia fra il 45% e il 51%; il più facile arriva al 92% (Zeno).
   */
  it("i membri delle palestre si battono, nessuno è un muro", () => {
    const N = 12;
    const righe: string[] = [];
    const medie = new Map<string, number>();
    let mazzoVuoto = 0;
    let turnoMassimo = 0;
    let primoVince = 0;
    for (const a of AVVERSARI) {
      const quote = MAZZI_INIZIALI.map((m, i) => {
        let vinte = 0;
        for (let k = 1; k <= N; k++) {
          const s = duello(k * 7 + i, [m.carte, a.mazzo], [2, a.livello], a.piano);
          if (s.vincitore === 0) vinte++;
          if (s.vincitore === s.primo) primoVince++;
          if (finitoAMazzoVuoto(s)) mazzoVuoto++;
          turnoMassimo = Math.max(turnoMassimo, s.turno);
        }
        return vinte / N;
      });
      const media = quote.reduce((x, y) => x + y, 0) / quote.length;
      medie.set(a.id, media);
      righe.push(`${a.nome.padEnd(9)} L${a.livello}  ${quote.map((q) => `${Math.round(q * 100)}%`.padStart(5)).join("")}`);
    }
    console.log(`Vittorie dei mazzi iniziali (${MAZZI_INIZIALI.map((m) => m.nome).join(" / ")}):\n${righe.join("\n")}`);
    const duelli = AVVERSARI.length * MAZZI_INIZIALI.length * N;
    console.log(`Finiti a mazzo vuoto: ${mazzoVuoto} su ${duelli}; il duello più lungo al ${turnoMassimo}° turno`);
    console.log(`Chi comincia vince il ${Math.round((primoVince / duelli) * 100)}%`);
    const membri = AVVERSARI.filter((a) => a.livello === 1).map((a) => medie.get(a.id)!);
    expect(membri.reduce((x, y) => x + y, 0) / membri.length).toBeGreaterThanOrEqual(0.65);
    for (const m of membri) expect(m).toBeGreaterThanOrEqual(0.45);
    for (const [id, m] of medie) {
      expect(m, id).toBeGreaterThan(0.15);
      expect(m, id).toBeLessThan(0.95);
    }
    // Le ultime due righe del brief delle vie, §14, valgono anche nelle palestre.
    expect(mazzoVuoto / duelli).toBeLessThanOrEqual(0.1);
    expect(turnoMassimo).toBeLessThanOrEqual(ULTIMO_TURNO);
    // E chi comincia (brief del gameplay, §9), contato sugli stessi duelli.
    expect(primoVince / duelli).toBeGreaterThanOrEqual(0.4);
    expect(primoVince / duelli).toBeLessThanOrEqual(0.6);
  }, 60_000);
});

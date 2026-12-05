import type { IdSuono } from "../audio/elenco.ts";
import { carta, cartaCreatura, nomeTipo, testoAttacco } from "../carte/carte.ts";
import type { Attacco, CartaAiuto, Condizione, Requisito } from "../carte/modello.ts";
import {
  altro,
  dannoAtteso,
  energieDaScartare,
  energieMancanti,
  possibili,
  posti,
  prendi,
  puoMuoversi,
  puoPagare,
  pvRimasti,
  POSTI_PANCHINA,
  type Azione,
  type Bersaglio,
  type Giocatore,
  type InGioco,
  type Lato,
  type Posto,
  type StatoDuello,
  type Voce,
} from "../duello/regole.ts";

/**
 * La parte del duello che si può pensare senza schermo: come la «vista» (lo stato che si vede sul
 * tavolo) va avanti una voce del registro alla volta, che suono fa ogni voce, quali voci di menu ha
 * una carta. Niente DOM qui dentro, così i test lo controllano a migliaia di mosse.
 *
 * Perché una vista separata dallo stato vero: `esegui` fa tutto in un colpo (un attacco tira le
 * monete, toglie i PV, manda KO, dà il premio, passa il turno e fa pescare l'altro), ma sul tavolo
 * le cose devono succedere una dopo l'altra. Lo schermo parte dallo stato di prima, applica le
 * voci nuove con `applicaVoce` animandole, e alla fine si riallinea allo stato vero.
 */

/** Chi ha fatto la mossa che ha prodotto le voci, e quale: serve a capire le voci ambigue. */
export interface Mossa {
  lato: Lato;
  az: Azione;
}

/** Togliere una creatura dall'attiva la libera da condizioni e protezione (come nelle regole). */
function pulisci(ig: InGioco): void {
  ig.veleno = false;
  ig.stato = null;
  delete ig.paralisiFinoAlTurno;
  delete ig.protettaFinoAlTurno;
}

/** Toglie la prima copia di `id` da un elenco di carte (se c'è). */
function togliUna(v: string[], id: string): void {
  const k = v.indexOf(id);
  if (k >= 0) v.splice(k, 1);
}

/** L'attacco della mossa, se la mossa era un attacco di `lato` (per sapere i dettagli dell'effetto). */
function attaccoDellaMossa(vista: StatoDuello, mossa: Mossa | null, lato: Lato): Attacco | null {
  if (!mossa || mossa.az.a !== "attacca" || mossa.lato !== lato) return null;
  const att = vista.giocatori[lato].attiva;
  return att ? (cartaCreatura(att.carta).attacchi[mossa.az.attacco] ?? null) : null;
}

/**
 * Porta la vista avanti di una voce, cambiandola sul posto. Rifà quello che le regole hanno già
 * fatto, con le informazioni della voce e della mossa: a fine mossa la vista deve coincidere con
 * lo stato vero (lo verifica un test su centinaia di duelli). Due eccezioni note, che il
 * riallineamento di fine mossa sistema da solo: le carte pescate subito dopo un rimescolamento
 * (Vento nuovo) non sono quelle vere, e l'ordine del mazzo dopo una ricerca non si può sapere.
 */
export function applicaVoce(vista: StatoDuello, voce: Voce, mossa: Mossa | null): void {
  if (voce.lato === null) {
    if (voce.v === "fine") {
      vista.fase = "fine";
      vista.vincitore = voce.vincitore;
    }
    return;
  }
  const l = voce.lato;
  const g = vista.giocatori[l];
  const az = mossa?.az;
  const dalla = mossa?.lato === l;
  switch (voce.v) {
    case "pesca":
      g.mano.push(...g.mazzo.splice(0, voce.quante));
      break;
    case "in-campo": {
      // Dalla mano (Base in panchina) o dal mazzo (l'attacco che cerca una Base).
      if (az?.a === "panchina" && dalla) g.mano.splice(az.mano, 1);
      else togliUna(g.mazzo, voce.carta);
      // Le regole numerano le creature nello stesso ordine in cui entrano: stesso id.
      g.panchina.push({
        id: vista.prossimoId++,
        carta: voce.carta,
        sotto: [],
        energie: [],
        danni: 0,
        veleno: false,
        stato: null,
        entrataAlTurno: vista.turno,
      });
      break;
    }
    case "evolve": {
      if (az?.a === "evolvi" && dalla) g.mano.splice(az.mano, 1);
      else togliUna(g.mano, voce.carta);
      const ig = prendi(g, voce.posto);
      if (!ig) break;
      ig.sotto.push(ig.carta);
      ig.carta = voce.carta;
      ig.entrataAlTurno = vista.turno;
      ig.veleno = false;
      ig.stato = null;
      delete ig.paralisiFinoAlTurno;
      break;
    }
    case "energia":
      if (az?.a === "energia" && dalla) g.mano.splice(az.mano, 1);
      else togliUna(g.mano, voce.carta);
      prendi(g, voce.posto)?.energie.push(voce.carta);
      vista.energiaGiocata = true;
      break;
    case "aiuto": {
      if (az?.a === "aiuto" && dalla) g.mano.splice(az.mano, 1);
      else togliUna(g.mano, voce.carta);
      // Gli effetti che il registro racconta solo a parole (o non racconta) si applicano qui;
      // gli altri (pesca, cura, scambio, energie tolte) hanno la loro voce subito dopo.
      const c = carta(voce.carta) as CartaAiuto;
      const b = az?.a === "aiuto" ? az.bersaglio : undefined;
      switch (c.effetto) {
        case "cerca-base":
          if (b?.indice !== undefined) g.mano.push(...g.mazzo.splice(b.indice, 1));
          break;
        case "recupera-creatura":
          if (b?.indice !== undefined) g.mano.push(...g.scarti.splice(b.indice, 1));
          break;
        case "recupera-energie": {
          let prese = 0;
          for (let i = g.scarti.length - 1; i >= 0 && prese < 2; i--) {
            if (carta(g.scarti[i]).genere === "energia") {
              g.mano.push(g.scarti.splice(i, 1)[0]);
              prese++;
            }
          }
          break;
        }
        case "rimescola-7":
          g.mazzo.push(...g.mano);
          g.mano = [];
          break;
        case "guarisci":
          if (g.attiva) pulisci(g.attiva);
          break;
        default:
          break;
      }
      g.scarti.push(voce.carta);
      break;
    }
    case "danno": {
      const ig = prendi(g, voce.posto);
      if (ig) ig.danni += voce.quanto;
      break;
    }
    case "cura": {
      const ig = prendi(g, voce.posto);
      if (ig) ig.danni = Math.max(0, ig.danni - voce.quanto);
      break;
    }
    case "condizione": {
      const ig = g.attiva;
      if (!ig) break;
      if (voce.condizione === "guarita") {
        // Sveglia o fine della paralisi: il veleno resta. (Le Erbe hanno già pulito tutto sopra.)
        ig.stato = null;
        delete ig.paralisiFinoAlTurno;
      } else if (voce.condizione === "avvelenato") ig.veleno = true;
      else {
        ig.stato = voce.condizione;
        if (voce.condizione === "paralizzato") ig.paralisiFinoAlTurno = vista.turno + 1;
        else delete ig.paralisiFinoAlTurno;
      }
      break;
    }
    case "scambio": {
      if (az?.a === "promuovi" && dalla) {
        const nuova = g.panchina.splice(az.panchina, 1)[0];
        if (nuova) g.attiva = nuova;
        break;
      }
      // Ritirata e Fischietto scambiano la propria attiva; l'Esca quella dell'avversario.
      let i: number | undefined;
      if (az?.a === "ritirata" && dalla) i = az.panchina;
      else if (az?.a === "aiuto" && dalla && typeof az.bersaglio?.posto === "number") i = az.bersaglio.posto;
      else if (az?.a === "aiuto" && !dalla && typeof az.bersaglio?.avversario === "number") i = az.bersaglio.avversario;
      if (i === undefined || !g.attiva || !g.panchina[i]) break;
      const vecchia = g.attiva;
      pulisci(vecchia);
      g.attiva = g.panchina[i];
      g.panchina[i] = vecchia;
      if (az?.a === "ritirata") vista.ritirataFatta = true;
      break;
    }
    case "scarta-energia": {
      const ig = prendi(g, voce.posto);
      if (!ig || !ig.energie.length) break;
      // Quando è l'altro a togliere (Pugno di sabbia, gli attacchi che fanno perdere un'energia)
      // le regole prendono l'ultima attaccata; quando scarta chi ha la creatura, scelgono loro.
      const tipo = attaccoDellaMossa(vista, mossa, l)?.effetti.find((e) => e.e === "scarta-energia");
      const indici = !dalla && mossa ? [ig.energie.length - 1] : energieDaScartare(ig, voce.quante, tipo?.e === "scarta-energia" ? tipo.tipo : undefined);
      for (const i of indici) g.scarti.push(...ig.energie.splice(i, 1));
      break;
    }
    case "ko": {
      const ig = prendi(g, voce.posto);
      if (!ig) break;
      g.scarti.push(ig.carta, ...ig.sotto, ...ig.energie);
      if (voce.posto === "attiva") g.attiva = null;
      else g.panchina.splice(voce.posto, 1);
      break;
    }
    case "premio": {
      for (let k = 0; k < voce.quanti; k++) {
        const p = g.premi.shift();
        if (p) g.mano.push(p);
      }
      break;
    }
    case "turno":
      vista.fase = "turno";
      vista.turno = voce.turno;
      vista.diTurno = l;
      vista.energiaGiocata = false;
      vista.ritirataFatta = false;
      break;
    case "messaggio": {
      // La protezione è raccontata solo a parole: «… si mette al riparo.»
      const a = attaccoDellaMossa(vista, mossa, l);
      if (a?.effetti.some((e) => e.e === "protezione") && voce.testo.endsWith("si mette al riparo.") && g.attiva) {
        g.attiva.protettaFinoAlTurno = vista.turno + 1;
      }
      break;
    }
    case "moneta":
    case "attacco":
    case "fine":
      break;
  }
}

/**
 * La vista da cui partire quando entrambi hanno preparato il campo: lo stato dopo `prepara` ha già
 * il primo «Tocca a…» e la prima pescata, che invece vanno mostrati. Qui si tolgono (la carta
 * pescata torna in cima al mazzo) così `applicaVoce` li può rifare uno alla volta.
 */
export function primaDelleVoci(s: StatoDuello, voci: Voce[]): StatoDuello {
  const vista = structuredClone(s);
  for (const v of [...voci].reverse()) {
    if (v.v === "pesca" && v.lato !== null) {
      const g = vista.giocatori[v.lato];
      g.mazzo.unshift(...g.mano.splice(g.mano.length - v.quante, v.quante));
    } else if (v.v === "turno") vista.turno = v.turno - 1;
  }
  return vista;
}

/** Il suono di una voce del registro (null = in silenzio). */
export function suonoDi(v: Voce): IdSuono | null {
  switch (v.v) {
    case "pesca":
      return "pesca";
    case "in-campo":
    case "aiuto":
      return "carta";
    case "energia":
      return "energia";
    case "evolve":
      return "evoluzione";
    case "attacco":
      return "attacco";
    case "danno":
      return v.effetto === "debolezza" ? "colpo-forte" : "colpo";
    case "ko":
      return "ko";
    case "moneta":
      return "moneta";
    case "premio":
      return "premio";
    case "condizione":
      return v.condizione === "guarita" ? null : "condizione";
    case "cura":
      return "cura";
    default:
      return null;
  }
}

/**
 * Quanto resta a schermo una voce, in millisecondi, al ritmo «normale» (700 ms fra una mossa e
 * l'altra dell'avversario). Lo schermo la scala col ritmo scelto nelle impostazioni. Le tue mosse
 * semplici (giocare una carta) vanno più svelte: le hai appena decise, non serve leggerle.
 */
export function durataVoce(v: Voce, mia: boolean): number {
  const base: Record<Voce["v"], number> = {
    messaggio: 1000,
    moneta: 1300,
    pesca: 600,
    "in-campo": 900,
    evolve: 1200,
    energia: 900,
    aiuto: 1500,
    attacco: 900,
    danno: 1000,
    cura: 900,
    condizione: 1000,
    scambio: 900,
    "scarta-energia": 800,
    ko: 1200,
    premio: 1000,
    turno: 1100,
    fine: 700,
  };
  const svelta = mia && (v.v === "in-campo" || v.v === "energia" || v.v === "pesca" || v.v === "aiuto" || v.v === "evolve" || v.v === "scambio");
  return Math.round(base[v.v] * (svelta ? 0.6 : 1));
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Le voci dei menu: cosa si può fare con una carta, e perché no
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** Una creatura sul tavolo, da illuminare mentre si sceglie. */
export interface Mira {
  lato: Lato;
  posto: Posto;
}

export interface SceltaBersaglio {
  testo: string;
  nota?: string;
  azione: Azione;
  /** La carta da mostrare in grande mentre si decide. */
  carta: string;
  mira?: Mira;
}

/** Una voce di menu, in testo semplice (lo schermo la protegge e ci aggiunge le icone). */
export interface Scelta {
  testo: string;
  nota?: string;
  /** La mossa. Manca quando la voce apre una seconda scelta (`bersagli`) o è spenta. */
  azione?: Azione;
  bersagli?: SceltaBersaglio[];
  spenta?: boolean;
  mira?: Mira;
}

const NOMI_CONDIZIONE: Record<Condizione, string> = {
  avvelenato: "Veleno",
  addormentato: "Sonno",
  paralizzato: "Paralisi",
  confuso: "Confuso",
};
export function nomeCondizione(c: Condizione): string {
  return NOMI_CONDIZIONE[c];
}

/** Le condizioni di una creatura in campo, nell'ordine in cui si mostrano. */
export function condizioni(ig: InGioco): Condizione[] {
  const v: Condizione[] = [];
  if (ig.veleno) v.push("avvelenato");
  if (ig.stato) v.push(ig.stato);
  return v;
}

/** «attiva» o «panchina 2»: per distinguere due creature con lo stesso nome. */
export function dove(posto: Posto): string {
  return posto === "attiva" ? "attiva" : `panchina ${posto + 1}`;
}

function nomeIn(g: Giocatore, posto: Posto): string {
  const ig = prendi(g, posto);
  return ig ? `${carta(ig.carta).nome} (${dove(posto)})` : dove(posto);
}

function pvDi(ig: InGioco): string {
  return `PV ${pvRimasti(ig)}/${cartaCreatura(ig.carta).pv}`;
}

/** Perché una carta della mano adesso non si può giocare (null = si può). */
export function motivoBloccata(s: StatoDuello, lato: Lato, mano: number): string | null {
  const g = s.giocatori[lato];
  const id = g.mano[mano];
  if (id === undefined) return "Questa carta non c'è più.";
  if (s.fase !== "turno" || s.diTurno !== lato) return "Non è il tuo turno.";
  if (possibili(s, lato).some((m) => "mano" in m && m.mano === mano)) return null;
  const c = carta(id);
  if (c.genere === "energia") return s.energiaGiocata ? "Hai già dato un'energia in questo turno: una a turno." : "Non hai creature a cui darla.";
  if (c.genere === "creatura") {
    if (c.stadio === "base") return g.panchina.length >= POSTI_PANCHINA ? `La panchina è piena (${POSTI_PANCHINA} posti).` : "Adesso non si può mettere in campo.";
    const base = carta(c.evolveDa!).nome;
    if (s.turno < 3) return "Nel primo turno di ciascuno non si evolve niente.";
    const inCampo = posti(g).map((p) => prendi(g, p)!).filter((ig) => ig.carta === c.evolveDa);
    if (!inCampo.length) return `Si gioca sopra ${base}: non ce l'hai in campo.`;
    // Se c'è, è arrivata in questo turno: entrando in campo o evolvendo (un'evoluzione alla volta).
    if (inCampo.every((ig) => ig.sotto.length)) return `${base} si è appena evoluto: si evolve di nuovo dal prossimo turno.`;
    return `${base} è entrato in campo in questo turno: si evolve dal prossimo.`;
  }
  const motivi: Record<CartaAiuto["effetto"], string> = {
    "pesca-2": "Il mazzo è vuoto.",
    "cura-30": "Nessuna tua creatura ha danni da togliere.",
    "cura-tutto": "Nessuna tua creatura ha danni da togliere.",
    guarisci: "La tua creatura attiva sta già bene.",
    scambia: "Non hai creature in panchina.",
    "cerca-base": "Nel mazzo non ci sono creature Base.",
    "recupera-energie": "Negli scarti non ci sono energie.",
    "recupera-creatura": "Negli scarti non ci sono creature.",
    "rimuovi-energia": "Le creature avversarie non hanno energie.",
    "rimescola-7": "Non hai abbastanza carte.",
    richiama: "L'avversario non ha creature in panchina.",
  };
  return motivi[c.effetto];
}

/** Gli attacchi che l'energia `id` sbloccherebbe su `ig` (per suggerire a chi darla). */
export function sblocca(ig: InGioco, id: string): string[] {
  const dopo = [...ig.energie, id];
  return cartaCreatura(ig.carta)
    .attacchi.filter((a) => !puoPagare(ig.energie, a.costo) && puoPagare(dopo, a.costo))
    .map((a) => a.nome);
}

/** Descrive un bersaglio di un aiuto: chi o cosa, e la carta da mostrare. */
export function descriviBersaglio(s: StatoDuello, lato: Lato, c: CartaAiuto, b: Bersaglio): Omit<SceltaBersaglio, "azione"> {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  if (b.posto !== undefined) {
    const ig = prendi(g, b.posto)!;
    return { testo: nomeIn(g, b.posto), nota: pvDi(ig), carta: ig.carta, mira: { lato, posto: b.posto } };
  }
  if (b.avversario !== undefined) {
    const ig = prendi(av, b.avversario)!;
    const energie = ig.energie.length === 1 ? "1 energia" : `${ig.energie.length} energie`;
    return {
      testo: nomeIn(av, b.avversario),
      nota: `di ${av.nome} · ${pvDi(ig)} · ${energie}`,
      carta: ig.carta,
      mira: { lato: altro(lato), posto: b.avversario },
    };
  }
  const daScarti = c.effetto === "recupera-creatura";
  const id = (daScarti ? g.scarti : g.mazzo)[b.indice ?? 0];
  return { testo: carta(id).nome, nota: daScarti ? "dalla pila degli scarti" : "dal mazzo", carta: id };
}

/** Le voci del menu di una carta della mano: solo quello che le regole permettono adesso. */
export function scelteMano(s: StatoDuello, lato: Lato, mano: number): Scelta[] {
  const g = s.giocatori[lato];
  const id = g.mano[mano];
  const motivo = motivoBloccata(s, lato, mano);
  if (motivo || id === undefined) return [{ testo: "Adesso non si può giocare", nota: motivo ?? "", spenta: true }];
  const mosse = possibili(s, lato).filter((m) => "mano" in m && m.mano === mano);
  const c = carta(id);
  const scelte: Scelta[] = [];
  for (const m of mosse) {
    if (m.a === "panchina") scelte.push({ testo: "Metti in panchina", azione: m });
    else if (m.a === "evolvi") {
      const ig = prendi(g, m.posto)!;
      scelte.push({ testo: `Evolvi ${nomeIn(g, m.posto)}`, nota: pvDi(ig), azione: m, mira: { lato, posto: m.posto } });
    } else if (m.a === "energia") {
      const ig = prendi(g, m.posto)!;
      const nuovi = sblocca(ig, id);
      const nota = nuovi.length ? `sblocca ${nuovi.join(" e ")}` : `${ig.energie.length === 1 ? "ha 1 energia" : `ha ${ig.energie.length} energie`}`;
      scelte.push({ testo: `Dai energia a ${nomeIn(g, m.posto)}`, nota, azione: m, mira: { lato, posto: m.posto } });
    }
  }
  if (c.genere === "aiuto") {
    const aiuti = mosse.filter((m): m is Extract<Azione, { a: "aiuto" }> => m.a === "aiuto");
    if (aiuti.length === 1 && !aiuti[0].bersaglio) scelte.push({ testo: "Gioca", nota: c.testo, azione: aiuti[0] });
    else if (aiuti.length) {
      const bersagli = aiuti.map((m) => ({ ...descriviBersaglio(s, lato, c, m.bersaglio!), azione: m as Azione }));
      if (bersagli.length === 1) scelte.push({ testo: `Gioca su ${bersagli[0].testo}`, nota: c.testo, azione: bersagli[0].azione, mira: bersagli[0].mira });
      else scelte.push({ testo: "Gioca…", nota: c.testo, bersagli });
    }
  }
  return scelte;
}

/** Le mosse della mano che riguardano una creatura in campo (per il menu che si apre toccandola). */
export function scelteSuCreatura(s: StatoDuello, lato: Lato, posto: Posto): Scelta[] {
  const g = s.giocatori[lato];
  const ig = prendi(g, posto);
  if (!ig) return [];
  const scelte: Scelta[] = [];
  for (const m of possibili(s, lato)) {
    if (m.a === "energia" && m.posto === posto) {
      const id = g.mano[m.mano];
      if (scelte.some((x) => x.azione?.a === "energia" && g.mano[(x.azione as typeof m).mano] === id)) continue;
      const nuovi = sblocca(ig, id);
      scelte.push({ testo: `Dai ${carta(id).nome}`, nota: nuovi.length ? `sblocca ${nuovi.join(" e ")}` : undefined, azione: m });
    } else if (m.a === "evolvi" && m.posto === posto) {
      const id = g.mano[m.mano];
      if (scelte.some((x) => x.azione?.a === "evolvi" && g.mano[(x.azione as typeof m).mano] === id)) continue;
      scelte.push({ testo: `Evolvi in ${carta(id).nome}`, azione: m });
    } else if (m.a === "aiuto" && m.bersaglio?.posto === posto) {
      const id = g.mano[m.mano];
      if (scelte.some((x) => x.azione?.a === "aiuto" && g.mano[(x.azione as typeof m).mano] === id)) continue;
      scelte.push({ testo: `Usa ${carta(id).nome}`, nota: (carta(id) as CartaAiuto).testo, azione: m });
    }
  }
  return scelte;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Il trascinamento: dove si può lasciare una carta, e cosa succede
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Dove si lascia una carta trascinata: su una creatura precisa, nel posto dell'attiva, nella
 * propria panchina (il primo posto libero) o in un punto qualunque del tavolo (gli aiuti che non
 * chiedono un bersaglio sul campo).
 */
export type Approdo = { su: "creatura"; lato: Lato; posto: Posto } | { su: "attiva" } | { su: "panchina" } | { su: "tavolo" };

export interface Rilascio {
  approdo: Approdo;
  /** La mossa. Manca quando lasciarla lì apre una scelta (`bersagli`: quale carta del mazzo…). */
  azione?: Azione;
  bersagli?: SceltaBersaglio[];
  /** Cosa succede se la lasci lì: si legge mentre la carta ci sta sopra. */
  testo: string;
}

/**
 * Dove può andare la carta `mano` trascinata: una voce per ogni mossa che `possibili` permette.
 * Vuoto = adesso non va da nessuna parte (il perché lo dice `motivoBloccata`).
 *
 * Gli aiuti che prendono una carta dal mazzo o dagli scarti si lasciano sul tavolo e poi si
 * sceglie quale carta: sul campo non c'è niente da indicare.
 */
export function rilasciMano(s: StatoDuello, lato: Lato, mano: number): Rilascio[] {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const id = g.mano[mano];
  if (id === undefined) return [];
  const c = carta(id);
  const fuori: Rilascio[] = [];
  const daScegliere: SceltaBersaglio[] = [];
  for (const m of possibili(s, lato)) {
    if (!("mano" in m) || m.mano !== mano) continue;
    if (m.a === "panchina") fuori.push({ approdo: { su: "panchina" }, azione: m, testo: `${c.nome} va in panchina` });
    else if (m.a === "evolvi") fuori.push({ approdo: { su: "creatura", lato, posto: m.posto }, azione: m, testo: `${nomeIn(g, m.posto)} si evolve in ${c.nome}` });
    else if (m.a === "energia") {
      const nuovi = sblocca(prendi(g, m.posto)!, id);
      fuori.push({ approdo: { su: "creatura", lato, posto: m.posto }, azione: m, testo: `Energia a ${nomeIn(g, m.posto)}${nuovi.length ? `: sblocca ${nuovi.join(" e ")}` : ""}` });
    } else if (m.a === "aiuto") {
      const b = m.bersaglio;
      if (!b) fuori.push({ approdo: { su: "tavolo" }, azione: m, testo: `Gioca ${c.nome}` });
      else if (b.posto !== undefined) fuori.push({ approdo: { su: "creatura", lato, posto: b.posto }, azione: m, testo: `${c.nome} su ${nomeIn(g, b.posto)}` });
      else if (b.avversario !== undefined) {
        fuori.push({ approdo: { su: "creatura", lato: altro(lato), posto: b.avversario }, azione: m, testo: `${c.nome} su ${nomeIn(av, b.avversario)}` });
      } else daScegliere.push({ ...descriviBersaglio(s, lato, c as CartaAiuto, b), azione: m });
    }
  }
  if (daScegliere.length === 1) fuori.push({ approdo: { su: "tavolo" }, azione: daScegliere[0].azione, testo: `Gioca ${c.nome}: prendi ${daScegliere[0].testo}` });
  else if (daScegliere.length) fuori.push({ approdo: { su: "tavolo" }, bersagli: daScegliere, testo: `Gioca ${c.nome}, poi scegli quale carta` });
  return fuori;
}

/**
 * Dove può andare una creatura della TUA panchina trascinata: nel posto dell'attiva, per una
 * promozione (dopo un KO) o per una ritirata (che costa energie: il testo lo dice).
 */
export function rilasciPanchina(s: StatoDuello, lato: Lato, panchina: number): Rilascio[] {
  const g = s.giocatori[lato];
  const ig = g.panchina[panchina];
  if (!ig) return [];
  const nome = carta(ig.carta).nome;
  for (const m of possibili(s, lato)) {
    if (m.a === "promuovi" && m.panchina === panchina) return [{ approdo: { su: "attiva" }, azione: m, testo: `${nome} entra in campo` }];
    if (m.a === "ritirata" && m.panchina === panchina) {
      const costo = cartaCreatura(g.attiva!.carta).ritirata;
      const prezzo = costo ? `, scarti ${costo === 1 ? "un'energia" : `${costo} energie`}` : "";
      return [{ approdo: { su: "attiva" }, azione: m, testo: `Ritirata: entra ${nome}${prezzo}` }];
    }
  }
  return [];
}

export interface OpzioneAttacco {
  indice: number;
  attacco: Attacco;
  /** La mossa, se adesso si può fare. */
  azione?: Azione;
  /** Il danno previsto sull'attiva avversaria (monete a metà), già arrotondato. */
  previsto: number;
  /** Debolezza, resistenza o protezione del difensore che cambiano il colpo. */
  effetto: "debolezza" | "resistenza" | "protetta" | null;
  mancano: Requisito[];
  /** Perché no, se non si può. */
  motivo?: string;
  /** Che cosa fa oltre al danno (vuoto se niente). */
  testo: string;
}

/** Gli attacchi dell'attiva di `lato`, con quello che serve per sceglierli. */
export function opzioniAttacco(s: StatoDuello, lato: Lato): OpzioneAttacco[] {
  const g = s.giocatori[lato];
  const att = g.attiva;
  if (!att) return [];
  const dif = s.giocatori[altro(lato)].attiva;
  const mosse = possibili(s, lato);
  const c = cartaCreatura(att.carta);
  return c.attacchi.map((a, indice) => {
    const azione = mosse.find((m) => m.a === "attacca" && m.attacco === indice);
    const mancano = energieMancanti(att.energie, a.costo);
    let motivo: string | undefined;
    if (!azione) {
      if (s.fase !== "turno" || s.diTurno !== lato) motivo = "Non è il tuo turno.";
      else if (!puoMuoversi(att)) motivo = att.stato === "addormentato" ? "Dorme: non può attaccare." : "È paralizzato: non può attaccare.";
      else if (mancano.length) motivo = mancano.length === 1 ? "Manca 1 energia." : `Mancano ${mancano.length} energie.`;
      else motivo = "Adesso non si può.";
    }
    let effetto: OpzioneAttacco["effetto"] = null;
    if (dif) {
      const cd = cartaCreatura(dif.carta);
      if ((dif.protettaFinoAlTurno ?? -1) >= s.turno + (s.diTurno === lato ? 0 : 1)) effetto = "protetta";
      else if (cd.debolezza === c.tipo) effetto = "debolezza";
      else if (cd.resistenza === c.tipo) effetto = "resistenza";
    }
    return { indice, attacco: a, azione, previsto: Math.round(dannoAtteso(s, lato, a)), effetto, mancano, motivo, testo: testoAttacco(a) };
  });
}

export interface OpzioneRitirata {
  /** Quante energie scarta. */
  costo: number;
  /** Una mossa per ogni creatura della panchina che può entrare (vuoto se non si può). */
  mosse: Array<{ azione: Azione; testo: string; nota: string; carta: string; mira: Mira }>;
  motivo?: string;
}

export function opzioneRitirata(s: StatoDuello, lato: Lato): OpzioneRitirata | null {
  const g = s.giocatori[lato];
  const att = g.attiva;
  if (!att) return null;
  const costo = cartaCreatura(att.carta).ritirata;
  const mosse = possibili(s, lato)
    .filter((m): m is Extract<Azione, { a: "ritirata" }> => m.a === "ritirata")
    .map((m) => {
      const ig = g.panchina[m.panchina];
      return { azione: m as Azione, testo: nomeIn(g, m.panchina), nota: pvDi(ig), carta: ig.carta, mira: { lato, posto: m.panchina as Posto } };
    });
  let motivo: string | undefined;
  if (!mosse.length) {
    if (s.fase !== "turno" || s.diTurno !== lato) motivo = "Non è il tuo turno.";
    else if (!g.panchina.length) motivo = "Non hai nessuno in panchina.";
    else if (!puoMuoversi(att)) motivo = att.stato === "addormentato" ? "Dorme: non può ritirarsi." : "È paralizzato: non può ritirarsi.";
    else if (s.ritirataFatta) motivo = "Una ritirata a turno: l'hai già fatta.";
    else motivo = costo === 1 ? "Serve 1 energia da scartare." : `Servono ${costo} energie da scartare.`;
  }
  return { costo, mosse, motivo };
}

/** «Debole a Brace (×2)» e simili, per il dettaglio di una creatura. */
export function debolezzaResistenza(id: string): string {
  const c = cartaCreatura(id);
  const res = c.resistenza ? ` · resiste a ${nomeTipo(c.resistenza)} (−20)` : "";
  return `debole a ${nomeTipo(c.debolezza)} (×2)${res}`;
}

/** Com'è finita per chi gioca. */
export function esitoPerTe(s: StatoDuello): "vinto" | "perso" | "pareggio" {
  return s.vincitore === 0 ? "vinto" : s.vincitore === 1 ? "perso" : "pareggio";
}

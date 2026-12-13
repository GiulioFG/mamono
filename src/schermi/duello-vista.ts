import type { IdSuono } from "../audio/elenco.ts";
import { PALESTRE, type Avversario } from "../avventura/avversari.ts";
import { REGIONI } from "../avventura/regioni.ts";
import { carta, nomeAbilita, nomeTipo, testoAttacco } from "../carte/carte.ts";
import { costoEvoluzione, eRisvegliata, evoluzioniDi, forma, idRisveglio, NOMI_VIA } from "../carte/forme.ts";
import type { Abilita, Attacco, CartaAiuto, Condizione } from "../carte/modello.ts";
import type { Tipo } from "../motore/tipi.ts";
import {
  CARTE_LENTE,
  COSTO_EVOLUZIONE,
  COSTO_RISVEGLIO,
  DANNO_VELENO,
  FOCOLARE,
  MANA_MASSIMO_EVENTI,
  MANO_ZAINO,
  RIDUZIONE_SCUDO,
  RISVEGLIO_DAL_TURNO,
  SCARTI_NEBBIA,
  TETTO_BONUS,
  TRAMONTO_DAL_GIRO,
  TRAMONTO_PER_GIRO,
  TURNO_ARRIVO_EVENTO,
} from "../carte/numeri.ts";
import {
  abilitaInCampo,
  altro,
  bonusTramonto,
  calcolaColpo,
  compagniDiTipo,
  costoCarta,
  costoEvolvere,
  costoRitirata,
  debolezzaIn,
  eventoInVigore,
  giroDi,
  MANA_MASSIMO,
  MANA_RETE,
  nomeEvento,
  numeroAiuto,
  possibili,
  prendi,
  puoAttaccareOra,
  puoMuoversi,
  puoRitirarsi,
  pvInPiuDi,
  pvMassimi,
  pvRimasti,
  POSTI_PANCHINA,
  rallentamentoBloccato,
  risveglioAperto,
  SCONTO_RESISTENZA,
  testoEvento,
  breveEvento,
  type Azione,
  type Bersaglio,
  type Evento,
  type Giocatore,
  type InGioco,
  type Lato,
  type Posto,
  type StatoDuello,
  type Voce,
} from "../duello/regole.ts";
import { testoPotenziamento } from "../scalata/modifiche.ts";

/**
 * La parte del duello che si può pensare senza schermo: come la «vista» (lo stato che si vede sul
 * tavolo) va avanti una voce del registro alla volta, che suono fa ogni voce, quali voci di menu ha
 * una carta. Niente DOM qui dentro, così i test lo controllano a migliaia di mosse.
 *
 * Perché una vista separata dallo stato vero: `esegui` fa tutto in un colpo (un attacco toglie i
 * PV, manda KO, dà il premio, passa il turno e fa pescare l'altro), ma sul tavolo le cose devono
 * succedere una dopo l'altra. Lo schermo parte dallo stato di prima, applica le voci nuove con
 * `applicaVoce` animandole, e alla fine si riallinea allo stato vero.
 */

/** Chi ha fatto la mossa che ha prodotto le voci, e quale: serve a capire le voci ambigue. */
export interface Mossa {
  lato: Lato;
  az: Azione;
}

/** Togliere una creatura dall'attiva la libera da condizioni e difese (come `pulisci` nelle regole). */
function pulisci(ig: InGioco): void {
  ig.veleno = false;
  ig.stato = null;
  delete ig.corazza;
  delete ig.scudo;
  delete ig.contraccolpo;
  delete ig.amuletoFino;
  delete ig.radiciAlTurno;
}

/** Toglie la prima copia di `id` da un elenco di carte (se c'è). */
function togliUna(v: string[], id: string): void {
  const k = v.indexOf(id);
  if (k >= 0) v.splice(k, 1);
}

/**
 * Il mana speso, come `spendi` nelle regole: le evoluzioni non toccano quello della Rete, le altre
 * spese lo consumano per primo. Qui non si controlla niente: la mossa era già legale.
 */
function spesa(g: Giocatore, quanto: number, perEvolvere = false): void {
  g.mana -= quanto;
  if (!perEvolvere) g.manaRete = Math.max(0, g.manaRete - quanto);
}

/**
 * I PV in più della Scalata per la forma che `ig` ha adesso, scritti come li scrivono le regole
 * (`segnaPvInPiu`, che è loro e non si esporta): il campo c'è solo se non vale 0. Fuori dalla
 * Scalata non c'è mai, quindi nell'avventura la vista resta quella di prima, campo per campo.
 */
function segnaPvInPiu(vista: StatoDuello, lato: Lato, ig: InGioco): void {
  const n = pvInPiuDi(vista, lato, ig.carta);
  if (n) ig.pvInPiu = n;
  else delete ig.pvInPiu;
}

/**
 * Porta la vista avanti di una voce, cambiandola sul posto. Rifà quello che le regole hanno già
 * fatto, con le informazioni della voce e della mossa: a fine mossa la vista deve coincidere con
 * lo stato vero (lo verifica un test su centinaia di duelli). Eccezioni note, che il
 * riallineamento di fine mossa sistema da solo: le carte pescate subito dopo un rimescolamento
 * (Vento nuovo) non sono quelle vere, l'ordine del mazzo dopo una ricerca non si può sapere, e le
 * difese messe da un attacco (Corazza, Contraccolpo, Radici, Peso, il segno dei rallentamenti) il
 * registro le racconta solo a parole: si vedono a mossa finita.
 *
 * Il MANA speso non ha una voce sua: si toglie sulla voce che la spesa produce (la creatura che
 * entra, l'evoluzione, l'aiuto, lo scambio della ritirata), col costo della voce o della carta.
 * L'attacco è gratis (brief del gameplay nuovo, §1): la sua voce non toglie niente. Quello che il mana diventa a inizio turno o con la Rete, e il mana in meno per il turno
 * dopo (sovraccarico, gelo, sabbia, fonte), lo dice invece la voce «mana». Il mana avanzato dopo un
 * attacco si perde senza voce: lo rimette a posto lo stato vero.
 */
export function applicaVoce(vista: StatoDuello, voce: Voce, mossa: Mossa | null): void {
  if (voce.lato === null) {
    // L'annuncio dell'evento lo rende pubblico (brief §5): da lì la vista lo sa, come lo stato vero,
    // e la ritirata rigiocata costa quello che costa con la Burrasca.
    if (voce.v === "evento" && voce.momento === "annuncio") {
      vista.evento = voce.evento;
      delete vista.eventoCoperto;
    }
    if (voce.v === "fine") {
      vista.fase = "fine";
      vista.vincitore = voce.vincitore;
      vista.daScartare = null;
      for (const x of vista.giocatori) {
        x.mana = 0;
        x.manaRete = 0;
        x.menoMana = 0;
      }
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
      // Dalla mano (evocata, a pagamento) o dal mazzo (la Chiamata di un attacco o il Seme, gratis).
      if (az?.a === "panchina" && dalla) {
        g.mano.splice(az.mano, 1);
        spesa(g, costoCarta(vista, l, voce.carta));
      } else togliUna(g.mazzo, voce.carta);
      // Le regole numerano le creature nello stesso ordine in cui entrano: stesso id.
      const ig: InGioco = { id: vista.prossimoId++, carta: voce.carta, danni: 0, veleno: false, stato: null, entrataAlTurno: vista.turno };
      segnaPvInPiu(vista, l, ig);
      g.panchina.push(ig);
      break;
    }
    case "evolve": {
      spesa(g, voce.costo, true);
      const ig = prendi(g, voce.posto);
      if (!ig) break;
      ig.carta = voce.carta;
      // Come le regole: i PV in più della forma nuova, e mai KO cambiando forma. Fuori dalla
      // Scalata il tetto non scatta mai (ogni forma ha più PV di quella da cui viene).
      segnaPvInPiu(vista, l, ig);
      ig.danni = Math.min(ig.danni, pvMassimi(ig) - 10);
      ig.entrataAlTurno = vista.turno;
      ig.veleno = false;
      ig.stato = null;
      break;
    }
    case "regressione": {
      const ig = prendi(g, voce.posto);
      if (!ig) break;
      ig.carta = voce.carta;
      segnaPvInPiu(vista, l, ig);
      ig.danni = voce.danni;
      ig.regreditaAlTurno = vista.turno;
      break;
    }
    case "aiuto": {
      const c = carta(voce.carta) as CartaAiuto;
      if (az?.a === "aiuto" && dalla) {
        g.mano.splice(az.mano, 1);
        spesa(g, costoCarta(vista, l, c.id));
      } else togliUna(g.mano, voce.carta);
      g.scarti.push(voce.carta);
      // Gli effetti che il registro racconta solo a parole (o non racconta) si applicano qui;
      // gli altri (pesca, cura, scambio, mana, danni, carte scartate) hanno la loro voce dopo.
      const b = az?.a === "aiuto" ? az.bersaglio : undefined;
      const av = vista.giocatori[altro(l)];
      switch (c.effetto) {
        case "cerca-creatura":
          if (b?.indice !== undefined) g.mano.push(...g.mazzo.splice(b.indice, 1));
          break;
        case "recupera-creatura":
          if (b?.indice !== undefined) g.mano.push(...g.scarti.splice(b.indice, 1));
          break;
        case "rimescola":
          g.mazzo.push(...g.mano);
          g.mano = [];
          break;
        case "lente":
          if (b?.ordine) {
            const prime = g.mazzo.splice(0, b.ordine.length);
            g.mazzo.unshift(...b.ordine.map((k) => prime[k]));
          }
          break;
        case "guarisci":
          if (g.attiva) {
            g.attiva.veleno = false;
            g.attiva.stato = null;
          }
          break;
        case "cura":
        case "cura-tutto":
          vista.curaFatta = true;
          break;
        case "mana-2":
          g.manaRete += numeroAiuto(vista, l, c.id, MANA_RETE);
          break;
        case "ancora":
          g.ancoraFino = vista.turno + 1;
          break;
        case "amuleto":
          if (g.attiva) g.attiva.amuletoFino = vista.turno + 1;
          break;
        case "scudo":
          if (g.attiva) g.attiva.scudo = { quanto: RIDUZIONE_SCUDO, fino: vista.turno + 1 };
          break;
        case "tamburo":
          g.tamburoAlTurno = vista.turno;
          break;
        case "nebbia": {
          // Con più carte di quante ne deve scartare sceglie lui: si aspetta la sua scelta.
          const quante = Math.min(SCARTI_NEBBIA, av.mano.length);
          if (quante < av.mano.length) {
            vista.fase = "scarto";
            vista.daScartare = { lato: altro(l), quante };
          }
          break;
        }
        default:
          break;
      }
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
        // Sveglia (che lascia il segno contro le catene) o fine della confusione: il veleno resta.
        // Le Erbe hanno già pulito tutto sopra, quindi qui non segnano niente.
        if (ig.stato === "addormentato") ig.dormitaAlTurno = vista.turno;
        ig.stato = null;
      } else if (voce.condizione === "avvelenato") ig.veleno = true;
      else ig.stato = voce.condizione;
      break;
    }
    case "scambio": {
      if (voce.promozione) {
        const nuova = g.panchina.splice(voce.panchina, 1)[0];
        if (nuova) g.attiva = nuova;
        break;
      }
      const i = voce.panchina;
      if (!g.attiva || !g.panchina[i]) break;
      const vecchia = g.attiva;
      pulisci(vecchia);
      g.attiva = g.panchina[i];
      g.panchina[i] = vecchia;
      if (az?.a === "ritirata" && dalla) {
        vista.ritirataFatta = true;
        spesa(g, costoRitirata(vista, l));
      }
      break;
    }
    case "scarta": {
      if (az?.a === "scarta" && dalla) {
        g.mano.splice(az.mano, 1);
        const d = vista.daScartare;
        if (d) {
          d.quante--;
          if (d.quante <= 0 || !g.mano.length) {
            vista.daScartare = null;
            vista.fase = "turno";
          }
        }
      } else togliUna(g.mano, voce.carta);
      g.scarti.push(voce.carta);
      break;
    }
    case "ko": {
      const ig = prendi(g, voce.posto);
      if (!ig) break;
      g.scarti.push(forma(ig.carta).linea);
      if (voce.posto === "attiva") g.attiva = null;
      else g.panchina.splice(voce.posto, 1);
      break;
    }
    case "premio": {
      // La vista è una copia dello stato vero, premi compresi: la carta giusta va in mano, e il
      // conto dei premi presi (quello che decide la vittoria) va avanti insieme.
      const presa = g.premi.shift();
      if (presa) {
        g.mano.push(presa);
        g.premiPresi++;
      }
      break;
    }
    case "mana":
      g.mana = voce.mana;
      g.menoMana = voce.meno;
      break;
    case "turno":
      vista.fase = "turno";
      vista.turno = voce.turno;
      vista.diTurno = l;
      vista.ritirataFatta = false;
      vista.curaFatta = false;
      // Il mana avanzato a chi ha appena giocato si è perso; il nuovo lo dice la voce «mana» dopo.
      for (const x of vista.giocatori) {
        x.mana = 0;
        x.manaRete = 0;
      }
      g.manaMassimo = Math.min(MANA_MASSIMO, g.manaMassimo + 1);
      g.menoMana = 0;
      // Le regole spendono la promessa delle Stelle qui, all'inizio del turno (`iniziaTurno`).
      delete g.stelle;
      break;
    case "messaggio":
      // La promessa delle Stelle cadenti (`stelle`) nasce col suo messaggio, al settimo passo della
      // fine del turno: la vista la segue perché la gemma della stella la mostri subito, non a
      // mossa finita. Gli altri messaggi raccontano soltanto.
      if (voce.evento === "stelle-cadenti") g.stelle = true;
      break;
    // La moneta è solo il sorteggio di chi comincia, che si mostra nella presentazione: dentro il
    // duello non ce ne sono più. Il Tramonto non cambia niente sul tavolo: il bonus si legge dal turno.
    case "attacco":
    case "moneta":
    case "tramonto":
    case "fine":
      break;
  }
}

/**
 * La vista da cui partire quando entrambi hanno preparato il campo: lo stato dopo `prepara` ha già
 * il primo «Tocca a…», il primo mana e la prima pescata, che invece vanno mostrati. Qui si tolgono
 * (la carta pescata torna in cima al mazzo) così `applicaVoce` li può rifare uno alla volta.
 */
export function primaDelleVoci(s: StatoDuello, voci: Voce[]): StatoDuello {
  const vista = structuredClone(s);
  for (const v of [...voci].reverse()) {
    if (v.lato === null) continue;
    const g = vista.giocatori[v.lato];
    if (v.v === "pesca") g.mazzo.unshift(...g.mano.splice(g.mano.length - v.quante, v.quante));
    else if (v.v === "mana") g.mana = 0;
    else if (v.v === "turno") {
      vista.turno = v.turno - 1;
      g.manaMassimo = Math.max(0, g.manaMassimo - 1);
    }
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
    case "scarta":
    case "scoperta":
      return "carta";
    case "mana":
      return "energia";
    case "evolve":
    case "regressione":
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
 * Quanto resta a schermo una voce, in millisecondi, al `RITMO_DI_RIFERIMENTO` (700 ms fra una
 * mossa e l'altra dell'avversario: dal 13/12/2026 è il «calmo», il normale ne usa la metà). Lo
 * schermo la scala col ritmo scelto nelle impostazioni. Le tue mosse
 * semplici (giocare una carta) vanno più svelte: le hai appena decise, non serve leggerle. Il
 * Tramonto resta più a lungo: cambia il resto della partita, capita una volta sola e la sua
 * scritta va letta. L'annuncio e l'arrivo dell'evento, per la stessa ragione, quanto il Tramonto.
 * Anche l'evoluzione dell'AVVERSARIO resta di più: la forma nuova si mostra in grande prima di
 * volare sulla creatura, perché si legga quale via ha preso.
 */
export function durataVoce(v: Voce, mia: boolean): number {
  const base: Record<Voce["v"], number> = {
    messaggio: 1000,
    moneta: 1300,
    pesca: 600,
    "in-campo": 900,
    evolve: 1200,
    regressione: 1200,
    aiuto: 1500,
    attacco: 900,
    danno: 1000,
    cura: 900,
    condizione: 1000,
    scambio: 900,
    scarta: 900,
    ko: 1200,
    premio: 1000,
    mana: 700,
    tramonto: 2600,
    evento: 2600,
    turno: 1100,
    scoperta: 1500,
    fine: 700,
  };
  // Il mana va svelto, ma non quando annuncia una penalità («avrai un mana in meno»): quella si
  // legge. Conta il segno della voce, non `meno`: la Rete con una penalità già segnata ha `meno` > 0.
  const manaSvelto = v.v === "mana" && !v.penalita;
  // Un'abilità che scatta, e il tuo Risveglio che la porta in campo, si leggono: dicono perché un
  // numero non è quello che ti aspettavi (passo C del brief del gameplay nuovo, §13).
  const abilita = abilitaDellaVoce(v) !== null;
  const svelta = mia && (v.v === "in-campo" || manaSvelto || v.v === "pesca" || v.v === "aiuto" || (v.v === "evolve" && !abilita) || v.v === "scambio");
  const ms = v.v === "evolve" && !mia ? EVOLUZIONE_AVVERSARIA : abilita ? Math.max(base[v.v], DURATA_ABILITA) : base[v.v];
  return Math.round(ms * (svelta ? 0.6 : 1));
}

/** Vedi `durataVoce`: la carta in grande, il volo sulla creatura e la luce, con il tempo di leggerla. */
const EVOLUZIONE_AVVERSARIA = 2000;

/**
 * Il Tramonto e l'evento, a qualunque ritmo, restano almeno tanto (ms): la loro scritta cambia il
 * resto della partita e va letta. Col ritmo normale del 13/12/2026 sarebbero scesi a 1,3 s.
 * Un tocco li salta comunque.
 */
export const LETTURA_MINIMA = 1800;

/** `ms` (una durata al ritmo di riferimento) scalata di `scala`, col minimo `LETTURA_MINIMA` per Tramonto ed evento. */
export function durataAlRitmo(v: Voce, ms: number, scala: number): number {
  const d = ms * scala;
  return v.v === "tramonto" || v.v === "evento" ? Math.max(LETTURA_MINIMA, d) : d;
}

/**
 * La presentazione del duello, in ms al `RITMO_DI_RIFERIMENTO` (col ritmo normale la metà): il VS
 * prima della moneta, il lancio, ogni frase dopo. Un tocco salta ogni attesa. Tarate il 13/12/2026
 * su circa 1,6 s in tutto col normale; la moneta sotto i 600 ms fa meno giri (`moneta`).
 */
export const INTRO = { attesa: 1200, moneta: 1100, frase: 700 } as const;

/**
 * Quanto resta a schermo, al ritmo di riferimento (col normale la metà), una voce in cui scatta un'abilità: la frase nella barra
 * dei messaggi è più lunga del solito («Grevo subisce 30 danni. Roccia madre: 10 danni in meno.»).
 * La usa anche lo schermo per il colpo spiegato da `abilitaNelColpo`.
 */
export const DURATA_ABILITA = 1600;

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Le abilità delle risvegliate, a video (passo C del brief del gameplay nuovo, §13)
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * L'abilità che una voce del registro annuncia, o null. Due casi:
 * - il Risveglio («Tizzone si risveglia: Focolare!»): la voce «evolve» verso una risvegliata;
 * - le abilità che le regole raccontano da sole con un messaggio (Fotosintesi, Piove su di te,
 *   Pesciolini pulitori): il messaggio porta il campo `abilita`, scritto dalle regole.
 * Si legge il campo e non la frase: fino alla revisione del passo C si guardava se il testo
 * cominciava col nome dell'abilità, un patto che una frase riscritta avrebbe rotto in silenzio.
 */
export function abilitaDellaVoce(v: Voce): Abilita | null {
  if (v.v === "evolve") return eRisvegliata(v.carta) ? forma(v.carta).abilita : null;
  if (v.v !== "messaggio") return null;
  return v.abilita ?? null;
}

/** Dove stanno le creature di `lato` che portano l'abilità `a`: l'attiva e i posti della panchina. */
export function portatori(s: StatoDuello, lato: Lato, a: Abilita): Posto[] {
  const g = s.giocatori[lato];
  const posti: Posto[] = [];
  if (g.attiva && forma(g.attiva.carta).abilita === a) posti.push("attiva");
  g.panchina.forEach((ig, k) => {
    if (forma(ig.carta).abilita === a) posti.push(k);
  });
  return posti;
}

/**
 * Il filo del COLPO, una voce alla volta (lo segue lo schermo mentre rigioca il registro). `chi` è
 * chi ha attaccato e aspetta ancora il suo colpo, null se nessuno. La voce «attacco» lo segna; il
 * primo danno dopo chiude il filo, e se cade sull'attiva dell'altro è il colpo vero: `colpo` dice
 * chi l'ha sferrato. Gli altri danni (contraccolpo, veleno, pioggia, il colpo in panchina) non
 * passano dal conto del colpo, e le abilità lì non si cercano.
 */
export function passoDelColpo(v: Voce, chi: Lato | null): { chi: Lato | null; colpo: Lato | null } {
  if (v.v === "attacco") return { chi: v.lato, colpo: null };
  if (v.v !== "danno" || chi === null) return { chi, colpo: null };
  return { chi: null, colpo: v.lato === altro(chi) && v.posto === "attiva" ? chi : null };
}

/** Un'abilità che ha cambiato un colpo: chi la porta (`lato`), la frase per la barra e il registro, e la scritta che sale. */
export interface AbilitaNelColpo {
  abilita: Abilita;
  lato: Lato;
  frase: string;
  breve: string;
}

/** `s` senza le creature in campo di `l`: le sue abilità smettono di valere, tutto il resto no. */
function senzaCampo(s: StatoDuello, l: Lato): StatoDuello {
  const giocatori: StatoDuello["giocatori"] = [s.giocatori[0], s.giocatori[1]];
  giocatori[l] = { ...s.giocatori[l], attiva: null, panchina: [] };
  return { ...s, giocatori };
}

/**
 * `s` con le creature di `l` che portano l'abilità `a` tornate alla loro base: l'abilità smette di
 * valere, ma restano in campo. Serve al Focolare: chi lo porta è una Brace, e per il Branco di
 * un'altra Brace è una compagna; togliendo tutto il campo (`senzaCampo`) il bonus del Branco
 * sarebbe finito nel conto del Focolare.
 */
function senzaAbilita(s: StatoDuello, l: Lato, a: Abilita): StatoDuello {
  const spenta = (ig: InGioco): InGioco => (forma(ig.carta).abilita === a ? { ...ig, carta: forma(ig.carta).linea } : ig);
  const g = s.giocatori[l];
  const giocatori: StatoDuello["giocatori"] = [s.giocatori[0], s.giocatori[1]];
  giocatori[l] = { ...g, attiva: g.attiva && spenta(g.attiva), panchina: g.panchina.map(spenta) };
  return { ...s, giocatori };
}

/**
 * Quanto ha messo nel colpo di `att` (di `lato`) uno dei bonus che non vengono dalla mossa, PRIMA
 * del ×2 del punto debole e delle difese: la sua parte della somma di Carica, Focolare e Branco
 * che resta dentro `TETTO_BONUS` (quello che la somma perde senza di lui). È una COPIA del conto
 * di `calcolaColpo`, che però li somma e basta: se le regole mettono un bonus nuovo sotto il
 * tetto, va messo anche qui. La guardia è `test/annunci-bonus.ts`: ricava la parte vera di ogni
 * bonus da `calcolaColpo` stessa, con un difensore neutro, e la confronta con l'annuncio, coi
 * numeri veri e con quelli finti che fanno tagliare il tetto (`tetto-bonus.test.ts`,
 * `branco-tetto.test.ts`).
 *
 * Quando il tetto taglia, le parti annunciate sommano MENO di quello che i bonus hanno messo
 * insieme: Branco 30 e Focolare 30 sotto un tetto di 40 si annunciano +10 e +10, e il colpo ha 40
 * in più. È voluto (ricontrollo del passo C, R2): ogni annuncio risponde alla stessa domanda che
 * decide se nominarlo, «quanto perde il colpo senza di lui?», e la parte tagliata non è di nessuno
 * dei due da solo. Dividerla in un ordine (prima la mossa, poi le abilità) farebbe tornare la
 * somma, ma potrebbe dare un numero a un bonus che, tolto, non cambierebbe il colpo. Coi numeri di
 * oggi il tetto non taglia mai, e lo controlla lo stesso test.
 *
 * Perché non la differenza del conto rifatto: sul punto debole è doppia, e lo schermo diceva
 * «Branco +60» contro un tetto scritto di 30 (revisione del passo C della fase 3). Il raddoppio
 * lo dice già il «Punto debole!» che sale col danno.
 */
function bonusPrimaDelPuntoDebole(s: StatoDuello, lato: Lato, att: InGioco, quale: "focolare" | "branco"): number {
  const e = forma(att.carta).attacco.effetto;
  const parti = {
    carica: e?.e === "carica" && att.entrataAlTurno === s.turno ? e.danno : 0,
    focolare: forma(att.carta).tipo === "brace" && abilitaInCampo(s, lato, "focolare") ? FOCOLARE : 0,
    branco: e?.e === "branco" ? Math.min(e.tetto, e.danno * compagniDiTipo(s, lato, att)) : 0,
  };
  const tutte = parti.carica + parti.focolare + parti.branco;
  return Math.min(TETTO_BONUS, tutte) - Math.min(TETTO_BONUS, tutte - parti[quale]);
}

/**
 * Le abilità che hanno cambiato il colpo appena registrato: l'attiva di `lato` colpisce l'attiva
 * avversaria per `quanto` danni, e `s` è la vista com'era PRIMA del colpo. Focolare, Roccia madre e
 * Ombra qualsiasi stanno dentro il conto del colpo (`calcolaColpo`) e le regole non le raccontano:
 * qui si rifà il conto togliendo il campo di chi le porta, e la differenza è quello che hanno fatto
 * davvero (col tetto dei bonus, il tetto delle riduzioni e il colpo minimo già dentro). Un'abilità
 * in campo che non ha cambiato niente non si nomina: vale anche per Ombra qualsiasi, che si annuncia
 * solo se il punto debole tolto ha cambiato i danni (contro uno Scudo o una creatura confusa che
 * fanno comunque il colpo minimo, il punto debole non conta). Il Focolare invece si toglie
 * spegnendo solo chi lo porta (`senzaAbilita`): il Branco conta il campo di chi attacca.
 *
 * Il Focolare, quando ha cambiato il colpo, si annuncia con quello che ha messo PRIMA del punto
 * debole (`bonusPrimaDelPuntoDebole`, col tetto dei bonus dentro), non con la differenza: sul
 * punto debole la differenza è doppia, e «+20» contro la regola scritta «10 in più» sembrerebbe un
 * errore. Roccia madre e Ombra restano col conto rifatto: tolgono dopo il moltiplicatore, e lì la
 * differenza è quella vera.
 *
 * Null se il conto rifatto sulla vista non dà `quanto`: vuol dire che la vista non sa qualcosa che
 * lo stato vero sapeva, e una spiegazione sbagliata è peggio di nessuna. Il test che gioca duelli
 * interi controlla che non succeda.
 */
export function abilitaNelColpo(s: StatoDuello, lato: Lato, quanto: number): AbilitaNelColpo[] | null {
  const suo = altro(lato);
  const att = s.giocatori[lato].attiva;
  const dif = s.giocatori[suo].attiva;
  if (!att || !dif) return null;
  const vero = calcolaColpo(s, lato, att, dif, s.turno);
  if (vero.danno !== quanto) return null;
  const senza = (l: Lato) => calcolaColpo(senzaCampo(s, l), lato, att, dif, s.turno);
  const tipoAtt = forma(att.carta).tipo;
  const tipoDif = forma(dif.carta).tipo;
  const fuori: AbilitaNelColpo[] = [];
  if (tipoAtt === "brace" && abilitaInCampo(s, lato, "focolare") && vero.danno > calcolaColpo(senzaAbilita(s, lato, "focolare"), lato, att, dif, s.turno).danno) {
    const n = bonusPrimaDelPuntoDebole(s, lato, att, "focolare");
    fuori.push({ abilita: "focolare", lato, frase: `${nomeAbilita("focolare")}: ${n} danni in più.`, breve: `${nomeAbilita("focolare")} +${n}` });
  }
  if (tipoDif === "pietra" && abilitaInCampo(s, suo, "roccia-madre")) {
    const n = senza(suo).danno - vero.danno;
    if (n > 0) fuori.push({ abilita: "roccia-madre", lato: suo, frase: `${nomeAbilita("roccia-madre")}: ${n} danni in meno.`, breve: `${nomeAbilita("roccia-madre")} −${n}` });
  }
  if (tipoDif === "ombra" && abilitaInCampo(s, suo, "ombra-qualsiasi") && senza(suo).effetto === "debolezza" && senza(suo).danno !== vero.danno) {
    fuori.push({ abilita: "ombra-qualsiasi", lato: suo, frase: `${nomeAbilita("ombra-qualsiasi")}: niente punto debole.`, breve: nomeAbilita("ombra-qualsiasi") });
  }
  return fuori;
}

/** Il Branco che ha cambiato un colpo: quanto ha aggiunto e le compagne in panchina che l'hanno fatto. */
export interface BrancoNelColpo {
  n: number;
  lato: Lato;
  compagne: number[];
  frase: string;
  breve: string;
}

/**
 * Quanto ha aggiunto il BRANCO (brief §6) al colpo appena registrato, con la stessa logica di
 * `abilitaNelColpo` e i suoi stessi argomenti: il conto rifatto senza il Branco dice SE ha cambiato
 * i danni; quanto si annuncia è quello che ha messo prima del ×2 del punto debole
 * (`bonusPrimaDelPuntoDebole`): con la differenza, sul punto debole tre compagne davano «Branco
 * +60» contro un tetto scritto di 30.
 * Null se l'attacco non ha il Branco, se non ha cambiato i danni (nessuna compagna, o un colpo che
 * resta al minimo) o se il conto rifatto non dà `quanto`.
 *
 * Sta fuori da `abilitaNelColpo` perché il Branco non è un'abilità: è l'effetto dell'attacco, non
 * si accende d'ambra (l'ambra è del Risveglio) e non sta nell'elenco che il test del tetto
 * (`branco-tetto.test.ts`) vuole fatto del solo Focolare.
 *
 * Come si spegne: le compagne restano in campo ma prendono l'id di chi attacca, che
 * `compagniDiTipo` salta. Toglierle dal campo avrebbe spento anche un Focolare in panchina (chi lo
 * porta è una Brace, cioè una compagna) e la differenza sarebbe finita tutta sul Branco.
 */
export function brancoNelColpo(s: StatoDuello, lato: Lato, quanto: number): BrancoNelColpo | null {
  const g = s.giocatori[lato];
  const att = g.attiva;
  const dif = s.giocatori[altro(lato)].attiva;
  if (!att || !dif || forma(att.carta).attacco.effetto?.e !== "branco") return null;
  if (calcolaColpo(s, lato, att, dif, s.turno).danno !== quanto) return null;
  const tipo = forma(att.carta).tipo;
  const compagne = g.panchina.flatMap((ig, k) => (forma(ig.carta).tipo === tipo ? [k] : []));
  if (!compagne.length) return null;
  const giocatori: StatoDuello["giocatori"] = [s.giocatori[0], s.giocatori[1]];
  giocatori[lato] = { ...g, panchina: g.panchina.map((ig, k) => (compagne.includes(k) ? { ...ig, id: att.id } : ig)) };
  if (calcolaColpo({ ...s, giocatori }, lato, att, dif, s.turno).danno >= quanto) return null;
  const n = bonusPrimaDelPuntoDebole(s, lato, att, "branco");
  return { n, lato, compagne, frase: `Branco: ${n} danni in più.`, breve: `Branco +${n}` };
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
  confuso: "Confuso",
};
export function nomeCondizione(c: Condizione): string {
  return NOMI_CONDIZIONE[c];
}

/**
 * Cosa fa una condizione e quando passa, in una riga (brief delle vie, §6): la leggono il
 * dettaglio della creatura e il foglio che si apre toccandola, accanto al segno in campo.
 */
const SPIEGA_CONDIZIONE: Record<Condizione, string> = {
  avvelenato: `Avvelenata: perde ${DANNO_VELENO} PV alla fine di ogni turno, finché non torna in panchina, si evolve o prende le Erbe.`,
  addormentato: "Addormentata: nel suo prossimo turno non attacca e non si ritira, poi si sveglia da sola.",
  confuso: "Confusa: il suo prossimo attacco fa metà danni.",
};
export function spiegaCondizione(c: Condizione): string {
  return SPIEGA_CONDIZIONE[c];
}

/** Le condizioni di una creatura in campo, nell'ordine in cui si mostrano. */
export function condizioni(ig: InGioco): Condizione[] {
  const v: Condizione[] = [];
  if (ig.veleno) v.push("avvelenato");
  if (ig.stato) v.push(ig.stato);
  return v;
}

/**
 * Le difese di una creatura che valgono nel turno `turno`, come [etichetta, spiegazione]. Valgono
 * «fino al prossimo turno» di chi le ha messe (`fino` è quel turno), le Radici solo nel turno dopo.
 * Le mostrano il campo (etichette sull'attiva) e il dettaglio della creatura.
 */
export function difese(ig: InGioco, turno: number): Array<[string, string]> {
  const v: Array<[string, string]> = [];
  if (ig.corazza && ig.corazza.fino >= turno) v.push(["Corazza", `Subisce ${ig.corazza.quanto} danni in meno`]);
  if (ig.scudo && ig.scudo.fino >= turno) v.push(["Scudo", `Subisce ${ig.scudo.quanto} danni in meno`]);
  if (ig.contraccolpo && ig.contraccolpo.fino >= turno) v.push(["Spine", `Chi la attacca subisce ${ig.contraccolpo.quanto} danni`]);
  if (ig.amuletoFino !== undefined && ig.amuletoFino >= turno) v.push(["Amuleto", "Gli effetti degli attacchi non la toccano"]);
  if (ig.radiciAlTurno !== undefined && ig.radiciAlTurno >= turno) v.push(["Radici", "Nel suo turno non può ritirarsi"]);
  return v;
}

/** «attiva» o «panchina 2»: per distinguere due creature con lo stesso nome. */
export function dove(posto: Posto): string {
  return posto === "attiva" ? "attiva" : `panchina ${posto + 1}`;
}

/**
 * Le forme che le creature in campo, tue e dell'avversario, possono prendere adesso: da una base
 * tutte e sei (le fasi 2 col salto), da una fase 1 la sua fase 2. Ognuna col lato, perché la
 * cromatica dipende da chi la gioca (`aspettoDelLato`). Servono per preparare le loro immagini
 * prima dell'evoluzione (`preparaForme`).
 */
export function formeRaggiungibili(s: StatoDuello): Array<{ id: string; lato: Lato }> {
  const fuori: Array<{ id: string; lato: Lato }> = [];
  s.giocatori.forEach((g, l) => {
    const lato = l as Lato;
    for (const ig of [g.attiva, ...g.panchina]) {
      if (ig) for (const id of evoluzioniDi(ig.carta)) fuori.push({ id, lato });
    }
  });
  return fuori;
}

/** «Aggro 1»: la via e la fase di una forma, in breve (vuoto per basi e leggendarie). */
export function segnoVia(id: string): string {
  const f = forma(id);
  return f.via ? `${NOMI_VIA[f.via]} ${f.fase}` : "";
}

function nomeIn(g: Giocatore, posto: Posto): string {
  const ig = prendi(g, posto);
  return ig ? `${forma(ig.carta).nome} (${dove(posto)})` : dove(posto);
}

function pvDi(ig: InGioco): string {
  return `PV ${pvRimasti(ig)}/${pvMassimi(ig)}`;
}

/** Perché un aiuto adesso non si gioca, mana a parte (lo specchio di `bersagliAiuto`). */
function motivoAiuto(s: StatoDuello, lato: Lato, c: CartaAiuto): string {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  switch (c.effetto) {
    case "pesca-2":
      return "Il mazzo è vuoto.";
    case "zaino":
      return g.mazzo.length ? `Hai già ${numeroAiuto(s, lato, c.id, MANO_ZAINO)} carte in mano.` : "Il mazzo è vuoto.";
    case "cura":
    case "cura-tutto":
      if (eventoInVigore(s, "arsura")) return "C'è l'Arsura: niente cure fino alla fine del duello.";
      return s.curaFatta ? "Una cura sola per turno: l'hai già fatta." : "Nessuna tua creatura ha danni da togliere.";
    case "guarisci":
      return "La tua creatura attiva sta già bene.";
    case "scambia":
      return "Non hai creature in panchina.";
    case "cerca-creatura":
      return "Nel mazzo non ci sono creature.";
    case "seme":
      return g.panchina.length >= POSTI_PANCHINA ? `La panchina è piena (${POSTI_PANCHINA} posti).` : "Nel mazzo non ci sono creature base.";
    case "recupera-creatura":
      return "Negli scarti non ci sono creature.";
    case "lente":
      return `Nel mazzo ci sono meno di 2 carte da guardare (ne guarda ${numeroAiuto(s, lato, c.id, CARTE_LENTE)}).`;
    case "ancora":
    case "amuleto":
    case "scudo":
      return "Non hai una creatura attiva.";
    case "fionda":
      return "L'avversario non ha creature in panchina.";
    case "togli-mana":
      return rallentamentoBloccato(s, altro(lato)) ? "L'avversario è già stato rallentato nel suo ultimo turno." : "Adesso non si può.";
    case "rimescola":
      return "Non hai altre carte in mano.";
    case "tamburo":
      // Le condizioni di `bersagliAiuto`, una per una: dalla revisione della fase 1 si spegne anche
      // se l'attiva dorme, e va detto quale.
      if (!puoAttaccareOra(s)) return "Chi comincia non attacca nel suo primo turno.";
      if (g.tamburoAlTurno === s.turno) return "Il tamburo l'hai già suonato.";
      if (!g.attiva) return "Non hai una creatura attiva.";
      if (!puoMuoversi(g.attiva)) return "La tua creatura attiva dorme: in questo turno non attacca.";
      if (!av.attiva) return "L'avversario non ha una creatura attiva.";
      return "Adesso non si può.";
    case "nebbia":
      return "L'avversario non ha carte in mano.";
    case "richiama":
      return av.panchina.length ? "L'avversario ha l'Ancora: la sua attiva non si sposta." : "L'avversario non ha creature in panchina.";
    case "mana-2":
      return "Adesso non si può.";
  }
}

/**
 * Perché una carta della mano adesso non si può giocare (null = si può). Con l'Arsura una cura dice
 * l'Arsura anche senza il mana per pagarla: «Costa 2 mana» farebbe credere che col mana si giochi,
 * e invece resta spenta fino alla fine del duello.
 */
export function motivoBloccata(s: StatoDuello, lato: Lato, mano: number): string | null {
  const g = s.giocatori[lato];
  const id = g.mano[mano];
  if (id === undefined) return "Questa carta non c'è più.";
  if (s.fase !== "turno" || s.diTurno !== lato) return "Non è il tuo turno.";
  if (possibili(s, lato).some((m) => "mano" in m && m.mano === mano)) return null;
  const c = carta(id);
  const cura = c.genere === "aiuto" && (c.effetto === "cura" || c.effetto === "cura-tutto");
  if (cura && eventoInVigore(s, "arsura")) return motivoAiuto(s, lato, c);
  const costo = costoCarta(s, lato, id);
  if (costo > g.mana) return `Costa ${costo} mana: ne hai ${g.mana}.`;
  if (c.genere === "creatura") {
    return g.panchina.length >= POSTI_PANCHINA ? `La panchina è piena (${POSTI_PANCHINA} posti).` : "Adesso non si può mettere in campo.";
  }
  return motivoAiuto(s, lato, c);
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
    return {
      testo: nomeIn(av, b.avversario),
      nota: `di ${av.nome} · ${pvDi(ig)}`,
      carta: ig.carta,
      mira: { lato: altro(lato), posto: b.avversario },
    };
  }
  if (b.ordine) {
    // La Lente: le carte nell'ordine in cui torneranno in cima al mazzo (la prima si pesca prima).
    const ids = b.ordine.map((k) => g.mazzo[k]);
    return { testo: ids.map((id) => carta(id).nome).join(", poi "), nota: "in cima al mazzo, in quest'ordine", carta: ids[0] };
  }
  const daScarti = c.effetto === "recupera-creatura";
  const id = (daScarti ? g.scarti : g.mazzo)[b.indice ?? 0];
  return { testo: carta(id).nome, nota: daScarti ? "dalla pila degli scarti" : "dal mazzo", carta: id };
}

/**
 * Il testo di un aiuto per chi lo gioca: un aiuto potenziato nella Scalata dice il suo numero
 * nuovo (quello stampato sarebbe falso), ovunque lo si legga.
 */
export function testoAiuto(s: StatoDuello, lato: Lato, id: string): string {
  return s.modifiche?.[lato].aiuti?.[id] ? testoPotenziamento(id) : (carta(id) as CartaAiuto).testo;
}

/** Le voci del menu di una carta della mano: solo quello che le regole permettono adesso. */
export function scelteMano(s: StatoDuello, lato: Lato, mano: number): Scelta[] {
  const id = s.giocatori[lato].mano[mano];
  const motivo = motivoBloccata(s, lato, mano);
  if (motivo || id === undefined) return [{ testo: "Adesso non si può giocare", nota: motivo ?? "", spenta: true }];
  const mosse = possibili(s, lato).filter((m) => "mano" in m && m.mano === mano);
  const c = carta(id);
  const scelte: Scelta[] = [];
  for (const m of mosse) if (m.a === "panchina") scelte.push({ testo: "Evoca in panchina", nota: `${costoCarta(s, lato, id)} mana`, azione: m });
  if (c.genere === "aiuto") {
    const testo = testoAiuto(s, lato, id);
    const aiuti = mosse.filter((m): m is Extract<Azione, { a: "aiuto" }> => m.a === "aiuto");
    if (aiuti.length === 1 && !aiuti[0].bersaglio) scelte.push({ testo: "Gioca", nota: testo, azione: aiuti[0] });
    else if (aiuti.length) {
      const bersagli = aiuti.map((m) => ({ ...descriviBersaglio(s, lato, c, m.bersaglio!), azione: m as Azione }));
      if (bersagli.length === 1) scelte.push({ testo: `Gioca su ${bersagli[0].testo}`, nota: testo, azione: bersagli[0].azione, mira: bersagli[0].mira });
      else scelte.push({ testo: "Gioca…", nota: testo, bersagli });
    }
  }
  return scelte;
}

/**
 * Gli aiuti della mano che si giocano su una creatura in campo, per il menu che si apre toccandola
 * (una voce per carta: due Borracce sono una scelta sola). Le evoluzioni stanno nel foglio
 * «Evolvi» (`opzioneEvolvi`), che lo stesso menu apre.
 */
export function scelteSuCreatura(s: StatoDuello, lato: Lato, posto: Posto): Scelta[] {
  const g = s.giocatori[lato];
  const ig = prendi(g, posto);
  if (!ig) return [];
  const scelte: Scelta[] = [];
  for (const m of possibili(s, lato)) {
    if (m.a === "aiuto" && m.bersaglio?.posto === posto) {
      const id = g.mano[m.mano];
      if (scelte.some((x) => x.azione?.a === "aiuto" && g.mano[(x.azione as typeof m).mano] === id)) continue;
      scelte.push({ testo: `Usa ${carta(id).nome}`, nota: testoAiuto(s, lato, id), azione: m });
    }
  }
  return scelte;
}

/** Una forma nel foglio «Evolvi»: quanto costa e la mossa, se adesso si paga; se no, perché no. */
export interface FormaEvolvi {
  forma: string;
  costo: number;
  azione?: Azione;
  motivo?: string;
}

export interface OpzioneEvolvi {
  forme: FormaEvolvi[];
  /** Almeno una forma si paga adesso. */
  si: boolean;
  /** La riga piccola sotto la voce «Evolvi» del menu della creatura: le vie e quanto costano. */
  nota: string;
}

/**
 * Il foglio «Evolvi» di una creatura in campo (brief delle vie, §3): le forme in cui può evolvere,
 * comprese quelle che adesso non si pagano (spente, col motivo), così chi gioca vede dove può
 * arrivare e quanto gli manca. Null per chi non si evolve più (le fasi 2, le fasi 1 dello spirito,
 * le risvegliate e le leggendarie). Le mosse vengono da `possibili`: il foglio non ne inventa. La
 * bestia ha una forma sola, la risvegliata, e lo spirito le sole fasi 1 (brief del gameplay
 * nuovo, §4.1): le forme sono quelle di `evoluzioniDi`, e il foglio ne mostra quante ce ne sono.
 * Il Risveglio prima del suo giro (`risveglioAperto`) resta nel foglio, spento, col giro da cui
 * si apre.
 *
 * Una base mostra le tre fasi 1 e, da quando il mana arriva al costo del salto (quello del turno o
 * quello che hai adesso, Rete compresa), anche le tre fasi 2. Prima sarebbero tre carte spente in
 * più, in un foglio che sul telefono deve stare in uno schermo; dopo, anche spente (un Gelo, la
 * Rete che non paga le evoluzioni) dicono cosa si potrà fare. L'ordine: prima le fasi 1, poi le
 * fasi 2, e dentro Aggro, Control, Utility. Sul telefono le scelte da 2 mana vengono prima; sugli
 * schermi larghi la griglia da tre ha una colonna per via.
 */
export function opzioneEvolvi(s: StatoDuello, lato: Lato, posto: Posto): OpzioneEvolvi | null {
  const g = s.giocatori[lato];
  const ig = prendi(g, posto);
  if (!ig) return null;
  const da = forma(ig.carta);
  const salto = Math.max(g.mana, g.manaMassimo) >= COSTO_EVOLUZIONE.salto;
  const ids = evoluzioniDi(ig.carta)
    .filter((id) => da.fase === 1 || forma(id).fase === 1 || salto)
    .sort((x, y) => forma(x).fase - forma(y).fase);
  if (!ids.length) return null;
  const mosse = possibili(s, lato).filter((m): m is Extract<Azione, { a: "evolvi" }> => m.a === "evolvi" && m.posto === posto);
  const tuo = s.fase === "turno" && s.diTurno === lato;
  const perEvolvere = g.mana - g.manaRete;
  // Il Peso avversario (brief del gameplay nuovo, §1) rincara ogni evoluzione di questo turno: i
  // prezzi del foglio sono quelli veri, Peso compreso, e la nota dice perché sono più alti.
  const forme = ids.map((id): FormaEvolvi => {
    const costo = costoEvolvere(s, lato, ig.carta, id);
    const azione = mosse.find((m) => m.forma === id);
    if (azione) return { forma: id, costo, azione };
    let motivo = "Adesso non si può.";
    if (!tuo) motivo = "Non è il tuo turno.";
    // Prima del suo giro il Risveglio non è fra le mosse possibili (passo B della fase 2): senza
    // questa riga il foglio direbbe solo «Adesso non si può.», o peggio il mana, che basterebbe.
    // Il tuo n° turno è il giro n, quello scritto a video accanto alla barra.
    else if (eRisvegliata(id) && !risveglioAperto(s, lato)) {
      motivo = `Il Risveglio si fa dal tuo ${RISVEGLIO_DAL_TURNO}° turno (giro ${RISVEGLIO_DAL_TURNO}): ora è il giro ${giroDi(s.turno)}.`;
    } else if (costo > perEvolvere) {
      motivo = g.manaRete ? `Costa ${costo} mana: per evolvere ne hai ${perEvolvere}, la Rete non paga.` : `Costa ${costo} mana: ne hai ${perEvolvere}.`;
    }
    return { forma: id, costo, motivo };
  });
  const si = forme.some((f) => f.azione);
  const peso = costoEvolvere(s, lato, ig.carta, ids[0]) - costoEvoluzione(ig.carta, ids[0]);
  // Il salto si nomina solo se fra le forme c'è una fase 2: lo spirito non ce l'ha, e «col salto»
  // gli prometterebbe una forma che non esiste.
  const prezzi =
    (eRisvegliata(ids[0])
      ? `Risveglio · ${COSTO_RISVEGLIO} mana · ${notaRisveglio(ig.carta)}`
      : da.fase === 1
        ? `${segnoVia(ids[0])} · ${COSTO_EVOLUZIONE.fase2} mana`
        : `Aggro, Control o Utility · ${COSTO_EVOLUZIONE.fase1} mana${ids.some((id) => forma(id).fase === 2) ? ` · fase 2 col salto: ${COSTO_EVOLUZIONE.salto}` : ""}`) +
    (peso ? ` · Peso: +${peso} a evoluzione` : "");
  return { forme, si, nota: si ? prezzi : `${prezzi} · ${forme[0].motivo}` };
}

/**
 * Cosa dà il Risveglio della base `base`, in una riga: PV e danni in più e il nome dell'abilità
 * («+70 PV, +40 danni, Focolare»). Le differenze si leggono dalle due forme e non da `RISVEGLIO`:
 * se un giorno una risvegliata avesse numeri suoi, la riga resterebbe vera.
 */
export function notaRisveglio(base: string): string {
  const b = forma(base);
  const r = forma(idRisveglio(b.linea));
  return `+${r.pv - b.pv} PV, +${r.attacco.danno - b.attacco.danno} danni, ${nomeAbilita(r.abilita!)}`;
}

/**
 * Perché una creatura in campo non ha il foglio «Evolvi» (`opzioneEvolvi` è null), o null se ce
 * l'ha. Il menu della creatura mostra la voce spenta con questa frase invece di toglierla: chi ha
 * appena risvegliato una bestia, o tocca una leggendaria, deve leggere che non è un guasto.
 */
export function perCheNonEvolve(s: StatoDuello, lato: Lato, posto: Posto): string | null {
  const ig = prendi(s.giocatori[lato], posto);
  if (!ig || opzioneEvolvi(s, lato, posto)) return null;
  const c = forma(ig.carta);
  if (c.leggendaria) return "Le leggendarie non si evolvono e non si risvegliano.";
  if (c.abilita) return "Si è già risvegliata: il Risveglio è uno solo.";
  return "È già alla sua ultima forma.";
}

/**
 * Il giro e il Tramonto nel turno `turno`, per l'indicatore sempre visibile vicino al mana: il
 * giro, il bonus del Tramonto (0 prima che cominci) e una frase per il `title`. Null prima del
 * primo turno (la preparazione), quando un giro non c'è ancora.
 */
export function indicatoreGiro(turno: number): { giro: number; bonus: number; titolo: string } | null {
  if (turno < 1) return null;
  const giro = giroDi(turno);
  const bonus = bonusTramonto(turno);
  const titolo = bonus
    ? `Giro ${giro}. Tramonto: ogni attacco fa ${bonus} danni in più, e ${TRAMONTO_PER_GIRO} in più a ogni giro.`
    : `Giro ${giro}. Il Tramonto comincia col giro ${TRAMONTO_DAL_GIRO}.`;
  return { giro, bonus, titolo };
}

/**
 * Il tipo che dà il colore all'arena del duello (il fondo dietro al tavolo e la metà
 * dell'avversario, `--arena` in duello.css): quello del sigillo per un maestro, quello della
 * palestra per i suoi membri, il primo della regione per il campione. `null` dove un tipo solo non
 * c'è (il Faro li ha tutti, la Scalata non ha luogo): lì resta il viola della notte.
 */
export function tipoArena(a: Pick<Avversario, "luogo" | "sigillo">): Tipo | null {
  if (a.sigillo) return a.sigillo;
  const palestra = PALESTRE.find((p) => p.id === a.luogo);
  if (palestra) return palestra.tipo;
  const regione = REGIONI.find((r) => r.id === a.luogo);
  return regione && regione.palestre.length ? regione.tipi[0] : null;
}

/** La scritta grande di quando il Tramonto comincia (una volta sola): il titolo e quanto vale. */
export function scrittaTramonto(bonus: number): { titolo: string; sotto: string } {
  return { titolo: "Tramonto", sotto: `Ogni attacco fa ${bonus} danni in più, e ${TRAMONTO_PER_GIRO} in più a ogni giro.` };
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Gli eventi, a video (brief del gameplay nuovo, §5)
//
// Tutto quello che segue legge `evento` (l'evento ANNUNCIATO) e mai `eventoCoperto`: prima
// dell'annuncio nessuna classe, attributo o frase deve tradire quale arriverà. Lo controlla un test
// che cambia l'evento coperto e pretende le stesse risposte.
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** Il primo giro in cui l'evento vale: quello dopo il turno dell'arrivo. */
const GIRO_EVENTO = giroDi(TURNO_ARRIVO_EVENTO + 1);

/** La prima lettera maiuscola: `testoEvento` comincia minuscolo, perché nel registro sta dopo i due punti. */
function maiuscola(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Il segno dell'evento accanto al giro: quale, se è già arrivato, e la frase per chi non lo vede. */
export interface SegnoEvento {
  evento: Evento;
  arrivato: boolean;
  etichetta: string;
}

/**
 * Il segno dell'evento accanto all'indicatore del giro (brief §5, «A video»), dall'annuncio alla
 * fine del duello; null prima. Arrivato dal turno dopo `TURNO_ARRIVO_EVENTO`, e anche durante la
 * promozione che chiude proprio quel turno: lì l'arrivo è già scritto nel registro (ottavo passo
 * della fine del turno) ma il turno dopo non è cominciato, e il segno tratteggiato direbbe il falso.
 * `giaArrivato`: lo schermo lo passa mentre rigioca la voce dell'arrivo, quando la vista è ancora
 * al turno 4 (uno stato che le regole non lasciano mai vedere: il turno dopo comincia subito).
 */
export function segnoEvento(s: StatoDuello, giaArrivato = false): SegnoEvento | null {
  const e = s.evento;
  if (!e) return null;
  const arrivato = giaArrivato || s.turno > TURNO_ARRIVO_EVENTO || (s.turno === TURNO_ARRIVO_EVENTO && s.fase === "promozione" && s.dopoPromozione === "inizio-turno");
  const quando = arrivato ? "vale fino alla fine del duello" : `arriva alla fine del giro ${GIRO_EVENTO - 1}`;
  return { evento: e, arrivato, etichetta: `Evento: ${nomeEvento(e)}, ${quando}. Tocca per sapere cosa fa.` };
}

/**
 * Cosa dice il foglio che si apre toccando il segno: cosa fa l'evento (le parole delle regole,
 * `testoEvento`), da quando vale e dove si vede sul tavolo. Righe di testo semplice, che lo schermo
 * protegge. Le Stelle danno solo il mana (dall'08/12): nessuna riga parla di carte.
 *
 * `giaArrivato` come in `segnoEvento`: aperto durante la scritta dell'arrivo il foglio diceva
 * «annunciato» sotto un segno già pieno. Prima dell'arrivo la riga del tavolo parla al futuro:
 * al presente l'Arsura diceva «Borraccia e Acqua di fonte restano spente» ai turni 3 e 4, quando
 * si giocano ancora, e la Burrasca «la ritirata segna 0» sopra una carta che segnava 1
 * (revisione del passo C della fase 3).
 *
 * `stato` è la parola accanto al titolo: «in arrivo» e non «annunciato», che non concordava con
 * Arsura, Burrasca e le Stelle (ed è anche il nome del dialogo, «Arsura in arrivo»). Stava nello
 * schermo, dove nessun test la vedeva (ricontrollo di 60eb536, F3).
 */
export function spiegaEvento(s: StatoDuello, giaArrivato = false): { titolo: string; stato: "in vigore" | "in arrivo"; righe: string[] } | null {
  const segno = segnoEvento(s, giaArrivato);
  if (!segno) return null;
  const e = segno.evento;
  const fine = GIRO_EVENTO - 1;
  const quando = segno.arrivato
    ? `È arrivato alla fine del giro ${fine}: vale per tutti e due fino alla fine del duello.`
    : `Arriva alla fine ${giroDi(s.turno) >= fine ? "di questo giro" : "del prossimo giro"} (il ${fine}°) e da lì vale per tutti e due fino alla fine del duello.`;
  const dove: Record<Evento, string> = segno.arrivato
    ? {
        "luna-piena": "Accanto al tuo mana, la gemma della luna è quella in più.",
        burrasca: "Sulle carte la ritirata segna 0.",
        arsura: "Borraccia e Acqua di fonte restano spente in mano.",
        "stelle-cadenti": "Accanto al mana, la stella tratteggiata è il mana promesso; nel turno dopo si accende.",
      }
    : {
        "luna-piena": "Accanto al tuo mana la gemma della luna è tratteggiata: dall'arrivo sarà quella in più.",
        burrasca: "Dall'arrivo le carte segneranno la ritirata a 0.",
        arsura: "Dall'arrivo Borraccia e Acqua di fonte resteranno spente in mano: fino ad allora si giocano.",
        "stelle-cadenti": "Dall'arrivo, accanto al mana, una stella tratteggiata sarà il mana promesso; nel turno dopo si accenderà.",
      };
  return {
    titolo: nomeEvento(e),
    stato: segno.arrivato ? "in vigore" : "in arrivo",
    righe: [`${maiuscola(testoEvento(e))}.`, quando, `Dal giro ${TRAMONTO_DAL_GIRO} vale insieme al Tramonto.`, dove[e]],
  };
}

/**
 * La scritta grande dell'annuncio (fine del turno 2) e dell'arrivo (fine del turno 4). Il titolo
 * dell'arrivo è la frase del registro senza il punto esclamativo («Arriva l'Arsura», «Arrivano le
 * Stelle cadenti»): articolo e verbo li sa già la tabella delle regole, e qui non si ripetono.
 * Sotto, la riga di cosa fa in tutti e due i momenti: chi ha perso l'annuncio la legge all'arrivo.
 * In poche parole (`breveEvento`): la scritta passa in fretta, e la regola intera la dice il segno
 * dell'evento accanto al giro, toccandolo (`spiegaEvento`).
 */
export function scrittaEvento(v: Extract<Voce, { v: "evento" }>): { titolo: string; sotto: string } {
  if (v.momento === "annuncio") return { titolo: `Alla fine del prossimo giro: ${nomeEvento(v.evento)}`, sotto: `${maiuscola(breveEvento(v.evento))}.` };
  return { titolo: v.testo.replace(/!$/, ""), sotto: `${maiuscola(breveEvento(v.evento))}, fino alla fine del duello.` };
}

/** Una gemma del mana: accesa (da spendere), col contorno (del massimo di adesso), spenta (dei turni dopo). */
export type StatoGemma = "piena" | "vuota" | "chiusa";

/**
 * Le gemme del mana di un lato. Le normali come sempre; quella dell'EVENTO sta a parte, con la sua
 * forma (la luna, la stella), perché un 9 sopra il massimo di 8 non sembri un errore:
 * - Luna piena: dall'annuncio la gemma della luna c'è sempre, tratteggiata finché non arriva
 *   (`attesa`), poi accesa nel tuo turno finché hai mana: si spende per ultima, così resta in vista
 *   il più a lungo possibile;
 * - Stelle cadenti: la stella c'è solo quando serve. Tratteggiata dal messaggio delle Stelle al
 *   tuo turno dopo (`stelle`, la promessa); accesa in quel turno, se il mana le comprende.
 *
 * `registro` serve alle Stelle: nel turno del mana in più le regole hanno già spento la promessa,
 * e quel mana si riconosce solo dal messaggio delle Stelle fra il tuo turno di prima e questo. Lo
 * schermo passa il registro VERO, che durante la riproduzione è più avanti della vista: si guarda
 * solo all'indietro dal turno della vista, quindi quello che viene dopo non conta.
 *
 * `giaArrivato` come in `segnoEvento`: mentre lo schermo rigioca la voce dell'arrivo la vista è
 * ancora al turno 4, e la gemma della Luna restava tratteggiata sotto un foglio che diceva «la
 * gemma della luna è quella in più» (ricontrollo del passo C, R4). Il flag la fa solo smettere di
 * essere tratteggiata: accesa lo diventa dal turno dopo, quando la Luna il mana l'ha dato davvero.
 */
export interface GemmeMana {
  normali: StatoGemma[];
  evento: { evento: "luna-piena" | "stelle-cadenti"; stato: "piena" | "vuota" | "attesa" } | null;
  etichetta: string;
}

/** Vedi `GemmeMana`. Una regola dello schermo, non del gioco: il mana vero è `mana`, intero. */
export function gemmeMana(s: StatoDuello, lato: Lato, registro: readonly Voce[] = s.registro, giaArrivato = false): GemmeMana {
  const g = s.giocatori[lato];
  const tuo = s.diTurno === lato && s.turno > 0;
  let evento: GemmeMana["evento"] = null;
  if (s.evento === "luna-piena") {
    const accesa = tuo && g.mana > 0 && eventoInVigore(s, "luna-piena");
    evento = { evento: "luna-piena", stato: !segnoEvento(s, giaArrivato)!.arrivato ? "attesa" : accesa ? "piena" : "vuota" };
  } else if (s.evento === "stelle-cadenti") {
    // Prima la promessa: nel tuo turno c'è solo dopo il messaggio della fine del turno, quando il
    // mana di questo turno è già perso e conta quello del prossimo.
    if (g.stelle) evento = { evento: "stelle-cadenti", stato: "attesa" };
    else if (tuo && stelleNelTurno(registro, lato, s.turno)) evento = { evento: "stelle-cadenti", stato: g.mana > 0 ? "piena" : "vuota" };
  }
  const accese = g.mana - (evento?.stato === "piena" ? 1 : 0);
  const normali = Array.from({ length: Math.max(MANA_MASSIMO, accese) }, (_, i): StatoGemma => (i < accese ? "piena" : i < g.manaMassimo ? "vuota" : "chiusa"));
  const nomi = { "luna-piena": "della Luna piena", "stelle-cadenti": "delle Stelle cadenti" } as const;
  const nota = !evento
    ? ""
    : evento.stato === "piena"
      ? `, uno è ${nomi[evento.evento]}`
      : evento.stato === "attesa"
        ? evento.evento === "luna-piena"
          ? `, dal giro ${GIRO_EVENTO} uno in più per la Luna piena`
          : ", nel prossimo turno uno in più per le Stelle cadenti"
        : "";
  const meno = g.menoMana ? `, ${g.menoMana} in meno al prossimo turno` : "";
  // Il «su» resta fermo da quando arriva il mana del turno: nel turno col mana dell'evento il
  // massimo di quel turno è uno in più (fino a `MANA_MASSIMO_EVENTI`). Col solo `Math.max(mana,
  // manaMassimo)` la Luna faceva dire «4 su 4» e, spesi tre mana, «1 su 3» (revisione del passo C
  // della fase 3). La Luna si guarda sul turno e non sul segno: nella promozione che chiude il
  // turno dell'arrivo il segno è già pieno, ma il mana di quel turno la Luna non l'ha dato.
  // Fermo anche quando il mana del turno passa il massimo senza eventi: al turno 2 chi gioca per
  // secondo ne ha 2 col massimo a 1, e diceva «2 su 2» e poi, speso, «0 su 1»; la Rete faceva
  // lo stesso (ricontrollo del passo C, R5). Quel mana lo dicono le voci del turno (`manaDelTurno`).
  const conEvento = tuo && !!evento && evento.stato !== "attesa" && (evento.evento !== "luna-piena" || eventoInVigore(s, "luna-piena"));
  const dato = tuo ? manaDelTurno(s.registro, lato, s.turno) : 0;
  const su = Math.max(g.mana, conEvento ? Math.min(MANA_MASSIMO_EVENTI, g.manaMassimo + 1) : g.manaMassimo, dato);
  return { normali, evento, etichetta: `Mana ${g.mana} su ${su}${nota}${meno}.` };
}

/**
 * Il mana più alto che `lato` ha avuto nel turno `turno`, dalle voci «mana» dopo quella del turno:
 * quello dell'inizio e quello della Rete, che porta sopra. Le penalità no: ripetono il mana di
 * adesso. 0 se il registro a quel turno non c'è ancora arrivato.
 *
 * Il registro è quello della VISTA, non quello vero che `gemmeMana` riceve per le Stelle: il vero,
 * durante la riproduzione, ha già la Rete che l'avversario sta per giocare, e il «su» la direbbe
 * prima che si veda. Quello della vista resta alla mossa di prima, quindi nella mossa che apre il
 * turno (o che gioca la Rete) non ha ancora la voce: lì il «su» lo tiene giusto `g.mana`, perché
 * quel mana è appena arrivato e nella stessa mossa non si spende più.
 */
function manaDelTurno(registro: readonly Voce[], lato: Lato, turno: number): number {
  let piu = 0;
  for (let i = registro.length - 1; i >= 0; i--) {
    const v = registro[i];
    if (v.v === "turno") return v.lato === lato && v.turno === turno ? piu : 0;
    if (v.v === "mana" && v.lato === lato && !v.penalita) piu = Math.max(piu, v.mana);
  }
  return 0;
}

/**
 * Se il mana del turno `turno` di `lato` comprende quello delle Stelle: c'è un messaggio delle
 * Stelle per lui fra il suo turno di prima e questo (è la regola di `iniziaTurno`: la promessa si
 * spende al primo turno dopo il messaggio, e una sola volta).
 */
function stelleNelTurno(registro: readonly Voce[], lato: Lato, turno: number): boolean {
  let i = registro.length - 1;
  for (; i >= 0; i--) {
    const v = registro[i];
    if (v.v === "turno" && v.lato === lato && v.turno === turno) break;
  }
  for (let k = i - 1; k >= 0; k--) {
    const v = registro[k];
    if (v.v === "turno" && v.lato === lato) return false;
    if (v.v === "messaggio" && v.lato === lato && v.evento === "stelle-cadenti") return true;
  }
  return false;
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
 * Gli aiuti che prendono una carta dal mazzo o dagli scarti (e la Lente, che li rimette in ordine)
 * si lasciano sul tavolo e poi si sceglie: sul campo non c'è niente da indicare.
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
    if (m.a === "panchina" && m.mano === mano) fuori.push({ approdo: { su: "panchina" }, azione: m, testo: `${c.nome} va in panchina · ${costoCarta(s, lato, id)} mana` });
    else if (m.a === "aiuto" && m.mano === mano) {
      const b = m.bersaglio;
      if (!b) fuori.push({ approdo: { su: "tavolo" }, azione: m, testo: `Gioca ${c.nome}` });
      else if (b.posto !== undefined) fuori.push({ approdo: { su: "creatura", lato, posto: b.posto }, azione: m, testo: `${c.nome} su ${nomeIn(g, b.posto)}` });
      else if (b.avversario !== undefined) {
        fuori.push({ approdo: { su: "creatura", lato: altro(lato), posto: b.avversario }, azione: m, testo: `${c.nome} su ${nomeIn(av, b.avversario)}` });
      } else daScegliere.push({ ...descriviBersaglio(s, lato, c as CartaAiuto, b), azione: m });
    }
  }
  if (daScegliere.length === 1) fuori.push({ approdo: { su: "tavolo" }, azione: daScegliere[0].azione, testo: `Gioca ${c.nome}: ${daScegliere[0].testo}` });
  else if (daScegliere.length) fuori.push({ approdo: { su: "tavolo" }, bersagli: daScegliere, testo: `Gioca ${c.nome}, poi scegli` });
  return fuori;
}

/**
 * Dove può andare una creatura della TUA panchina trascinata: nel posto dell'attiva, per una
 * promozione (dopo un KO) o per una ritirata (che costa mana: il testo lo dice).
 */
export function rilasciPanchina(s: StatoDuello, lato: Lato, panchina: number): Rilascio[] {
  const g = s.giocatori[lato];
  const ig = g.panchina[panchina];
  if (!ig) return [];
  const nome = forma(ig.carta).nome;
  for (const m of possibili(s, lato)) {
    if (m.a === "promuovi" && m.panchina === panchina) return [{ approdo: { su: "attiva" }, azione: m, testo: `${nome} entra in campo` }];
    if (m.a === "ritirata" && m.panchina === panchina) {
      return [{ approdo: { su: "attiva" }, azione: m, testo: `Ritirata: entra ${nome} · ${costoRitirata(s, lato) ? `${costoRitirata(s, lato)} mana` : "gratis"}` }];
    }
  }
  return [];
}

export interface OpzioneAttacco {
  attacco: Attacco;
  /** La mossa, se adesso si può fare e c'è una mossa sola. */
  azione?: Azione;
  /** Se l'effetto chiede di scegliere (panchina da colpire, Richiamo, Colpisci e torna, Furto): una voce per scelta. */
  bersagli?: SceltaBersaglio[];
  /** Il danno sull'attiva avversaria: esatto, non c'è più niente di casuale. */
  previsto: number;
  /** Debolezza o resistenza del difensore che cambiano il colpo. */
  effetto: "debolezza" | "resistenza" | null;
  /** Perché no, se non si può. */
  motivo?: string;
  /** Che cosa fa oltre al danno (vuoto se niente). */
  testo: string;
}

/** Una scelta dell'attacco, per l'elenco dei bersagli (vedi `OpzioneAttacco.bersagli`). */
function bersaglioAttacco(s: StatoDuello, lato: Lato, m: Extract<Azione, { a: "attacca" }>): SceltaBersaglio {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const e = forma(g.attiva!.carta).attacco.effetto?.e;
  const i = m.bersaglio;
  if (i === undefined) {
    const dif = av.attiva!;
    return { testo: `Colpisci ${nomeIn(av, "attiva")}`, nota: pvDi(dif), azione: m, carta: dif.carta, mira: { lato: altro(lato), posto: "attiva" } };
  }
  if (e === "colpisci-e-torna") {
    const ig = g.panchina[i];
    return { testo: `Poi entra ${nomeIn(g, i)}`, nota: pvDi(ig), azione: m, carta: ig.carta, mira: { lato, posto: i } };
  }
  if (e === "furto") {
    const id = av.mano[i];
    return { testo: carta(id).nome, nota: "dalla mano avversaria, negli scarti", azione: m, carta: id };
  }
  const ig = av.panchina[i];
  const nota = e === "richiamo" ? "viene trascinata in campo e colpita" : `in panchina · ${pvDi(ig)}`;
  return { testo: nomeIn(av, i), nota, azione: m, carta: ig.carta, mira: { lato: altro(lato), posto: i } };
}

/**
 * L'attacco dell'attiva di `lato`, con quello che serve per sceglierlo. Un elenco, anche se
 * l'attacco è uno solo per creatura: vuoto senza attiva.
 */
export function opzioniAttacco(s: StatoDuello, lato: Lato): OpzioneAttacco[] {
  const g = s.giocatori[lato];
  const att = g.attiva;
  if (!att) return [];
  const dif = s.giocatori[altro(lato)].attiva;
  const a = forma(att.carta).attacco;
  const mosse = possibili(s, lato).filter((m): m is Extract<Azione, { a: "attacca" }> => m.a === "attacca");
  const tuo = s.fase === "turno" && s.diTurno === lato;
  let motivo: string | undefined;
  if (!mosse.length) {
    if (!tuo) motivo = "Non è il tuo turno.";
    else if (!puoAttaccareOra(s)) motivo = "Chi comincia non attacca nel suo primo turno.";
    else if (!puoMuoversi(att)) motivo = "Dorme: non può attaccare.";
    else motivo = "Adesso non si può.";
  }
  const colpo = dif ? calcolaColpo(s, lato, att, dif) : null;
  return [
    {
      attacco: a,
      azione: mosse.length === 1 ? mosse[0] : undefined,
      bersagli: mosse.length > 1 ? mosse.map((m) => bersaglioAttacco(s, lato, m)) : undefined,
      previsto: colpo?.danno ?? 0,
      effetto: colpo?.effetto ?? null,
      motivo,
      testo: [testoAttacco(a), notaArsura(s, att.carta)].filter(Boolean).join(" "),
    },
  ];
}

/**
 * La riga che corregge una cura promessa e che l'Arsura (brief §5) non lascia fare: il Rigenera
 * dell'attacco e la Fotosintesi della risvegliata. Null senza l'Arsura in vigore, o se la forma non
 * ha né l'uno né l'altra. La leggono il menu dell'attacco e il dettaglio della creatura; la carta
 * stampata resta com'è, perché dice cosa fa la creatura in generale.
 */
export function notaArsura(s: StatoDuello, id: string): string | null {
  if (!eventoInVigore(s, "arsura")) return null;
  const f = forma(id);
  if (f.attacco.effetto?.e === "rigenera") return "C'è l'Arsura: il Rigenera non toglie danni.";
  if (f.abilita === "fotosintesi") return "C'è l'Arsura: la Fotosintesi non cura.";
  return null;
}

export interface OpzioneRitirata {
  /** Quanto mana costa (`costoRitirata`: zero con la Burrasca). Si tiene qui perché lo schermo lo scrive. */
  costo: number;
  /** Una mossa per ogni creatura della panchina che può entrare (vuoto se non si può). */
  mosse: Array<{ azione: Azione; testo: string; nota: string; carta: string; mira: Mira }>;
  motivo?: string;
}

export function opzioneRitirata(s: StatoDuello, lato: Lato): OpzioneRitirata | null {
  const g = s.giocatori[lato];
  const att = g.attiva;
  if (!att) return null;
  const costo = costoRitirata(s, lato);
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
    else if (!puoMuoversi(att)) motivo = "Dorme: non può ritirarsi.";
    else if (!puoRitirarsi(s, att)) motivo = "Ha le radici: in questo turno non si ritira.";
    else if (s.ritirataFatta) motivo = "Una ritirata a turno: l'hai già fatta.";
    else motivo = `Costa ${costo} mana: ne hai ${g.mana}.`;
  }
  return { costo, mosse, motivo };
}

/**
 * «Debole a Brace (×2)» e simili, per il dettaglio di una creatura (carta o forma) di `lato`. La
 * debolezza è quella di adesso (`debolezzaIn`), come nel conto dei danni: con Ombra qualsiasi in
 * campo un'Ombra non ne ha, e il dettaglio lo dice invece di promettere un ×2 che non arriva.
 */
export function debolezzaResistenza(s: StatoDuello, lato: Lato, id: string): string {
  const c = forma(id);
  const res = c.resistenza ? ` · resiste a ${nomeTipo(c.resistenza)} (−${SCONTO_RESISTENZA})` : "";
  const deb = debolezzaIn(s, lato, c)
    ? `debole a ${nomeTipo(c.debolezza)} (×2)`
    : `nessuna debolezza: ${nomeAbilita("ombra-qualsiasi")} toglie quella a ${nomeTipo(c.debolezza)}`;
  return `${deb}${res}`;
}

/** Com'è finita per chi gioca. */
export function esitoPerTe(s: StatoDuello): "vinto" | "perso" | "pareggio" {
  return s.vincitore === 0 ? "vinto" : s.vincitore === 1 ? "perso" : "pareggio";
}

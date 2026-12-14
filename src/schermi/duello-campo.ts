import { carta, nomeAbilita } from "../carte/carte.ts";
import { forma } from "../carte/forme.ts";
import type { Condizione } from "../carte/modello.ts";
import type { Evento, Lato, Posto, StatoDuello, InGioco, Voce } from "../duello/regole.ts";
import { POSTI_PANCHINA, PREMI, debolezzaIn, nomeEvento, pvMassimi, pvRimasti } from "../duello/regole.ts";
import { coloreDi } from "../grafica/icone.ts";
import { esc } from "./app.ts";
import { aspettoDelLato, aspettoVisibile, htmlArte, htmlCarta, htmlDorso, htmlSegniScalata, htmlSegnoRisveglio, htmlSegnoVia, nomeInTesta, type SegniCarta } from "./carta-vista.ts";
import {
  condizioni,
  difese as difeseDi,
  gemmeMana,
  indicatoreGiro,
  nomeCondizione,
  segnoEvento,
  segnoVia,
  spiegaCondizione,
  type GemmeMana,
  type SegnoEvento,
} from "./duello-vista.ts";
import { ricordaPosizioni } from "./duello-effetti.ts";

/**
 * Il tavolo del duello: com'è fatto (lo scheletro) e come si ridisegna a partire da uno stato.
 *
 * Le creature in campo NON si ridisegnano da zero a ogni cambiamento: ognuna è un elemento legato
 * al suo `id` (unico nel duello) e si aggiorna sul posto. Così la barra dei PV scende con la sua
 * transizione invece di saltare, il ritratto continua a respirare e uno scambio fra attiva e
 * panchina si vede scorrere (vedi `ricordaPosizioni`). La mano invece si riscrive intera: le carte
 * non hanno un id e sono poche.
 *
 * Disposizione (telefono in verticale per primo): in alto l'avversario (panchina, poi attiva), in
 * mezzo la barra dei messaggi, sotto le tue creature (attiva, poi panchina), la mano e i comandi.
 * Le due file con l'attiva sono simmetriche: ai lati mazzo e scarti da una parte, il segnapunti
 * (mana e premi) dall'altra. Accanto alla barra dei messaggi, sopra il tuo mana, il GIRO: dal
 * Tramonto in poi dice anche quanti danni in più fa ogni attacco.
 * Su schermi larghi a destra c'è il registro.
 */

/**
 * `centro` è la riga della barra dei messaggi: ci sta solo il segno dell'evento, l'unica cosa lì in
 * mezzo che si tocca. Senza evento la zona è vuota e le frecce la saltano (`muovi` in duello.ts).
 */
export type Zona = "loro-panchina" | "loro-riga" | "centro" | "mia-riga" | "mia-panchina" | "mano" | "comandi";
/** Le zone dall'alto in basso: le frecce su e giù passano dall'una all'altra in quest'ordine. */
export const ZONE: Zona[] = ["loro-panchina", "loro-riga", "centro", "mia-riga", "mia-panchina", "mano", "comandi"];

export interface LatoTavolo {
  radice: HTMLElement;
  attiva: HTMLElement;
  panchina: HTMLElement;
  mazzo: HTMLElement;
  scarti: HTMLElement;
  /** Il segnapunti: le gemme del mana e, sotto, i dorsi dei premi che restano da prendere. */
  punteggio: HTMLElement;
  /** I dorsi dei premi (dentro il segnapunti): è da qui che parte il premio preso. */
  premi: HTMLElement;
  /** Dove arrivano le carte pescate: la tua mano, o il ventaglio di dorsi dell'avversario. */
  mano: HTMLElement;
}

export interface Tavolo {
  radice: HTMLElement;
  lati: [LatoTavolo, LatoTavolo];
  messaggio: HTMLElement;
  testo: HTMLElement;
  /** L'indicatore del giro e del Tramonto (vedi `aggiornaGiro`). */
  giro: HTMLElement;
  /** Il segno dell'evento, accanto al giro (vedi `aggiornaEvento`): nascosto fino all'annuncio. */
  evento: HTMLElement;
  mano: HTMLElement;
  comandi: HTMLElement;
  registro: HTMLElement;
  /** Le animazioni: sopra a tutto, non prende i tocchi. */
  strato: HTMLElement;
  /** Fogli, dettagli, menu: sopra al tavolo, prendono i tocchi. */
  sopra: HTMLElement;
}

function pile(lato: Lato, zona: Zona): string {
  return `<div class="du-pile">
      <button type="button" class="du-pila du-mazzo" data-zona="${zona}" data-pila="mazzo" data-lato="${lato}" aria-label="Mazzo">${htmlDorso("du-dorso", lato)}<span class="du-conta"></span></button>
      <button type="button" class="du-pila du-scarti" data-zona="${zona}" data-pila="scarti" data-lato="${lato}" aria-label="Pila degli scarti"><span class="du-scarti-cima"></span><span class="du-conta"></span></button>
    </div>`;
}

function punteggio(lato: Lato): string {
  return `<div class="du-punteggio" data-lato="${lato}">
      <span class="du-mana" role="img"><span class="du-mana-gemme"></span><span class="du-mana-scritta"><b></b> mana<small class="du-mana-meno"></small></span></span>
      <span class="du-premi" role="img"><span class="du-premi-carte"></span><small>Premi</small></span>
    </div>`;
}

/** Lo scheletro vuoto del tavolo. `intestazione` = HTML già protetto (ritratto e nome dell'avversario). */
export function creaTavolo(sezione: HTMLElement, intestazione: string): Tavolo {
  sezione.innerHTML = `
  <div class="duello" data-modo="intro">
    <div class="du-tavolo">
      <div class="du-lato du-lato--1">
        <header class="du-info">${intestazione}<span class="du-mano-avv" aria-label="Carte in mano all'avversario"><span class="du-dorsi"></span><b class="du-conta"></b></span></header>
        <div class="du-panchina"></div>
        <div class="du-riga">${pile(1, "loro-riga")}<div class="du-posto-attiva"></div>${punteggio(1)}</div>
      </div>
      <div class="du-centro">
        <div class="du-giro" role="img" hidden><span class="du-giro-sole" aria-hidden="true"></span><small></small><b></b></div>
        <button type="button" class="du-evento" data-comando="evento" data-zona="centro" hidden></button>
        <div class="du-messaggio" role="status" aria-live="polite"><p class="du-testo"></p><span class="du-avanti" aria-hidden="true">▼</span></div>
      </div>
      <div class="du-lato du-lato--0">
        <div class="du-riga">${punteggio(0)}<div class="du-posto-attiva"></div>${pile(0, "mia-riga")}</div>
        <div class="du-panchina"></div>
      </div>
      <div class="du-mano" aria-label="La tua mano"></div>
      <nav class="du-comandi"></nav>
    </div>
    <aside class="du-registro" aria-label="Registro del duello"><h2>Registro</h2><ol class="du-registro-voci"></ol></aside>
    <div class="du-strato" aria-hidden="true"></div>
    <div class="du-sopra"></div>
  </div>`;
  const radice = sezione.querySelector<HTMLElement>(".duello")!;
  const lato = (l: Lato): LatoTavolo => {
    const r = radice.querySelector<HTMLElement>(`.du-lato--${l}`)!;
    return {
      radice: r,
      attiva: r.querySelector(".du-posto-attiva")!,
      panchina: r.querySelector(".du-panchina")!,
      mazzo: r.querySelector(".du-mazzo")!,
      scarti: r.querySelector(".du-scarti")!,
      punteggio: r.querySelector(".du-punteggio")!,
      premi: r.querySelector(".du-premi")!,
      mano: l === 0 ? radice.querySelector<HTMLElement>(".du-mano")! : r.querySelector<HTMLElement>(".du-mano-avv")!,
    };
  };
  return {
    radice,
    lati: [lato(0), lato(1)],
    messaggio: radice.querySelector(".du-messaggio")!,
    testo: radice.querySelector(".du-testo")!,
    giro: radice.querySelector(".du-giro")!,
    evento: radice.querySelector(".du-evento")!,
    mano: radice.querySelector(".du-mano")!,
    comandi: radice.querySelector(".du-comandi")!,
    registro: radice.querySelector(".du-registro-voci")!,
    strato: radice.querySelector(".du-strato")!,
    sopra: radice.querySelector(".du-sopra")!,
  };
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Le creature in campo
// ─────────────────────────────────────────────────────────────────────────────────────────────

function nuovoElementoCreatura(ig: InGioco): HTMLElement {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "cr";
  el.dataset.ig = String(ig.id);
  el.innerHTML = `<span class="cr-arte"></span>
    <span class="cr-stati"></span>
    <span class="cr-nota"></span>
    <span class="cr-testa"><span class="cr-nome"></span><span class="cr-stadio"></span></span>
    <span class="cr-pv"><span class="cr-barra"><b></b><i></i></span><span class="cr-pv-n"></span></span>`;
  return el;
}

/**
 * I segni delle condizioni: una goccia (veleno), due zeta (sonno), una spirale (confusione). Una
 * forma per condizione oltre al colore e alla parola, perché sull'attiva piccola del telefono la
 * parola si legge a fatica e il colore da solo non basta a tutti.
 */
const ICONA_CONDIZIONE: Record<Condizione, string> = {
  avvelenato: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8C6 .8 2 5.6 2 8a4 4 0 0 0 8 0C10 5.6 6 .8 6 .8Z" fill="currentColor"/></svg>',
  addormentato:
    '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1.5h4.6L1 7.2h4.6M6.4 5h4.4L6.4 10.6h4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  confuso:
    '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6.2 6.3a.9.9 0 1 1 .9-1.1 2.2 2.2 0 1 1-2.7 2.4 3.5 3.5 0 1 1 6.1-2.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
};

/**
 * L'etichetta di una condizione: il segno, la parola e, nel `title`, cosa fa e quando passa. La
 * usano il campo e il dettaglio della creatura, così il segno è lo stesso dappertutto.
 */
export function htmlCondizione(k: Condizione): string {
  return `<span class="cr-stato cr-stato--${k}" title="${esc(spiegaCondizione(k))}">${ICONA_CONDIZIONE[k]}${nomeCondizione(k)}</span>`;
}

/** Il PV in tre fasce di colore: la barra diventa gialla sotto metà e rossa sotto un quarto. */
function fasciaPV(frazione: number): string {
  return frazione > 0.5 ? "alto" : frazione > 0.25 ? "medio" : "basso";
}

/**
 * Aggiorna una creatura sul posto. Ogni parte si riscrive solo se è cambiata (la chiave sta nel
 * `dataset`): riscrivere le icone a ogni voce del registro farebbe ripartire le loro animazioni.
 * `contro` = l'attiva dall'altra parte, per il segno di debolezza o resistenza.
 */
function aggiornaCreatura(el: HTMLElement, ig: InGioco, s: StatoDuello, lato: Lato, posto: Posto, contro: InGioco | null, segni?: SegniCarta): void {
  const c = forma(ig.carta);
  el.dataset.lato = String(lato);
  el.dataset.posto = String(posto);
  el.dataset.zona = lato === 0 ? (posto === "attiva" ? "mia-riga" : "mia-panchina") : posto === "attiva" ? "loro-riga" : "loro-panchina";
  el.classList.toggle("cr--attiva", posto === "attiva");

  if (el.dataset.carta !== ig.carta) {
    el.dataset.carta = ig.carta;
    el.style.setProperty("--tipo", coloreDi(c.tipo));
    // Le tue creature col tuo aspetto, quelle dell'avversario di base (vedi `aspettoDelLato`). Una
    // forma porta il segno della via nell'angolo dell'illustrazione: la via è pubblica (brief §3).
    // La risvegliata, che una via non ce l'ha, porta il suo (col nome dell'abilità nel suggerimento)
    // e la cornice dell'alba (`cr--risvegliata` in duello.css): si vede da lontano che ha un'abilità.
    const segno = c.via ? htmlSegnoVia(c.via, c.fase, "cr-via") : c.abilita ? htmlSegnoRisveglio("cr-via", `Risvegliata: ${nomeAbilita(c.abilita)}`) : "";
    // I segni della Scalata (stelle, potenziamento) non cambiano durante il duello: si scrivono
    // insieme al disegno.
    el.querySelector(".cr-arte")!.innerHTML = htmlArte(ig.carta, aspettoDelLato(lato)) + segno + htmlSegniScalata(segni, "cr-segni");
    el.classList.toggle("cr--cromatica", !!aspettoVisibile(ig.carta, aspettoDelLato(lato))?.cromatico);
    el.classList.toggle("cr--risvegliata", !!c.abilita);
    // Una forma senza nome si chiama col suo id, che qui diventava «tizzone-co…»: si scrive la
    // base, perché «Control 1» c'è già accanto (vedi `nomeInTesta`).
    const nome = el.querySelector<HTMLElement>(".cr-nome")!;
    nome.textContent = nomeInTesta(ig.carta, c.nome);
    nome.title = nome.textContent === c.nome ? "" : ig.carta;
    el.querySelector(".cr-stadio")!.textContent = c.via ? segnoVia(ig.carta) : c.abilita ? "Risv." : c.leggendaria ? "Legg." : "Base";
  }

  // I PV pieni dalle regole (`pvMassimi`): nella Scalata ci sono anche quelli dei ninnoli e dei
  // potenziamenti, che sulla carta stampata non stanno.
  const rimasti = pvRimasti(ig);
  const pieni = pvMassimi(ig);
  const frazione = rimasti / pieni;
  el.style.setProperty("--pv", `${Math.round(frazione * 1000) / 10}%`);
  el.dataset.pv = fasciaPV(frazione);
  el.querySelector(".cr-pv-n")!.innerHTML = `<small>PV</small>${rimasti}/${pieni}`;

  // Le difese che valgono ancora (fino al prossimo turno di chi le ha messe): un'etichetta ciascuna.
  const difese = difeseDi(ig, s.turno);
  const conds = condizioni(ig);
  const chiaveStati = [...conds, ...difese.map((d) => d[0])].join(",");
  if (el.dataset.stati !== chiaveStati) {
    el.dataset.stati = chiaveStati;
    el.querySelector(".cr-stati")!.innerHTML =
      conds.map(htmlCondizione).join("") +
      difese.map(([nome, spiega]) => `<span class="cr-stato cr-stato--protetta" title="${spiega}">${nome}</span>`).join("");
  }
  el.classList.toggle("cr--protetta", !!(ig.corazza && ig.corazza.fino >= s.turno) || !!(ig.scudo && ig.scudo.fino >= s.turno));

  // Il segno sull'attiva: quanto le fa male l'attiva che ha davanti. La debolezza è quella di
  // adesso, come nel conto dei danni: con Ombra qualsiasi in campo un'Ombra non prende il ×2.
  let nota = "";
  if (posto === "attiva" && contro) {
    const tipo = forma(contro.carta).tipo;
    if (debolezzaIn(s, lato, c) === tipo) nota = `<span class="cr-nota-debole" title="Debole al tipo dell'avversaria: danni ×2">×2</span>`;
    else if (c.resistenza === tipo) nota = `<span class="cr-nota-resiste" title="Resiste al tipo dell'avversaria: danni −20">−20</span>`;
  }
  const notaEl = el.querySelector<HTMLElement>(".cr-nota")!;
  if (notaEl.innerHTML !== nota) notaEl.innerHTML = nota;

  const condTesto = conds.length ? `, ${conds.map(nomeCondizione).join(", ")}` : "";
  // La risvegliata dice anche la sua abilità: chi non vede il segno deve sapere che c'è.
  const via = c.via ? `, ${segnoVia(ig.carta)}` : c.abilita ? `, risvegliata, abilità ${nomeAbilita(c.abilita)}` : "";
  el.setAttribute("aria-label", `${nomeInTesta(ig.carta, c.nome)}${via}, ${posto === "attiva" ? "attiva" : "in panchina"}, PV ${rimasti} su ${pieni}${condTesto}`);
}

export interface Disegno {
  /** Le creature appena create (per farle entrare con un'animazione). */
  nuove: HTMLElement[];
}

export interface OpzioniDisegno {
  /** Un testo dentro il posto vuoto dell'attiva (in preparazione e in promozione). */
  vuotaAttiva?: [string, string];
  /** Mostra i posti vuoti della panchina. */
  postiPanchina?: boolean;
  /**
   * Fin dove arrivano i posti vuoti della panchina (di base tutti, `POSTI_PANCHINA`). In
   * preparazione è `PANCHINA_GRATIS`: un posto tratteggiato in cui non si può posare niente
   * sembrerebbe un errore del gioco.
   */
  tettoPanchina?: number;
  /** In preparazione: le tue creature sono posate coperte. Tu le vedi, col segno «coperta» (vedi `copri`). */
  posate?: boolean;
  /** I lati le cui creature si vedono di dorso: pronte, ma non ancora girate. */
  coperte?: readonly Lato[];
  /**
   * Il registro VERO, per la gemma delle Stelle cadenti (vedi `gemmeMana`): durante la riproduzione
   * quello della vista resta alla mossa di prima. Assente = quello di `s`.
   */
  registro?: readonly Voce[];
  /**
   * Lo schermo ha già mostrato la voce dell'arrivo dell'evento: il segno resta pieno anche se un
   * ridisegno arriva mentre la vista è ancora al turno 4 (vedi `segnoEvento`), e la gemma della
   * Luna smette di essere tratteggiata (vedi `gemmeMana`).
   */
  eventoArrivato?: boolean;
  /** I segni della Scalata delle TUE carte (vedi `SegniCarta`): solo il duello della Scalata li passa. */
  segni?: (id: string) => SegniCarta | undefined;
}

const OCCHIO_CHIUSO =
  '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6s2.6-4.4 7-4.4S15 6 15 6s-2.6 4.4-7 4.4S1 6 1 6Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="6" r="1.9" fill="currentColor"/><path d="M2.2 11.2 13.8.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

/**
 * Le due coperture di una creatura. `posata`: la tua, in preparazione: la vedi, ma il segno
 * «coperta» (un occhio sbarrato) dice che l'avversario vede un dorso. `dorso`: pronta e non ancora
 * girata, coperta per tutti. La faccia resta sotto al dorso, già disegnata: per girarla basta
 * toglierlo (vedi `gira` in `duello-effetti.ts`), e la creatura resta lo stesso elemento. Coperta,
 * non dice il suo nome nemmeno a chi gioca con la sintesi vocale.
 */
function copri(el: HTMLElement, posata: boolean, dorso: boolean, lato: Lato): void {
  if (el.classList.contains("cr--posata") !== posata) {
    el.classList.toggle("cr--posata", posata);
    if (posata) el.insertAdjacentHTML("beforeend", `<span class="cr-coperta">${OCCHIO_CHIUSO}coperta</span>`);
    else el.querySelector(".cr-coperta")?.remove();
  }
  if (el.classList.contains("cr--coperta") !== dorso) {
    el.classList.toggle("cr--coperta", dorso);
    if (dorso) el.insertAdjacentHTML("beforeend", htmlDorso("cr-dorso", lato));
    else el.querySelector(".cr-dorso")?.remove();
  }
  if (dorso) el.setAttribute("aria-label", "Carta coperta");
  else if (posata) el.setAttribute("aria-label", `${el.getAttribute("aria-label")}, coperta: l'avversario non la vede`);
}

/** Ridisegna il campo (creature, pile, segnapunti, mani avversarie) a partire da `s`. */
export function disegnaCampo(t: Tavolo, s: StatoDuello, o: OpzioniDisegno = {}): Disegno {
  const tutte = () => t.radice.querySelectorAll<HTMLElement>(".cr[data-ig]");
  const scorri = ricordaPosizioni(tutte(), (el) => el.dataset.ig!);
  const nuove: HTMLElement[] = [];
  for (const lato of [0, 1] as Lato[]) {
    const g = s.giocatori[lato];
    const lt = t.lati[lato];
    const contro = s.giocatori[lato === 0 ? 1 : 0].attiva;
    const esistenti = new Map<string, HTMLElement>();
    lt.radice.querySelectorAll<HTMLElement>(".cr[data-ig]").forEach((el) => esistenti.set(el.dataset.ig!, el));
    const usati = new Set<string>();
    const metti = (ig: InGioco, posto: Posto, contenitore: HTMLElement, indice: number) => {
      const k = String(ig.id);
      let el = esistenti.get(k);
      if (!el) {
        el = nuovoElementoCreatura(ig);
        nuove.push(el);
      }
      usati.add(k);
      aggiornaCreatura(el, ig, s, lato, posto, contro, lato === 0 ? o.segni?.(ig.carta) : undefined);
      copri(el, lato === 0 && !!o.posate, !!o.coperte?.includes(lato), lato);
      if (contenitore.children[indice] !== el) contenitore.insertBefore(el, contenitore.children[indice] ?? null);
    };
    if (g.attiva) metti(g.attiva, "attiva", lt.attiva, 0);
    g.panchina.forEach((ig, i) => metti(ig, i, lt.panchina, i));
    for (const [k, el] of esistenti) if (!usati.has(k)) el.remove();

    // I posti vuoti: segnaposto tratteggiati, in coda.
    lt.attiva.querySelectorAll(".cr-vuoto").forEach((el) => el.remove());
    lt.panchina.querySelectorAll(".cr-vuoto").forEach((el) => el.remove());
    if (!g.attiva) {
      const v = document.createElement("div");
      v.className = "cr-vuoto cr-vuoto--attiva";
      const scritta = lato === 0 ? o.vuotaAttiva : undefined;
      if (scritta) v.innerHTML = `<b>${esc(scritta[0])}</b><small>${esc(scritta[1])}</small>`;
      lt.attiva.append(v);
    }
    const quante = g.panchina.length;
    if (o.postiPanchina || lato === 0 || quante === 0) {
      for (let i = quante; i < (o.tettoPanchina ?? POSTI_PANCHINA); i++) {
        const v = document.createElement("div");
        v.className = "cr-vuoto";
        lt.panchina.append(v);
      }
    }

    // Mazzo, scarti, segnapunti.
    lt.mazzo.querySelector(".du-conta")!.textContent = String(g.mazzo.length);
    lt.mazzo.classList.toggle("vuota", g.mazzo.length === 0);
    lt.mazzo.setAttribute("aria-label", `Mazzo: ${g.mazzo.length} carte`);
    const cima = g.scarti[g.scarti.length - 1];
    const box = lt.scarti.querySelector<HTMLElement>(".du-scarti-cima")!;
    if (box.dataset.carta !== (cima ?? "")) {
      box.dataset.carta = cima ?? "";
      if (cima) {
        const c = carta(cima);
        box.style.setProperty("--tipo", c.genere === "aiuto" ? "#c9b48a" : coloreDi(c.tipo));
        box.innerHTML = htmlArte(cima, aspettoDelLato(lato));
      } else box.innerHTML = "";
    }
    lt.scarti.querySelector(".du-conta")!.textContent = String(g.scarti.length);
    lt.scarti.classList.toggle("vuota", g.scarti.length === 0);
    lt.scarti.setAttribute("aria-label", `Pila degli scarti: ${g.scarti.length} carte${cima ? `, in cima ${carta(cima).nome}` : ""}`);
    aggiornaPunteggio(lt.punteggio, g.mana, g.menoMana, gemmeMana(s, lato, o.registro ?? s.registro, o.eventoArrivato));
    aggiornaPremi(lt.premi, g.premi.length, lato);
    if (lato === 1) {
      const n = g.mano.length;
      const m = lt.mano;
      if (m.dataset.n !== String(n)) {
        m.dataset.n = String(n);
        m.querySelector(".du-dorsi")!.innerHTML = Array.from({ length: Math.min(n, 10) }, () => htmlDorso("du-dorso-mini", 1)).join("");
        m.querySelector(".du-conta")!.textContent = String(n);
        m.setAttribute("aria-label", `Carte in mano all'avversario: ${n}`);
      }
    }
    lt.radice.classList.toggle("di-turno", s.fase === "turno" && s.diTurno === lato);
  }
  aggiornaGiro(t.giro, s.turno);
  aggiornaEvento(t.evento, segnoEvento(s, o.eventoArrivato));
  scorri(tutte());
  return { nuove };
}

/**
 * I disegni dei quattro eventi, nella stessa scatola (30×22) e con la stessa veste del segno della
 * via e di quello del Risveglio: una sagoma piena col contorno scuro, che si legge piccola, sul
 * tavolo scuro e senza colori. La Burrasca e la coda delle Stelle sono linee: una scura sotto e una
 * colorata sopra (`segno-evento-fondo`/`-linea`), così hanno lo stesso contorno delle sagome.
 */
const DISEGNO_EVENTO: Record<Evento, string> = {
  "luna-piena":
    '<circle class="segno-via-sagoma" cx="15" cy="11" r="9.4"/><circle class="segno-evento-ombra" cx="11.6" cy="8.4" r="2.1"/><circle class="segno-evento-ombra" cx="18.4" cy="13.6" r="1.6"/><circle class="segno-evento-ombra" cx="12.2" cy="15.3" r="1.1"/><circle class="segno-evento-ombra" cx="18.7" cy="7.2" r=".9"/>',
  burrasca: [
    "M2.5 8.2H17a3.6 3.6 0 1 0-3.6-3.6",
    "M2.5 13H23.5a3.6 3.6 0 1 1-3.6 3.6",
    "M5.5 17.8h9",
  ]
    .map((d) => `<path class="segno-evento-fondo" d="${d}"/><path class="segno-evento-linea" d="${d}"/>`)
    .join(""),
  arsura:
    '<path class="segno-via-sagoma" d="M15 1C15 1 7.5 10.3 7.5 14a7.5 7.5 0 0 0 15 0C22.5 10.3 15 1 15 1Z"/><path class="segno-evento-crepa" d="M16.4 6.4l-2.9 4.9 3.4 1.9-3 5.6"/>',
  "stelle-cadenti":
    ["M14.6 10.6 3.4 18.2", "M16.6 13.4 9.2 20.4"].map((d) => `<path class="segno-evento-fondo" d="${d}"/><path class="segno-evento-linea" d="${d}"/>`).join("") +
    '<path class="segno-via-sagoma" d="M20 1.4 21.65 5.73 26.28 5.96 22.66 8.87 23.88 13.34 20 10.8 16.12 13.34 17.34 8.87 13.72 5.96 18.35 5.73Z"/>',
};

/**
 * Il segno di un evento (brief §5, «A video»): accanto al giro, nella scritta dell'annuncio, nel
 * foglio che lo spiega e, piccolo, al posto della gemma in più (luna e stella). `nome` vuoto = solo
 * un disegno, quando accanto il nome è già scritto.
 */
export function htmlSegnoEvento(e: Evento, classe = "", nome = nomeEvento(e)): string {
  const voce = nome ? `role="img" aria-label="${esc(nome)}" title="${esc(nome)}"` : `aria-hidden="true"`;
  return `<span class="segno-via segno-evento segno-evento--${e} ${classe}" ${voce}><svg viewBox="0 0 30 22" aria-hidden="true">${DISEGNO_EVENTO[e]}</svg></span>`;
}

/**
 * Il segno dell'evento accanto al giro: nascosto e VUOTO fino all'annuncio (niente classi né
 * attributi che dicano quale arriverà), poi tratteggiato finché non arriva (`annunciato`), poi
 * pieno fino alla fine. È un bottone: toccato, o con A quando ha il fuoco, apre la spiegazione.
 * Riscritto solo quando cambia, come il giro. Lo chiama anche lo schermo, all'arrivo (vedi
 * `segnoEvento`).
 */
export function aggiornaEvento(el: HTMLElement, segno: SegnoEvento | null): void {
  const chiave = segno ? `${segno.evento}/${segno.arrivato}` : "";
  if (el.dataset.chiave === chiave) return;
  el.dataset.chiave = chiave;
  el.hidden = !segno;
  if (!segno) {
    el.className = "du-evento";
    el.innerHTML = "";
    el.removeAttribute("aria-label");
    el.removeAttribute("title");
    return;
  }
  el.className = `du-evento du-evento--${segno.evento}${segno.arrivato ? "" : " du-evento--annunciato"}`;
  el.innerHTML = htmlSegnoEvento(segno.evento, "du-evento-segno", "");
  el.setAttribute("aria-label", segno.etichetta);
  el.title = segno.etichetta;
}

/**
 * L'indicatore del giro, sempre visibile accanto alla barra dei messaggi: prima del Tramonto «giro
 * 3»; dal Tramonto il sole che tramonta e il bonus in corso («+40», giro 8), che sale a ogni giro.
 * Discreto apposta: la scritta grande arriva una volta sola, quando il Tramonto comincia; da lì
 * basta poterlo ritrovare con un'occhiata. Riscritto solo quando il turno cambia.
 */
function aggiornaGiro(el: HTMLElement, turno: number): void {
  if (el.dataset.turno === String(turno)) return;
  el.dataset.turno = String(turno);
  const g = indicatoreGiro(turno);
  el.hidden = !g;
  if (!g) return;
  el.classList.toggle("tramonto", g.bonus > 0);
  el.querySelector("small")!.textContent = g.bonus ? `giro ${g.giro}` : "giro";
  el.querySelector("b")!.textContent = g.bonus ? `+${g.bonus}` : String(g.giro);
  el.title = g.titolo;
  el.setAttribute("aria-label", g.titolo);
}

/** L'elemento di una creatura in campo (null se il posto è vuoto). */
export function elementoCreatura(t: Tavolo, lato: Lato, posto: Posto): HTMLElement | null {
  return t.lati[lato].radice.querySelector<HTMLElement>(`.cr[data-posto="${posto}"]`);
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// La tua mano
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface OpzioniMano {
  /** Indici delle carte che adesso fanno qualcosa (le altre si attenuano). Assente = tutte normali. */
  giocabili?: Set<number>;
  /**
   * Carte che non si mostrano: in preparazione quelle già posate, che stanno sul tavolo. Le altre
   * tengono il loro indice (`data-i`), che resta quello della carta nella mano vera.
   */
  nascoste?: Set<number>;
  /** Le carte da questo indice in poi sono appena arrivate (entrano con un'animazione). */
  nuoveDa?: number;
  /** I segni della Scalata delle carte in mano (vedi `OpzioniDisegno.segni`). */
  segni?: (id: string) => SegniCarta | undefined;
}

export function disegnaMano(t: Tavolo, mano: string[], o: OpzioniMano = {}): void {
  const chiave = JSON.stringify([mano, o.giocabili ? [...o.giocabili] : null, o.nascoste ? [...o.nascoste] : null]);
  if (t.mano.dataset.chiave === chiave) return;
  t.mano.dataset.chiave = chiave;
  const carte = mano
    .map((id, i) => {
      if (o.nascoste?.has(i)) return "";
      const classi = ["du-carta-mano"];
      if (o.giocabili) classi.push(o.giocabili.has(i) ? "giocabile" : "ferma");
      if (o.nuoveDa !== undefined && i >= o.nuoveDa) classi.push("arrivata");
      return `<button type="button" class="${classi.join(" ")}" data-i="${i}" data-zona="mano" aria-label="${esc(carta(id).nome)}">${htmlCarta(id, { piccola: true, segni: o.segni?.(id) })}</button>`;
    })
    .join("");
  t.mano.innerHTML = carte || `<p class="du-mano-vuota">Nessuna carta in mano.</p>`;
}

/** L'elemento di una carta della mano. */
export function elementoMano(t: Tavolo, i: number): HTMLElement | null {
  return t.mano.querySelector<HTMLElement>(`.du-carta-mano[data-i="${i}"]`);
}

/**
 * Il segnapunti di un lato. Le gemme sono `MANA_MASSIMO` (di più solo quando la Rete ti porta oltre
 * il massimo: ogni mana che hai ha la sua gemma accesa): accese quelle che hai da spendere,
 * col contorno quelle del tuo mana massimo di adesso, spente quelle che arriveranno nei turni dopo.
 * Così si vede a colpo d'occhio sia quanto puoi spendere sia quanto crescerai. Si riscrive solo se
 * cambia qualcosa (chiave nel `dataset`), per non far ripartire il `pop` delle gemme.
 * Il mana può superare il massimo: chi gioca per secondo comincia con 2 e la curva dice 1, e la
 * Rete porta oltre. Le gemme lo mostrano già (tutte accese); l'etichetta per i lettori di schermo
 * diceva «Mana 2 su 1», quindi lì il massimo è almeno il mana.
 *
 * Il mana in più degli eventi (Luna piena, Stelle cadenti) ha una gemma sua, a destra, alta quanto
 * le due righe e col disegno dell'evento (`gemmeMana` dice quando c'è e com'è): un 9 su un massimo
 * di 8 si spiega da solo, e la gemma della Luna resta al suo posto anche nel turno dell'avversario.
 */
function aggiornaPunteggio(el: HTMLElement, mana: number, meno: number, gemme: GemmeMana): void {
  const ev = gemme.evento;
  const chiave = `${mana}/${meno}/${gemme.normali.join("")}/${ev ? `${ev.evento}-${ev.stato}` : ""}`;
  if (el.dataset.chiave === chiave) return;
  el.dataset.chiave = chiave;
  const scatola = el.querySelector<HTMLElement>(".du-mana-gemme")!;
  // Sempre su due righe (il CSS ne mette 4 per riga): con 10 mana una terza riga allungava il riquadro.
  scatola.style.gridTemplateColumns = `repeat(${Math.ceil(gemme.normali.length / 2)}, auto)`;
  scatola.innerHTML =
    gemme.normali.map((k) => `<i class="du-gemma ${k}"></i>`).join("") +
    (ev ? `<i class="du-gemma-evento du-gemma-evento--${ev.evento} ${ev.stato}">${htmlSegnoEvento(ev.evento, "", "")}</i>` : "");
  el.querySelector(".du-mana-scritta b")!.textContent = String(mana);
  el.querySelector(".du-mana-meno")!.textContent = meno ? ` −${meno} al prossimo turno` : "";
  el.querySelector(".du-mana")!.setAttribute("aria-label", gemme.etichetta);
}

/**
 * I premi di un lato: `PREMI` posti, coperti quelli ancora da prendere e vuoti (un contorno) quelli
 * già presi, così i dorsi rimasti non scivolano di posto e si vede quanti ne mancano. Si prendono da
 * destra: il dorso che parte per la mano (`ultimoPremio`) è quello più a destra. Riscritti solo
 * quando il numero cambia, come le gemme.
 */
function aggiornaPremi(el: HTMLElement, restano: number, lato: Lato): void {
  if (el.dataset.n === String(restano)) return;
  el.dataset.n = String(restano);
  el.querySelector(".du-premi-carte")!.innerHTML = Array.from({ length: Math.max(PREMI, restano) }, (_, i) =>
    i < restano ? htmlDorso("du-premio", lato) : '<span class="du-premio-preso"></span>',
  ).join("");
  el.setAttribute("aria-label", restano === 1 ? "Premi: ne resta uno da prendere" : `Premi: ne restano ${restano} da prendere`);
}

/** Il dorso del premio che un lato prenderà adesso (il più a destra), o null se non ne ha. */
export function ultimoPremio(t: Tavolo, lato: Lato): HTMLElement | null {
  const dorsi = t.lati[lato].premi.querySelectorAll<HTMLElement>(".du-premio");
  return dorsi[dorsi.length - 1] ?? null;
}

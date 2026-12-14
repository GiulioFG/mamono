import { musica, suona } from "../audio/audio.ts";
import { LEGAMI_AIUTO_PER_RUN, LEGAMI_PER_RUN, aiutiStretti, legamiStretti } from "../avventura/legami.ts";
import { testoLegameCarta } from "../scalata/modifiche.ts";
import { oggi } from "../avventura/sfide.ts";
import type { SerieBusta } from "../carte/buste.ts";
import { BUSTE } from "../carte/buste.ts";
import { carta, nomeTipo } from "../carte/carte.ts";
import { svgIconaMenu, type IconaMenu } from "../grafica/icone-menu.ts";
import { ALTEZZA_BOSS, ALTEZZA_PARTENZA, COLONNE_TAPPE, installaIsolaScalata } from "../grafica/isola-scalata.ts";
import { htmlRitrattoPersonaggio } from "../grafica/ritratto-personaggio.ts";
import { ninnolo } from "../scalata/ninnoli.ts";

import { compra, esciDalMercante, rispondiSorpresa, scegliBaseCercata, scegliEsercizio, scegliOfferta, scegliTappa, type Run } from "../scalata/run.ts";
import { compagniPossibili, iniziaScalata, iniziaScalataDelGiorno, riscuotiScalata, riscuotiScalataDelGiorno, scalataAperta } from "../scalata/scalata.ts";
import { esc, html, vai, type Schermata } from "./app.ts";
import { htmlBusta, htmlCarta, htmlTipo } from "./carta-vista.ts";
import { ascoltaIndietro, cartaGrande, conferma, spostaInGriglia, testata } from "./collezione-comune.ts";
import { avviso, menu, type Voce } from "./menu.ts";
import { htmlConchiglie, ICONA_MONETA } from "./premi-vista.ts";
import {
  abbandonaConRiepilogo,
  anteprimaAbbandono,
  basiDelSonaglio,
  comeSiApreLaProssima,
  descriviEsercizio,
  descriviOfferta,
  fraseSostituzione,
  giornoVista,
  mappaVista,
  mazzoInOrdine,
  merceVista,
  NOMI_TAPPA,
  novitaDelGiorno,
  novitaDellaRiscossa,
  pagineDelDiario,
  postoDi,
  quandoInParole,
  quoteDaScegliere,
  regoleInParole,
  riepilogoRun,
  runDelPosto,
  salvaNelPosto,
  segniCarta,
  sorpresaVista,
  SPIEGA_TAPPA,
  spiegaSegni,
  usciteDelMazzo,
  vociEntrata,
  type DatiRiepilogo,
  type Novita,
  type Posto,
  type Proposta,
  type Riepilogo,
  type TappaVista,
  type VoceEntrata,
} from "./scalata-calcoli.ts";
import "./scalata.css";
import { aggiorna, haPartita, partita } from "./stato.ts";

/**
 * Le schermate della SCALATA. `vai("scalata")` è l'ENTRATA: una voce per la Scalata (con lo stato
 * della run), una per la Scalata del giorno e una per il diario. `vai("scalata", { posto })` guarda
 * la run di quel posto (`"normale"`, o `"giorno"` per la Scalata del giorno) e mostra la schermata
 * della sua fase, così ogni mossa finisce lì e chi riapre il gioco ritrova la run dov'era:
 *
 * - nessuna run: la scelta della QUOTA e del COMPAGNO (fra `compagniPossibili`), e poi il mazzo;
 *   per la Scalata del giorno la sua PAGINA: il compagno del giorno (anche in prestito), il
 *   record, i tentativi, il premio, e «Comincia il tentativo»;
 * - mappa: l'ISOLA, tre tappe per riga, con la tappa in cui sei e quelle in cui puoi andare (nei
 *   duelli col volto e il nome di chi ti aspetta, il tipo del suo mazzo e le Monetine che dà), e
 *   accanto le Monetine della run, Quota, ninnoli, il mazzo della run, il Sonaglio e «Abbandona
 *   la run»;
 * - duello: il duello della run (`vai("duello", { scalata: true })`, in `duello.ts`);
 * - offerte, mercante, sorpresa, allenamento: una scelta ciascuna, a carte scoperte;
 * - fine: il RIEPILOGO, e i premi da ritirare (`riscuotiScalata`, `riscuotiScalataDelGiorno`).
 *
 * La run del giorno usa le stesse schermate, con un'isola sola e senza Quota; se è di un giorno
 * prima lo dice, e si finisce prima di cominciare quella di oggi.
 *
 * Con `{ pagina: "diario" }` mostra il diario. Con `{ riepilogo }` il riepilogo di una run appena
 * abbandonata, già riscossa. Con `{ mazzo: true }` (la run è appena cominciata) apre subito il
 * mazzo, perché si veda cosa è uscito.
 *
 * Le regole sono del motore (`src/scalata/`), le parole di `scalata-calcoli.ts`: qui c'è solo come
 * si mostrano. Ogni schermata si usa con le frecce e A/B (Esc come B), col mouse e col dito; B
 * torna all'entrata (dall'entrata alla scelta della regione), e la run resta salvata dov'è.
 */

interface DatiScalata {
  /** Quale Scalata mostrare: senza, l'entrata. */
  posto?: Posto;
  /** Una pagina dell'entrata che non è una run: il diario. */
  pagina?: "diario";
  riepilogo?: DatiRiepilogo;
  mazzo?: boolean;
}

// ── Disegni piccoli ────────────────────────────────────────────────────────────────────────────

/**
 * Le Monetine della run: la moneta a pixel del gioco (`premi-vista.ts`) e il numero. Dal 12/12/2026
 * (richiesta dell'utente: «monetine nella scalata, non perle»); nel codice e nei salvataggi
 * restano `perle`, come `conchiglie` per le Monetine vere. È un borsellino a parte, che vale solo
 * dentro la run, quindi ogni forma dice che è della run, a parole o col cartellino «run»:
 * - `testata`: in cima allo schermo, dove fuori da una run c'è il saldo vero. Il cartellino
 *   «run» serve a non far credere che il saldo sia crollato;
 * - `saldo`: nel pannello della mappa, per esteso;
 * - `prezzo`: accanto a una merce o a un premio, dove il contesto lo dice già.
 */
function htmlPerle(n: number, forma: "testata" | "saldo" | "prezzo" = "prezzo"): string {
  const nome = n === 1 ? "Monetina" : "Monetine";
  const dopo =
    forma === "testata"
      ? `<small class="sc-perle-run" aria-hidden="true">run</small><span class="solo-lettore"> ${nome} della run</span>`
      : forma === "saldo"
        ? ` ${nome} della run`
        : ` ${nome}`;
  return `<span class="sc-perle sc-perle--${forma}" title="${n} ${nome} della run">${ICONA_MONETA}<b>${n}</b>${dopo}</span>`;
}

/** Il ninnolo disegnato: un ciondolo, d'oro se è raro, d'argento se è comune. */
function htmlIconaNinnolo(id: string): string {
  const raro = ninnolo(id).rarita === "raro";
  return `<svg class="sc-ninnolo-icona${raro ? " sc-ninnolo-icona--raro" : ""}" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1v3.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="5" r="1.3" fill="none" stroke="currentColor" stroke-width="1.1"/><path class="sc-ninnolo-pietra" d="M8 6.4 12.4 10 8 15 3.6 10Z"/><path d="M6.4 9.4 8 8.2" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".8"/></svg>`;
}

/** Un ninnolo in una riga: il ciondolo, il nome e cosa fa. */
function htmlNinnolo(id: string): string {
  const n = ninnolo(id);
  return `<span class="sc-ninnolo">${htmlIconaNinnolo(id)}<span><b>${esc(n.nome)}</b>${n.rarita === "raro" ? " <small>raro</small>" : ""}<br><span class="sc-ninnolo-testo">${esc(n.testo)}</span></span></span>`;
}

/**
 * I disegni delle tappe, a pixel come le icone dei menu (`icone-menu.ts`): due lame (duello), uno
 * scudo (miniboss), la corona (boss), il sacchetto della Bottega (mercante), il punto di domanda
 * (sorpresa), il manubrio (allenamento), la bandiera della partenza.
 */
const ICONA_TAPPA: Record<TappaVista["tipo"] | "partenza", IconaMenu> = {
  duello: "duello",
  miniboss: "miniboss",
  boss: "boss",
  mercante: "bottega",
  sorpresa: "sorpresa",
  allenamento: "allenamento",
  partenza: "partenza",
};

/**
 * Il tassello di una tappa: l'icona a pixel dentro la sua cornice. Le misure del tassello e
 * dell'icona le dà il CSS, e l'icona è sempre un multiplo intero dei suoi 12 quadretti (24, 36,
 * 48 px): a una misura qualunque i quadretti verrebbero di larghezze diverse.
 */
function htmlIconaTappa(tipo: keyof typeof ICONA_TAPPA): string {
  return `<span class="sc-tappa-icona" aria-hidden="true">${svgIconaMenu(ICONA_TAPPA[tipo])}</span>`;
}

/**
 * Il tassello di un duello dove puoi andare adesso: al posto delle due lame (o dello scudo), che
 * su una riga sarebbero uguali, il volto di chi ti aspetta, e nell'angolo il simbolo del tipo del
 * suo mazzo. Così due duelli, o i tre maestri della riga del miniboss, si distinguono senza
 * leggere. Il volto è il mezzo busto 32×32 (`ritratto-personaggio.ts`) e sta a 32 px in ogni
 * tassello, mai a una misura di mezzo: i suoi quadretti verrebbero di larghezze diverse. Il boss
 * tiene la corona, che è la meta dell'isola e deve leggersi da lontano.
 */
function htmlTassello(t: TappaVista): string {
  if (!t.sfidante || t.tipo === "boss") return htmlIconaTappa(t.tipo);
  const tipo = t.tipoMazzo ? htmlTipo(t.tipoMazzo, "sc-tappa-tipo") : "";
  return `<span class="sc-tappa-icona sc-tappa-icona--volto" aria-hidden="true">${htmlRitrattoPersonaggio(t.sfidante, "sc-tappa-volto")}${tipo}</span>`;
}

/** Una proposta (offerta, merce o esercizio) disegnata: la carta, il ciondolo o la moneta, poi titolo e testo. */
function htmlProposta(p: Proposta, r: Pick<Run, "stelle" | "potenziate">): string {
  let figura: string;
  if (p.carta) {
    // Un potenziamento si mostra già col «+», e una stella dell'allenamento già contata: è
    // quello che la carta diventa se lo scegli.
    const s = segniCarta(r, p.carta);
    const segni = p.potenziata ? { stelle: s?.stelle ?? 0, potenziata: true } : p.stelle ? { stelle: p.stelle, potenziata: s?.potenziata ?? false } : s;
    figura = htmlCarta(p.carta, { piccola: true, segni });
  } else if (p.ninnolo) figura = `<span class="sc-figura">${htmlIconaNinnolo(p.ninnolo)}</span>`;
  else figura = `<span class="sc-figura">${ICONA_MONETA}</span>`;
  return `<span class="sc-proposta-figura">${figura}</span><span class="sc-proposta-testo"><b>${esc(p.titolo)}</b><span>${esc(p.testo)}</span></span>`;
}

// ── Comandi ────────────────────────────────────────────────────────────────────────────────────

/**
 * Frecce, A e B sui pulsanti `.sc-tasto` di `radice` (quelli spenti si saltano): il cursore è la
 * classe `scelta`, come nella scelta della regione, e A preme il pulsante scelto. `primo` è il
 * pulsante da cui parte. B ed Esc chiamano `indietro`. Restituisce come smettere.
 */
function comandi(radice: HTMLElement, indietro: () => void, primo?: HTMLElement | null): () => void {
  // Anche la legenda delle tappe (un `summary`) si raggiunge con la tastiera: A la apre e la chiude.
  const elementi = () => [...radice.querySelectorAll<HTMLButtonElement>("button.sc-tasto, summary.sc-tasto")].filter((b) => !b.disabled && b.isConnected);
  let scelta = Math.max(0, primo ? elementi().indexOf(primo as HTMLButtonElement) : 0);
  const mostra = () => {
    const el = elementi();
    el.forEach((b, i) => b.classList.toggle("scelta", i === scelta));
    el[scelta]?.scrollIntoView({ block: "nearest" });
  };
  mostra();
  return ascoltaIndietro(indietro, (t, ripetuto) => {
    const el = elementi();
    if (t === "a") {
      if (!ripetuto) el[scelta]?.click();
      return;
    }
    const nuova = spostaInGriglia(el, scelta, t);
    if (nuova < 0 || nuova === scelta) return;
    scelta = nuova;
    suona("cursore");
    mostra();
  });
}

/** Una finestra con un contenuto (HTML) e un menu sotto; B, Esc o un tocco fuori la chiudono. */
function finestra(contenuto: string, voci: (chiudi: () => void) => Voce[], classe = ""): () => void {
  const velo = html(`<div class="col-velo" role="dialog" aria-modal="true"><div class="col-finestra riquadro sc-finestra ${classe}">${contenuto}<div class="sc-finestra-voci"></div></div></div>`);
  document.body.append(velo);
  let chiusa = false;
  const chiudi = () => {
    if (chiusa) return;
    chiusa = true;
    smetti();
    velo.remove();
  };
  const smetti = menu(velo.querySelector<HTMLElement>(".sc-finestra-voci")!, voci(chiudi), { indietro: chiudi });
  velo.addEventListener("click", (e) => {
    if (e.target === velo) chiudi();
  });
  return chiudi;
}

/**
 * Dopo una mossa che cambia schermata, per un attimo i tocchi non arrivano alla schermata nuova:
 * un doppio tocco sul pulsante di prima cadrebbe sul pulsante che gli compare sotto il dito (un
 * premio, la scelta della regione). La tastiera non è toccata.
 */
function scudoDiTocchi(): void {
  const velo = document.createElement("div");
  velo.style.cssText = "position:fixed;inset:0;z-index:9999;";
  document.body.append(velo);
  setTimeout(() => velo.remove(), 300);
}

/**
 * Una mossa della run del posto `posto`: la applica alla partita (che si salva) e torna alla
 * Scalata, che mostra la fase nuova. Una mossa che il motore rifiuta non cambia niente e lo dice
 * in un avviso.
 */
function mossa(posto: Posto, f: (r: Run) => Run): void {
  try {
    aggiorna((p) => salvaNelPosto(p, posto, f(runDelPosto(p, posto)!)));
  } catch (e) {
    console.error(e);
    avviso(e instanceof Error ? e.message : "Questa mossa non si può fare.");
    return;
  }
  vai("scalata", { posto });
  scudoDiTocchi();
}

/**
 * La testata delle schermate della Scalata: il titolo e, a destra, le Monetine della run (se c'è,
 * col cartellino «run») o quelle vere. «Indietro» torna all'entrata della Scalata; dall'entrata,
 * alla scelta della regione.
 */
function testataScalata(titolo: string, r: Run | null, indietro: () => void = () => vai("scalata")): HTMLElement {
  // L'icona segue il titolo: il sole per la Scalata del giorno, il libro per il diario, il
  // sacchetto per il mercante, il manubrio per l'allenamento, la montagna per tutto il resto.
  const icona: IconaMenu = titolo.includes("del giorno") ? "giorno" : titolo === "Il diario" ? "diario" : titolo === "Il mercante" ? "bottega" : titolo === "L'allenamento" ? "allenamento" : "scalata";
  return testata(esc(titolo), indietro, r ? htmlPerle(r.perle, "testata") : htmlConchiglie(partita().conchiglie, "bot-saldo"), icona);
}

// ── Il mazzo della run ─────────────────────────────────────────────────────────────────────────

/** La carta in grande con la riga dei suoi segni della run (o del compagno). */
function cartaDellaRun(r: Run, id: string): Promise<void> {
  const righe = [id === r.compagno ? "Il tuo compagno: resta nel mazzo per tutta la run." : "", spiegaSegni(r, id)].filter(Boolean);
  return cartaGrande(id, esc(righe.join(" ")));
}

/**
 * Il mazzo della run a tutto schermo: 20 carte, il compagno per primo, coi segni (stelle e
 * potenziamenti). Toccare una carta la mostra in grande. `titolo` cambia all'inizio della run.
 */
function apriMazzo(r: Run, titolo = "Il tuo mazzo"): void {
  const carte = mazzoInOrdine(r);
  const velo = html(`<div class="col-velo sc-velo-mazzo" role="dialog" aria-modal="true" aria-label="${esc(titolo)}">
      <section class="sc-mazzo riquadro-scuro">
        <header class="sc-mazzo-testa"><h2>${esc(titolo)} <small>${carte.length} carte</small></h2><button type="button" class="bottone piccolo sc-tasto sc-chiudi">Chiudi</button></header>
        <p class="sc-nota">Il compagno resta sempre. Le stelle sono dei veterani (10 danni in più ciascuna), il «+» è un potenziamento.</p>
        <div class="sc-griglia">${carte
          .map((id) => `<button type="button" class="sc-tasto sc-carta-tasto" data-carta="${id}" aria-label="${esc(carta(id).nome)}">${htmlCarta(id, { piccola: true, segni: segniCarta(r, id) })}${id === r.compagno ? '<span class="sc-compagno">compagno</span>' : ""}</button>`)
          .join("")}</div>
      </section>
    </div>`);
  document.body.append(velo);
  let smetti: () => void = () => {};
  const chiudi = () => {
    smetti();
    velo.remove();
  };
  velo.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const b = t.closest<HTMLElement>(".sc-carta-tasto");
    if (b) {
      // La carta grande prende i tasti finché è aperta; chiusa, tornano al mazzo.
      void cartaDellaRun(r, b.dataset.carta!);
    } else if (t === velo || t.closest(".sc-chiudi")) chiudi();
  });
  smetti = comandi(velo, chiudi, velo.querySelector<HTMLElement>(".sc-carta-tasto"));
}

// ── Nessuna run: il compagno ───────────────────────────────────────────────────────────────────

/** Le regole in più di una Quota, in un elenco numerato con la Quota che porta ognuna (alla 0, la sua frase). */
function htmlRegoleQuota(q: number): string {
  const regole = regoleInParole(q);
  return q > 0 ? `<ol class="sc-quota-regole">${regole.map((t, i) => `<li value="${i + 1}">${esc(t)}</li>`).join("")}</ol>` : `<p class="sc-nota">${esc(regole[0])}</p>`;
}

/**
 * La scelta della Quota, in cima alla scelta del compagno: una fila di pulsanti dalla 0 alla 10,
 * aperti fino alla più alta (le altre col lucchetto), e sotto le regole della Quota scelta e come
 * si apre la prossima. Parte dalla più alta aperta. Cambiare Quota ridisegna solo l'elenco.
 */
function htmlSceltaQuota(scelta: number): string {
  const p = partita();
  const chip = quoteDaScegliere(p)
    .map((q) =>
      q.aperta
        ? `<button type="button" class="sc-tasto sc-quota" data-quota="${q.numero}" aria-pressed="${q.numero === scelta}" aria-label="Quota ${q.numero}">${q.numero}</button>`
        : `<button type="button" class="sc-tasto sc-quota sc-quota--chiusa" disabled aria-label="Quota ${q.numero}, ancora chiusa" title="Ancora chiusa">${q.numero}</button>`,
    )
    .join("");
  return `<section class="sc-quota-scelta" aria-label="La Quota">
      <h2 class="sc-titoletto">La Quota</h2>
      <div class="sc-quote" role="group" aria-label="Quota della run">${chip}</div>
      <div class="sc-quota-dettaglio" aria-live="polite"><b class="sc-quota-nome">Quota ${scelta}</b>${htmlRegoleQuota(scelta)}</div>
      <p class="sc-nota">Ogni Quota aggiunge la sua regola a quelle prima. ${esc(comeSiApreLaProssima(p))}</p>
    </section>`;
}

/**
 * I Legami da portare (14/12/2026, `avventura/legami.ts`): solo se ce n'è almeno uno stretto. Le
 * carte sono tasti che si accendono e si spengono; con `LEGAMI_PER_RUN` accesi gli altri si
 * fermano, e si sbloccano spegnendone uno. Non si sceglie niente da soli: portarli è una scelta.
 */
function htmlSceltaLegami(stretti: Record<string, 1 | 2>, aiuti: readonly string[]): string {
  const ids = Object.keys(stretti).sort((a, b) => stretti[b] - stretti[a] || carta(a).nome.localeCompare(carta(b).nome));
  if (!ids.length && !aiuti.length) return "";
  const tasto = (id: string, livello: 1 | 2, gruppo: "creatura" | "aiuto") => {
    const nome = gruppo === "aiuto" ? "Legame" : `Legame ${livello}`;
    const testo = testoLegameCarta(id, livello);
    return `<button type="button" class="sc-tasto sc-legame" data-legame="${id}" data-gruppo="${gruppo}" aria-pressed="false" aria-label="${esc(carta(id).nome)}, ${nome}: ${esc(testo)}">
            ${htmlCarta(id, { piccola: true })}
            <span class="sc-legame-livello">${nome}</span>
            <span class="sc-legame-testo">${esc(testo)}</span>
          </button>`;
  };
  // Due gruppi con due tetti: le creature (`LEGAMI_PER_RUN`) e, a parte, un aiuto (`LEGAMI_AIUTO_PER_RUN`).
  const gruppo = (titolo: string, chiave: "creatura" | "aiuto", tetto: number, nota: string, tasti: string) =>
    `<h2 class="sc-titoletto">${titolo} <small class="sc-legami-conta" data-gruppo="${chiave}">0/${tetto}</small></h2>
      <p class="sc-nota">${nota}</p>
      <div class="sc-legami" role="group" aria-label="${titolo}">${tasti}</div>`;
  return `<section class="sc-quota-scelta sc-legami-scelta" aria-label="I tuoi Legami">
      ${ids.length ? gruppo("I tuoi Legami", "creatura", LEGAMI_PER_RUN, `Portane fino a ${LEGAMI_PER_RUN}: valgono per tutta la run, se la carta entra nel mazzo.`, ids.map((id) => tasto(id, stretti[id], "creatura")).join("")) : ""}
      ${aiuti.length ? gruppo("Il Legame di un aiuto", "aiuto", LEGAMI_AIUTO_PER_RUN, "Uno, in un posto a parte: l'aiuto parte già col suo +.", aiuti.map((id) => tasto(id, 1, "aiuto")).join("")) : ""}
    </section>`;
}

function vistaCompagno(sezione: HTMLElement): () => void {
  const p = partita();
  const basi = compagniPossibili(p);
  const stretti = legamiStretti(p.copie);
  const aiutiColLegame = aiutiStretti(p.copie);
  const legami: string[] = [];
  let quota = p.quotaAperta;
  sezione.append(testataScalata("La Scalata", null));
  const corpo = html(`<div class="sc-corpo">
      <p class="sc-intro">Tre isole, un boss in cima a ognuna. Scegli il compagno: resta nel mazzo per tutta la run. Le altre 19 carte le decide la run, e il mazzo cresce duello dopo duello. Alla prima sconfitta la run finisce.</p>
      ${htmlSceltaQuota(quota)}
      ${htmlSceltaLegami(stretti, aiutiColLegame)}
      <h2 class="sc-titoletto">Il tuo compagno</h2>
      <div class="sc-griglia">${basi
        .map((id) => `<button type="button" class="sc-tasto sc-carta-tasto" data-carta="${id}" aria-label="${esc(carta(id).nome)}">${htmlCarta(id, { piccola: true })}</button>`)
        .join("")}</div>
    </div>`);
  sezione.append(corpo);
  corpo.querySelectorAll<HTMLButtonElement>(".sc-quota:not(:disabled)").forEach((b) =>
    b.addEventListener("click", () => {
      quota = Number(b.dataset.quota);
      suona("cursore");
      corpo.querySelectorAll<HTMLElement>(".sc-quota").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      corpo.querySelector(".sc-quota-dettaglio")!.innerHTML = `<b class="sc-quota-nome">Quota ${quota}</b>${htmlRegoleQuota(quota)}`;
    }),
  );
  const tastiLegame = [...corpo.querySelectorAll<HTMLButtonElement>(".sc-legame")];
  // Ogni gruppo ha il suo tetto: 2 creature, 1 aiuto. Pieno un gruppo, si spengono solo i suoi.
  const tetto = (g: string) => (g === "aiuto" ? LEGAMI_AIUTO_PER_RUN : LEGAMI_PER_RUN);
  const scelti = (g: string) => tastiLegame.filter((t) => t.dataset.gruppo === g && legami.includes(t.dataset.legame!)).length;
  const aggiornaLegami = () => {
    for (const t of tastiLegame) {
      const acceso = legami.includes(t.dataset.legame!);
      t.setAttribute("aria-pressed", String(acceso));
      t.disabled = !acceso && scelti(t.dataset.gruppo!) >= tetto(t.dataset.gruppo!);
    }
    corpo.querySelectorAll<HTMLElement>(".sc-legami-conta").forEach((c) => (c.textContent = `${scelti(c.dataset.gruppo!)}/${tetto(c.dataset.gruppo!)}`));
  };
  tastiLegame.forEach((t) =>
    t.addEventListener("click", () => {
      const id = t.dataset.legame!;
      const k = legami.indexOf(id);
      if (k >= 0) legami.splice(k, 1);
      else if (scelti(t.dataset.gruppo!) < tetto(t.dataset.gruppo!)) legami.push(id);
      suona("cursore");
      aggiornaLegami();
    }),
  );
  const scegli = (id: string) => {
    suona("conferma");
    const alla = p.quotaAperta > 0 ? ` alla <b>Quota ${quota}</b>` : "";
    const nomi = legami.map((x) => `<b>${esc(carta(x).nome)}</b>`);
    const elenco = nomi.length > 1 ? `${nomi.slice(0, -1).join(", ")} e ${nomi[nomi.length - 1]}` : (nomi[0] ?? "");
    const coi = legami.length ? ` Porti i Legami di ${elenco}.` : "";
    finestra(`<div class="sc-finestra-carta">${htmlCarta(id)}</div><p class="col-finestra-testo">Cominci la Scalata${alla} con <b>${esc(carta(id).nome)}</b>?${coi} Il mazzo che ne esce lo vedi subito dopo.</p>`, (chiudi) => [
      {
        testo: `Comincia con ${esc(carta(id).nome)}`,
        azione: () => {
          chiudi();
          try {
            aggiorna((q) => iniziaScalata(q, id, quota, legami));
          } catch (e) {
            avviso(e instanceof Error ? e.message : "La Scalata non si può cominciare.");
            return;
          }
          vai("scalata", { posto: "normale", mazzo: true });
          scudoDiTocchi();
        },
      },
      { testo: "Guarda gli altri", azione: chiudi },
    ]);
  };
  corpo.querySelectorAll<HTMLElement>(".sc-carta-tasto").forEach((b) => b.addEventListener("click", () => scegli(b.dataset.carta!)));
  return comandi(corpo, () => vai("scalata"), corpo.querySelector<HTMLElement>(".sc-carta-tasto"));
}

// ── La mappa ───────────────────────────────────────────────────────────────────────────────────

/**
 * Dove sta una tappa sulla mappa, in percentuale: le righe dal basso (partenza) in alto (boss).
 * `livelli` conta la partenza, le righe dell'isola e il boss: 5 in un'isola da tre righe, 6 nella
 * terza, che ne ha quattro e le tiene più strette.
 */
function posto(riga: number, k: number, quante: number, livelli: number): { x: number; y: number } {
  // Le colonne stanno strette intorno al centro (`COLONNE_TAPPE`: 23, 50, 77%), non spalmate su
  // tutta la larghezza: così l'isola disegnata sotto le tiene dentro e intorno resta il mare. Il
  // boss sta al 12% e non più all'8: il suo tassello, con la scritta, usciva dal bordo in cima.
  const passo = (COLONNE_TAPPE[1] - COLONNE_TAPPE[0]) * 100;
  const alto = ALTEZZA_BOSS * 100;
  const basso = ALTEZZA_PARTENZA * 100;
  return { x: 50 + (k - (quante - 1) / 2) * passo, y: basso - ((riga + 1) / (livelli - 1)) * (basso - alto) };
}

/**
 * La mappa dell'isola: le linee delle strade sotto, le tappe sopra, la partenza in fondo.
 *
 * Le linee. In un'isola dove da ogni tappa si va a tutte quelle della riga dopo (`tutteCollegate`:
 * ogni isola nata dal 12/12/2026) i collegamenti sarebbero nove fra una riga e l'altra, una
 * ragnatela che non dice niente: si disegnano solo le strade aperte adesso (da dove sei alle tre
 * tappe che puoi prendere) e la strada fatta, tappa per tappa. In un'isola di prima, a bivi, i
 * collegamenti dicono dove porta ogni tappa, e si disegnano tutti come allora.
 */
function htmlMappa(r: Run): string {
  const m = mappaVista(r);
  const linee: string[] = [];
  const partenza = { x: 50, y: ALTEZZA_PARTENZA * 100 };
  const livelli = m.righe.length + 1;
  const quante = (riga: number) => m.righe[riga].length;
  const linea = (classe: string, da: { x: number; y: number }, a: { x: number; y: number }) => linee.push(`<line class="${classe}" x1="${da.x}" y1="${da.y}" x2="${a.x}" y2="${a.y}"/>`);
  /** Ci sei passato o ci sei: un capo della strada fatta. */
  const sullaStrada = (t: TappaVista) => t.fatta || t.qui;
  m.righe[0].forEach((t) => {
    const a = posto(0, t.k, quante(0), livelli);
    if (m.partenza && t.raggiungibile) linea("sc-via--aperta", partenza, a);
    else if (!m.partenza && sullaStrada(t)) linea("sc-via--fatta", partenza, a);
    else if (!m.tutteCollegate) linea(m.partenza ? "" : "sc-via--passata", partenza, a);
  });
  m.righe.forEach((riga, i) => {
    if (i === m.righe.length - 1) return;
    for (const t of riga) {
      const da = posto(i, t.k, quante(i), livelli);
      for (const k of t.verso) {
        const a = posto(i + 1, k, quante(i + 1), livelli);
        const dopo = m.righe[i + 1][k];
        if (t.qui && dopo.raggiungibile) linea("sc-via--aperta", da, a);
        else if (sullaStrada(t) && sullaStrada(dopo)) linea("sc-via--fatta", da, a);
        else if (!m.tutteCollegate) linea(t.passata || t.qui ? "sc-via--passata" : "", da, a);
      }
    }
  });
  const tappe = m.righe.flatMap((riga, i) =>
    riga.map((t) => {
      const { x, y } = posto(i, t.k, riga.length, livelli);
      const classi = ["sc-tasto", "sc-tappa", `sc-tappa--${t.tipo}`, t.raggiungibile ? "sc-tappa--aperta" : "", t.qui ? "sc-tappa--qui" : "", t.passata ? "sc-tappa--passata" : "", t.fatta ? "sc-tappa--fatta" : ""].filter(Boolean);
      // Quello che il duello dà e contro che tipo si gioca, dove si sa: una targhetta con la moneta
      // e il numero appesa al tassello, e tutto per esteso per chi legge con la sintesi vocale.
      const premio = t.premio !== null && (t.raggiungibile || t.tipo === "boss") ? t.premio : null;
      const dettagli = `${t.tipoMazzo ? `, mazzo di tipo ${nomeTipo(t.tipoMazzo)}` : ""}${premio !== null ? `, vinci ${premio} Monetine della run` : ""}`;
      const etichetta = `${NOMI_TAPPA[t.tipo]}${t.nota ? `, ${t.nota}` : ""}${dettagli}${t.qui ? ", sei qui" : ""}${t.fatta ? ", ci sei passato" : ""}${t.raggiungibile ? ", ci puoi andare" : ""}`;
      if (t.chiusa) classi.push("sc-tappa--chiusa");
      return `<button type="button" class="${classi.join(" ")}" style="left:${x}%;top:${y}%" data-riga="${t.riga}" data-k="${t.k}" ${t.sfidante ? `data-sfidante="${esc(t.sfidante)}"` : ""} ${t.raggiungibile ? "" : "disabled"} aria-label="${esc(etichetta)}" title="${esc(SPIEGA_TAPPA[t.tipo])}">
          <span class="sc-tappa-testa">${htmlTassello(t)}${premio !== null ? `<span class="sc-tappa-premio" aria-hidden="true">${ICONA_MONETA}${premio}</span>` : ""}</span><span class="sc-tappa-nome">${NOMI_TAPPA[t.tipo]}</span>${t.nota ? `<small>${esc(t.nota)}</small>` : ""}${t.qui ? '<span class="sc-qui">sei qui</span>' : ""}
        </button>`;
    }),
  );
  const start = `<span class="sc-partenza${m.partenza ? " sc-partenza--qui" : ""}" style="left:${partenza.x}%;top:${partenza.y}%">${htmlIconaTappa("partenza")}${m.partenza ? "<span>sei qui</span>" : ""}</span>`;
  return `<div class="sc-mappa" data-isola="${m.isola}" aria-label="Mappa dell'isola ${m.isola + 1}">
      <svg class="sc-vie" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${linee.map((l) => l.replace('class="', 'class="sc-via-bordo ')).join("")}${linee.join("")}</svg>
      ${start}${tappe.join("")}
    </div>`;
}

/**
 * Il pannello della run del giorno al posto della Quota: il tentativo e il compagno in prestito,
 * e un avviso se il tentativo è di un giorno prima (si finisce, poi tocca a quella di oggi).
 */
function htmlGiornoRun(r: Run): string {
  const quando = quandoInParole(r.giorno!, oggi());
  const vecchia = quando !== "di oggi" ? `<p class="sc-avviso sc-giorno-vecchio">Questo è il tentativo ${esc(quando)}: finiscilo, poi tocca alla Scalata di oggi.</p>` : "";
  const prestito = r.prestato ? ` ${esc(carta(r.compagno).nome)} è in prestito: non prende Maestria.` : "";
  return `${vecchia}<p class="sc-nota sc-giorno-run">Scalata del giorno, tentativo ${r.tentativo}.${prestito}${(r.tentativo ?? 1) > 1 ? " La Maestria la dà solo il primo tentativo." : ""}</p>`;
}

/**
 * I Legami portati in questa run, sotto i ninnoli: scelti all'inizio, a metà Scalata non si
 * ricorderebbe più quali erano, e il +10 sui PV in duello non dice da dove arriva. Niente se la
 * run non ne ha (anche quella del giorno, che non li ammette).
 */
function htmlLegamiRun(r: Run): string {
  const voci = Object.entries(r.legami ?? {});
  if (!voci.length) return "";
  return `<h3>Legami</h3>
    <ul class="sc-legami-run">${voci.map(([id, l]) => `<li><b>${esc(carta(id).nome)}</b> · ${carta(id).genere === "aiuto" ? "Legame" : `Legame ${l}`}: ${esc(testoLegameCarta(id, l))}</li>`).join("")}</ul>`;
}

function vistaMappa(sezione: HTMLElement, r: Run, mostraMazzo: boolean): () => void {
  const m = mappaVista(r);
  const posto = postoDi(r);
  sezione.append(testataScalata(posto === "giorno" ? "La Scalata del giorno" : `La Scalata · isola ${m.isola + 1}`, r));
  const isole = Array.from({ length: r.isole.length }, (_, i) => `<li class="${i < m.isola ? "fatta" : i === m.isola ? "qui" : ""}">Isola ${i + 1}</li>`).join("");
  const sonaglio = basiDelSonaglio(r);
  // Con un prezzo da pagare le tappe senza duello della riga dopo sono chiuse (`prossimeTappe`):
  // l'avviso lo dice, così non sembra un guasto.
  const avvisi = [
    r.patto ? "Il patto: il prossimo duello normale è col miniboss. Finché non lo fai, le altre tappe sono chiuse." : "",
    r.azzardo ? "L'azzardo: il prossimo sfidante ha il mazzo più forte. Finché non lo affronti, le altre tappe sono chiuse." : "",
  ].filter(Boolean);
  const ninnoli = r.ninnoli.length ? `<ul class="sc-ninnoli">${r.ninnoli.map((id) => `<li>${htmlNinnolo(id)}</li>`).join("")}</ul>` : `<p class="sc-nota">Nessuno, per ora: arrivano dal miniboss, dal boss, dal mercante e dalle sorprese.</p>`;
  const legenda = (["duello", "miniboss", "allenamento", "mercante", "sorpresa", "boss"] as const).map((t) => `<li>${htmlIconaTappa(t)}<span><b>${NOMI_TAPPA[t]}</b> ${esc(SPIEGA_TAPPA[t])}</span></li>`).join("");
  // La Quota della run: accanto alle isole, e nel pannello con le sue regole (alla 0 una riga sola).
  // La run del giorno non ha né Quota né isole da contare: al loro posto il tentativo.
  const quota =
    posto === "giorno"
      ? htmlGiornoRun(r)
      : r.quota
        ? `<details class="sc-legenda sc-quota-run"><summary class="sc-tasto">Quota ${r.quota}: le regole in più</summary>${htmlRegoleQuota(r.quota)}</details>`
        : `<p class="sc-nota sc-quota-run">Quota 0: ${esc(regoleInParole(0)[0])}</p>`;
  const riga = posto === "giorno" ? "" : `<div class="sc-isole-riga"><ol class="sc-isole" aria-label="Le isole">${isole}</ol><span class="sc-quota-chip">Quota ${r.quota}</span></div>`;
  const corpo = html(`<div class="sc-corpo sc-corpo--mappa">
      <section class="sc-mappa-box">
        ${riga}
        ${htmlMappa(r)}
        <p class="sc-aiuto">A ogni riga scegli una delle tappe illuminate. Nei duelli vedi chi ti aspetta, il tipo del suo mazzo e le Monetine che vinci. Si sale riga per riga fino al boss.</p>
      </section>
      <aside class="sc-pannello">
        <div class="sc-riga-perle">${htmlPerle(r.perle, "saldo")}<span class="sc-nota">Si spendono dal mercante. A fine run non restano: le Monetine vere arrivano col riepilogo.</span></div>
        ${quota}
        ${avvisi.map((a) => `<p class="sc-avviso">${esc(a)}</p>`).join("")}
        <button type="button" class="bottone sc-tasto sc-apri-mazzo">Il tuo mazzo <small>(${r.mazzo.length})</small></button>
        ${sonaglio ? `<button type="button" class="bottone piccolo sc-tasto sc-sonaglio">Sonaglio: cerca ${esc(carta(r.baseCercata).nome)} · cambia</button>` : ""}
        <h3>Ninnoli</h3>
        ${ninnoli}
        ${htmlLegamiRun(r)}
        <details class="sc-legenda"><summary class="sc-tasto">Le tappe</summary><ul>${legenda}</ul></details>
        <button type="button" class="bottone piccolo pericolo sc-tasto sc-abbandona">${posto === "giorno" ? "Lascia il tentativo" : "Abbandona la run"}</button>
      </aside>
    </div>`);
  sezione.append(corpo);
  installaIsolaScalata(corpo.querySelector<HTMLElement>(".sc-mappa")!, m.isola);

  corpo.querySelectorAll<HTMLButtonElement>(".sc-tappa").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.disabled) return;
      suona("conferma");
      mossa(posto, (x) => scegliTappa(x, Number(b.dataset.k)));
    }),
  );
  corpo.querySelector(".sc-apri-mazzo")!.addEventListener("click", () => {
    suona("conferma");
    apriMazzo(r);
  });
  corpo.querySelector(".sc-sonaglio")?.addEventListener("click", () => {
    suona("conferma");
    finestra(`<h2 class="sc-finestra-titolo">Il Sonaglio</h2><p class="col-finestra-testo">${esc(ninnolo("sonaglio").testo)} Quale base cerca?</p>`, (chiudi) =>
      (sonaglio ?? []).map((b) => ({
        testo: esc(carta(b.id).nome),
        nota: b.scelta ? "la cerca adesso" : b.id === r.compagno ? "il compagno" : undefined,
        azione: () => {
          chiudi();
          mossa(posto, (x) => scegliBaseCercata(x, b.id));
        },
      })),
    );
  });
  corpo.querySelector(".sc-abbandona")!.addEventListener("click", () => {
    const [si, no] = posto === "giorno" ? ["Lascia il tentativo", "Continua"] : ["Abbandona la run", "Continua la run"];
    void conferma(esc(anteprimaAbbandono(r).testo), { si, no, pericolo: true }).then((ok) => {
      if (!ok) return;
      try {
        const esito = abbandonaConRiepilogo(partita(), posto);
        aggiorna(() => esito.partita);
        vai("scalata", { riepilogo: esito.riepilogo });
        scudoDiTocchi();
      } catch (e) {
        avviso(e instanceof Error ? e.message : "La run non si è potuta abbandonare.");
      }
    });
  });
  const smetti = comandi(corpo, () => vai("scalata"), corpo.querySelector<HTMLElement>(".sc-tappa--aperta"));
  if (mostraMazzo) apriMazzo(r, "Il mazzo con cui parti");
  return smetti;
}

// ── Chi lascia il posto ────────────────────────────────────────────────────────────────────────

/**
 * La scelta della carta che esce per far posto a `entra`: il mazzo della run, con spente (e il
 * perché) le carte che non possono uscire, e scritto prima quello che si perde. Poi la conferma,
 * con la frase intera. `fatto` riceve la carta che esce.
 */
function sceltaUscita(r: Run, entra: string, fatto: (esce: string) => void): void {
  const uscite = usciteDelMazzo(r, entra);
  const ordine = mazzoInOrdine(r);
  const per = new Map(uscite.map((u) => [u.id, u]));
  const velo = html(`<div class="col-velo sc-velo-mazzo" role="dialog" aria-modal="true" aria-label="Chi lascia il posto?">
      <section class="sc-mazzo riquadro-scuro">
        <header class="sc-mazzo-testa"><h2>Chi lascia il posto a ${esc(carta(entra).nome)}?</h2><button type="button" class="bottone piccolo sc-tasto sc-chiudi">Indietro</button></header>
        <p class="sc-nota">Il mazzo resta di 20 carte: una entra, una esce. Il compagno resta, e servono almeno 4 basi. Una carta potenziata che esce perde il potenziamento.</p>
        <div class="sc-griglia">${ordine
          .map((id) => {
            const u = per.get(id)!;
            const nota = u.problema ?? u.avviso;
            return `<button type="button" class="sc-tasto sc-carta-tasto${u.problema ? " sc-carta-tasto--no" : ""}" data-carta="${id}" ${u.problema ? "disabled" : ""} aria-label="${esc(`${carta(id).nome}${nota ? `: ${nota}` : ""}`)}">${htmlCarta(id, { piccola: true, segni: segniCarta(r, id) })}${nota ? `<span class="sc-carta-nota${u.problema ? "" : " sc-carta-nota--avviso"}">${esc(nota)}</span>` : ""}</button>`;
          })
          .join("")}</div>
      </section>
    </div>`);
  document.body.append(velo);
  let smetti: () => void = () => {};
  const chiudi = () => {
    smetti();
    velo.remove();
  };
  velo.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const b = t.closest<HTMLButtonElement>(".sc-carta-tasto");
    if (b && !b.disabled) {
      const esce = b.dataset.carta!;
      void conferma(esc(fraseSostituzione(r, entra, esce)), { si: "Sì, fai uscire questa", no: "No, scelgo un'altra", pericolo: true }).then((si) => {
        if (!si) return;
        chiudi();
        fatto(esce);
      });
    } else if (t === velo || t.closest(".sc-chiudi")) chiudi();
  });
  smetti = comandi(velo, chiudi, velo.querySelector<HTMLElement>(".sc-carta-tasto:not(:disabled)"));
}

// ── Le offerte ─────────────────────────────────────────────────────────────────────────────────

function vistaOfferte(sezione: HTMLElement, r: Run): () => void {
  if (r.fase.f !== "offerte") return () => {};
  const posto = postoDi(r);
  const offerte = r.fase.offerte;
  sezione.append(testataScalata("Un premio", r));
  const corpo = html(`<div class="sc-corpo">
      <p class="sc-intro">Hai vinto! Scegli uno di questi premi. Una carta nuova prende il posto di una del mazzo: quale, lo scegli tu.</p>
      <div class="sc-proposte">${offerte
        .map((o, k) => `<button type="button" class="sc-tasto sc-proposta" data-k="${k}">${htmlProposta(descriviOfferta(o), r)}</button>`)
        .join("")}</div>
      <div class="sc-piede"><button type="button" class="bottone piccolo sc-tasto sc-apri-mazzo">Il tuo mazzo</button></div>
    </div>`);
  sezione.append(corpo);
  corpo.querySelectorAll<HTMLElement>(".sc-proposta").forEach((b) =>
    b.addEventListener("click", () => {
      const k = Number(b.dataset.k);
      const o = offerte[k];
      suona("conferma");
      if (o.o === "carta") sceltaUscita(r, o.carta, (esce) => mossa(posto, (x) => scegliOfferta(x, k, esce)));
      else mossa(posto, (x) => scegliOfferta(x, k));
    }),
  );
  corpo.querySelector(".sc-apri-mazzo")!.addEventListener("click", () => apriMazzo(r));
  return comandi(corpo, () => vai("scalata"), corpo.querySelector<HTMLElement>(".sc-proposta"));
}

// ── Il mercante ────────────────────────────────────────────────────────────────────────────────

function vistaMercante(sezione: HTMLElement, r: Run): () => void {
  if (r.fase.f !== "mercante") return () => {};
  const posto = postoDi(r);
  const banco = r.fase.banco;
  sezione.append(testataScalata("Il mercante", r));
  const merci = banco.map((m) => merceVista(r, m));
  const corpo = html(`<div class="sc-corpo">
      <p class="sc-intro">Il mercante vuole le Monetine della run: ne hai ${r.perle}. Compra quello che vuoi, poi riparti. Quelle che avanzano a fine run non restano.</p>
      <div class="sc-proposte sc-proposte--banco">${
        merci.length
          ? merci
              .map(
                (m, k) => `<button type="button" class="sc-tasto sc-proposta" data-k="${k}" ${m.motivo ? "disabled" : ""}>${htmlProposta(m, r)}
              <span class="sc-prezzo">${htmlPerle(m.prezzo, "prezzo")}</span>${m.motivo ? `<span class="sc-motivo">${esc(m.motivo)}</span>` : ""}</button>`,
              )
              .join("")
          : '<p class="sc-nota">Il banco è vuoto.</p>'
      }</div>
      <div class="sc-piede">
        <button type="button" class="bottone primario sc-tasto sc-riparti">Riparti</button>
        <button type="button" class="bottone piccolo sc-tasto sc-apri-mazzo">Il tuo mazzo</button>
      </div>
    </div>`);
  sezione.append(corpo);
  corpo.querySelectorAll<HTMLButtonElement>(".sc-proposta").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.disabled) return;
      const k = Number(b.dataset.k);
      const m = banco[k];
      suona("conferma");
      if (m.offerta.o === "carta") {
        sceltaUscita(r, m.offerta.carta, (esce) => mossa(posto, (x) => compra(x, k, esce)));
        return;
      }
      void conferma(`Compri <b>${esc(merci[k].titolo)}</b> per ${m.prezzo} Monetine della run?`, { si: "Compra", no: "No" }).then((si) => {
        if (si) mossa(posto, (x) => compra(x, k));
      });
    }),
  );
  corpo.querySelector(".sc-riparti")!.addEventListener("click", () => {
    suona("conferma");
    mossa(posto, esciDalMercante);
  });
  corpo.querySelector(".sc-apri-mazzo")!.addEventListener("click", () => apriMazzo(r));
  return comandi(corpo, () => vai("scalata"), corpo.querySelector<HTMLElement>(".sc-proposta:not(:disabled)") ?? corpo.querySelector<HTMLElement>(".sc-riparti"));
}

// ── L'allenamento ──────────────────────────────────────────────────────────────────────────────

/**
 * L'allenamento (la tappa del 12/12/2026): gli esercizi come le offerte, uno da scegliere. Non c'è
 * «lascia stare»: ogni esercizio migliora il mazzo e non costa niente, e B torna all'entrata con
 * la run salvata qui, come dalle altre schermate.
 */
function vistaAllenamento(sezione: HTMLElement, r: Run): () => void {
  if (r.fase.f !== "allenamento") return () => {};
  const posto = postoDi(r);
  const esercizi = r.fase.esercizi;
  sezione.append(testataScalata("L'allenamento", r));
  const corpo = html(`<div class="sc-corpo">
      <p class="sc-intro">Una giornata di allenamento: niente duello, niente Monetine, nessun rischio. Scegli uno di questi esercizi: vale per il resto della run.</p>
      <div class="sc-proposte sc-proposte--allenamento">${esercizi
        .map((e, k) => `<button type="button" class="sc-tasto sc-proposta" data-k="${k}">${htmlProposta(descriviEsercizio(r, e), r)}</button>`)
        .join("")}</div>
      <div class="sc-piede"><button type="button" class="bottone piccolo sc-tasto sc-apri-mazzo">Il tuo mazzo</button></div>
    </div>`);
  sezione.append(corpo);
  corpo.querySelectorAll<HTMLElement>(".sc-proposta").forEach((b) =>
    b.addEventListener("click", () => {
      suona("conferma");
      mossa(posto, (x) => scegliEsercizio(x, Number(b.dataset.k)));
    }),
  );
  corpo.querySelector(".sc-apri-mazzo")!.addEventListener("click", () => apriMazzo(r));
  return comandi(corpo, () => vai("scalata"), corpo.querySelector<HTMLElement>(".sc-proposta"));
}

// ── Le sorprese ────────────────────────────────────────────────────────────────────────────────

function vistaSorpresa(sezione: HTMLElement, r: Run): () => void {
  if (r.fase.f !== "sorpresa") return () => {};
  const posto = postoDi(r);
  const v = sorpresaVista(r.fase.sorpresa);
  sezione.append(testataScalata("Una sorpresa", r));
  const corpo = html(`<div class="sc-corpo">
      <section class="sc-sorpresa riquadro">
        <h2>${esc(v.titolo)}</h2>
        <p class="sc-sorpresa-riga sc-sorpresa-riga--prendi"><b>Prendi</b><span>${esc(v.prendi)}</span></p>
        <p class="sc-sorpresa-riga sc-sorpresa-riga--paghi"><b>Paghi</b><span>${esc(v.paghi)}</span></p>
        ${v.ninnoli.length ? `<div class="sc-sorpresa-ninnoli">${v.ninnoli.map((id) => htmlIconaNinnolo(id)).join("")}</div>` : ""}
        <p class="sc-nota">È tutto scritto: niente tiri a caso. Puoi anche lasciar stare.</p>
      </section>
      <div class="sc-piede">
        <button type="button" class="bottone primario sc-tasto sc-accetta">Accetta</button>
        <button type="button" class="bottone sc-tasto sc-lascia">Lascia stare</button>
      </div>
    </div>`);
  sezione.append(corpo);
  corpo.querySelector(".sc-accetta")!.addEventListener("click", () => {
    suona("conferma");
    mossa(posto, (x) => rispondiSorpresa(x, true));
  });
  corpo.querySelector(".sc-lascia")!.addEventListener("click", () => {
    suona("annulla");
    mossa(posto, (x) => rispondiSorpresa(x, false));
  });
  return comandi(corpo, () => vai("scalata"), corpo.querySelector<HTMLElement>(".sc-accetta"));
}

// ── La fine ────────────────────────────────────────────────────────────────────────────────────

/**
 * Quello che la run ha cambiato oltre ai premi (`Novita`): la Quota che si apre, con la sua regola;
 * per la Scalata del giorno il record, il premio e la Maestria in frasi; le basi salite di
 * Maestria, con la carta piccola e i premi; i record nuovi del diario.
 */
function htmlNovita(n: Novita): string {
  const quota = n.quota
    ? `<div class="sc-novita sc-novita--quota"><b>Si apre la Quota ${n.quota.numero}!</b><span>${esc(n.quota.regola)}</span></div>`
    : "";
  const saliti = n.saliti.length
    ? `<div class="sc-novita"><h3>Maestria</h3><ul class="sc-saliti">${n.saliti
        .map(
          (s) =>
            `<li>${htmlCarta(s.base, { piccola: true })}<span><b>${esc(s.nome)}</b> sale al livello ${s.a}${s.a - s.da > 1 ? ` (era al ${s.da})` : ""}.<br><span class="sc-saliti-premi">${s.premi.map(esc).join(" · ")}</span></span></li>`,
        )
        .join("")}</ul></div>`
    : "";
  const diario = n.diario
    ? `<div class="sc-novita"><h3>Il diario di ${esc(carta(n.diario.compagno).nome)}</h3><ul class="sc-record">${n.diario.righe.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>`
    : "";
  const giorno = n.giorno?.length ? `<div class="sc-novita"><h3>La Scalata del giorno</h3><ul class="sc-record">${n.giorno.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : "";
  return quota + giorno + saliti + diario;
}

/** Il riepilogo: com'è andata, le Monetine, la busta, le novità, e sotto i pulsanti (`data-k` = posizione). */
function htmlRiepilogo(rp: Riepilogo, novita: Novita, pulsanti: string[]): string {
  const busta = rp.busta ? `<div class="sc-premio">${htmlBusta(rp.busta, "sc-busta")}<span>${esc(BUSTE[rp.busta].nome)}</span></div>` : "";
  return `<div class="sc-corpo sc-corpo--fine">
      <section class="sc-riepilogo riquadro${rp.vinta ? " sc-riepilogo--vinta" : ""}">
        <h2>${esc(rp.titolo)}</h2>
        ${rp.frasi.map((f) => `<p>${esc(f)}</p>`).join("")}
        <div class="sc-premi">${htmlConchiglie(rp.conchiglie)}${busta}</div>
        ${htmlNovita(novita)}
        <div class="sc-piede">${pulsanti.map((t, k) => `<button type="button" class="bottone${k ? "" : " primario"} sc-tasto sc-fine" data-k="${k}">${esc(t)}</button>`).join("")}</div>
      </section>
    </div>`;
}

/**
 * La run finita, non ancora riscossa: il riepilogo con quello che arriva. È quello che
 * `riscuotiScalata` darà, perché viene da lei: è una funzione pura, e chiamata sulla partita di
 * adesso dà la stessa riscossa che darà «Ritira» (la busta, la Quota nuova, la Maestria, il
 * diario), senza salvare niente. Ritirare la chiude: le Monetine vanno nella partita e la busta
 * si apre subito, o resta fra quelle da aprire della Bottega («la apro dopo»), come le buste vinte
 * altrove.
 */
function vistaFine(sezione: HTMLElement, r: Run): () => void {
  if (r.fase.f !== "fine") return () => {};
  musica(r.fase.vinta ? "vittoria" : "sconfitta");
  if (postoDi(r) === "giorno") return vistaFineDelGiorno(sezione, r);
  const anteprima = riscuotiScalata(partita());
  const rp = riepilogoRun(r, r.fase.conchiglie, anteprima.busta, false);
  sezione.append(testataScalata("La Scalata", r));
  const corpo = html(htmlRiepilogo(rp, novitaDellaRiscossa(partita(), anteprima), rp.busta ? ["Ritira e apri la busta", "Ritira, la apro dopo"] : ["Ritira i premi"]));
  sezione.append(corpo);
  const pulsanti = corpo.querySelectorAll<HTMLButtonElement>(".sc-fine");
  let fatto = false;
  pulsanti.forEach((b) =>
    b.addEventListener("click", () => {
      if (fatto) return;
      fatto = true;
      pulsanti.forEach((x) => (x.disabled = true));
      suona("conferma");
      const apri = b.dataset.k === "0";
      let busta: SerieBusta | null;
      try {
        const esito = riscuotiScalata(partita());
        // La busta resta fra quelle da aprire finché non è strappata (`dalInventario`): chi ricarica
        // prima dello strappo la ritrova in Bottega.
        busta = esito.busta && apri ? esito.busta : null;
        aggiorna(() => esito.partita);
      } catch (e) {
        avviso(e instanceof Error ? e.message : "La run non si è potuta riscuotere.");
        fatto = false;
        pulsanti.forEach((x) => (x.disabled = false));
        return;
      }
      if (busta) vai("buste", { buste: [busta], dopo: { schermo: "scalata" }, dalInventario: true });
      else vai("scalata");
      scudoDiTocchi();
    }),
  );
  return comandi(corpo, () => vai("scalata"), corpo.querySelector<HTMLElement>(".sc-fine"));
}

/**
 * Il tentativo del giorno finito: il riepilogo con il record, il premio della prima vittoria e la
 * Maestria, presi da `riscuotiScalataDelGiorno` chiamata sulla partita di adesso (è pura, come
 * `riscuotiScalata` in `vistaFine`). Il pulsante la riscuote davvero e torna alla pagina del giorno,
 * col record nuovo e il prossimo tentativo.
 */
function vistaFineDelGiorno(sezione: HTMLElement, r: Run): () => void {
  const anteprima = riscuotiScalataDelGiorno(partita());
  const rp = riepilogoRun(r, anteprima.conchiglie, null, false);
  sezione.append(testataScalata("La Scalata del giorno", r));
  const corpo = html(htmlRiepilogo(rp, novitaDelGiorno(partita(), anteprima), [anteprima.conchiglie ? "Ritira le Monetine" : "Chiudi il tentativo"]));
  sezione.append(corpo);
  const pulsante = corpo.querySelector<HTMLButtonElement>(".sc-fine")!;
  pulsante.addEventListener("click", () => {
    if (pulsante.disabled) return;
    pulsante.disabled = true;
    suona("conferma");
    try {
      const esito = riscuotiScalataDelGiorno(partita());
      aggiorna(() => esito.partita);
    } catch (e) {
      avviso(e instanceof Error ? e.message : "Il tentativo non si è potuto chiudere.");
      pulsante.disabled = false;
      return;
    }
    vai("scalata", { posto: "giorno" });
    scudoDiTocchi();
  });
  return comandi(corpo, () => vai("scalata"), pulsante);
}

/**
 * Il riepilogo di una run appena abbandonata: già riscossa, resta solo da tornare. Una run normale
 * torna all'entrata, un tentativo del giorno alla pagina del giorno (per riprovare).
 */
function vistaAbbandonata(sezione: HTMLElement, d: NonNullable<DatiScalata["riepilogo"]>): () => void {
  const rp = riepilogoRun(d.run, d.conchiglie, d.busta, d.abbandonata);
  const giorno = d.posto === "giorno";
  sezione.append(testataScalata(giorno ? "La Scalata del giorno" : "La Scalata", null));
  const corpo = html(htmlRiepilogo(rp, d.novita, [giorno ? "Torna alla Scalata del giorno" : "Torna alla Scalata"]));
  sezione.append(corpo);
  corpo.querySelector(".sc-fine")!.addEventListener("click", () => {
    suona("conferma");
    if (giorno) vai("scalata", { posto: "giorno" });
    else vai("scalata");
    scudoDiTocchi();
  });
  return comandi(corpo, () => vai("scalata"), corpo.querySelector<HTMLElement>(".sc-fine"));
}

// ── L'entrata e il diario ──────────────────────────────────────────────────────────────────────

/** L'entrata della Scalata: una voce per posto (`vociEntrata`), con lo stato scritto sotto il titolo. */
function vistaEntrata(sezione: HTMLElement): () => void {
  const voci = vociEntrata(partita(), oggi());
  sezione.append(testataScalata("La Scalata", null, () => vai("regioni")));
  const corpo = html(`<div class="sc-corpo sc-entrata">
      <p class="sc-intro">Tre isole, un boss in cima a ognuna, e un mazzo che cresce duello dopo duello. Alla prima sconfitta la run finisce.</p>
      <div class="sc-voci">${voci
        .map(
          (v) => `<button type="button" class="sc-tasto sc-voce${v.segno ? " sc-voce--in-corso" : ""}" data-voce="${v.id}">
            <span class="sc-voce-icona" aria-hidden="true">${svgIconaMenu(v.id === "giorno" ? "giorno" : v.id === "diario" ? "diario" : "scalata")}</span>
            <b class="sc-voce-titolo">${esc(v.titolo)}${v.segno ? ` <small class="sc-voce-segno">${esc(v.segno)}</small>` : ""}</b>
            <span class="sc-voce-testo">${esc(v.testo)}</span>
          </button>`,
        )
        .join("")}</div>
    </div>`);
  sezione.append(corpo);
  corpo.querySelectorAll<HTMLElement>(".sc-voce").forEach((b) =>
    b.addEventListener("click", () => {
      suona("conferma");
      const id = b.dataset.voce as VoceEntrata["id"];
      if (id === "diario") vai("scalata", { pagina: "diario" });
      else vai("scalata", { posto: id });
      scudoDiTocchi();
    }),
  );
  // Il cursore parte da una run da riprendere, se c'è.
  return comandi(corpo, () => vai("regioni"), corpo.querySelector<HTMLElement>(".sc-voce--in-corso") ?? corpo.querySelector<HTMLElement>(".sc-voce"));
}

/**
 * Il diario: una pagina per compagno (`pagineDelDiario`), con la carta e le sue righe. Ogni pagina è
 * un pulsante, così le frecce la raggiungono anche su un telefono; A, un clic o un tocco mostrano
 * la carta in grande.
 */
function vistaDiario(sezione: HTMLElement): () => void {
  const pagine = pagineDelDiario(partita());
  sezione.append(testataScalata("Il diario", null));
  const corpo = html(`<div class="sc-corpo">
      <p class="sc-intro">Una pagina per ogni compagno con cui hai finito una run. La Quota più alta e la run più veloce contano solo le run vinte; il colpo più forte e i KO sono del compagno, in tutte le sue forme, anche nelle run perse.</p>
      ${
        pagine.length
          ? `<div class="sc-diario">${pagine
              .map(
                (pg) => `<button type="button" class="sc-tasto sc-pagina" data-carta="${pg.base}" aria-label="${esc(`Il diario di ${pg.nome}`)}">
                  ${htmlCarta(pg.base, { piccola: true })}
                  <span class="sc-pagina-testo"><b>${esc(pg.nome)}</b><dl>${pg.righe.map((r) => `<div><dt>${esc(r.voce)}</dt><dd>${esc(r.valore)}</dd></div>`).join("")}</dl></span>
                </button>`,
              )
              .join("")}</div>`
          : `<p class="sc-vuoto">Il diario è ancora vuoto. Si scrive alla fine di ogni run, vinta, persa o abbandonata: la prima pagina sarà del compagno che porti.</p>`
      }
      <div class="sc-piede"><button type="button" class="bottone sc-tasto sc-torna">Torna alla Scalata</button></div>
    </div>`);
  sezione.append(corpo);
  corpo.querySelectorAll<HTMLElement>(".sc-pagina").forEach((b, k) =>
    b.addEventListener("click", () => {
      const pg = pagine[k];
      void cartaGrande(pg.base, `<b>Il diario di ${esc(pg.nome)}</b><br>${pg.righe.map((r) => `${esc(r.voce)}: ${esc(r.valore)}`).join("<br>")}`);
    }),
  );
  corpo.querySelector(".sc-torna")!.addEventListener("click", () => {
    suona("annulla");
    vai("scalata");
  });
  return comandi(corpo, () => vai("scalata"), corpo.querySelector<HTMLElement>(".sc-pagina") ?? corpo.querySelector<HTMLElement>(".sc-torna"));
}

// ── La Scalata del giorno ──────────────────────────────────────────────────────────────────────

/**
 * La pagina della Scalata del giorno, senza un tentativo in corso (`giornoVista`): il compagno del
 * giorno in grande, col nastro «in prestito» se non è tuo, i tentativi, il record, il premio e la
 * Maestria, e «Comincia il tentativo N». Toccare la carta la mostra in grande.
 */
function vistaGiorno(sezione: HTMLElement): () => void {
  const giorno = oggi();
  const g = giornoVista(partita(), giorno);
  sezione.append(testataScalata("La Scalata del giorno", null));
  const corpo = html(`<div class="sc-corpo sc-giorno">
      <p class="sc-intro">Un'isola sola, la stessa per tutto il giorno: mappa, sfidanti e premi vengono dalla data. Il compagno lo sceglie il giorno, e se non ce l'hai te lo presta. Riprovala quante volte vuoi: conta il record.</p>
      <div class="sc-giorno-scheda">
        <button type="button" class="sc-tasto sc-giorno-carta" aria-label="${esc(`Il compagno di oggi: ${g.nome}${g.prestato ? ", in prestito" : ""}`)}">
          ${htmlCarta(g.compagno)}${g.prestato ? '<span class="sc-prestito">in prestito</span>' : ""}
        </button>
        <div class="sc-giorno-testo">
          <h2 class="sc-titoletto">Oggi con ${esc(g.nome)}</h2>
          <p class="sc-giorno-tentativi">${g.tentativi ? `Tentativi di oggi: <b>${g.tentativi}</b>` : "Nessun tentativo, per ora."}</p>
          <ul class="sc-giorno-righe">${g.righe.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          <div class="sc-piede"><button type="button" class="bottone primario sc-tasto sc-comincia">${esc(g.comincia)}</button></div>
        </div>
      </div>
    </div>`);
  sezione.append(corpo);
  corpo.querySelector(".sc-giorno-carta")!.addEventListener("click", () => {
    suona("conferma");
    void cartaGrande(g.compagno, g.prestato ? `Il compagno di oggi, in prestito: entra nel mazzo solo per questa Scalata.` : "Il compagno di oggi: è tuo.");
  });
  corpo.querySelector(".sc-comincia")!.addEventListener("click", () => {
    suona("conferma");
    try {
      aggiorna((q) => iniziaScalataDelGiorno(q, giorno));
    } catch (e) {
      avviso(e instanceof Error ? e.message : "La Scalata del giorno non si può cominciare.");
      return;
    }
    vai("scalata", { posto: "giorno", mazzo: true });
    scudoDiTocchi();
  });
  return comandi(corpo, () => vai("scalata"), corpo.querySelector<HTMLElement>(".sc-comincia"));
}

// ── La schermata ───────────────────────────────────────────────────────────────────────────────

const schermataScalata: Schermata = (sezione, dati: DatiScalata | undefined) => {
  // Mai `vai` dentro il montaggio: `app.ts` perderebbe lo smontaggio della schermata nuova.
  if (!haPartita()) {
    setTimeout(() => vai("titolo"));
    return;
  }
  sezione.classList.add("sc-schermo");
  if (dati?.riepilogo) return vistaAbbandonata(sezione, dati.riepilogo);
  const p = partita();
  const aperta = scalataAperta(p);
  // La Scalata chiusa, e nessuna run da riprendere: si torna alla scelta della regione. Una run
  // salvata resta raggiungibile anche dietro il lucchetto (vedi `voceScalata`).
  if (!aperta.si && !p.scalata && !p.scalataDelGiorno?.run) {
    setTimeout(() => {
      avviso(aperta.perche);
      vai("regioni");
    });
    return;
  }
  if (dati?.pagina === "diario") {
    musica("mondo");
    return vistaDiario(sezione);
  }
  if (!dati?.posto) {
    musica("mondo");
    return vistaEntrata(sezione);
  }
  const posto = dati.posto;
  const r = runDelPosto(p, posto);
  if (!r) {
    musica("mondo");
    return posto === "giorno" ? vistaGiorno(sezione) : vistaCompagno(sezione);
  }
  switch (r.fase.f) {
    case "duello":
      setTimeout(() => vai("duello", { scalata: true, posto }));
      return;
    case "mappa":
      musica("faro");
      return vistaMappa(sezione, r, !!dati?.mazzo);
    case "offerte":
      musica("faro");
      return vistaOfferte(sezione, r);
    case "mercante":
      musica("faro");
      return vistaMercante(sezione, r);
    case "sorpresa":
      musica("faro");
      return vistaSorpresa(sezione, r);
    case "allenamento":
      musica("faro");
      return vistaAllenamento(sezione, r);
    case "fine":
      return vistaFine(sezione, r);
  }
};

export const SCHERMATE: Record<string, Schermata> = { scalata: schermataScalata };

import { musica, suona } from "../audio/audio.ts";
import { urlAsset } from "../asset/risorse.ts";
import { avversario, palestra, sfidantiDellaRegione, sfidantiDi, type Avversario } from "../avventura/avversari.ts";
import { daRiscuotere } from "../avventura/obiettivi.ts";
import { battuto, puoSfidare, scegliRegione, type Partita, type Permesso } from "../avventura/partita.ts";
import { REGIONI, regioneAperta, type Regione } from "../avventura/regioni.ts";
import {
  NOME_TRAVERSATA,
  SFIDANTI_TRAVERSATA,
  battutoInTraversata,
  premioTraversata,
  puoSfidareInTraversata,
  regioneApertaInTraversata,
  traversataAperta,
} from "../avventura/traversata.ts";
import { coloreDi } from "../grafica/icone.ts";
import { htmlIconaMenu, type IconaMenu } from "../grafica/icone-menu.ts";
import { ISTANTE_FERMO, PIXEL, disegnaFotogramma, disegnaMare, nuovaScena, type Tela } from "../grafica/isole.ts";
import { htmlRitrattoPersonaggio } from "../grafica/ritratto-personaggio.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import { esc, html, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlSigillo, htmlSigilloArgento, htmlTipo } from "./carta-vista.ts";
import { ascoltaIndietro, messaggio, spostaInGriglia, testata } from "./collezione-comune.ts";
import {
  CAMPIONE,
  FONDO_KANJI,
  INGOMBRO_STIMATO,
  KANJI,
  KANJI_CHIUSO,
  SUGGERIMENTO,
  disposizione,
  scalaIsole,
  scegliVerso,
  statoCampione,
  statoPalestra,
  telaPer,
  type Cosa,
  type Disposizione,
  type Riquadro,
  type Verso,
} from "./isole-calcoli.ts";
import { avviso, menu, type Voce } from "./menu.ts";
import { htmlConchiglie, htmlPremio } from "./premi-vista.ts";
import "./regioni.css";
import "./traversata.css";
import { MESSAGGIO_SCALATA_PERSA, voceScalata } from "./scalata-calcoli.ts";
import { aggiorna, haPartita, partita, scalataScartata, scalataScartataVista } from "./stato.ts";

/**
 * Le due schermate da cui si parte per duellare (dal 06/12/2026, al posto del mondo a caselle):
 *
 * - `vai("regioni", { da? })`: la SCELTA DELLA REGIONE, un riquadro per regione e il Faro, che si
 *   apre con tutti e sei i sigilli. Si va dove si vuole, nell'ordine che si vuole. Dopo il Faro il
 *   riquadro della SECONDA TRAVERSATA (fase 7), poi quello della SCALATA (passo C della fase 5):
 *   chiusi col lucchetto e la frase del motore finché non si aprono (battendo Nico, battendo un
 *   campione). La Scalata, se c'è una run, la riprende dov'era. `da` è il riquadro da cui si torna.
 * - `vai("traversata", { da? })`: la scelta della regione della SECONDA TRAVERSATA, uguale alla
 *   prima coi sigilli d'argento; `da` è la regione da cui si torna.
 * - `vai("regione", { id, aperta?, traversata? })`: la REGIONE, dal 11/12/2026 come il file di
 *   design «Mamono Isole»: il mare di notte con un'isola per palestra e quella del campione in alto
 *   (`grafica/isole.ts`), un'etichetta sotto ognuna col kanji del tipo, la freccia rosa sull'isola
 *   scelta, la riga «◆ nome · Invio per salpare» in basso. Un'isola (o la sua etichetta) apre la
 *   scheda con gli sfidanti in fila: nome, titolo, ritratto, premio; toccarne uno è sfidarlo. Cosa
 *   serve per vincere non c'è: sono tre carte premio a testa con tutti (`PREMI` in
 *   `duello/regole.ts`). In alto le voci fisse: Mazzi, Album, Dorsi, Bottega, Sfide del giorno, Obiettivi,
 *   Opzioni, e a sinistra il ritorno alla scelta della regione. Dove stanno le cose lo calcola
 *   `isole-calcoli.ts`, che sui telefoni in piedi mette le isole una sotto l'altra.
 *
 * Il duello torna qui con la scheda della palestra di nuovo aperta (`aperta`), col cursore sul
 * prossimo da battere: un duello dopo l'altro senza passaggi in mezzo. La regione in cui sei si
 * salva nella partita, così «Continua» riparte da lì: solo quella della prima traversata.
 *
 * Con `traversata` la regione è quella della Seconda traversata (`avventura/traversata.ts`): stessa
 * mappa (al chiaro di luna), le stesse etichette e le stesse schede, ma vittorie, permessi e sigilli sono quelli della
 * traversata, i sigilli sono d'argento, il premio dice Monetine e cornice, e il duello è con lo
 * sfidante della traversata. Le differenze stanno tutte in un `Giro`.
 *
 * Comandi: frecce per spostarsi fra i pulsanti (in griglia, come sono sullo schermo), A per
 * scegliere, B per tornare indietro (scheda → regione → scelta della regione → titolo).
 */

/** Il colore dei riquadri del Faro: oro e il blu della notte (ha tutti i tipi, nessuno in particolare). */
const COLORI_FARO: [string, string] = ["#e8c84a", "#3f7ad8"];

function coloriDi(r: Regione): [string, string] {
  return r.palestre.length ? [coloreDi(r.tipi[0]), coloreDi(r.tipi[1])] : COLORI_FARO;
}

/**
 * Quale giro dell'arcipelago si guarda: la prima traversata o la Seconda (fase 7). Le schermate sono
 * le stesse; cambia da dove si leggono vittorie, permessi e sigilli, e di che metallo sono i sigilli.
 */
interface Giro {
  seconda: boolean;
  battuto: (p: Partita, id: string) => boolean;
  puoSfidare: (p: Partita, id: string) => Permesso;
  regioneAperta: (p: Partita, r: Regione) => Permesso;
  sigilli: (p: Partita) => Tipo[];
  sigillo: (t: Tipo, classe?: string) => string;
}

const PRIMA: Giro = { seconda: false, battuto, puoSfidare, regioneAperta, sigilli: (p) => p.sigilli, sigillo: htmlSigillo };
const SECONDA: Giro = {
  seconda: true,
  battuto: battutoInTraversata,
  puoSfidare: puoSfidareInTraversata,
  regioneAperta: regioneApertaInTraversata,
  sigilli: (p) => p.traversata.sigilli,
  sigillo: htmlSigilloArgento,
};

/** Quanti sfidanti della regione hai battuto almeno una volta, su quanti sono. */
function progresso(r: Regione, giro = PRIMA): { battuti: number; totale: number } {
  const p = partita();
  const tutti = sfidantiDellaRegione(r);
  return { battuti: tutti.filter((a) => giro.battuto(p, a.id)).length, totale: tutti.length };
}

/** I sigilli della regione, presi e no (il Faro: tutti e sei). */
function htmlSigilliDi(r: Regione, classe = "reg-sigilli", giro = PRIMA): string {
  const presi = giro.sigilli(partita());
  return `<span class="${classe}">${r.tipi.map((t) => giro.sigillo(t, presi.includes(t) ? "" : "reg-sigillo--manca")).join("")}</span>`;
}

/**
 * Una modalità ancora chiusa (il Faro, la Seconda traversata, la Scalata; nella Seconda traversata
 * il suo Faro): coperta. Nome, descrizione e sigilli diventano «???» e un punto di domanda, così
 * resta una cosa da scoprire; si legge solo cosa serve per aprirla (Giulio, 12/12/2026). Il
 * lettore di schermo sente lo stesso: «ancora da scoprire» e il perché, non i «???». Niente classe
 * della modalità: la cornice d'argento della traversata direbbe già quale è.
 */
function htmlRiquadroCoperto(id: string, perche: string): string {
  return `<button type="button" class="reg-riquadro reg-riquadro--coperto" data-id="${esc(id)}" aria-disabled="true" aria-label="${esc(`Ancora da scoprire. ${perche}`)}">
        <span class="reg-riquadro-nome" aria-hidden="true">${htmlIconaMenu("lucchetto")}???</span>
        <span class="reg-mistero" aria-hidden="true">${htmlIconaMenu("sorpresa")}</span>
        <span class="reg-chiusa">${esc(perche)}</span>
      </button>`;
}

/**
 * Il riquadro di una regione nella scelta della regione, della prima traversata o della Seconda:
 * nome, descrizione, palestre, sigilli e quanti sfidanti hai battuto. Chiusa, è coperta.
 */
function htmlRiquadro(p: Partita, r: Regione, giro: Giro): string {
  const aperta = giro.regioneAperta(p, r);
  if (!aperta.si) return htmlRiquadroCoperto(r.id, aperta.perche);
  const [t1, t2] = coloriDi(r);
  const pr = progresso(r, giro);
  const campioneBattuto = giro.battuto(p, r.campione);
  const palestre = r.palestre.map((id) => esc(palestra(id).nome)).join(" · ");
  const stato = `<span class="reg-conto">${pr.battuti}/${pr.totale} sfidanti battuti${campioneBattuto ? " · campione battuto ✓" : ""}</span>`;
  return `<button type="button" class="reg-riquadro${giro.seconda ? " reg-riquadro--traversata" : ""}" data-id="${r.id}" aria-disabled="false" style="--t1:${t1};--t2:${t2}">
        <span class="reg-riquadro-nome">${htmlIconaMenu(r.palestre.length ? "isole" : "faro")}${esc(r.nome)}</span>
        <span class="reg-riquadro-desc">${esc(r.descrizione)}</span>
        ${palestre ? `<span class="reg-riquadro-palestre">${palestre}</span>` : ""}
        ${htmlSigilliDi(r, "reg-sigilli", giro)}
        ${stato}
      </button>`;
}

// ── La scelta della regione ──────────────────────────────────────────────────────────────────

const sceltaRegione: Schermata = (sezione, dati: { da?: string } | undefined) => {
  // Mai `vai` dentro il montaggio: `app.ts` perderebbe lo smontaggio della schermata nuova.
  if (!haPartita()) {
    setTimeout(() => vai("titolo"));
    return;
  }
  if (!partita().storia["mazzo-scelto"]) {
    setTimeout(() => vai("scelta-mazzo"));
    return;
  }
  musica("mondo");
  const p = partita();
  sezione.append(testata("Scegli la regione", () => vai("titolo"), htmlConchiglie(p.conchiglie, "bot-saldo"), "isole"));
  const corpo = html(`<div class="reg-corpo">
      <p class="reg-intro">Vai dove vuoi, nell'ordine che vuoi. In ogni regione due palestre, ognuna col suo sigillo, e un campione che si sfida con i due sigilli della regione. Con tutti e sei i sigilli si apre il Faro.</p>
      <div class="reg-riquadri"></div>
    </div>`);
  sezione.append(corpo);
  const riquadri = corpo.querySelector<HTMLElement>(".reg-riquadri")!;
  riquadri.innerHTML = REGIONI.map((r) => htmlRiquadro(p, r, PRIMA)).join("");
  // La Seconda traversata subito dopo il Faro, da cui si apre: col lucchetto finché non batti Nico.
  const tr = traversataAperta(p);
  const battutiTr = SFIDANTI_TRAVERSATA.filter((a) => battutoInTraversata(p, a.id)).length;
  riquadri.insertAdjacentHTML(
    "beforeend",
    tr.si
      ? `<button type="button" class="reg-riquadro reg-riquadro--traversata" data-id="traversata" aria-disabled="false" style="--t1:#d3dbe4;--t2:#3f7ad8">
        <span class="reg-riquadro-nome">${htmlIconaMenu("traversata")}${esc(NOME_TRAVERSATA)}</span>
        <span class="reg-riquadro-desc">Le stesse isole e gli stessi sfidanti, ognuno al suo posto: ora giocano tutti al massimo, con mazzi nuovi e più leggendarie. In palio i sigilli d'argento e le cornici per l'album.</span>
        <span class="reg-sigilli">${TIPI.map((t) => htmlSigilloArgento(t, p.traversata.sigilli.includes(t) ? "" : "reg-sigillo--manca")).join("")}</span>
        <span class="reg-conto">${battutiTr}/${SFIDANTI_TRAVERSATA.length} sfidanti battuti</span>
      </button>`
      : htmlRiquadroCoperto("traversata", tr.perche),
  );
  // La Scalata sta in fondo, dopo il Faro: è la cosa che si apre dopo un campione, non una regione.
  const voce = voceScalata(p);
  riquadri.insertAdjacentHTML(
    "beforeend",
    voce.stato === "chiusa"
      ? htmlRiquadroCoperto("scalata", voce.testo)
      : `<button type="button" class="reg-riquadro reg-riquadro--scalata" data-id="scalata" aria-disabled="false" style="--t1:#e8c84a;--t2:#3f7ad8">
        <span class="reg-riquadro-nome">${htmlIconaMenu("scalata")}La Scalata${voce.stato === "in-corso" ? ' <small class="reg-in-corso">in corso</small>' : ""}</span>
        <span class="reg-riquadro-desc">Tre isole, un boss in cima a ognuna. Un mazzo da 20 carte che cresce duello dopo duello; alla prima sconfitta la run finisce.</span>
        <span class="reg-conto">${esc(voce.testo)}</span>
      </button>`,
  );

  const elementi = [...riquadri.querySelectorAll<HTMLButtonElement>(".reg-riquadro")];
  const entra = (i: number) => {
    if (elementi[i]?.dataset.id === "traversata") {
      const t = traversataAperta(partita());
      if (!t.si) {
        suona("annulla");
        avviso(t.perche);
        return;
      }
      suona("conferma");
      vai("traversata");
      return;
    }
    if (elementi[i]?.dataset.id === "scalata") {
      const v = voceScalata(partita());
      if (v.stato === "chiusa") {
        suona("annulla");
        avviso(v.testo);
        return;
      }
      suona("conferma");
      vai("scalata");
      return;
    }
    const r = REGIONI[i];
    const aperta = regioneAperta(partita(), r);
    if (!aperta.si) {
      suona("annulla");
      avviso(aperta.perche);
      return;
    }
    suona("conferma");
    vai("regione", { id: r.id });
  };
  // Il cursore parte dalla regione in cui eri l'ultima volta, o dal riquadro da cui torni (`da`).
  const da = elementi.findIndex((el) => el.dataset.id === dati?.da);
  let scelta = da >= 0 ? da : Math.max(0, REGIONI.findIndex((r) => r.id === p.regione));
  const mostra = () => {
    elementi.forEach((el, i) => el.classList.toggle("scelta", i === scelta));
    elementi[scelta]?.scrollIntoView({ block: "nearest" });
  };
  elementi.forEach((el, i) => el.addEventListener("click", () => entra(i)));
  const smetti = ascoltaIndietro(
    () => vai("titolo"),
    (t, ripetuto) => {
      if (t === "a") {
        if (!ripetuto) entra(scelta);
        return;
      }
      const nuova = spostaInGriglia(elementi, scelta, t);
      if (nuova < 0 || nuova === scelta) return;
      scelta = nuova;
      suona("cursore");
      mostra();
    },
  );
  mostra();
  // Una run che la lettura del salvataggio ha dovuto scartare si dice qui, accanto alla voce della
  // Scalata, finché non si è letto il messaggio: sparire in silenzio sarebbe peggio.
  if (scalataScartata()) void messaggio(esc(MESSAGGIO_SCALATA_PERSA)).then(scalataScartataVista);
  return smetti;
};

// ── La scelta della regione della Seconda traversata ─────────────────────────────────────────

const sceltaTraversata: Schermata = (sezione, dati: { da?: string } | undefined) => {
  if (!haPartita()) {
    setTimeout(() => vai("titolo"));
    return;
  }
  if (!traversataAperta(partita()).si) {
    setTimeout(() => vai("regioni"));
    return;
  }
  musica("mondo");
  const p = partita();
  const esci = () => vai("regioni", { da: "traversata" });
  sezione.append(testata(esc(NOME_TRAVERSATA), esci, htmlConchiglie(p.conchiglie, "bot-saldo"), "traversata"));
  const corpo = html(`<div class="reg-corpo reg-corpo--traversata">
      <p class="reg-intro">Le stesse isole, le stesse palestre e gli stessi sfidanti, ognuno al suo posto. Ora giocano tutti al massimo, con mazzi nuovi e più leggendarie. Ogni maestro dà un sigillo d'argento e una cornice per l'album; i campioni aspettano i sigilli d'argento della loro regione, e con tutti e sei si torna in cima al Faro.</p>
      <div class="reg-riquadri"></div>
    </div>`);
  sezione.append(corpo);
  const riquadri = corpo.querySelector<HTMLElement>(".reg-riquadri")!;
  riquadri.innerHTML = REGIONI.map((r) => htmlRiquadro(p, r, SECONDA)).join("");
  const elementi = [...riquadri.querySelectorAll<HTMLButtonElement>(".reg-riquadro")];
  const entra = (i: number) => {
    const r = REGIONI[i];
    const aperta = regioneApertaInTraversata(partita(), r);
    if (!aperta.si) {
      suona("annulla");
      avviso(aperta.perche);
      return;
    }
    suona("conferma");
    vai("regione", { id: r.id, traversata: true });
  };
  // Il cursore parte dalla regione da cui torni, o dalla prima.
  let scelta = Math.max(0, REGIONI.findIndex((r) => r.id === dati?.da));
  const mostra = () => {
    elementi.forEach((el, i) => el.classList.toggle("scelta", i === scelta));
    elementi[scelta]?.scrollIntoView({ block: "nearest" });
  };
  elementi.forEach((el, i) => el.addEventListener("click", () => entra(i)));
  const smetti = ascoltaIndietro(esci, (t, ripetuto) => {
    if (t === "a") {
      if (!ripetuto) entra(scelta);
      return;
    }
    const nuova = spostaInGriglia(elementi, scelta, t);
    if (nuova < 0 || nuova === scelta) return;
    scelta = nuova;
    suona("cursore");
    mostra();
  });
  mostra();
  return smetti;
};

// ── La regione ───────────────────────────────────────────────────────────────────────────────

interface DatiRegione {
  id?: string;
  /** La scheda da riaprire: l'id di una palestra, o «campione». */
  aperta?: string;
  /** La regione della Seconda traversata (fase 7), non quella della prima. */
  traversata?: boolean;
}

/**
 * Una riga della scheda: chi è, cosa si vince, e se l'hai già battuto. Cosa serve per vincere non
 * c'è più: dal 06/12/2026 è uguale con tutti (tre premi a testa, `PREMI` in `duello/regole.ts`).
 * Nella Seconda traversata il premio dice anche le Monetine e la cornice (`premioTraversata`).
 */
function voceSfidante(a: Avversario, dopo: (a: Avversario) => Dopo, giro = PRIMA): Voce {
  const p = partita();
  const permesso = giro.puoSfidare(p, a.id);
  const fatto = giro.battuto(p, a.id);
  let premio = fatto ? htmlPremio({ buste: [a.rivincita] }) : htmlPremio({ buste: a.buste });
  let cornice = "";
  if (giro.seconda) {
    const pt = premioTraversata(p, a.id);
    premio = htmlPremio({ conchiglie: pt.conchiglie, buste: pt.buste });
    if (pt.cornice) cornice = `<span class="reg-cornice-premio">◈ ${esc(pt.cornice.nome)}</span>`;
  }
  return {
    testo: `<span class="reg-sfidante${fatto ? " reg-sfidante--battuto" : ""}">
        <span class="reg-ritratto">${htmlRitrattoPersonaggio(a.id, "reg-ritratto-img")}</span>
        <span class="reg-info">
          <span class="reg-chi"><b>${esc(a.nome)}</b> <small>${esc(a.titolo)}</small></span>
          <span class="reg-dettagli"><span class="reg-premio">${fatto ? "rivincita:" : "premio:"} ${premio}</span>${cornice}</span>
        </span>
        ${fatto ? '<span class="reg-timbro" aria-label="Battuto">✓</span>' : ""}
      </span>`,
    nota: permesso.si ? "" : esc(permesso.perche),
    spenta: !permesso.si,
    azione: () => {
      suona("conferma");
      if (giro.seconda) vai("duello", { avversario: a.id, dopo: dopo(a), traversata: true });
      else vai("duello", { avversario: a.id, dopo: dopo(a) });
    },
  };
}

const schermataRegione: Schermata = (sezione, dati: DatiRegione | undefined) => {
  if (!haPartita()) {
    setTimeout(() => vai("titolo"));
    return;
  }
  const giro = dati?.traversata ? SECONDA : PRIMA;
  const r = REGIONI.find((x) => x.id === (dati?.id ?? partita().regione));
  if (!r || !partita().storia["mazzo-scelto"] || !giro.regioneAperta(partita(), r).si) {
    setTimeout(() => vai(giro.seconda ? "traversata" : "regioni"));
    return;
  }
  // La regione della Seconda traversata non si ricorda: «Continua» riporta a quella della prima.
  const p = giro.seconda ? partita() : aggiorna((q) => scegliRegione(q, r.id));
  musica(r.palestre.length ? "circolo" : "faro");
  /** I dati per tornare in questa regione (nello stesso giro), con una scheda aperta o no. */
  const datiQui = (aperta?: string): DatiRegione => ({ id: r.id, ...(aperta ? { aperta } : {}), ...(giro.seconda ? { traversata: true } : {}) });
  const esci = () => (giro.seconda ? vai("traversata", { da: r.id }) : vai("regioni"));
  const qui: Dopo = { schermo: "regione", dati: datiQui() };

  // ── In alto: il ritorno e le voci fisse, con quello che c'è da fare accanto ──
  // Le Sfide del giorno no: tre sfide nuove ogni giorno erano un «3» sempre acceso, che non diceva
  // niente (Giulio, 12/12/2026: «levare la notifica affianco»). Restano le buste e i premi.
  const premi = daRiscuotere(p);
  const buste = p.busteDaAprire.length;
  const badge = (n: number) => (n ? `<span class="isole-badge">${n}</span>` : "");
  // Il nome dello schermo è anche il nome della sua icona (`grafica/icone-menu.ts`).
  // Schermo (e icona), nome detto per intero nella riga in basso, distintivo, e la scritta sul
  // tasto quando il nome intero non ci sta: con sette voci «Sfide del giorno» mandava a capo l'ultima.
  const VOCI: Array<[IconaMenu, string, string, string?]> = [
    ["mazzi", "Mazzi", ""],
    ["album", "Album", ""],
    ["dorsi", "Dorsi", ""],
    ["bottega", "Bottega", badge(buste)],
    ["sfide", "Sfide del giorno", "", "Sfide"],
    ["obiettivi", "Obiettivi", badge(premi)],
    ["opzioni", "Opzioni", ""],
  ];

  // ── Le etichette sotto le isole ──
  const c = avversario(r.campione);
  const permessoCampione = giro.puoSfidare(p, c.id);
  const faro = !r.palestre.length;
  const etichetta = (chi: string, i: number, kanji: string, fondo: string, inchiostro: string, nome: string, stato: string, chiusa: boolean) =>
    `<button type="button" class="isole-etichetta${chiusa ? " isole-etichetta--chiusa" : ""}" data-scheda="${chi}" data-isola="${i}" data-nome="${esc(nome)}" data-cosa="${chiusa ? "chiuso" : "salpa"}">
        <span class="isole-kanji" lang="ja" style="background:${fondo};color:${inchiostro}">${kanji}</span>
        <span class="isole-testo"><span class="isole-nome">${esc(nome)}</span><span class="isole-stato">${stato}</span></span>
      </button>`;
  const etichettaPalestra = (id: string, i: number) => {
    const pa = palestra(id);
    const sfidanti = sfidantiDi(id);
    const fatti = sfidanti.filter((a) => giro.battuto(p, a.id)).length;
    const preso = giro.sigilli(p).includes(pa.tipo);
    const stato = `${preso ? giro.sigillo(pa.tipo, "isole-sigillo") : ""}${statoPalestra(fatti, sfidanti.length, preso)}`;
    return etichetta(id, i, KANJI[pa.tipo], FONDO_KANJI[pa.tipo], "#120d2e", pa.nome, stato, false);
  };
  const decoroCampione = faro ? "faro" : "campione";
  const chiuso = !permessoCampione.si;
  const etichettaCampione = etichetta(
    CAMPIONE,
    r.palestre.length,
    KANJI[decoroCampione],
    chiuso ? KANJI_CHIUSO.fondo : FONDO_KANJI[decoroCampione],
    chiuso ? KANJI_CHIUSO.inchiostro : "#120d2e",
    faro ? c.nome : "Campione",
    esc(statoCampione(c, faro, giro.battuto(p, c.id), permessoCampione.si)),
    chiuso,
  );
  const tutte = [CAMPIONE, ...r.palestre];
  const immagine = urlAsset(`regioni/${r.id}`);
  const schermo = html(`<div class="isole${giro.seconda ? " isole--traversata" : ""}">
      <div class="isole-palco">
        ${immagine ? `<img class="isole-mappa" src="${immagine}" alt="" draggable="false">` : '<canvas class="isole-mare" aria-hidden="true"></canvas>'}
        <div class="isole-testa">
          <button type="button" class="isole-indietro" aria-label="Indietro (B)" data-nome="Indietro" data-cosa="torna"><span>◀ ${esc(r.nome)}</span>${giro.seconda ? `<small>${esc(NOME_TRAVERSATA)}</small>` : ""}</button>
          <nav class="isole-barra" aria-label="Menu">${VOCI.map(
            ([schermo, testo, extra, corto]) =>
              `<button type="button" class="isole-voce" data-schermo="${schermo}" data-nome="${testo}" data-cosa="apri"${corto ? ` aria-label="${testo}"` : ""}>${htmlIconaMenu(schermo)}${corto ?? testo}${extra}</button>`,
          ).join("")}</nav>
        </div>
        ${tutte.map((chi) => `<div class="isole-area" data-scheda="${chi}" aria-hidden="true"></div>`).join("")}
        ${etichettaCampione}
        ${r.palestre.map(etichettaPalestra).join("")}
        <p class="isole-riga"><span class="isole-rombo">◆</span><span class="isole-riga-nome"></span><span class="isole-punto">·</span><span class="isole-riga-cosa"></span></p>
      </div>
    </div>`);
  sezione.append(schermo);
  const palco = schermo.querySelector<HTMLElement>(".isole-palco")!;
  const canvas = schermo.querySelector<HTMLCanvasElement>(".isole-mare");
  const ctx = canvas?.getContext("2d") ?? null;
  if (ctx) ctx.imageSmoothingEnabled = false;
  const riga = schermo.querySelector<HTMLElement>(".isole-riga")!;

  // ── La scheda di una palestra (o del campione) ──
  let chiudiScheda: (() => void) | null = null;
  const apriScheda = (chi: string) => {
    chiudiScheda?.();
    const campione = chi === CAMPIONE;
    const sfidanti = campione ? [c] : sfidantiDi(chi);
    const titolo = campione ? (r.palestre.length ? `Il campione · ${r.nome}` : "In cima al Faro") : palestra(chi).nome;
    const deiSigilli = giro.seconda ? "sigilli d'argento" : "sigilli";
    const sotto = campione
      ? r.palestre.length
        ? `Si sfida con i due ${deiSigilli} della regione. ${htmlSigilliDi(r, "reg-sigilli reg-sigilli--scheda", giro)}`
        : `Si sfida con tutti e sei i ${deiSigilli}.`
      : `${htmlTipo(palestra(chi).tipo, "reg-scheda-tipo")} ${esc(palestra(chi).descrizione)} Il maestro accetta la sfida dopo i due membri, e dà il ${giro.seconda ? "sigillo d'argento" : "sigillo"}.`;
    const velo = html(`<div class="reg-velo">
        <section class="reg-scheda riquadro" role="dialog" aria-label="${esc(titolo)}">
          <header class="reg-scheda-testa"><h2>${esc(titolo)}</h2><button type="button" class="bottone piccolo reg-scheda-chiudi" aria-label="Chiudi (B)">✕</button></header>
          <p class="reg-scheda-sotto">${sotto}</p>
          <div class="reg-scheda-lista"></div>
        </section>
      </div>`);
    sezione.append(velo);
    const voci = sfidanti.map((a) => voceSfidante(a, () => ({ schermo: "regione", dati: datiQui(chi) }), giro));
    // Il cursore sul prossimo da battere: il primo che si può sfidare e non hai ancora battuto.
    const prossimo = sfidanti.findIndex((a, i) => !voci[i].spenta && !giro.battuto(partita(), a.id));
    const chiudi = () => {
      smettiMenu();
      velo.remove();
      chiudiScheda = null;
    };
    const smettiMenu = menu(velo.querySelector<HTMLElement>(".reg-scheda-lista")!, voci, {
      scelta: Math.max(0, prossimo),
      classe: "reg-voci",
      indietro: chiudi,
    });
    velo.querySelector(".reg-scheda-chiudi")!.addEventListener("click", () => {
      suona("annulla");
      chiudi();
    });
    velo.addEventListener("click", (e) => {
      if (e.target === velo) chiudi();
    });
    chiudiScheda = chiudi;
  };

  // ── Comandi: i pulsanti in griglia, come stanno sullo schermo ──
  const elementi = [...palco.querySelectorAll<HTMLButtonElement>(".isole-indietro, .isole-voce, .isole-etichetta")];
  const premiPulsante = (el: HTMLButtonElement) => {
    if (el.classList.contains("isole-indietro")) {
      suona("annulla");
      esci();
    } else if (el.dataset.schermo) {
      suona("conferma");
      vai(el.dataset.schermo, { dopo: qui });
    } else if (el.dataset.scheda) {
      suona("conferma");
      apriScheda(el.dataset.scheda);
    }
  };
  const diIsola = (chi: string) => elementi.findIndex((el) => el.dataset.scheda === chi);
  // Il cursore parte dalla scheda da riaprire, o dalla prima palestra (al Faro, da Nico).
  const riapri = dati?.aperta && (dati.aperta === CAMPIONE || r.palestre.includes(dati.aperta)) ? dati.aperta : null;
  let scelta = diIsola(riapri ?? r.palestre[0] ?? CAMPIONE);
  const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mostra = () => {
    elementi.forEach((el, i) => el.classList.toggle("scelta", i === scelta));
    const el = elementi[scelta];
    riga.querySelector(".isole-riga-nome")!.textContent = el?.dataset.nome ?? "";
    riga.querySelector(".isole-riga-cosa")!.textContent = SUGGERIMENTO[(el?.dataset.cosa as Cosa) ?? "salpa"];
    if (fermo) disegna();
  };
  // Toccare un'isola, o la sua etichetta, la sceglie e apre la sua scheda, come prima i pulsanti.
  const tocca = (chi: string) => {
    scelta = diIsola(chi);
    mostra();
    suona("conferma");
    apriScheda(chi);
  };
  elementi.forEach((el) =>
    el.addEventListener("click", () => {
      if (el.dataset.scheda) tocca(el.dataset.scheda);
      else premiPulsante(el);
    }),
  );
  for (const area of palco.querySelectorAll<HTMLElement>(".isole-area")) area.addEventListener("click", () => tocca(area.dataset.scheda!));

  // ── La disposizione, la scala e il mare ──
  let disp: Disposizione | null = null;
  let tela: Tela = { larghezza: 0, altezza: 0, ox: 0, oy: 0 };
  let fondo: HTMLCanvasElement | null = null;
  const scena = nuovaScena();
  const isolaScelta = () => {
    const chi = elementi[scelta]?.dataset.scheda;
    return chi && disp ? disp.posti.findIndex((po) => po.chi === chi) : -1;
  };
  const inizio = performance.now();
  const disegna = () => {
    if (ctx && fondo && disp) disegnaFotogramma(ctx, fondo, scena, disp.mappa, tela, fermo ? ISTANTE_FERMO : (performance.now() - inizio) / 1000, isolaScelta());
  };
  const disponi = (verso: Verso): Disposizione => {
    const d = disposizione(r, verso, chiuso);
    disp = d;
    palco.classList.toggle("isole-palco--verticale", verso === "verticale");
    const metti = (el: HTMLElement, x: number, y: number) => {
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    };
    for (const el of palco.querySelectorAll<HTMLElement>(".isole-etichetta")) {
      const po = d.posti.find((q) => q.chi === el.dataset.scheda)!;
      metti(el, po.etichetta.x, po.etichetta.y);
    }
    for (const el of palco.querySelectorAll<HTMLElement>(".isole-area")) {
      const po = d.posti.find((q) => q.chi === el.dataset.scheda)!;
      metti(el, po.area.x, po.area.y);
      el.style.width = `${po.area.larghezza}px`;
      el.style.height = `${po.area.altezza}px`;
    }
    return d;
  };
  const adatta = () => {
    const w = sezione.clientWidth;
    const h = sezione.clientHeight;
    if (!w || !h) return;
    const verso = scegliVerso(w, h, !!immagine);
    const d = disp && disp.verso === verso ? disp : disponi(verso);
    const s = scalaIsole(w, h, d.palco, ingombro(palco));
    palco.style.setProperty("--scala", String(s));
    if (!canvas || !ctx) return;
    const nuova = telaPer(w, h, s, d.palco);
    if (fondo && nuova.larghezza === tela.larghezza && nuova.altezza === tela.altezza && nuova.ox === tela.ox && nuova.oy === tela.oy && fondo.dataset.verso === d.verso) return;
    tela = nuova;
    canvas.width = tela.larghezza;
    canvas.height = tela.altezza;
    canvas.style.left = `${-tela.ox * PIXEL}px`;
    canvas.style.top = `${-tela.oy * PIXEL}px`;
    canvas.style.width = `${tela.larghezza * PIXEL}px`;
    canvas.style.height = `${tela.altezza * PIXEL}px`;
    ctx.imageSmoothingEnabled = false;
    fondo = document.createElement("canvas");
    fondo.width = tela.larghezza;
    fondo.height = tela.altezza;
    fondo.dataset.verso = d.verso;
    disegnaMare(fondo.getContext("2d")!, tela, d.palco.larghezza / PIXEL);
    disegna();
  };
  const osserva = new ResizeObserver(adatta);
  osserva.observe(sezione);
  for (const el of palco.querySelectorAll(".isole-etichetta, .isole-testa, .isole-barra, .isole-riga")) osserva.observe(el);
  adatta();
  let raf = 0;
  if (ctx && !fermo) {
    const ciclo = () => {
      disegna();
      raf = requestAnimationFrame(ciclo);
    };
    raf = requestAnimationFrame(ciclo);
  }

  const smetti = ascoltaIndietro(esci, (t, ripetuto) => {
    if (t === "a") {
      if (!ripetuto && elementi[scelta]) premiPulsante(elementi[scelta]);
      return;
    }
    const nuova = spostaInGriglia(elementi, scelta, t);
    if (nuova < 0 || nuova === scelta) return;
    scelta = nuova;
    suona("cursore");
    mostra();
  });
  mostra();
  // Di ritorno da un duello: la stessa scheda, col cursore sul prossimo.
  if (riapri) apriScheda(riapri);
  return () => {
    cancelAnimationFrame(raf);
    osserva.disconnect();
    chiudiScheda?.();
    smetti();
  };
};

/**
 * Dove sta il contenuto del palco, in pixel del palco: le voci in alto, le etichette, le zone
 * delle isole e la riga in basso, se si vede. `offsetLeft`/`offsetTop` non sentono la scala del
 * palco, quindi sono già nella misura giusta; le etichette sono centrate con una traslazione, che
 * `offsetLeft` non vede: la metà della larghezza si toglie a mano.
 */
function ingombro(palco: HTMLElement): Riquadro {
  const r: Riquadro = { sinistra: Infinity, destra: -Infinity, alto: Infinity, basso: -Infinity };
  for (const el of palco.querySelectorAll<HTMLElement>(".isole-indietro, .isole-voce, .isole-etichetta, .isole-area, .isole-riga")) {
    if (el.offsetParent === null) continue;
    let x = el.classList.contains("isole-etichetta") ? -el.offsetWidth / 2 : 0;
    let y = 0;
    for (let e: HTMLElement | null = el; e && e !== palco; e = e.offsetParent as HTMLElement | null) {
      x += e.offsetLeft;
      y += e.offsetTop;
    }
    r.sinistra = Math.min(r.sinistra, x);
    r.destra = Math.max(r.destra, x + el.offsetWidth);
    r.alto = Math.min(r.alto, y);
    r.basso = Math.max(r.basso, y + el.offsetHeight);
  }
  return Number.isFinite(r.sinistra) ? r : INGOMBRO_STIMATO.orizzontale;
}

export const SCHERMATE: Record<string, Schermata> = {
  regioni: sceltaRegione,
  traversata: sceltaTraversata,
  regione: schermataRegione,
};

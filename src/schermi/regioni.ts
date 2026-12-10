import { musica, suona } from "../audio/audio.ts";
import { urlAsset } from "../asset/risorse.ts";
import { avversario, palestra, sfidantiDellaRegione, sfidantiDi, type Avversario } from "../avventura/avversari.ts";
import { daRiscuotere } from "../avventura/obiettivi.ts";
import { battuto, puoSfidare, scegliRegione, type Partita, type Permesso } from "../avventura/partita.ts";
import { POSTI, REGIONI, regioneAperta, type Regione } from "../avventura/regioni.ts";
import { oggi, sfideDelGiorno, vinta } from "../avventura/sfide.ts";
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
import { htmlRitrattoPersonaggio } from "../grafica/ritratto-personaggio.ts";
import { urlSfondoRegione } from "../grafica/sfondo-regione.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import { esc, html, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlSigillo, htmlSigilloArgento, htmlTipo } from "./carta-vista.ts";
import { ascoltaIndietro, messaggio, spostaInGriglia, testata } from "./collezione-comune.ts";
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
 * - `vai("regione", { id, aperta?, traversata? })`: la REGIONE, con la mappa (un'immagine ferma) e sopra le due
 *   palestre e il campione come pulsanti. Una palestra apre la sua scheda con gli sfidanti in fila:
 *   nome, titolo, ritratto, premio; toccarne uno è sfidarlo. Cosa serve per vincere non c'è: sono
 *   tre carte premio a testa con tutti (`PREMI` in `duello/regole.ts`). In alto le voci fisse:
 *   Mazzi, Album, Bottega, Sfide del giorno, Obiettivi, Opzioni.
 *
 * Il duello torna qui con la scheda della palestra di nuovo aperta (`aperta`), col cursore sul
 * prossimo da battere: un duello dopo l'altro senza passaggi in mezzo. La regione in cui sei si
 * salva nella partita, così «Continua» riparte da lì: solo quella della prima traversata.
 *
 * Con `traversata` la regione è quella della Seconda traversata (`avventura/traversata.ts`): stessa
 * mappa, gli stessi pulsanti e le stesse schede, ma vittorie, permessi e sigilli sono quelli della
 * traversata, i sigilli sono d'argento, il premio dice Conchiglie e cornice, e il duello è con lo
 * sfidante della traversata. Le differenze stanno tutte in un `Giro`.
 *
 * Comandi: frecce per spostarsi fra i pulsanti (in griglia, come sono sullo schermo), A per
 * scegliere, B per tornare indietro (scheda → regione → scelta della regione → titolo).
 */

/** Da cosa si capisce che la scheda aperta è quella del campione e non di una palestra. */
const CAMPIONE = "campione";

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
 * Il riquadro di una regione nella scelta della regione, della prima traversata o della Seconda:
 * nome, descrizione, palestre, sigilli e quanti sfidanti hai battuto, o il lucchetto col perché.
 */
function htmlRiquadro(p: Partita, r: Regione, giro: Giro): string {
  const aperta = giro.regioneAperta(p, r);
  const [t1, t2] = coloriDi(r);
  const pr = progresso(r, giro);
  const campioneBattuto = giro.battuto(p, r.campione);
  const palestre = r.palestre.map((id) => esc(palestra(id).nome)).join(" · ");
  const stato = aperta.si
    ? `<span class="reg-conto">${pr.battuti}/${pr.totale} sfidanti battuti${campioneBattuto ? " · campione battuto ✓" : ""}</span>`
    : `<span class="reg-chiusa">🔒 ${esc(aperta.perche)}</span>`;
  return `<button type="button" class="reg-riquadro${giro.seconda ? " reg-riquadro--traversata" : ""}${aperta.si ? "" : " reg-riquadro--chiuso"}" data-id="${r.id}" aria-disabled="${!aperta.si}" style="--t1:${t1};--t2:${t2}">
        <span class="reg-riquadro-nome">${esc(r.nome)}</span>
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
  sezione.append(testata("Scegli la regione", () => vai("titolo"), htmlConchiglie(p.conchiglie, "bot-saldo")));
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
    `<button type="button" class="reg-riquadro reg-riquadro--traversata${tr.si ? "" : " reg-riquadro--chiuso"}" data-id="traversata" aria-disabled="${!tr.si}" style="--t1:#d3dbe4;--t2:#3f7ad8">
        <span class="reg-riquadro-nome">${esc(NOME_TRAVERSATA)}</span>
        <span class="reg-riquadro-desc">Le stesse isole e gli stessi sfidanti, ognuno al suo posto: ora giocano tutti al massimo, con mazzi nuovi e più leggendarie. In palio i sigilli d'argento e le cornici per l'album.</span>
        <span class="reg-sigilli">${TIPI.map((t) => htmlSigilloArgento(t, p.traversata.sigilli.includes(t) ? "" : "reg-sigillo--manca")).join("")}</span>
        ${tr.si ? `<span class="reg-conto">${battutiTr}/${SFIDANTI_TRAVERSATA.length} sfidanti battuti</span>` : `<span class="reg-chiusa">🔒 ${esc(tr.perche)}</span>`}
      </button>`,
  );
  // La Scalata sta in fondo, dopo il Faro: è la cosa che si apre dopo un campione, non una regione.
  const voce = voceScalata(p);
  const statoScalata = voce.stato === "chiusa" ? `<span class="reg-chiusa">🔒 ${esc(voce.testo)}</span>` : `<span class="reg-conto">${esc(voce.testo)}</span>`;
  riquadri.insertAdjacentHTML(
    "beforeend",
    `<button type="button" class="reg-riquadro reg-riquadro--scalata${voce.stato === "chiusa" ? " reg-riquadro--chiuso" : ""}" data-id="scalata" aria-disabled="${voce.stato === "chiusa"}" style="--t1:#e8c84a;--t2:#3f7ad8">
        <span class="reg-riquadro-nome">La Scalata${voce.stato === "in-corso" ? ' <small class="reg-in-corso">in corso</small>' : ""}</span>
        <span class="reg-riquadro-desc">Tre isole, un boss in cima a ognuna. Un mazzo da 20 carte che cresce duello dopo duello; alla prima sconfitta la run finisce.</span>
        ${statoScalata}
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
  sezione.append(testata(esc(NOME_TRAVERSATA), esci, htmlConchiglie(p.conchiglie, "bot-saldo")));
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
 * Nella Seconda traversata il premio dice anche le Conchiglie e la cornice (`premioTraversata`).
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
  const [t1, t2] = coloriDi(r);

  // ── In alto: la testata e le voci fisse, con quello che c'è da fare accanto ──
  const sfide = sfideDelGiorno(p, oggi());
  const sfideAperte = sfide.filter((s) => !vinta(p, s)).length;
  const premi = daRiscuotere(p);
  const buste = p.busteDaAprire.length;
  const badge = (n: number) => (n ? `<span class="reg-badge">${n}</span>` : "");
  const VOCI: Array<[string, string, string]> = [
    ["mazzi", "Mazzi", ""],
    ["album", "Album", ""],
    ["bottega", "Bottega", badge(buste)],
    ["sfide", "Sfide del giorno", badge(sfideAperte)],
    ["obiettivi", "Obiettivi", badge(premi)],
    ["opzioni", "Opzioni", ""],
  ];
  const titolo = giro.seconda ? `${esc(r.nome)}<small class="reg-giro">${esc(NOME_TRAVERSATA)}</small>` : esc(r.nome);
  sezione.append(testata(titolo, esci, `${htmlSigilliDi(r, "reg-sigilli reg-sigilli--testata", giro)}${htmlConchiglie(p.conchiglie, "bot-saldo")}`));
  const barra = html(`<nav class="reg-barra" aria-label="Menu">${VOCI.map(
    ([schermo, testo, extra]) => `<button type="button" class="bottone piccolo reg-voce" data-schermo="${schermo}">${testo}${extra}</button>`,
  ).join("")}</nav>`);
  sezione.append(barra);

  // ── La mappa, coi pulsanti sopra ──
  const url = urlAsset(`regioni/${r.id}`) ?? urlSfondoRegione(r);
  const pulsantePalestra = (id: string, i: number) => {
    const pa = palestra(id);
    const sfidanti = sfidantiDi(id);
    const fatti = sfidanti.filter((a) => giro.battuto(p, a.id)).length;
    const preso = giro.sigilli(p).includes(pa.tipo);
    const posto = POSTI.palestre[i];
    return `<button type="button" class="reg-posto" data-scheda="${id}" style="left:${posto.x}%;top:${posto.y}%;--tipo:${coloreDi(pa.tipo)}">
        ${htmlTipo(pa.tipo, "reg-posto-tipo")}
        <span class="reg-posto-testo"><b>${esc(pa.nome)}</b><small>${preso ? `${giro.sigillo(pa.tipo, "reg-posto-sigillo")} sigillo preso` : `${fatti}/${sfidanti.length} battuti`}</small></span>
      </button>`;
  };
  const c = avversario(r.campione);
  const permessoCampione = giro.puoSfidare(p, c.id);
  const mappa = html(`<div class="reg-mappa-box">
      <div class="reg-mappa${giro.seconda ? " reg-mappa--traversata" : ""}" style="--t1:${t1};--t2:${t2}">
        <img class="reg-mappa-img" src="${url}" alt="" draggable="false">
        <!-- Il campione PRIMA delle palestre: sta in alto, e le frecce su/giù seguono l'ordine qui. -->
        <button type="button" class="reg-posto reg-posto--campione${permessoCampione.si ? "" : " reg-posto--chiuso"}" data-scheda="${CAMPIONE}" style="left:${POSTI.campione.x}%;top:${POSTI.campione.y}%">
          <span class="reg-posto-volto">${htmlRitrattoPersonaggio(c.id, "reg-posto-ritratto")}</span>
          <span class="reg-posto-testo"><b>${r.palestre.length ? "Campione" : esc(c.nome)}</b><small>${giro.battuto(p, c.id) ? "battuto ✓" : permessoCampione.si ? esc(c.nome) : "🔒 servono i sigilli"}</small></span>
        </button>
        ${r.palestre.map(pulsantePalestra).join("")}
      </div>
    </div>`);
  sezione.append(mappa);
  const aiuto = giro.seconda
    ? r.palestre.length
      ? "Tocca una palestra per vedere chi si sfida. Il campione aspetta i due sigilli d'argento della regione."
      : "Nico ti aspetta di nuovo in cima."
    : r.palestre.length
      ? "Tocca una palestra per vedere chi si sfida. Il campione aspetta i due sigilli della regione."
      : "Nico ti aspetta in cima.";
  sezione.append(html(`<p class="reg-aiuto">${aiuto}</p>`));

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
  const elementi = [...sezione.querySelectorAll<HTMLButtonElement>(".reg-voce, .reg-posto")];
  const premiPulsante = (el: HTMLButtonElement) => {
    if (el.dataset.schermo) {
      suona("conferma");
      vai(el.dataset.schermo, { dopo: qui });
    } else if (el.dataset.scheda) {
      suona("conferma");
      apriScheda(el.dataset.scheda);
    }
  };
  elementi.forEach((el) => el.addEventListener("click", () => premiPulsante(el)));
  // Il cursore parte dalla prima palestra (al Faro, dove non ce ne sono, da Nico).
  let scelta = elementi.findIndex((el) => el.classList.contains("reg-posto") && !el.classList.contains("reg-posto--campione"));
  if (scelta < 0) scelta = elementi.findIndex((el) => el.classList.contains("reg-posto"));
  const mostra = () => elementi.forEach((el, i) => el.classList.toggle("scelta", i === scelta));
  const smetti = ascoltaIndietro(
    esci,
    (t, ripetuto) => {
      if (t === "a") {
        if (!ripetuto && elementi[scelta]) premiPulsante(elementi[scelta]);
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
  // Di ritorno da un duello: la stessa scheda, col cursore sul prossimo.
  if (dati?.aperta && (dati.aperta === CAMPIONE || r.palestre.includes(dati.aperta))) apriScheda(dati.aperta);
  return () => {
    chiudiScheda?.();
    smetti();
  };
};

export const SCHERMATE: Record<string, Schermata> = {
  regioni: sceltaRegione,
  traversata: sceltaTraversata,
  regione: schermataRegione,
};

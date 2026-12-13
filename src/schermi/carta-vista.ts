import { DORSO_DI_SERIE, dorso as datiDorso, idAssetDorso } from "../avventura/dorsi.ts";
import { dorsoInUso } from "../avventura/obiettivi.ts";
import { aspettoMostrato } from "../avventura/partita.ts";
import { eBase, haAspetti, idAssetAspetto, nomeAspetto, type Aspetto } from "../carte/aspetti.ts";
import { BUSTE, type SerieBusta } from "../carte/buste.ts";
import { carta, nomeAbilita, nomeTipo, scrittaDanno, testoAbilita, testoAttacco } from "../carte/carte.ts";
import { FORME, NOMI_VIA, RISVEGLIATE, VIE_IN_ORDINE, forma } from "../carte/forme.ts";
import type { CartaAiuto, Creatura, Ruolo, Via } from "../carte/modello.ts";
import { COSTO_RITIRATA, SCONTO_RESISTENZA } from "../duello/regole.ts";
import { stileRitaglio } from "../grafica/carta-vuota.ts";
import { htmlIconaMenu } from "../grafica/icone-menu.ts";
import { coloreDi, svgSigillo, svgTipo } from "../grafica/icone.ts";
import { testoPotenziamento } from "../scalata/modifiche.ts";
import type { Tipo } from "../motore/tipi.ts";
import { fileAsset, urlAsset } from "../asset/risorse.ts";
import { stratiDi } from "../asset/strati.ts";
import { esc } from "./app.ts";
import { haPartita, partita } from "./stato.ts";

/**
 * Come si DISEGNA una carta, in un posto solo: duello, album, editor dei mazzi e buste usano
 * tutti queste funzioni.
 *
 * Dalla fase 3 del brief delle partite veloci una carta è UN'IMMAGINE INTERA disegnata da chi
 * gioca (`asset/carte/<id>.png`, 750×1050): nome, numeri e illustrazione sono già lì, e il gioco
 * la mostra così com'è, con sopra solo i suoi contrassegni. Finché l'immagine manca c'è la CARTA
 * PROVVISORIA: la carta vuota coi numeri per giocare e il nome di `nomi.txt` (o l'id), senza
 * nessun disegno. Il simbolo del tipo resta, perché decide debolezze e resistenze.
 *
 * Le misure stanno nel CSS (`.carta`, in em): per una carta più grande basta `--w` più grande.
 *
 * Dal 06/12/2026 (brief delle vie) qui passano anche le FORME evolute, che non sono carte: niente
 * costo da evocare né rarità. Il disegno è `asset/carte/<forma>.png` come per le carte; finché
 * manca, la provvisoria porta al posto del costo il SEGNO DELLA VIA (`htmlSegnoVia`). Sulla carta
 * immagine il segno sta sull'angolo in alto a destra, a cavallo del bordo come «nuova!»: il
 * disegno di chi gioca la via non ce l'ha, e la via è un'informazione pubblica (§3). La cromatica
 * è quella della base (`<forma>-cromatico.png` se c'è, se no il disegno della forma, coi suoi colori).
 */

const RARITA: Record<string, string> = { comune: "●", noncomune: "◆", rara: "★" };

/** `pigra`: il browser la scarica solo quando sta per entrare nello schermo (vedi `OpzioniCarta`). */
function img(url: string, alt: string, classe = "", stile = "", pigra = false): string {
  return `<img src="${esc(url)}" alt="${esc(alt)}" class="${classe}"${stile ? ` style="${stile}"` : ""} draggable="false" decoding="async"${pigra ? ' loading="lazy"' : ""}>`;
}

/**
 * Con quale ASPETTO si disegna una creatura:
 * - `undefined` (il caso normale): quello che hai scelto tu nell'album, se ce l'hai;
 * - `null`: la carta normale, sempre. Lo passano le carte dell'AVVERSARIO (la tua cromatica non
 *   deve vestire anche la sua) e chi mostra la carta «in generale» (l'Officina);
 * - un aspetto preciso: lo passa la busta, che fa vedere quello appena trovato.
 */
export type QualeAspetto = Aspetto | null | undefined;

/**
 * Sul tavolo del duello: le carte del lato 0 (le tue) col tuo aspetto, quelle dell'avversario
 * sempre normali. Da passare come `aspetto` a `htmlCarta`/`htmlArte`.
 */
export function aspettoDelLato(lato: 0 | 1 | undefined): QualeAspetto {
  return lato === 1 ? null : undefined;
}

/** La cromatica con cui si vedrà davvero una carta (null = quella normale). */
export function aspettoVisibile(id: string, quale: QualeAspetto = undefined): Aspetto | null {
  return risolvi(id, quale);
}

/**
 * Una creatura che non è una carta: una forma con la sua via o una forma risvegliata (brief del
 * gameplay nuovo, §4.4). `carta()` non conosce nessuna delle due e lancia: chi disegna passa da qui.
 * La risvegliata sta in un elenco a parte (`RISVEGLIATE`), perché `FORME` è quello che legge la
 * fabbrica delle immagini; il suo disegno (`asset/carte/<base>-risveglio`) il catalogo degli asset
 * lo conosce dalla fase 4, e da lì lo legge `immagineCarta` come quello di ogni altra forma.
 */
function nonCarta(id: string): Creatura | undefined {
  return FORME[id] ?? RISVEGLIATE[id];
}

/** Per una forma l'aspetto è quello scelto per la sua base: la cromatica è della carta (brief §9). */
function risolvi(id: string, quale: QualeAspetto): Aspetto | null {
  const linea = nonCarta(id)?.linea ?? id;
  if (quale === null || !haAspetti(linea)) return null;
  const a = quale ?? (haPartita() ? aspettoMostrato(partita(), linea) : null);
  return a && !eBase(a) ? a : null;
}

/**
 * L'immagine di una carta, se c'è. Per la cromatica prima il suo file; se manca, QUELLA NORMALE,
 * coi suoi colori: dall'11/12/2026 (scelta di Giulio) la cromatica non si ricolora più, la fanno
 * il bordo arcobaleno e il velo olografico (`gioco.css`). Prima un `hue-rotate` di 150° girava il
 * disegno sul colore opposto: il fuoco di Cinerio diventava verde, cioè un'altra creatura. Per una
 * forma il file cromatico è il suo, non quello della base.
 */
function immagineCarta(id: string, a: Aspetto | null): string | null {
  const k = assetCarta(id, a);
  return k ? urlAsset(k) : null;
}

/** L'id dell'asset che `immagineCarta` mostra (serve ai livelli del 3D, che sono di quel file). */
function assetCarta(id: string, a: Aspetto | null): string | null {
  if (a) {
    const propria = nonCarta(id) ? `carte/${id}-cromatico` : idAssetAspetto(a);
    if (urlAsset(propria)) return propria;
  }
  return urlAsset(`carte/${id}`) ? `carte/${id}` : null;
}

/**
 * Il file da cui si RITAGLIA l'illustrazione di `id`: il suo, e per una forma risvegliata che un
 * disegno suo non ce l'ha ancora quello della sua base (brief del gameplay nuovo, §4.5). Solo
 * l'illustrazione, mai la carta intera: sul disegno della base sono scritti PV e danni della base,
 * che per la risvegliata sarebbero falsi (70 PV e 40 danni in meno). Per questo la carta della
 * risvegliata senza disegno resta la provvisoria, coi numeri giusti, con dentro il ritaglio e
 * intorno la cornice del Risveglio (`gioco.css`).
 */
function immagineArte(id: string, a: Aspetto | null): string | null {
  const propria = immagineCarta(id, a);
  if (propria) return propria;
  const r = RISVEGLIATE[id];
  return r ? immagineCarta(r.linea, a) : null;
}

/**
 * Il file con cui si vedrà una carta (con `aspetto` come in `htmlCarta`), o null se si gioca con
 * la provvisoria. Serve a precaricare le carte di un duello: è lo stesso file della mano e del
 * campo, che ne mostra un ritaglio (per la risvegliata senza disegno, quello della base).
 */
export function urlCarta(id: string, aspetto?: QualeAspetto): string | null {
  return immagineArte(id, risolvi(id, aspetto));
}

/**
 * L'illustrazione di una carta, senza il resto: sul campo del duello, nelle miniature dei mazzi e
 * dei menu. Con l'immagine è il RITAGLIO della zona dell'illustrazione (`grafica/carta-vuota.ts`);
 * senza, un riquadro vuoto col simbolo del tipo (gli aiuti nemmeno quello). Per `aspetto` vedi
 * `QualeAspetto`. La forma risvegliata senza disegno suo ritaglia quello della base (`immagineArte`).
 */
export function htmlArte(id: string, aspetto?: QualeAspetto): string {
  const d = daDisegnare(id);
  const a = risolvi(id, aspetto);
  const im = immagineArte(id, a);
  if (im) return `<span class="arte-ritaglio">${img(im, d.nome, "", stileRitaglio())}</span>`;
  return `<span class="arte-vuota">${d.cr ? svgTipo(d.cr.tipo) : ""}</span>`;
}

/**
 * Quello che serve per disegnare `id`, carta o forma: il nome, la creatura (null per un aiuto) e,
 * solo per le carte, la carta stessa (costo da evocare, rarità, testo dell'aiuto).
 */
function daDisegnare(id: string): { nome: string; cr: Creatura | null; c: ReturnType<typeof carta> | null } {
  const f = nonCarta(id);
  if (f) return { nome: f.nome, cr: f, c: null };
  const c = carta(id);
  return { nome: c.nome, cr: c.genere === "creatura" ? c : null, c };
}

/**
 * Il colore di fondo di una carta o di una forma: quello del suo tipo, o il beige degli aiuti.
 * Passa da `daDisegnare` perché `carta()` le forme non le conosce: le miniature dei menu del
 * duello lo chiamavano su una forma in panchina, e promozione e ritirata si inceppavano.
 */
export function coloreCarta(id: string): string {
  const { cr } = daDisegnare(id);
  return cr ? coloreDi(cr.tipo) : "#c9b48a";
}

/**
 * Il nome nella testa della provvisoria, come HTML. Una forma senza un nome in `nomi.txt` si
 * chiama col suo id, e quelli nuovi (`tizzone-control-1`) nella testa non ci stanno: accanto al
 * segno della via diventavano «tizzone-contr…», a qualunque misura (la testa è in em). La via e la
 * fase le dice già il segno, quindi lì si scrive solo la base, col nome che ha (quello di
 * `nomi.txt` o il suo id): «tizzone» e accanto lo scudo con un pallino. L'id intero resta nel
 * `title`, e nella tessera e nel registro del duello la forma si chiama come sempre. Un nome
 * scritto da chi gioca, e le evolute di prima (`fiammardo`), restano come sono.
 *
 * La regola vale dovunque il nome stia ACCANTO al segno della via o a «Control 1»: la creatura sul
 * campo del duello (anche nell'`aria-label`, che dice la via), il titolo del suo foglio, la tessera
 * delle forme. Dove il nome è da solo resta l'id intero, che serve a distinguere: il registro del
 * duello, «Evolvi …», gli elenchi da cui si sceglie.
 */
export function nomeInTesta(id: string, nome: string): string {
  const f = FORME[id];
  return f && nome === id && id === `${f.linea}-${f.via}-${f.fase}` ? carta(f.linea).nome : nome;
}

function htmlNomeInTesta(id: string, nome: string): string {
  const corto = nomeInTesta(id, nome);
  return `<span class="carta-nome"${corto === nome ? "" : ` title="${esc(id)}"`}>${esc(corto)}</span>`;
}

/** Il simbolo di un tipo (piccolo: testa della carta, debolezza, resistenza, palestre). */
export function htmlTipo(t: Tipo, classe = ""): string {
  return `<span class="energia ${classe}" title="Tipo ${nomeTipo(t)}">${svgTipo(t)}</span>`;
}

/**
 * Le forme del segno della via: triangolo (Aggro, la punta), scudo (Control), cerchio (Utility).
 * Tre sagome che si distinguono anche in bianco e nero e anche minuscole, in panchina: il colore
 * aiuta, ma chi non lo distingue legge la sagoma e la lettera dentro.
 */
const SAGOME_VIA: Record<Via, string> = {
  aggro: '<path class="segno-via-sagoma" d="M11 1.6 L21 20.2 H1 Z"/>',
  control: '<path class="segno-via-sagoma" d="M2 2.2 H20 V10 C20 15.4 15.8 18.9 11 20.6 C6.2 18.9 2 15.4 2 10 Z"/>',
  utility: '<circle class="segno-via-sagoma" cx="11" cy="11.2" r="9.6"/>',
};
/** Dove sta la lettera dentro la sagoma: nel triangolo va in basso, dove c'è spazio. */
const LETTERA_Y: Record<Via, number> = { aggro: 17.4, control: 14.6, utility: 15 };

/**
 * Il SEGNO DEL RISVEGLIO, dove una forma ha quello della via: un occhio che si apre, coi tre raggi
 * del primo chiaro sopra la palpebra. Un'idea del gioco e di nessun altro: «Risveglio» vuol dire
 * aprire gli occhi, ed è il contrario del segno del Sonno (le due zeta). Una sagoma che nessuna via
 * usa (triangolo, scudo, cerchio), senza lettera e senza pallini: la risvegliata non ha via e non va
 * oltre. Largo quanto tutto il segno della via, perché non ha i pallini accanto. Il colore è
 * l'ambra dell'alba (`--risveglio` in `gioco.css`), la stessa della cornice della risvegliata; chi
 * non distingue i colori legge la sagoma. Stessa scatola e stesso contorno scuro del segno della
 * via, così sta negli stessi posti: l'angolo della carta, il campo, i fogli. Il nome è nel `title`
 * e nell'`aria-label`, che si possono allungare (`nome`) con l'abilità. Con `nome` vuoto il segno è
 * solo un disegno (`aria-hidden`): serve dove la parola «Risveglio» è già scritta accanto, sennò
 * il lettore di schermo direbbe «Risveglio Risveglio».
 */
export function htmlSegnoRisveglio(classe = "", nome = "Risveglio"): string {
  const voce = nome ? `role="img" aria-label="${esc(nome)}" title="${esc(nome)}"` : `aria-hidden="true"`;
  return `<span class="segno-via segno-via--risveglio ${classe}" ${voce}><svg viewBox="0 0 30 22" aria-hidden="true"><path class="segno-via-sagoma" d="M14.1 .7h1.8l-.4 4h-1z"/><path class="segno-via-sagoma" d="M6.6 1.9l1.6-.9 2.2 3.6-.9.6z"/><path class="segno-via-sagoma" d="M23.4 1.9l-1.6-.9-2.2 3.6.9.6z"/><path class="segno-via-sagoma" d="M2 13Q15 1.6 28 13 15 24.4 2 13z"/><circle class="segno-risveglio-pupilla" cx="15" cy="13" r="4.3"/><circle class="segno-risveglio-luce" cx="16.6" cy="11.5" r="1.35"/></svg></span>`;
}

/**
 * Il RUOLO di una base in due parole (brief del gameplay nuovo, §4.1): quante volte cresce, o il
 * Risveglio («col Risveglio»: «Base · Risveglio» si leggeva come il nome della forma già
 * risvegliata). Lo dicono la carta, la tessera delle forme, l'editor e la scelta del primo mazzo,
 * accanto al costo che il ruolo decide (1, 2 o 3). Le leggendarie un ruolo non ce l'hanno.
 */
export const RUOLO_IN_BREVE: Record<Ruolo, string> = {
  "due-evoluzioni": "2 evoluzioni",
  "una-evoluzione": "1 evoluzione",
  "solo-base": "col Risveglio",
};

/**
 * Il SEGNO DELLA VIA di una forma: la sagoma della via con l'iniziale dentro e, accanto, un pallino
 * per fase (uno per la fase 1, due per la fase 2). Sta al posto del costo sulla carta provvisoria,
 * sull'angolo della carta immagine e sulle creature in campo. Il nome intero («Aggro, fase 1») è
 * nel `title` e nell'`aria-label`: lo leggono il puntatore e chi usa un lettore di schermo.
 */
export function htmlSegnoVia(via: Via, fase: number, classe = ""): string {
  const nome = `${NOMI_VIA[via]}, fase ${fase}`;
  const pallini = fase === 2 ? [6.4, 15.8] : [11.2];
  return `<span class="segno-via segno-via--${via} ${classe}" role="img" aria-label="${nome}" title="${nome}"><svg viewBox="0 0 30 22" aria-hidden="true">${SAGOME_VIA[via]}<text x="11" y="${LETTERA_Y[via]}" text-anchor="middle">${NOMI_VIA[via][0]}</text>${pallini.map((y) => `<circle class="segno-via-fase" cx="26.4" cy="${y}" r="2.7"/>`).join("")}</svg></span>`;
}

/**
 * Cosa fa ogni via, in poche parole (brief delle vie, l'obiettivo). Le stesse parole nel foglio
 * «Evolvi» del duello e nelle forme dell'album: chi le ha lette in un posto le ritrova nell'altro.
 */
export const COSA_FA_LA_VIA: Record<Via, string> = {
  aggro: "fa tanti danni e regge poco",
  control: "regge tanto e rallenta",
  utility: "sposta, pesca e disturba",
};

/** «<b>Aggro</b> fa tanti danni e regge poco, <b>Control</b> …, <b>Utility</b> ….» */
export function htmlCosaFannoLeVie(): string {
  return `${VIE_IN_ORDINE.map((v) => `<b>${NOMI_VIA[v]}</b> ${COSA_FA_LA_VIA[v]}`).join(", ")}.`;
}

/**
 * Una creatura come TESSERA: la carta piccola e accanto, in caratteri che si leggono, il nome (col
 * segno della via, se è una forma), via e fase (o «Base», «Leggendaria») coi PV, l'attacco coi suoi
 * danni (è gratis: niente mana), l'effetto. In fondo `piede` (HTML): il foglio «Evolvi» del duello
 * ci mette il prezzo o il perché adesso no, le forme dell'album quanto costa arrivarci. La carta è
 * piccola apposta: i numeri li dice il testo, e sul telefono ce ne stanno di più senza scorrere.
 *
 * Le misure di base stanno in `gioco.css` (`.tessera-forma`), perché la usano due schermate; il
 * duello e l'album le ritoccano solo per stare nel loro spazio. Per `aspetto` vedi `QualeAspetto`.
 */
export function htmlTesseraForma(id: string, piede: string, aspetto?: QualeAspetto): string {
  const x = forma(id);
  const a = x.attacco;
  const effetto = testoAttacco(a);
  const genere = x.via ? `${NOMI_VIA[x.via]} · fase ${x.fase}` : `${x.abilita ? "Risveglio" : x.leggendaria ? "Leggendaria" : "Base"} · ${nomeTipo(x.tipo)}`;
  // Una base dice anche il suo ruolo: è quello che il resto della finestra (o del foglio) mostra.
  const ruolo = !x.via && !x.abilita && x.ruolo ? ` · ${RUOLO_IN_BREVE[x.ruolo]}` : "";
  // Lo stesso nome della carta piccola accanto (`nomeInTesta`): il segno della via c'è anche qui.
  const nome = nomeInTesta(id, x.nome);
  return `<span class="tessera-forma${x.abilita ? " tessera-forma--risveglio" : ""}"><span class="tessera-forma-carta">${htmlCarta(id, { aspetto, piccola: true })}</span><span class="tessera-forma-info">
      <span class="tessera-forma-nome">${x.via ? htmlSegnoVia(x.via, x.fase) : x.abilita ? htmlSegnoRisveglio() : ""}<b${nome === x.nome ? "" : ` title="${esc(id)}"`}>${esc(nome)}</b></span>
      <span class="tessera-forma-via">${genere}${ruolo} · <b>PV&nbsp;${x.pv}</b></span>
      <span class="tessera-forma-att"><span class="tessera-forma-att-nome">${esc(a.nome)}</span><b>${scrittaDanno(a)}</b></span>
      ${effetto ? `<span class="tessera-forma-effetto">${esc(effetto)}</span>` : ""}
      ${x.abilita ? `<span class="tessera-forma-abilita"><b>${esc(nomeAbilita(x.abilita))}</b> ${esc(testoAbilita(x.abilita))}</span>` : ""}
      ${piede}
    </span></span>`;
}

/** Un costo in mana: una gemma col numero. Lo zero è grigio, perché «gratis» si legga a colpo d'occhio. */
export function htmlMana(n: number, classe = ""): string {
  return `<span class="mana ${n ? "" : "zero"} ${classe}" title="${n} mana">${n}</span>`;
}

export interface OpzioniCarta {
  /** Per griglie e mani lunghe: la provvisoria mostra solo testa e tipo. */
  piccola?: boolean;
  /**
   * Per le griglie lunghe (l'album): l'immagine si scarica quando sta per vedersi. Mai nel duello,
   * dove le carte devono essere già pronte (vedi `precaricaCarte`).
   */
  pigra?: boolean;
  /** Mostra l'etichetta «nuova!». */
  nuova?: boolean;
  /** Carta mai vista: sagoma scura senza testo (album). */
  ignota?: boolean;
  /** Vedi `QualeAspetto`: di norma non si passa, e la carta si veste come l'hai scelta tu. */
  aspetto?: QualeAspetto;
  /**
   * Quanto costa la ritirata adesso, se non è quella stampata (`COSTO_RITIRATA`): lo passa solo il
   * duello, con la Burrasca (0). Fuori dal duello (album, collezione, editor) non si passa, e la
   * carta dice il costo normale. Sulla provvisoria cambia il numero; sulla carta col disegno, che
   * il numero ce l'ha dipinto, compare un contrassegno sul bordo, come «nuova!».
   */
  ritirata?: number;
  /**
   * I segni della Scalata: le stelle del veterano e il potenziamento (`segniCarta` in
   * `scalata-calcoli.ts`). Li passano solo le schermate della Scalata e il suo duello; senza, la
   * carta è quella di sempre.
   */
  segni?: SegniCarta;
  classe?: string;
}

/** Le stelle (da 0 a 3) e il potenziamento di una carta nella run della Scalata. */
export interface SegniCarta {
  stelle: number;
  potenziata: boolean;
}

const STELLA =
  '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .6 7.6 4.2l3.9.4-2.9 2.6.8 3.9L6 9.1 2.6 11.1l.8-3.9L.5 4.6l3.9-.4Z"/></svg>';

/**
 * Il segno della Scalata: una stella d'oro per ogni stella del veterano e un «+» se la carta è
 * potenziata, su una pillola scura che si legge sopra qualunque disegno. `classe` dice dove sta:
 * sulla carta a cavallo del bordo in alto, al centro (gli angoli sono di «nuova!» e della via), sulla
 * creatura in campo nell'angolo libero del disegno. Vuoto se non c'è niente da segnare.
 */
export function htmlSegniScalata(s: SegniCarta | undefined, classe = "carta-scalata"): string {
  if (!s || (!s.stelle && !s.potenziata)) return "";
  const parole = [s.potenziata ? "potenziata" : "", s.stelle ? `veterana, ${s.stelle} ${s.stelle === 1 ? "stella" : "stelle"}` : ""].filter(Boolean).join(", ");
  return `<span class="segni-scalata ${classe}" role="img" aria-label="${parole}" title="${parole}">${STELLA.repeat(s.stelle)}${s.potenziata ? "<b>+</b>" : ""}</span>`;
}

/**
 * La riga sotto la testa di una creatura. Una base dice il suo ruolo (brief del gameplay nuovo,
 * §4.1): è lui che decide il costo nell'angolo, e quante forme si vedranno toccandola.
 */
function sottotitoloCreatura(cr: Creatura, f: Creatura | undefined): string {
  return !f
    ? `${cr.leggendaria ? "Leggendaria" : "Base"} · ${nomeTipo(cr.tipo)}${cr.ruolo ? ` · ${RUOLO_IN_BREVE[cr.ruolo]}` : ""}`
    : f.via
      ? `${NOMI_VIA[f.via]} · fase ${f.fase} · da ${esc(carta(f.linea).nome)}`
      : `Risveglio · da ${esc(carta(f.linea).nome)}`;
}

/**
 * L'attacco di una creatura e, per la risvegliata, la sua abilità: le voci (`<li>`) della lista
 * `carta-attacchi`. Le scrivono la provvisoria e le regole accanto alla carta (`htmlRegole`), con
 * lo stesso markup: cambia solo la misura, che `gioco.css` dà a `.regole`.
 *
 * L'abilità della risvegliata sta sotto l'attacco, nella stessa lista: non è un secondo colpo.
 * Al posto dei danni ha il segno del Risveglio, e una fascia sua (`gioco.css`) perché si legga
 * come una cosa che vale sempre, non come un secondo attacco da scegliere.
 */
function htmlAttacchi(cr: Creatura): string {
  const x = cr.attacco;
  const abilita = cr.abilita
    ? `<li class="attacco attacco--abilita">
          <div class="attacco-riga"><span class="attacco-nome">${esc(nomeAbilita(cr.abilita))}</span>${htmlSegnoRisveglio("attacco-segno", `Abilità: ${nomeAbilita(cr.abilita)}`)}</div>
          <p class="attacco-testo">${esc(testoAbilita(cr.abilita))}</p>
        </li>`
    : "";
  return `<li class="attacco">
          <div class="attacco-riga"><span class="attacco-nome">${esc(x.nome)}</span><span class="attacco-danno">${scrittaDanno(x)}</span></div>
          ${x.effetto ? `<p class="attacco-testo">${testoAttacco(x)}</p>` : ""}
        </li>${abilita}`;
}

/** Debolezza, resistenza e ritirata (`ritirata`: vedi `OpzioniCarta.ritirata`). */
function htmlPiede(cr: Creatura, ritirata: number | undefined): string {
  return `<footer class="carta-piede">
        <span><small>debolezza</small>${htmlTipo(cr.debolezza)}<b>×2</b></span>
        <span><small>resistenza</small>${cr.resistenza ? `${htmlTipo(cr.resistenza)}<b>−${SCONTO_RESISTENZA}</b>` : "<span>—</span>"}</span>
        <span><small>ritirata</small>${htmlMana(ritirata ?? COSTO_RITIRATA)}</span>
      </footer>`;
}

/** Quello che fa un aiuto: potenziato, se nella Scalata lo è (testo semplice, da proteggere). */
function testoAiuto(c: CartaAiuto, segni: SegniCarta | undefined): string {
  return segni?.potenziata ? testoPotenziamento(c.id) : c.testo;
}

const NOMI_RARITA: Record<string, string> = { comune: "comune", noncomune: "non comune", rara: "rara" };

/** Le opzioni di `htmlRegole`. */
export interface OpzioniRegole {
  /** I segni della Scalata: un aiuto potenziato dice il testo del potenziamento. */
  segni?: SegniCarta;
  /** La ritirata di adesso, se non è quella stampata (vedi `OpzioniCarta.ritirata`). */
  ritirata?: number;
  /** Con `false` niente testa (costo, nome, PV, tipo) e niente sottotitolo. */
  testa?: boolean;
  /** Con `false` niente piede (debolezza, resistenza, ritirata). */
  piede?: boolean;
  classe?: string;
}

/**
 * LE REGOLE di una carta fuori dalla carta: quello che la provvisoria scrive su di sé e la carta
 * col disegno no, perché il disegno è la carta intera, senza testo del gioco. Si mette ACCANTO
 * alla carta disegnata (`cartaDisegnata`): la carta in grande (`cartaGrande`), l'anteprima sotto
 * il mouse (`anteprima.ts`), i dettagli e il menu della mano nel duello. Così di una carta col
 * disegno si sa cosa fa anche senza averla in mano, e anche se è dell'avversario.
 *
 * Una creatura dice costo, nome, PV, tipo, ruolo o via, l'attacco con l'effetto, l'abilità se è
 * risvegliata, debolezza, resistenza e ritirata; un aiuto costo, nome, rarità e quello che fa. I
 * pezzi sono quelli della provvisoria (`htmlAttacchi`, `htmlPiede`, `testoAiuto`): una regola
 * scritta due volte in due posti finisce per dire due cose diverse.
 *
 * `testa: false, piede: false` lascia solo il cuore (attacco e abilità, o il testo dell'aiuto): il
 * dettaglio di una creatura in campo ha già i PV veri, debolezza e resistenza nel suo riquadro, e
 * i PV stampati accanto a quelli rimasti si leggerebbero come un errore.
 */
export function htmlRegole(id: string, o: OpzioniRegole = {}): string {
  const { nome, cr, c } = daDisegnare(id);
  const f = nonCarta(id);
  const corto = nomeInTesta(id, nome);
  const titolo = `<h3 class="regole-nome"${corto === nome ? "" : ` title="${esc(id)}"`}>${esc(corto)}</h3>`;
  const angolo = !f ? htmlMana(c!.costo, "regole-costo") : f.via ? htmlSegnoVia(f.via, f.fase) : htmlSegnoRisveglio();
  const testa =
    o.testa === false
      ? ""
      : cr
        ? `<header class="regole-testa">${angolo}${titolo}<span class="regole-pv"><small>PV</small>${cr.pv}</span>${htmlTipo(cr.tipo)}</header>
          <p class="regole-sotto">${sottotitoloCreatura(cr, f)}</p>`
        : `<header class="regole-testa">${angolo}${titolo}<span class="regole-rarita rarita-${c!.rarita}">${RARITA[c!.rarita]} ${NOMI_RARITA[c!.rarita] ?? c!.rarita}</span></header>
          <p class="regole-sotto">Aiuto${o.segni?.potenziata ? " · potenziato" : ""}</p>`;
  const cuore = cr ? `<ul class="carta-attacchi">${htmlAttacchi(cr)}</ul>` : `<p class="carta-testo">${esc(testoAiuto(c as CartaAiuto, o.segni))}</p>`;
  const piede = cr && o.piede !== false ? htmlPiede(cr, o.ritirata) : "";
  return `<section class="regole ${o.classe ?? ""}" style="--tipo:${coloreCarta(id)}" aria-label="Cosa fa ${esc(corto)}">${testa}${cuore}${piede}</section>`;
}

/**
 * La carta si vede col disegno (non la provvisoria): è lì che le regole vanno accanto. Con
 * `aspetto` come in `htmlCarta`, perché una cromatica può avere un file suo anche senza quello
 * normale.
 */
export function cartaDisegnata(id: string, aspetto?: QualeAspetto): boolean {
  return !!immagineCarta(id, risolvi(id, aspetto));
}

/** Una carta intera, come HTML. */
export function htmlCarta(id: string, o: OpzioniCarta = {}): string {
  const { nome, cr, c } = daDisegnare(id);
  const f = nonCarta(id);
  const tipo = cr ? cr.tipo : "aiuto";
  const a = o.ignota ? null : risolvi(id, o.aspetto);
  const im = o.ignota ? null : immagineCarta(id, a);
  // I livelli del 3D (`strati-vista.ts`): qui solo il segno, le immagini entrano alla prima inclinazione.
  const fileStrati = im ? fileAsset(assetCarta(id, a)!) : null;
  const strati = stratiDi(fileStrati);
  const classi = [
    "carta",
    `carta--${cr ? "creatura" : "aiuto"}`,
    f ? (f.via ? `carta--forma via-${f.via}` : "carta--forma carta--risvegliata") : "",
    `tipo-${tipo}`,
    // Una carta mai vista non deve tradire la rarità. Le forme una rarità non ce l'hanno.
    o.ignota || !c ? "" : `rarita-${c.rarita}`,
    o.piccola ? "carta--piccola" : "",
    o.ignota ? "carta--ignota" : im ? "carta--immagine" : "carta--provvisoria",
    a ? "cromatica" : "",
    strati ? "carta--strati" : "",
    o.classe ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  // I contrassegni del gioco stanno sugli angoli, a cavallo del bordo: fuori dal margine di sicurezza.
  // Quelli della Scalata vanno con «nuova!» (`nuova` qui sotto): stessa riga, stesso giro.
  const nuova = (o.nuova ? `<span class="carta-nuova">nuova!</span>` : "") + htmlSegniScalata(o.segni);
  const segno = a ? `<span class="carta-aspetto" title="${esc(nomeAspetto(a))}">✦<span> ${esc(nomeAspetto(a))}</span></span>` : "";
  const colore = coloreCarta(id);
  // `data-potenziata`: l'anteprima sotto il mouse (`anteprima.ts`) rifà le regole dalla carta, e
  // di un aiuto potenziato deve dire il testo del potenziamento.
  const attr = `class="${classi}" data-carta="${id}"${strati ? ` data-strati="${esc(fileStrati!)}"` : ""}${a ? ` data-aspetto="${esc(nomeAspetto(a))}"` : ""}${o.segni?.potenziata ? ' data-potenziata="1"' : ""} style="--tipo:${colore}"`;

  if (o.ignota) {
    return `<article ${attr}><div class="carta-dentro"><span class="carta-ignota-segno">?</span></div></article>`;
  }
  if (im) {
    const via = !f
      ? ""
      : f.via
        ? `<span class="carta-segno-via">${htmlSegnoVia(f.via, f.fase)}<span> ${NOMI_VIA[f.via]} ${f.fase}</span></span>`
        : `<span class="carta-segno-via">${htmlSegnoRisveglio("", "")}<span> Risveglio</span></span>`;
    // Sulle carte piccole (la mano) no: là il disegno è un francobollo, e il costo vero lo dice il
    // menu della ritirata.
    const ritirata =
      cr && !o.piccola && o.ritirata !== undefined && o.ritirata !== COSTO_RITIRATA
        ? `<span class="carta-ritirata" title="Ritirata adesso: ${o.ritirata} mana">ritirata ${htmlMana(o.ritirata)}</span>`
        : "";
    const disegno = img(im, nome, "carta-img", "", o.pigra);
    // La cromatica: il disegno sta in una FINESTRA dentro il bordo arcobaleno, col velo olografico
    // sopra (`gioco.css`). La finestra serve al 3D: inclinando la carta il disegno scorre un poco
    // dietro il bordo, come se stesse più in fondo. Non basta `overflow` sulla carta: taglierebbe
    // i contrassegni, che stanno a cavallo del bordo.
    // Con i livelli del 3D il disegno sta in un FONDO che lo ritaglia: inclinando arretra e scorre,
    // e senza il ritaglio uscirebbe dagli angoli della carta. La cromatica ha già la sua finestra.
    const vista = a
      ? `<span class="carta-finestra">${disegno}<span class="carta-olo" aria-hidden="true"></span></span>`
      : strati
        ? `<span class="carta-fondo">${disegno}</span>`
        : disegno;
    return `<article ${attr}>${vista}${via}${segno}${nuova}${ritirata}</article>`;
  }

  // La carta provvisoria: la carta vuota coi numeri. Una forma al posto del costo ha il segno della
  // via, la risvegliata il suo (una forma non si evoca: un costo lì sarebbe falso).
  const angolo = !f ? htmlMana(c!.costo, "carta-costo") : f.via ? htmlSegnoVia(f.via, f.fase, "carta-via") : htmlSegnoRisveglio("carta-via");
  const testa = cr
    ? `<header class="carta-testa">${angolo}${htmlNomeInTesta(id, nome)}<span class="carta-pv"><small>PV</small>${cr.pv}</span>${htmlTipo(cr.tipo, "carta-tipo")}</header>`
    : `<header class="carta-testa">${angolo}${htmlNomeInTesta(id, nome)}</header>`;
  // Nella provvisoria la zona del disegno è vuota (col simbolo del tipo): un'immagine, se ci fosse,
  // sarebbe la carta intera. La risvegliata senza disegno suo è l'eccezione: lì va il ritaglio del
  // disegno della base, con l'aspetto della carta (`immagineArte`).
  const zona = `<div class="carta-arte">${htmlArte(id, f && !f.via ? o.aspetto : null)}</div>`;
  if (o.piccola) {
    return `<article ${attr}><div class="carta-dentro">${testa}${zona}</div>${segno}${nuova}</article>`;
  }

  const corpo = cr
    ? `<p class="carta-sotto">${sottotitoloCreatura(cr, f)}</p>
      <ul class="carta-attacchi">${htmlAttacchi(cr)}</ul>
      ${htmlPiede(cr, o.ritirata)}`
    : `<p class="carta-sotto">Aiuto</p><p class="carta-testo">${esc(testoAiuto(c as CartaAiuto, o.segni))}</p>`;
  const rarita = c ? `<span class="carta-rarita" title="${c.rarita}">${RARITA[c.rarita]}</span>` : "";
  return `<article ${attr}><div class="carta-dentro">${testa}${zona}${corpo}${rarita}</div>${segno}${nuova}</article>`;
}

/**
 * Quale dorso disegnare (dal 12/12/2026, i dorsi da sbloccare):
 * - 0, il default: le TUE carte, col dorso che hai scelto (`dorsoInUso`);
 * - 1: quelle dell'avversario, sempre col dorso di serie. Sul tavolo si vedono così due mazzi
 *   diversi, come fra due giocatori con le loro bustine, e il dorso che hai sudato è solo tuo;
 * - un id di `dorsi.ts`: quel dorso preciso (lo schermo dei dorsi, l'Archivio degli asset).
 */
export type QualeDorso = 0 | 1 | string;

/** L'id del dorso che `quale` vuol dire in questo momento. Senza partita, quello di serie. */
export function dorsoDi(quale: QualeDorso = 0): string {
  if (typeof quale === "string") return quale;
  return quale === 0 && haPartita() ? dorsoInUso(partita()) : DORSO_DI_SERIE;
}

/**
 * Il retro di una carta (mazzo, premi, mano avversaria, buste). Se l'immagine del dorso scelto
 * manca si ripiega su quella di serie, e se manca anche quella sulla stella disegnata: una carta
 * coperta deve sempre avere un retro.
 */
export function htmlDorso(classe = "", quale: QualeDorso = 0): string {
  const id = dorsoDi(quale);
  const url = urlAsset(idAssetDorso(id)) ?? urlAsset(idAssetDorso(DORSO_DI_SERIE));
  return `<div class="carta-dorso ${classe}" data-dorso="${esc(id)}">${url ? img(url, `Retro della carta: ${datiDorso(id).nome}`) : '<span class="dorso-stella">✦</span>'}</div>`;
}

/**
 * Un dorso ancora da scoprire: una carta coperta, notte e retino, col punto di domanda a pixel al
 * centro. Il disegno vero non entra nemmeno nella pagina, così non si sbircia con «Apri immagine»:
 * dal 12/12/2026 i dorsi chiusi non si vedono (Giulio), né nei Dorsi né nel premio degli Obiettivi.
 */
export function htmlDorsoCoperto(classe = ""): string {
  return `<div class="carta-dorso dorso-coperto ${classe}">${htmlIconaMenu("sorpresa", "dorso-coperto-segno")}</div>`;
}

/**
 * Una busta chiusa. Senza un'immagine sua è la bustina a pixel di `gioco.css`: il disegno (carta
 * metallizzata, saldature, emblema della serie) è il fondo del riquadro, e qui dentro ci sono solo
 * il nome, che resta testo sopra la fascia del disegno, e il velo del luccichio.
 */
export function htmlBusta(serie: SerieBusta, classe = ""): string {
  const url = urlAsset(`interfaccia/busta-${serie}`);
  const b = BUSTE[serie];
  return `<div class="busta busta-${serie} ${classe}">${url ? img(url, b.nome) : `<span class="busta-titolo">${esc(b.nome.replace("Busta ", ""))}</span><span class="busta-lucido" aria-hidden="true"></span>`}</div>`;
}

export function htmlSigillo(t: Tipo, classe = ""): string {
  const url = urlAsset(`interfaccia/sigillo-${t}`);
  return `<span class="sigillo ${classe}" title="Sigillo ${nomeTipo(t)}">${url ? img(url, `Sigillo ${nomeTipo(t)}`) : svgSigillo(t)}</span>`;
}

/**
 * Un sigillo d'argento, quelli della Seconda traversata (fase 7, 10/12/2026). Sempre disegnato: le
 * immagini dei sigilli d'oro non valgono qui, e quelle d'argento non ci sono ancora.
 */
export function htmlSigilloArgento(t: Tipo, classe = ""): string {
  return `<span class="sigillo sigillo--argento ${classe}" title="Sigillo d'argento ${nomeTipo(t)}">${svgSigillo(t, "argento")}</span>`;
}

/**
 * Il logo del gioco: l'immagine se c'è, altrimenti il titolo scritto di Mamono (kanji, nome e
 * motto, come nel file di design). Il nome per chi legge con la voce sta in `aria-label`: i
 * kanji letti da soli non direbbero niente.
 */
export function htmlLogo(): string {
  const url = urlAsset("interfaccia/titolo");
  return url
    ? `<h1 class="logo">${img(url, "Mamono")}</h1>`
    : `<h1 class="logo logo-mamono" aria-label="Mamono, spiriti delle maree"><span class="logo-kanji" lang="ja">魔物</span><span class="logo-nome">MAMONO</span><span class="logo-motto">spiriti delle maree</span></h1>`;
}

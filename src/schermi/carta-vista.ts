import { aspettoMostrato } from "../avventura/partita.ts";
import { eBase, haAspetti, idAssetAspetto, nomeAspetto, type Aspetto } from "../carte/aspetti.ts";
import { BUSTE, type SerieBusta } from "../carte/buste.ts";
import { carta, costoEvoluzione, nomeTipo, scrittaDanno, testoAttacco } from "../carte/carte.ts";
import { COSTO_RITIRATA } from "../duello/regole.ts";
import { stileRitaglio } from "../grafica/carta-vuota.ts";
import { coloreDi, svgSigillo, svgTipo } from "../grafica/icone.ts";
import type { Tipo } from "../motore/tipi.ts";
import { urlAsset } from "../asset/risorse.ts";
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

function risolvi(id: string, quale: QualeAspetto): Aspetto | null {
  if (quale === null || !haAspetti(id)) return null;
  const a = quale ?? (haPartita() ? aspettoMostrato(partita(), id) : null);
  return a && !eBase(a) ? a : null;
}

/**
 * L'immagine di una carta, se c'è. Per la cromatica prima il suo file; se manca, quella normale
 * da RICOLORARE (filtro in `gioco.css`, più il riflesso che la cromatica ha comunque).
 */
function immagineCarta(id: string, a: Aspetto | null): { url: string; ricolorata: boolean } | null {
  if (a) {
    const propria = urlAsset(idAssetAspetto(a));
    if (propria) return { url: propria, ricolorata: false };
  }
  const normale = urlAsset(`carte/${id}`);
  return normale ? { url: normale, ricolorata: !!a } : null;
}

/**
 * Il file con cui si vedrà una carta (con `aspetto` come in `htmlCarta`), o null se si gioca con
 * la provvisoria. Serve a precaricare le carte di un duello: è lo stesso file della mano e del
 * campo, che ne mostra un ritaglio.
 */
export function urlCarta(id: string, aspetto?: QualeAspetto): string | null {
  return immagineCarta(id, risolvi(id, aspetto))?.url ?? null;
}

/**
 * L'illustrazione di una carta, senza il resto: sul campo del duello, nelle miniature dei mazzi e
 * dei menu. Con l'immagine è il RITAGLIO della zona dell'illustrazione (`grafica/carta-vuota.ts`);
 * senza, un riquadro vuoto col simbolo del tipo (gli aiuti nemmeno quello). Per `aspetto` vedi
 * `QualeAspetto`.
 */
export function htmlArte(id: string, aspetto?: QualeAspetto): string {
  const c = carta(id);
  const a = risolvi(id, aspetto);
  const im = immagineCarta(id, a);
  if (im) return `<span class="arte-ritaglio">${img(im.url, c.nome, im.ricolorata ? "ricolorata" : "", stileRitaglio())}</span>`;
  return `<span class="arte-vuota">${c.genere === "creatura" ? svgTipo(c.tipo) : ""}</span>`;
}

/** Il simbolo di un tipo (piccolo: testa della carta, debolezza, resistenza, palestre). */
export function htmlTipo(t: Tipo, classe = ""): string {
  return `<span class="energia ${classe}" title="Tipo ${nomeTipo(t)}">${svgTipo(t)}</span>`;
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
  classe?: string;
}

/** Una carta intera, come HTML. */
export function htmlCarta(id: string, o: OpzioniCarta = {}): string {
  const c = carta(id);
  const tipo = c.genere === "aiuto" ? "aiuto" : c.tipo;
  const a = o.ignota ? null : risolvi(id, o.aspetto);
  const im = o.ignota ? null : immagineCarta(id, a);
  const classi = [
    "carta",
    `carta--${c.genere}`,
    `tipo-${tipo}`,
    // Una carta mai vista non deve tradire la rarità.
    o.ignota ? "" : `rarita-${c.rarita}`,
    o.piccola ? "carta--piccola" : "",
    o.ignota ? "carta--ignota" : im ? "carta--immagine" : "carta--provvisoria",
    a ? "cromatica" : "",
    o.classe ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  // I contrassegni del gioco stanno sugli angoli, a cavallo del bordo: fuori dal margine di sicurezza.
  const nuova = o.nuova ? `<span class="carta-nuova">nuova!</span>` : "";
  const segno = a ? `<span class="carta-aspetto" title="${esc(nomeAspetto(a))}">✦<span> ${esc(nomeAspetto(a))}</span></span>` : "";
  const colore = c.genere === "aiuto" ? "#c9b48a" : coloreDi(c.tipo);
  const attr = `class="${classi}" data-carta="${id}"${a ? ` data-aspetto="${esc(nomeAspetto(a))}"` : ""} style="--tipo:${colore}"`;

  if (o.ignota) {
    return `<article ${attr}><div class="carta-dentro"><span class="carta-ignota-segno">?</span></div></article>`;
  }
  if (im) {
    return `<article ${attr}>${img(im.url, c.nome, `carta-img${im.ricolorata ? " ricolorata" : ""}`, "", o.pigra)}${segno}${nuova}</article>`;
  }

  // La carta provvisoria: la carta vuota coi numeri.
  const testa =
    c.genere === "creatura"
      ? `<header class="carta-testa">${htmlMana(c.costo, "carta-costo")}<span class="carta-nome">${esc(c.nome)}</span><span class="carta-pv"><small>PV</small>${c.pv}</span>${htmlTipo(c.tipo, "carta-tipo")}</header>`
      : `<header class="carta-testa">${htmlMana(c.costo, "carta-costo")}<span class="carta-nome">${esc(c.nome)}</span></header>`;
  const zona = `<div class="carta-arte">${htmlArte(id, null)}</div>`;
  if (o.piccola) {
    return `<article ${attr}><div class="carta-dentro">${testa}${zona}</div>${segno}${nuova}</article>`;
  }

  let corpo = "";
  if (c.genere === "creatura") {
    const sottotitolo =
      c.stadio === "base"
        ? `${c.leggendaria ? "Leggendaria" : "Base"} · ${nomeTipo(c.tipo)}`
        : `Su ${esc(carta(c.evolveDa!).nome)} costa ${costoEvoluzione(id)}`;
    const attacchi = c.attacchi
      .map(
        (x) => `<li class="attacco">
          <div class="attacco-riga">${htmlMana(x.costo, "costo")}<span class="attacco-nome">${esc(x.nome)}</span><span class="attacco-danno">${scrittaDanno(x)}</span></div>
          ${x.effetti.length ? `<p class="attacco-testo">${testoAttacco(x)}</p>` : ""}
        </li>`,
      )
      .join("");
    corpo = `<p class="carta-sotto">${sottotitolo}</p>
      <ul class="carta-attacchi">${attacchi}</ul>
      <footer class="carta-piede">
        <span><small>debolezza</small>${htmlTipo(c.debolezza)}<b>×2</b></span>
        <span><small>resistenza</small>${c.resistenza ? `${htmlTipo(c.resistenza)}<b>−20</b>` : "<span>—</span>"}</span>
        <span><small>ritirata</small>${htmlMana(COSTO_RITIRATA)}</span>
      </footer>`;
  } else {
    corpo = `<p class="carta-sotto">Aiuto</p><p class="carta-testo">${esc(c.testo)}</p>`;
  }
  return `<article ${attr}><div class="carta-dentro">${testa}${zona}${corpo}<span class="carta-rarita" title="${c.rarita}">${RARITA[c.rarita]}</span></div>${segno}${nuova}</article>`;
}

/** Il retro di una carta (mazzo, mano avversaria). */
export function htmlDorso(classe = ""): string {
  const url = urlAsset("interfaccia/dorso");
  return `<div class="carta-dorso ${classe}">${url ? img(url, "Retro della carta") : '<span class="dorso-stella">✦</span>'}</div>`;
}

/** Una busta chiusa. */
export function htmlBusta(serie: SerieBusta, classe = ""): string {
  const url = urlAsset(`interfaccia/busta-${serie}`);
  const b = BUSTE[serie];
  return `<div class="busta busta-${serie} ${classe}">${url ? img(url, b.nome) : `<span class="busta-titolo">${esc(b.nome.replace("Busta ", ""))}</span><span class="busta-stella">✦</span>`}</div>`;
}

export function htmlSigillo(t: Tipo, classe = ""): string {
  const url = urlAsset(`interfaccia/sigillo-${t}`);
  return `<span class="sigillo ${classe}" title="Sigillo ${nomeTipo(t)}">${url ? img(url, `Sigillo ${nomeTipo(t)}`) : svgSigillo(t)}</span>`;
}

/** Il logo del gioco: l'immagine se c'è, altrimenti il titolo scritto. */
export function htmlLogo(): string {
  const url = urlAsset("interfaccia/titolo");
  return url
    ? `<h1 class="logo">${img(url, "Creature")}</h1>`
    : `<h1 class="logo logo-testo"><span>CREATURE</span><small>il gioco di carte dell'arcipelago</small></h1>`;
}

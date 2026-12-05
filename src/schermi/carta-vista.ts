import { aspettoMostrato } from "../avventura/partita.ts";
import { eBase, haAspetti, idAssetAspetto, nomeAspetto, temi, type Aspetto } from "../carte/aspetti.ts";
import { BUSTE, type SerieBusta } from "../carte/buste.ts";
import { carta, nomeTipo, scrittaDanno, testoAttacco } from "../carte/carte.ts";
import type { Carta, Requisito } from "../carte/modello.ts";
import { creatura } from "../dati/creature.ts";
import { coloreDi, svgAiuto, svgArteEnergia, svgEnergia, svgSigillo } from "../grafica/icone.ts";
import type { Tipo } from "../motore/tipi.ts";
import { ritratto } from "../ui/ritratto.ts";
import { urlAsset } from "../asset/risorse.ts";
import { esc } from "./app.ts";
import { haPartita, partita } from "./stato.ts";

/**
 * Come si DISEGNA una carta, in un posto solo: duello, album, editor dei mazzi e buste usano
 * tutti queste funzioni. Ogni illustrazione passa da `urlAsset`: se in `asset/` c'è il file
 * giusto si vede quello, altrimenti la figura di ripiego (ritratti SVG della Spedizione per le
 * creature, icone di `grafica/icone.ts` per il resto).
 *
 * Le misure stanno nel CSS (`.carta`, in em): per una carta più grande basta `--w` più grande.
 * Bordi e impaginazione si cambiano senza toccare il codice: `asset/cornici/` (immagini) e
 * `asset/carte.css` (regole CSS), vedi `asset/stile-carte.ts`.
 */

const RARITA: Record<string, string> = { comune: "●", noncomune: "◆", rara: "★" };

function img(url: string, alt: string, classe = ""): string {
  return `<img src="${url}" alt="${esc(alt)}" class="${classe}" draggable="false" decoding="async">`;
}

/**
 * Con quale ASPETTO si disegna una creatura:
 * - `undefined` (il caso normale): quello che hai scelto tu nell'album, se ce l'hai;
 * - `null`: quello di base, sempre. Lo passano le carte dell'AVVERSARIO (il tuo Favillo Notturno
 *   non deve vestire anche il suo) e chi mostra la creatura «in generale» (l'Officina);
 * - un aspetto preciso: lo passa la busta, che fa vedere quello appena trovato.
 */
export type QualeAspetto = Aspetto | null | undefined;

/**
 * Sul tavolo del duello: le carte del lato 0 (le tue) col tuo aspetto, quelle dell'avversario
 * sempre di base. Da passare come `aspetto` a `htmlCarta`/`htmlArte`.
 */
export function aspettoDelLato(lato: 0 | 1 | undefined): QualeAspetto {
  return lato === 1 ? null : undefined;
}

/** L'aspetto speciale con cui si vedrà davvero una carta (null = quello di base). */
export function aspettoVisibile(id: string, quale: QualeAspetto = undefined): Aspetto | null {
  return risolvi(id, quale);
}

function risolvi(id: string, quale: QualeAspetto): Aspetto | null {
  if (quale === null || !haAspetti(id)) return null;
  const a = quale ?? (haPartita() ? aspettoMostrato(partita(), id) : null);
  return a && !eBase(a) ? a : null;
}

/**
 * Aggiunge classi (e uno stile) al PRIMO tag di un pezzo di HTML: serve a mettere il filtro del
 * ripiego sull'immagine o sull'SVG del ritratto senza avvolgerli in un altro elemento, che
 * romperebbe le misure scritte nel CSS come `.carta-arte > svg`.
 */
function conClasse(html: string, classe: string, stile = ""): string {
  return html.trimStart().replace(/^<(\w+)([^>]*)>/, (_, tag: string, attr: string) => {
    let a = /\sclass="/.test(attr) ? attr.replace(/\sclass="([^"]*)"/, (_m, c: string) => ` class="${c} ${classe}"`) : `${attr} class="${classe}"`;
    if (stile) a = /\sstyle="/.test(a) ? a.replace(/\sstyle="([^"]*)"/, (_m, v: string) => ` style="${v};${stile}"`) : `${a} style="${stile}"`;
    return `<${tag}${a}>`;
  });
}

/**
 * Un tono di colore per i temi inventati in `asset/aspetti.txt` (Notturno, Cristallo e Antico
 * hanno il loro ripiego nel CSS): diverso per ogni tema e sempre lo stesso per lo stesso tema.
 */
function tono(tema: string): number {
  const i = temi().findIndex((t) => t.id === tema);
  return (Math.max(i, 0) * 67 + 40) % 360;
}

/**
 * L'illustrazione di un aspetto speciale. Prima il file preciso (`aspetti/favillo-notturno-cromatico`),
 * poi, se manca, quello del tema ricolorato, e alla fine l'illustrazione normale con un FILTRO
 * (classi `ripiego-tema` e `ripiego-cromatico`, vedi `gioco.css`): così un aspetto trovato si
 * riconosce subito anche prima che qualcuno ne disegni l'immagine.
 */
function arteAspetto(id: string, nome: string, a: Aspetto): string {
  const esatto = urlAsset(idAssetAspetto(a));
  if (esatto) return img(esatto, nome, "arte-img");
  if (a.tema && a.cromatico) {
    const soloTema = urlAsset(idAssetAspetto({ ...a, cromatico: false }));
    if (soloTema) return img(soloTema, nome, "arte-img arte-aspetto ripiego-cromatico");
  }
  const base = urlAsset(`creature/${id}`);
  const html = base ? img(base, nome, "arte-img") : ritratto(creatura(id));
  const classi = ["arte-aspetto", a.tema ? `ripiego-tema tema-${a.tema}` : "", a.cromatico ? "ripiego-cromatico" : ""].filter(Boolean).join(" ");
  return conClasse(html, classi, a.tema ? `--tono:${tono(a.tema)}deg` : "");
}

/** L'illustrazione di una carta, senza cornice. Per `aspetto` vedi `QualeAspetto`. */
export function htmlArte(id: string, aspetto?: QualeAspetto): string {
  const c = carta(id);
  if (c.genere === "creatura") {
    const a = risolvi(id, aspetto);
    if (a) return arteAspetto(id, c.nome, a);
    const url = urlAsset(`creature/${id}`);
    return url ? img(url, c.nome, "arte-img") : ritratto(creatura(id));
  }
  if (c.genere === "aiuto") {
    const url = urlAsset(`aiuti/${id}`);
    return url ? img(url, c.nome, "arte-img") : svgAiuto(id);
  }
  const url = urlAsset(`energie/${c.tipo}`);
  return url ? img(url, c.nome, "arte-img arte-energia") : svgArteEnergia(c.tipo);
}

/** Il simbolo di un'energia (piccolo: costi, energie attaccate). */
export function htmlEnergia(t: Requisito, classe = ""): string {
  const url = urlAsset(`energie/${t}`);
  const titolo = t === "incolore" ? "Qualsiasi energia" : `Energia ${nomeTipo(t)}`;
  return `<span class="energia ${classe}" title="${titolo}">${url ? img(url, titolo) : svgEnergia(t)}</span>`;
}

export function htmlCosto(costo: Requisito[]): string {
  return `<span class="costo">${costo.map((r) => htmlEnergia(r)).join("")}</span>`;
}

export interface OpzioniCarta {
  /** Solo illustrazione, nome e PV: per griglie e mani lunghe. */
  piccola?: boolean;
  /** Mostra un numero in un angolo (copie possedute). */
  quante?: number;
  /** Mostra l'etichetta «nuova!». */
  nuova?: boolean;
  /** Carta mai vista: sagoma scura senza testo (album). */
  ignota?: boolean;
  /** Vedi `QualeAspetto`: di norma non si passa, e la carta si veste come l'hai scelta tu. */
  aspetto?: QualeAspetto;
  classe?: string;
}

/**
 * La CORNICE disegnata da te, se c'è: la più specifica vince. Cromatica > rara > del tipo (o
 * aiuto, energia) > quella per tutte. Una carta mai vista usa solo quella per tutte, per non
 * tradire la rarità (vale anche per il bordo dorato, vedi sotto).
 */
function cornice(c: Carta, a: Aspetto | null, ignota: boolean): string | null {
  const voci = ignota
    ? ["cornici/carta"]
    : [a?.cromatico ? "cornici/cromatica" : "", c.rarita === "rara" ? "cornici/rara" : "", `cornici/${c.genere === "creatura" ? c.tipo : c.genere}`, "cornici/carta"];
  for (const v of voci) {
    const url = v ? urlAsset(v) : null;
    if (url) return url;
  }
  return null;
}

/** Una carta intera, come HTML. */
export function htmlCarta(id: string, o: OpzioniCarta = {}): string {
  const c = carta(id);
  const tipo = c.genere === "aiuto" ? "aiuto" : c.tipo;
  const a = o.ignota ? null : risolvi(id, o.aspetto);
  const fuori = cornice(c, a, !!o.ignota);
  // Una carta mai vista non deve tradire la rarità con la cornice dorata delle rare.
  const classi = [
    "carta",
    `carta--${c.genere}`,
    `tipo-${tipo}`,
    o.ignota ? "" : `rarita-${c.rarita}`,
    o.piccola ? "carta--piccola" : "",
    o.ignota ? "carta--ignota" : "",
    a ? "con-aspetto" : "",
    a?.tema ? `aspetto-${a.tema}` : "",
    a?.cromatico ? "cromatica" : "",
    fuori ? "con-cornice" : "",
    o.classe ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  const angolo = o.quante !== undefined ? `<span class="carta-quante">×${o.quante}</span>` : "";
  const nuova = o.nuova ? `<span class="carta-nuova">nuova!</span>` : "";
  const colore = c.genere === "aiuto" ? "#c9b48a" : coloreDi(c.tipo);
  const attr = `class="${classi}" data-carta="${id}"${a ? ` data-aspetto="${esc(nomeAspetto(a))}"` : ""} style="--tipo:${colore}${fuori ? `;--cornice:url('${fuori}')` : ""}"`;
  // Il segno dell'aspetto speciale, nell'angolo dell'illustrazione (sulle carte piccole solo ✦).
  const segno = a ? `<span class="carta-aspetto" title="${esc(nomeAspetto(a))}">✦<span> ${esc(nomeAspetto(a))}</span></span>` : "";
  const arte = `<div class="carta-arte">${htmlArte(id, a)}${segno}</div>`;

  if (o.ignota) {
    return `<article ${attr}><div class="carta-dentro"><div class="carta-arte">${htmlArte(id, null)}</div><p class="carta-nome">???</p></div>${angolo}</article>`;
  }

  const testa =
    c.genere === "creatura"
      ? `<header class="carta-testa"><span class="carta-nome">${esc(c.nome)}</span><span class="carta-pv"><small>PV</small>${c.pv}</span>${htmlEnergia(c.tipo, "carta-tipo")}</header>`
      : `<header class="carta-testa"><span class="carta-nome">${esc(c.nome)}</span>${c.genere === "energia" ? htmlEnergia(c.tipo, "carta-tipo") : ""}</header>`;

  if (o.piccola) {
    return `<article ${attr}><div class="carta-dentro">${testa}${arte}</div>${angolo}${nuova}</article>`;
  }

  let corpo = "";
  if (c.genere === "creatura") {
    const sottotitolo =
      c.stadio === "base"
        ? `${c.leggendaria ? "Leggendaria" : "Base"} · ${nomeTipo(c.tipo)}`
        : `Evoluzione di ${esc(carta(c.evolveDa!).nome)}`;
    const attacchi = c.attacchi
      .map(
        (a) => `<li class="attacco">
          <div class="attacco-riga">${htmlCosto(a.costo)}<span class="attacco-nome">${esc(a.nome)}</span><span class="attacco-danno">${scrittaDanno(a)}</span></div>
          ${a.effetti.length ? `<p class="attacco-testo">${testoAttacco(a)}</p>` : ""}
        </li>`,
      )
      .join("");
    const ritirata = c.ritirata ? Array.from({ length: c.ritirata }, () => htmlEnergia("incolore")).join("") : "<span>—</span>";
    corpo = `<p class="carta-sotto">${sottotitolo}</p>
      <ul class="carta-attacchi">${attacchi}</ul>
      <footer class="carta-piede">
        <span><small>debolezza</small>${htmlEnergia(c.debolezza)}<b>×2</b></span>
        <span><small>resistenza</small>${c.resistenza ? `${htmlEnergia(c.resistenza)}<b>−20</b>` : "<span>—</span>"}</span>
        <span><small>ritirata</small>${ritirata}</span>
      </footer>`;
  } else if (c.genere === "aiuto") {
    corpo = `<p class="carta-sotto">Aiuto</p><p class="carta-testo">${esc(c.testo)}</p>`;
  } else {
    corpo = `<p class="carta-sotto">Energia di base</p><p class="carta-testo">Si attacca a una creatura (una a turno) e paga gli attacchi e la ritirata.</p>`;
  }
  const descrizione = c.genere === "creatura" ? `<p class="carta-descrizione">${esc(c.descrizione)}</p>` : "";
  return `<article ${attr}><div class="carta-dentro">${testa}${arte}${corpo}${descrizione}<span class="carta-rarita" title="${c.rarita}">${RARITA[c.rarita]}</span></div>${angolo}${nuova}</article>`;
}

/** Il retro di una carta (mazzo, premi, mano avversaria). */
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

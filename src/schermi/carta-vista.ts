import { BUSTE, type SerieBusta } from "../carte/buste.ts";
import { carta, nomeTipo, scrittaDanno, testoAttacco } from "../carte/carte.ts";
import type { Requisito } from "../carte/modello.ts";
import { creatura } from "../dati/creature.ts";
import { coloreDi, svgAiuto, svgArteEnergia, svgEnergia, svgSigillo } from "../grafica/icone.ts";
import type { Tipo } from "../motore/tipi.ts";
import { ritratto } from "../ui/ritratto.ts";
import { urlAsset } from "../asset/risorse.ts";
import { esc } from "./app.ts";

/**
 * Come si DISEGNA una carta, in un posto solo: duello, album, editor dei mazzi e buste usano
 * tutti queste funzioni. Ogni illustrazione passa da `urlAsset`: se in `asset/` c'è il file
 * giusto si vede quello, altrimenti la figura di ripiego (ritratti SVG della Spedizione per le
 * creature, icone di `grafica/icone.ts` per il resto).
 *
 * Le misure stanno nel CSS (`.carta`, in em): per una carta più grande basta `--w` più grande.
 */

const RARITA: Record<string, string> = { comune: "●", noncomune: "◆", rara: "★" };

function img(url: string, alt: string, classe = ""): string {
  return `<img src="${url}" alt="${esc(alt)}" class="${classe}" draggable="false" decoding="async">`;
}

/** L'illustrazione di una carta, senza cornice. */
export function htmlArte(id: string): string {
  const c = carta(id);
  if (c.genere === "creatura") {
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
  classe?: string;
}

/** Una carta intera, come HTML. */
export function htmlCarta(id: string, o: OpzioniCarta = {}): string {
  const c = carta(id);
  const tipo = c.genere === "aiuto" ? "aiuto" : c.tipo;
  // Una carta mai vista non deve tradire la rarità con la cornice dorata delle rare.
  const classi = ["carta", `carta--${c.genere}`, `tipo-${tipo}`, o.ignota ? "" : `rarita-${c.rarita}`, o.piccola ? "carta--piccola" : "", o.ignota ? "carta--ignota" : "", o.classe ?? ""]
    .filter(Boolean)
    .join(" ");
  const angolo = o.quante !== undefined ? `<span class="carta-quante">×${o.quante}</span>` : "";
  const nuova = o.nuova ? `<span class="carta-nuova">nuova!</span>` : "";
  const colore = c.genere === "aiuto" ? "#c9b48a" : coloreDi(c.tipo);
  const attr = `class="${classi}" data-carta="${id}" style="--tipo:${colore}"`;

  if (o.ignota) {
    return `<article ${attr}><div class="carta-dentro"><div class="carta-arte">${htmlArte(id)}</div><p class="carta-nome">???</p></div>${angolo}</article>`;
  }

  const testa =
    c.genere === "creatura"
      ? `<header class="carta-testa"><span class="carta-nome">${esc(c.nome)}</span><span class="carta-pv"><small>PV</small>${c.pv}</span>${htmlEnergia(c.tipo, "carta-tipo")}</header>`
      : `<header class="carta-testa"><span class="carta-nome">${esc(c.nome)}</span>${c.genere === "energia" ? htmlEnergia(c.tipo, "carta-tipo") : ""}</header>`;

  if (o.piccola) {
    return `<article ${attr}><div class="carta-dentro">${testa}<div class="carta-arte">${htmlArte(id)}</div></div>${angolo}${nuova}</article>`;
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
  return `<article ${attr}><div class="carta-dentro">${testa}<div class="carta-arte">${htmlArte(id)}</div>${corpo}${descrizione}<span class="carta-rarita" title="${c.rarita}">${RARITA[c.rarita]}</span></div>${angolo}${nuova}</article>`;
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

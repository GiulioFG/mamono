import { suona } from "../audio/audio.ts";
import { chiaveAspetto, eBase, nomeAspetto, type Aspetto } from "../carte/aspetti.ts";
import { cartaCreatura, eBase as eCartaBase } from "../carte/carte.ts";
import { NOMI_VIA, VIE_IN_ORDINE, costoEvoluzione, idForma } from "../carte/forme.ts";
import { esc, html } from "./app.ts";
import { COSA_FA_LA_VIA, htmlCarta, htmlMana, htmlTesseraForma } from "./carta-vista.ts";
import { ascolta, type Tasto } from "./input.ts";
import { menu } from "./menu.ts";
import "./collezione.css";

/**
 * Pezzi d'interfaccia condivisi dalle schermate del titolo, della collezione e dell'Officina:
 * richieste di conferma, la carta vista in grande, le forme di una base, la testata con
 * «Indietro», lo spostamento del cursore in una griglia. Il DOM vive qui; i conti in
 * `collezione-calcoli.ts`.
 *
 * Le finestre si appendono a `document.body` e si prendono i tasti in cima alla pila di
 * `ascolta`: finché sono aperte la schermata sotto non riceve niente, e chiudendole li riavrà.
 */

interface OpzioniConferma {
  si?: string;
  no?: string;
  /** Il «sì» distrugge qualcosa: si parte dal «no», così tenere premuto A non fa danni. */
  pericolo?: boolean;
}

function finestra(contenuto: string, classe = ""): HTMLElement {
  const sfondo = html(`<div class="col-velo" role="dialog" aria-modal="true"><div class="col-finestra riquadro ${classe}">${contenuto}</div></div>`);
  document.body.append(sfondo);
  return sfondo;
}

/** Chiede sì o no. `testo` è HTML: chi ci mette un nome scritto dalla persona lo passi da `esc`. */
export function conferma(testo: string, o: OpzioniConferma = {}): Promise<boolean> {
  return new Promise((risolvi) => {
    const velo = finestra(`<p class="col-finestra-testo">${testo}</p><div class="col-finestra-voci"></div>`);
    let fatto = false;
    const fine = (v: boolean) => {
      if (fatto) return;
      fatto = true;
      chiudi();
      velo.remove();
      risolvi(v);
    };
    const chiudi = menu(
      velo.querySelector<HTMLElement>(".col-finestra-voci")!,
      [
        { testo: o.si ?? "Sì", azione: () => fine(true) },
        { testo: o.no ?? "No", azione: () => fine(false) },
      ],
      { indietro: () => fine(false), scelta: o.pericolo ? 1 : 0 },
    );
    velo.addEventListener("click", (e) => {
      if (e.target === velo) fine(false);
    });
  });
}

/** Un messaggio da leggere, con un solo pulsante. */
export function messaggio(testo: string, bottone = "Va bene"): Promise<void> {
  return new Promise((risolvi) => {
    const velo = finestra(`<div class="col-finestra-testo">${testo}</div><div class="col-finestra-voci"></div>`);
    let fatto = false;
    const fine = () => {
      if (fatto) return;
      fatto = true;
      chiudi();
      velo.remove();
      risolvi();
    };
    const chiudi = menu(velo.querySelector<HTMLElement>(".col-finestra-voci")!, [{ testo: bottone, azione: fine }], { indietro: fine });
  });
}

/** Gli aspetti fra cui scegliere, per `cartaGrande`. */
export interface SceltaAspetto {
  /** Gli aspetti che hai di questa carta, quello di base compreso. */
  posseduti: Aspetto[];
  scelto: Aspetto;
  /** Lo rende l'aspetto della carta, e salva. */
  scegli: (a: Aspetto) => void;
}

/**
 * La carta in grande, sopra tutto. `nota` è una riga sotto la carta (HTML). Si chiude con A, B,
 * Esc o toccando fuori.
 *
 * Con `aspetti` (e almeno due da scegliere) sotto la carta c'è una fila di pulsanti, uno per
 * aspetto: toccarne uno lo SCEGLIE subito, senza conferma, perché è una cosa che si vede e si
 * rimette com'era con un altro tocco. Si scorrono anche con ◀ ▶.
 *
 * Con `forme` e una base c'è anche «Le sue forme», che apre `formeDellaBase` sopra la carta (e
 * chiudendolo si torna qui); A lo apre, B ed Esc chiudono. Lo usa l'editor dei mazzi: lì la
 * carta grande è il modo di guardare una carta, e le forme sono metà di quello che una base vale.
 */
export function cartaGrande(id: string, nota = "", aspetti?: SceltaAspetto, forme?: { tua: boolean }): Promise<void> {
  return new Promise((risolvi) => {
    const conForme = forme && eCartaBase(id) ? forme : null;
    const scelte = aspetti && aspetti.posseduti.length > 1 ? aspetti : null;
    let attuale = scelte ? Math.max(0, scelte.posseduti.findIndex((x) => chiaveAspetto(x) === chiaveAspetto(scelte.scelto))) : -1;
    const fila = scelte
      ? `<div class="col-aspetti" aria-label="Aspetto della carta">${scelte.posseduti
          .map(
            (x, i) =>
              `<button type="button" class="col-chip col-aspetto${x.cromatico ? " col-aspetto--cromatico" : ""}" data-i="${i}" aria-pressed="${i === attuale}">${eBase(x) ? "" : "✦ "}${esc(nomeAspetto(x))}</button>`,
          )
          .join("")}</div>
        <p class="col-aspetti-nota">Nei mazzi e nei duelli questa carta si mostra così.</p>`
      : "";
    const velo = html(
      `<div class="col-velo col-velo-carta" role="dialog" aria-modal="true" aria-label="Carta">
        <div class="col-carta-grande">${htmlCarta(id, scelte ? { aspetto: scelte.posseduti[attuale] } : {})}</div>
        ${nota ? `<p class="col-carta-nota">${nota}</p>` : ""}
        ${fila}
        <div class="col-carta-voci">
          ${conForme ? `<button type="button" class="bottone piccolo primario col-carta-forme">Le sue forme</button>` : ""}
          <button type="button" class="bottone piccolo col-carta-chiudi">Chiudi</button>
        </div>
      </div>`,
    );
    document.body.append(velo);
    const scegli = (i: number) => {
      if (!scelte || i === attuale || i < 0 || i >= scelte.posseduti.length) return;
      attuale = i;
      const a = scelte.posseduti[i];
      scelte.scegli(a);
      velo.querySelector(".col-carta-grande")!.innerHTML = htmlCarta(id, { aspetto: a });
      velo.querySelectorAll<HTMLElement>(".col-aspetto").forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      suona(a.cromatico ? "carta-rara" : "cursore");
    };
    let fatto = false;
    const fine = () => {
      if (fatto) return;
      fatto = true;
      smetti();
      velo.remove();
      risolvi();
    };
    const vediForme = () => {
      if (!conForme) return;
      suona("conferma");
      void formeDellaBase(id, { nota, tua: conForme.tua });
    };
    const smetti = ascolta((t, ripetuto) => {
      if (t === "a" && conForme) {
        if (!ripetuto) vediForme();
      } else if (t === "a" || t === "b" || t === "start") fine();
      else if (scelte && (t === "sinistra" || t === "destra")) {
        const n = scelte.posseduti.length;
        scegli((attuale + (t === "destra" ? 1 : n - 1)) % n);
      }
    });
    velo.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      const chip = t.closest<HTMLElement>(".col-aspetto");
      if (chip) scegli(Number(chip.dataset.i));
      else if (t.closest(".col-carta-forme")) vediForme();
      else if (t === velo || t.closest(".col-carta-chiudi")) fine();
    });
    suona("pesca");
  });
}

export interface OpzioniForme {
  /** Una riga sotto il titolo (HTML), come la nota di `cartaGrande`: «N. 4 · è tua». */
  nota?: string;
  /** La base è tua. Se no le forme si vedono lo stesso, con la nota che arrivano con la carta. */
  tua: boolean;
  /** Le cromatiche fra cui scegliere, come in `cartaGrande`: qui la fila sta sotto la base. */
  aspetti?: SceltaAspetto;
}

/**
 * Le 7 FORME di una base (brief delle vie, §10): la base in cima, sotto le tre vie con la fase 1 e
 * la fase 2. Ogni forma è la tessera del foglio «Evolvi» del duello (`htmlTesseraForma`), col
 * costo per arrivarci al posto del prezzo: 2 dalla base, poi 4, o 6 col salto, dai conti di
 * `costoEvoluzione` e non scritti qui. Le forme non sono carte: non si trovano nelle buste e si
 * hanno tutte appena si ha la base; per una base solo vista lo dice la nota in cima.
 *
 * Sul telefono è una colonna che scorre; dai 700 px la base sta sopra e le vie sono tre colonne.
 * Le frecce spostano il cursore fra tessere e cromatiche (di lato, da una via all'altra: vedi
 * `spostaInGriglia`), A apre la forma in grande o sceglie la cromatica, B, Esc o un tocco fuori
 * chiudono. Toccare una cromatica la sceglie subito, come in `cartaGrande`, e ridisegna le forme:
 * la cromatica è della base, e le sue forme la portano.
 */
export function formeDellaBase(id: string, o: OpzioniForme): Promise<void> {
  return new Promise((risolvi) => {
    const base = cartaCreatura(id);
    const scelte = o.aspetti && o.aspetti.posseduti.length > 1 ? o.aspetti : null;
    let attuale = scelte ? Math.max(0, scelte.posseduti.findIndex((x) => chiaveAspetto(x) === chiaveAspetto(scelte.scelto))) : -1;
    // L'aspetto con cui disegnare: quello scelto qui; null per una base non tua (la carta normale).
    const aspetto = () => (scelte ? scelte.posseduti[attuale] : o.tua ? undefined : null);
    // Un pezzo del costo che non va a capo in mezzo: «col salto» e la sua gemma restano insieme.
    const passo = (testo: string) => `<span class="col-forme-passo">${testo}</span>`;
    const tessera = (forma: string, piede: string) =>
      `<button type="button" class="col-forme-tessera" data-forma="${forma}">${htmlTesseraForma(forma, `<span class="col-forme-costo">${piede}</span>`, aspetto())}</button>`;
    const disegna = () => {
      const vie = VIE_IN_ORDINE.map((via) => {
        const uno = idForma(id, via, 1);
        const due = idForma(id, via, 2);
        return `<section class="col-forme-via" aria-label="Via ${NOMI_VIA[via]}">
            <h3><b>${NOMI_VIA[via]}</b> ${COSA_FA_LA_VIA[via]}</h3>
            ${tessera(uno, passo(`Dalla base ${htmlMana(costoEvoluzione(id, uno))}`))}
            ${tessera(due, `${passo(`Dalla fase 1 ${htmlMana(costoEvoluzione(uno, due))}`)}${passo(`· col salto ${htmlMana(costoEvoluzione(id, due))}`)}`)}
          </section>`;
      }).join("");
      return `<section class="col-forme-base" aria-label="La carta">
          ${tessera(id, passo(`Si evoca con ${htmlMana(base.costo)}`))}
          ${
            scelte
              ? `<div class="col-aspetti" aria-label="Aspetto della carta">${scelte.posseduti
                  .map(
                    (x, i) =>
                      `<button type="button" class="col-chip col-aspetto${x.cromatico ? " col-aspetto--cromatico" : ""}" data-i="${i}" aria-pressed="${i === attuale}">${eBase(x) ? "" : "✦ "}${esc(nomeAspetto(x))}</button>`,
                  )
                  .join("")}</div>`
              : ""
          }
        </section>${vie}`;
    };
    const arrivano = o.tua
      ? "Le hai tutte: in duello tocchi la creatura in campo e scegli «Evolvi»."
      : "Arrivano con la carta: quando la trovi, le hai tutte e sei.";
    const velo = html(
      `<div class="col-velo col-velo-forme" role="dialog" aria-modal="true" aria-label="Le forme di ${esc(base.nome)}">
        <div class="col-finestra col-forme riquadro">
          <header class="col-forme-testa">
            <h2>Le forme di ${esc(base.nome)}</h2>
            <button type="button" class="bottone piccolo col-forme-chiudi">Chiudi</button>
          </header>
          <p class="col-forme-nota">${o.nota ? `${o.nota} · ` : ""}${arrivano}</p>
          <div class="col-forme-griglia">${disegna()}</div>
        </div>
      </div>`,
    );
    document.body.append(velo);
    const griglia = velo.querySelector<HTMLElement>(".col-forme-griglia")!;
    let cursore = -1;
    const elementi = () => [...griglia.querySelectorAll<HTMLElement>(".col-forme-tessera, .col-aspetto")];
    const mostraCursore = () => {
      elementi().forEach((x, i) => x.classList.toggle("cursore", i === cursore));
      elementi()[cursore]?.scrollIntoView({ block: "nearest" });
    };
    const scegli = (i: number) => {
      if (!scelte || i === attuale || i < 0 || i >= scelte.posseduti.length) return;
      attuale = i;
      const a = scelte.posseduti[i];
      scelte.scegli(a);
      griglia.innerHTML = disegna();
      mostraCursore();
      suona(a.cromatico ? "carta-rara" : "cursore");
    };
    const usa = (el: HTMLElement) => {
      if (el.classList.contains("col-aspetto")) scegli(Number(el.dataset.i));
      else void cartaGrande(el.dataset.forma!, esc(`${base.nome} · ${el.querySelector(".tessera-forma-via")?.textContent ?? ""}`));
    };
    let fatto = false;
    const fine = () => {
      if (fatto) return;
      fatto = true;
      smetti();
      velo.remove();
      risolvi();
    };
    const smetti = ascoltaIndietro(fine, (t, ripetuto) => {
      if (t === "a") {
        const el = elementi()[cursore];
        if (!ripetuto && el) usa(el);
        return;
      }
      if (t !== "su" && t !== "giu" && t !== "sinistra" && t !== "destra") return;
      const nuovo = spostaInGriglia(elementi(), cursore, t, true);
      if (nuovo < 0 || nuovo === cursore) return;
      cursore = nuovo;
      mostraCursore();
      suona("cursore");
    });
    velo.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      const el = t.closest<HTMLElement>(".col-forme-tessera, .col-aspetto");
      if (el) {
        cursore = elementi().indexOf(el);
        usa(el);
      } else if (t === velo || t.closest(".col-forme-chiudi")) {
        suona("annulla");
        fine();
      }
    });
    suona("pesca");
  });
}

/**
 * La testata delle schermate: «◀ Indietro» a sinistra, il titolo, e a destra quello che serve
 * (`destra`, HTML). Il pulsante chiama `indietro`.
 */
export function testata(titolo: string, indietro: () => void, destra = ""): HTMLElement {
  const h = html(
    `<header class="col-testata">
      <button type="button" class="bottone piccolo col-indietro" aria-label="Indietro (B)">◀ <span>Indietro</span></button>
      <h1 class="col-titolo">${titolo}</h1>
      <div class="col-testata-destra">${destra}</div>
    </header>`,
  );
  h.querySelector(".col-indietro")!.addEventListener("click", () => {
    suona("annulla");
    indietro();
  });
  return h;
}

/** B ed Esc tornano indietro; gli altri tasti li passa a `altro`. */
export function ascoltaIndietro(indietro: () => void, altro?: (t: Tasto, ripetuto: boolean) => void): () => void {
  return ascolta((t, ripetuto) => {
    if ((t === "b" || t === "start") && !ripetuto) {
      suona("annulla");
      indietro();
    } else altro?.(t, ripetuto);
  });
}

/**
 * Sposta il cursore in una griglia di elementi a capo automatico: le colonne si contano da dove
 * cadono davvero sullo schermo (offsetTop), così la griglia può cambiare larghezza con la
 * finestra senza che il conto vada rifatto a mano. Restituisce il nuovo indice.
 *
 * Di lato si va al precedente o al successivo, che in una griglia scritta riga per riga è il
 * vicino. Con `perColonne` no: gli elementi sono scritti colonna per colonna (le forme di una
 * base, via per via) e le righe non sono allineate al pixel (un titolo di via va a capo, un
 * altro no), quindi si guarda solo dove stanno: vedi `spostaPerColonne`. Le altre griglie restano
 * come erano.
 */
export function spostaInGriglia(elementi: HTMLElement[], da: number, t: Tasto, perColonne = false): number {
  if (!elementi.length) return -1;
  if (da < 0 || da >= elementi.length) return 0;
  if (perColonne) return spostaPerColonne(elementi, da, t);
  if (t === "sinistra") return Math.max(0, da - 1);
  if (t === "destra") return Math.min(elementi.length - 1, da + 1);
  const qui = elementi[da].getBoundingClientRect();
  const centro = qui.left + qui.width / 2;
  const avanti = t === "giu";
  let meglio = da;
  let migliore = Infinity;
  for (let i = avanti ? da + 1 : da - 1; avanti ? i < elementi.length : i >= 0; i += avanti ? 1 : -1) {
    const r = elementi[i].getBoundingClientRect();
    const sottoOSopra = avanti ? r.top > qui.top + 2 : r.top < qui.top - 2;
    if (!sottoOSopra) continue;
    // La prima riga diversa da quella attuale: dentro quella, la colonna più vicina.
    const distanzaRiga = Math.abs(r.top - qui.top);
    const distanza = distanzaRiga * 1000 + Math.abs(r.left + r.width / 2 - centro);
    if (distanza < migliore) {
      migliore = distanza;
      meglio = i;
    }
    if (distanzaRiga * 1000 > migliore) break;
  }
  return meglio;
}

/**
 * Su e giù: il più vicino nella stessa colonna (che si sovrappone in larghezza); se nella colonna
 * non c'è niente, il più vicino in assoluto da quella parte, e in fondo alla colonna si resta
 * fermi. Di lato: il più vicino dalla parte giusta fra quelli all'altezza di questo, cioè la
 * stessa fase della via accanto; se non ce n'è (sul telefono, una colonna sola) si prosegue in
 * ordine. Le distanze sono in pixel: quella sull'altro asse decide solo fra pari.
 */
function spostaPerColonne(elementi: HTMLElement[], da: number, t: Tasto): number {
  const qui = elementi[da].getBoundingClientRect();
  const cy = qui.top + qui.height / 2;
  const cx = qui.left + qui.width / 2;
  let meglio = -1;
  let migliore = Infinity;
  elementi.forEach((x, i) => {
    if (i === da) return;
    const r = x.getBoundingClientRect();
    let punti: number;
    if (t === "sinistra" || t === "destra") {
      const dx = (r.left - qui.left) * (t === "destra" ? 1 : -1);
      if (dx <= 2 || r.top >= qui.bottom || r.bottom <= qui.top) return;
      punti = dx + Math.abs(r.top + r.height / 2 - cy);
    } else {
      const dy = t === "giu" ? r.top - qui.bottom : qui.top - r.bottom;
      if (dy < -2) return;
      const stessaColonna = r.left < qui.right && r.right > qui.left;
      punti = (stessaColonna ? 0 : 1e6) + dy * 10 + Math.abs(r.left + r.width / 2 - cx);
    }
    if (punti < migliore) {
      migliore = punti;
      meglio = i;
    }
  });
  if (meglio >= 0) return meglio;
  if (t === "sinistra") return Math.max(0, da - 1);
  if (t === "destra") return Math.min(elementi.length - 1, da + 1);
  return da;
}

/** Copia un testo negli appunti, anche dove `navigator.clipboard` non c'è (pagina in http). */
export async function copiaTesto(testo: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(testo);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = testo;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

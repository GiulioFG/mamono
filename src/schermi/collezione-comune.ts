import { suona } from "../audio/audio.ts";
import { chiaveAspetto, eBase, nomeAspetto, type Aspetto } from "../carte/aspetti.ts";
import { cartaCreatura, eBase as eCartaBase, nomeAbilita } from "../carte/carte.ts";
import { NOMI_VIA, VIE_IN_ORDINE, costoEvoluzione, eRisvegliata, evoluzioniDi, forma as formaDi, idForma } from "../carte/forme.ts";
import { RISVEGLIO_DAL_TURNO } from "../carte/numeri.ts";
import { htmlIconaMenu, type IconaMenu } from "../grafica/icone-menu.ts";
import { esc, html } from "./app.ts";
import { COSA_FA_LA_VIA, cartaDisegnata, htmlCarta, htmlMana, htmlRegole, htmlSegnoRisveglio, htmlTesseraForma } from "./carta-vista.ts";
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

/** Quanto, dopo l'apertura di una conferma, i tocchi non contano (vedi `conferma`). */
const ATTESA_CONFERMA_MS = 300;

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
    // Un doppio tocco sulla voce che ha aperto la domanda cade sul «Sì» che le compare sotto il dito:
    // per un attimo i tocchi non contano (la tastiera di «Esc» sì, che è una scelta voluta).
    const aperta = performance.now();
    const presto = () => performance.now() - aperta < ATTESA_CONFERMA_MS;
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
        { testo: o.si ?? "Sì", azione: () => presto() || fine(true) },
        { testo: o.no ?? "No", azione: () => presto() || fine(false) },
      ],
      { indietro: () => fine(false), scelta: o.pericolo ? 1 : 0 },
    );
    velo.addEventListener("click", (e) => {
      if (e.target === velo && !presto()) fine(false);
    });
  });
}

/**
 * Chiede di scegliere una voce fra più d'una (la conferma con più «sì»): dà il `valore` della voce
 * scelta, o `null` con «indietro», col tocco sul velo e con l'ultima voce, che è sempre il «no».
 * `testo` e le voci sono HTML, come in `conferma`. Lo stesso mezzo secondo di sordità ai tocchi.
 */
export function scegli<T>(testo: string, voci: ReadonlyArray<{ testo: string; valore: T }>, no = "Non ora"): Promise<T | null> {
  return new Promise((risolvi) => {
    const velo = finestra(`<p class="col-finestra-testo">${testo}</p><div class="col-finestra-voci"></div>`);
    let fatto = false;
    const aperta = performance.now();
    const presto = () => performance.now() - aperta < ATTESA_CONFERMA_MS;
    const fine = (v: T | null) => {
      if (fatto) return;
      fatto = true;
      chiudi();
      velo.remove();
      risolvi(v);
    };
    const chiudi = menu(
      velo.querySelector<HTMLElement>(".col-finestra-voci")!,
      [...voci.map((v) => ({ testo: v.testo, azione: () => presto() || fine(v.valore) })), { testo: no, azione: () => presto() || fine(null) }],
      { indietro: () => fine(null) },
    );
    velo.addEventListener("click", (e) => {
      if (e.target === velo && !presto()) fine(null);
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

/** Il pulsante principale della carta in grande: lo fa e chiude (vedi `OpzioniCartaGrande`). */
export interface AzioneCarta {
  testo: string;
  fai: () => void;
}

export interface OpzioniCartaGrande {
  /** Una base mostra anche «Le sue forme» (vedi `cartaGrande`). */
  forme?: { tua: boolean };
  /** Il pulsante principale, che anche A preme: nell'editor dei mazzi «Metti nel mazzo». */
  azione?: AzioneCarta;
}

/**
 * La carta in grande, sopra tutto. `nota` è una riga sotto la carta (HTML). Si chiude con A, B,
 * Esc o toccando fuori.
 *
 * Una carta col disegno ha accanto le sue REGOLE (`htmlRegole`): il disegno non ha testo del
 * gioco, e senza si vedeva una bella figura senza sapere cosa fa. Sui telefoni stanno sotto la
 * carta, che si rimpicciolisce, e il velo scorre.
 *
 * Con `aspetti` (e almeno due da scegliere) sotto la carta c'è una fila di pulsanti, uno per
 * aspetto: toccarne uno lo SCEGLIE subito, senza conferma, perché è una cosa che si vede e si
 * rimette com'era con un altro tocco. Si scorrono anche con ◀ ▶.
 *
 * Con `forme` e una base c'è anche «Le sue forme», che apre `formeDellaBase` sopra la carta (e
 * chiudendolo si torna qui); A lo apre, B ed Esc chiudono. Lo usa l'editor dei mazzi: lì la
 * carta grande è il modo di guardare una carta, e le forme sono metà di quello che una base vale.
 *
 * Con `azione` il primo pulsante è quello, e A preme lui (le forme restano un tocco): toccare una
 * carta nell'editor la fa vedere, e «Metti nel mazzo» la mette. Si chiude PRIMA di farla, così
 * l'avviso di quello che succede (il mazzo pieno, la carta già dentro) compare sull'editor.
 */
export function cartaGrande(id: string, nota = "", aspetti?: SceltaAspetto, o: OpzioniCartaGrande = {}): Promise<void> {
  return new Promise((risolvi) => {
    const conForme = o.forme && eCartaBase(id) ? o.forme : null;
    const azione = o.azione ?? null;
    const scelte = aspetti && aspetti.posseduti.length > 1 ? aspetti : null;
    let attuale = scelte ? Math.max(0, scelte.posseduti.findIndex((x) => chiaveAspetto(x) === chiaveAspetto(scelte.scelto))) : -1;
    const fila = scelte
      ? `<div class="col-aspetti" role="group" aria-label="Aspetto della carta">${scelte.posseduti
          .map(
            (x, i) =>
              `<button type="button" class="col-chip col-aspetto${x.cromatico ? " col-aspetto--cromatico" : ""}" data-i="${i}" aria-pressed="${i === attuale}">${eBase(x) ? "" : "✦ "}${esc(nomeAspetto(x))}</button>`,
          )
          .join("")}</div>
        <p class="col-aspetti-nota">Nei mazzi e nei duelli questa carta si mostra così.</p>`
      : "";
    // La carta e, se ha il disegno, le sue regole: si ridisegnano insieme quando cambia l'aspetto,
    // perché una cromatica può avere un file suo anche dove la carta normale è la provvisoria.
    const scena = (a: Aspetto | undefined) =>
      `<div class="col-carta-grande">${htmlCarta(id, a ? { aspetto: a } : {})}</div>${cartaDisegnata(id, a) ? htmlRegole(id, { classe: "riquadro col-carta-regole" }) : ""}`;
    const velo = html(
      `<div class="col-velo col-velo-carta" role="dialog" aria-modal="true" aria-label="Carta">
        <div class="col-carta-scena">${scena(scelte ? scelte.posseduti[attuale] : undefined)}</div>
        ${nota ? `<p class="col-carta-nota">${nota}</p>` : ""}
        ${fila}
        <div class="col-carta-voci">
          ${azione ? `<button type="button" class="bottone piccolo primario col-carta-azione">${esc(azione.testo)}</button>` : ""}
          ${conForme ? `<button type="button" class="bottone piccolo${azione ? "" : " primario"} col-carta-forme">Le sue forme</button>` : ""}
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
      velo.querySelector(".col-carta-scena")!.innerHTML = scena(a);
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
    // Senza la nota della carta: quella parla della carta (nell'editor «È nel mazzo.»), e in testa
    // alle forme si leggeva «È nel mazzo. · Le hai tutte…».
    const vediForme = () => {
      if (!conForme) return;
      suona("conferma");
      void formeDellaBase(id, { tua: conForme.tua });
    };
    const fai = () => {
      fine();
      azione?.fai();
    };
    const smetti = ascolta((t, ripetuto) => {
      if (t === "a" && azione) {
        if (!ripetuto) fai();
      } else if (t === "a" && conForme) {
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
      else if (t.closest(".col-carta-azione")) fai();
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
  /** Un riquadro in più (HTML) fra la nota e le forme: la Maestria della base, nell'album. */
  extra?: string;
  /**
   * Il pulsante principale, in testa accanto a «Chiudi», come in `cartaGrande`: nell'editor dei
   * mazzi «Metti nel mazzo». A lo preme finché il cursore non è su una tessera.
   */
  azione?: AzioneCarta;
}

/**
 * Le FORME di una base (brief delle vie, §10): la base in cima, sotto le tre vie con la fase 1 e,
 * per l'umanoide, la fase 2; per la bestia, al posto delle vie, la sua risvegliata (brief del
 * gameplay nuovo, §4.1). Quali siano lo dice `evoluzioniDi`, non questo foglio: con le forme
 * scritte a mano lo spirito avrebbe mostrato tre fasi 2 che non esistono, e la bestia sei.
 * Ogni forma è la tessera del foglio «Evolvi» del duello (`htmlTesseraForma`), col
 * costo per arrivarci al posto del prezzo: 2 dalla base, poi 4, o 6 col salto, dai conti di
 * `costoEvoluzione` e non scritti qui. Le forme non sono carte: non si trovano nelle buste e si
 * hanno tutte appena si ha la base; per una base solo vista lo dice la nota in cima.
 *
 * Sotto i 900 px è una colonna che scorre; dai 900 px la base sta sopra e le vie sono tre colonne
 * (sotto, la carta e il testo di una tessera non ci stavano in un terzo di finestra).
 * Le frecce spostano il cursore fra tessere e cromatiche (di lato, da una via all'altra: vedi
 * `spostaInGriglia`), A apre la forma in grande o sceglie la cromatica, B, Esc o un tocco fuori
 * chiudono. Toccare una cromatica la sceglie subito, come in `cartaGrande`, e ridisegna le carte:
 * la cromatica è della base, e le sue forme la portano.
 *
 * Il fuoco: all'apertura va su «Chiudi», alla chiusura torna dov'era (la carta dell'album, «Le
 * sue forme» nell'editor). Cambiare cromatica ridisegna solo l'interno delle tessere, così il
 * pulsante che ha il fuoco resta lo stesso.
 */
export function formeDellaBase(id: string, o: OpzioniForme): Promise<void> {
  return new Promise((risolvi) => {
    const base = cartaCreatura(id);
    const scelte = o.aspetti && o.aspetti.posseduti.length > 1 ? o.aspetti : null;
    let attuale = scelte ? Math.max(0, scelte.posseduti.findIndex((x) => chiaveAspetto(x) === chiaveAspetto(scelte.scelto))) : -1;
    // L'aspetto con cui disegnare: quello scelto qui; null per una base non tua (la carta normale).
    const aspetto = () => (scelte ? scelte.posseduti[attuale] : o.tua ? undefined : null);
    // Un pezzo del costo che non va a capo in mezzo: «col salto» e la sua gemma restano insieme, e
    // il «·» chiude il pezzo prima, così andando a capo non resta in testa alla riga.
    const passo = (testo: string) => `<span class="col-forme-passo">${testo}</span>`;
    // Il piede di ogni tessera, per ridisegnarne solo l'interno quando cambia la cromatica.
    const piedi = new Map<string, string>();
    const interno = (forma: string) => htmlTesseraForma(forma, `<span class="col-forme-costo">${piedi.get(forma) ?? ""}</span>`, aspetto());
    const tessera = (forma: string, piede: string) => {
      piedi.set(forma, piede);
      return `<button type="button" class="col-forme-tessera" data-forma="${forma}">${interno(forma)}</button>`;
    };
    const risveglio = evoluzioniDi(id).find(eRisvegliata);
    // Il Risveglio (brief del gameplay nuovo, §4.4) occupa la riga intera sotto la base, non la
    // prima di tre colonne: è l'unica forma, e il titolo dice cosa dà, coi numeri delle due forme.
    // Il turno da cui si fa sta accanto al prezzo, nel piede della tessera: «Dalla base 2» da solo
    // farebbe credere che bastino 2 mana in qualunque turno. I due pezzi sono legati da una virgola
    // in coda al primo, che va a capo con lui: un «·» restava appeso in fondo alla riga a 390 px.
    // La gemma e la virgola stanno in uno span solo, sennò lo spazio fra i pezzi del `passo` le
    // separerebbe («2 ,»).
    // Il segno nel titolo è solo un disegno: la parola «Risveglio» è scritta subito dopo.
    const titoloRisveglio = (r: string) => {
      const x = formaDi(r);
      return `${htmlSegnoRisveglio("", "")}<b>Risveglio</b> una scelta sola, senza vie: resta sé stessa, con +${x.pv - base.pv} PV, +${x.attacco.danno - base.attacco.danno} danni e l'abilità ${esc(nomeAbilita(x.abilita!))}`;
    };
    const disegna = () => {
      const evo = evoluzioniDi(id);
      const vie = risveglio
        ? `<section class="col-forme-via col-forme-via--risveglio" aria-label="Risveglio">
            <h3>${titoloRisveglio(risveglio)}</h3>
            ${tessera(risveglio, `${passo(`Dalla base <span>${htmlMana(costoEvoluzione(id, risveglio))},</span>`)}${passo(`dal tuo ${RISVEGLIO_DAL_TURNO}° turno`)}`)}
          </section>`
        : VIE_IN_ORDINE.map((via) => {
            const uno = idForma(id, via, 1);
            const due = idForma(id, via, 2);
            const fase2 = evo.includes(due)
              ? tessera(due, `${passo(`Dalla fase 1 ${htmlMana(costoEvoluzione(uno, due))} ·`)}${passo(`col salto ${htmlMana(costoEvoluzione(id, due))}`)}`)
              : "";
            return `<section class="col-forme-via" aria-label="Via ${NOMI_VIA[via]}">
            <h3><b>${NOMI_VIA[via]}</b> ${COSA_FA_LA_VIA[via]}</h3>
            ${tessera(uno, passo(`Dalla base ${htmlMana(costoEvoluzione(id, uno))}`))}
            ${fase2}
          </section>`;
          }).join("");
      return `<section class="col-forme-base" aria-label="La carta">
          ${tessera(id, passo(`Si evoca con ${htmlMana(base.costo)}`))}
          ${
            scelte
              ? `<div class="col-aspetti" role="group" aria-label="Aspetto della carta">${scelte.posseduti
                  .map(
                    (x, i) =>
                      `<button type="button" class="col-chip col-aspetto${x.cromatico ? " col-aspetto--cromatico" : ""}" data-i="${i}" aria-pressed="${i === attuale}">${eBase(x) ? "" : "✦ "}${esc(nomeAspetto(x))}</button>`,
                  )
                  .join("")}</div>`
              : ""
          }
        </section>${vie}`;
    };
    // Col Risveglio la forma è una: le frasi al singolare, e la scelta si fa sempre da «Evolvi».
    const arrivano = risveglio
      ? o.tua
        ? "La forma risvegliata è già tua: in duello tocchi la creatura in campo e scegli «Evolvi»."
        : "La forma risvegliata arriva con la carta."
      : o.tua
        ? "Le hai tutte: in duello tocchi la creatura in campo e scegli «Evolvi»."
        : "Arrivano con la carta: quando la trovi, le hai tutte.";
    const velo = html(
      `<div class="col-velo col-velo-forme" role="dialog" aria-modal="true" aria-label="Le forme di ${esc(base.nome)}">
        <div class="col-finestra col-forme riquadro">
          <header class="col-forme-testa">
            <h2>Le forme di ${esc(base.nome)}</h2>
            ${o.azione ? `<button type="button" class="bottone piccolo primario col-forme-azione">${esc(o.azione.testo)}</button>` : ""}
            <button type="button" class="bottone piccolo col-forme-chiudi">Chiudi</button>
          </header>
          <p class="col-forme-nota">${o.nota ? `${o.nota} · ` : ""}${arrivano}</p>
          ${o.extra ?? ""}
          <div class="col-forme-griglia">${disegna()}</div>
        </div>
      </div>`,
    );
    const primaDelFuoco = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.append(velo);
    const foglio = velo.querySelector<HTMLElement>(".col-forme")!;
    const testa = velo.querySelector<HTMLElement>(".col-forme-testa")!;
    const griglia = velo.querySelector<HTMLElement>(".col-forme-griglia")!;
    velo.querySelector<HTMLElement>(".col-forme-chiudi")!.focus({ preventScroll: true });
    let cursore = -1;
    const elementi = () => [...griglia.querySelectorAll<HTMLElement>(".col-forme-tessera, .col-aspetto")];
    const mostraCursore = () => {
      const el = elementi();
      el.forEach((x, i) => x.classList.toggle("cursore", i === cursore));
      // La testata è ferma in cima e copre quello che le passa sotto: lo scorrimento parte da sotto
      // di lei. Misurata ogni volta, perché il titolo va a capo o no secondo la larghezza.
      foglio.style.scrollPaddingTop = `${testa.offsetHeight + 8}px`;
      el[cursore]?.scrollIntoView({ block: "nearest" });
    };
    const scegli = (i: number) => {
      if (!scelte || i === attuale || i < 0 || i >= scelte.posseduti.length) return;
      attuale = i;
      const a = scelte.posseduti[i];
      scelte.scegli(a);
      griglia.querySelectorAll<HTMLElement>(".col-forme-tessera").forEach((b) => (b.innerHTML = interno(b.dataset.forma!)));
      griglia.querySelectorAll<HTMLElement>(".col-aspetto").forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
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
      if (primaDelFuoco?.isConnected) primaDelFuoco.focus({ preventScroll: true });
      risolvi();
    };
    // Si chiude PRIMA di farla, come in `cartaGrande`: l'avviso di quello che succede (il mazzo
    // pieno) compare sull'editor, non sotto il foglio.
    const fai = () => {
      fine();
      o.azione?.fai();
    };
    const smetti = ascoltaIndietro(fine, (t, ripetuto) => {
      if (t === "a") {
        const el = elementi()[cursore];
        if (!ripetuto && el) usa(el);
        else if (!ripetuto && o.azione) fai();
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
        mostraCursore();
        usa(el);
      } else if (t.closest(".col-forme-azione")) fai();
      else if (t === velo || t.closest(".col-forme-chiudi")) {
        suona("annulla");
        fine();
      }
    });
    suona("pesca");
  });
}

/**
 * La testata delle schermate: «◀ Indietro» a sinistra, il titolo, e a destra quello che serve
 * (`destra`, HTML). Il pulsante chiama `indietro`. `icona` è il disegno a pixel dello schermo
 * (`grafica/icone-menu.ts`), davanti al titolo: dal 12/12/2026 ogni schermo ha il suo.
 */
export function testata(titolo: string, indietro: () => void, destra = "", icona?: IconaMenu): HTMLElement {
  const h = html(
    `<header class="col-testata">
      <button type="button" class="bottone piccolo col-indietro" aria-label="Indietro (B)">◀ <span>Indietro</span></button>
      <h1 class="col-titolo">${icona ? htmlIconaMenu(icona, "col-titolo-icona") : ""}${titolo}</h1>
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
 * Su e giù: il più vicino nella stessa colonna (che si sovrappone in larghezza), e fra quelli
 * sulla stessa riga il bordo sinistro più vicino: dalla base, ▼ va sul primo pulsante della fila
 * («Normale»), non su quello che le sta più al centro. Se nella colonna non c'è niente, il più
 * vicino da quella parte; in fondo alla colonna si resta fermi. Di lato: il più vicino dalla
 * parte giusta fra quelli all'altezza di questo, cioè la stessa fase della via accanto. In fondo
 * alla riga si va in ordine solo se è tutto in una colonna (sul telefono, dove «il successivo» è
 * quello sotto); con le vie affiancate la freccia si ferma, invece di saltare a capo.
 */
function spostaPerColonne(elementi: HTMLElement[], da: number, t: Tasto): number {
  const qui = elementi[da].getBoundingClientRect();
  const cy = qui.top + qui.height / 2;
  const stessaRiga = (r: DOMRect) => r.top < qui.bottom && r.bottom > qui.top;
  const stessaColonna = (r: DOMRect) => r.left < qui.right && r.right > qui.left;
  const laterale = t === "sinistra" || t === "destra";
  let meglio = -1;
  let migliore = Infinity;
  elementi.forEach((x, i) => {
    if (i === da) return;
    const r = x.getBoundingClientRect();
    let punti: number;
    if (laterale) {
      const dx = (r.left - qui.left) * (t === "destra" ? 1 : -1);
      if (dx <= 2 || !stessaRiga(r)) return;
      punti = dx + Math.abs(r.top + r.height / 2 - cy);
    } else {
      const dy = t === "giu" ? r.top - qui.bottom : qui.top - r.bottom;
      if (dy < -2) return;
      punti = (stessaColonna(r) ? 0 : 1e6) + dy * 10 + Math.abs(r.left - qui.left);
    }
    if (punti < migliore) {
      migliore = punti;
      meglio = i;
    }
  });
  if (meglio >= 0 || !laterale) return meglio >= 0 ? meglio : da;
  const unaColonna = elementi.every((x, i) => {
    if (i === da) return true;
    const r = x.getBoundingClientRect();
    return stessaColonna(r) || stessaRiga(r);
  });
  if (!unaColonna) return da;
  return t === "sinistra" ? Math.max(0, da - 1) : Math.min(elementi.length - 1, da + 1);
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

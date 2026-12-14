import { suona } from "../audio/audio.ts";
import { SIGILLI_PER_IL_FARO } from "../avventura/avversari.ts";
import { conchiglie } from "../avventura/economia.ts";
import { apriBustaPartita, aspettiPosseduti, aspettoMostrato, dai, scegliAspetto } from "../avventura/partita.ts";
import { nomeAspetto, type Aspetto } from "../carte/aspetti.ts";
import { BUSTE, type SerieBusta } from "../carte/buste.ts";
import { carta, eBase, nomeTipo } from "../carte/carte.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import { esc, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlBusta, htmlCarta, htmlDorso, htmlSigillo, htmlSigilloArgento } from "./carta-vista.ts";
import { cartaGrande, formeDellaBase } from "./collezione-comune.ts";
import { movimentoRidotto } from "./duello-effetti.ts";
import { busteInsieme, notaCopie, ordineRiepilogo, rigaSotto, segnaNuove, testoRiepilogo } from "./collezione-calcoli.ts";
import { ascolta } from "./input.ts";
import { avviso } from "./menu.ts";
import { togliBusta } from "./scalata-calcoli.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";
import { vestiStrati } from "./strati-vista.ts";

/**
 * Le buste vinte (e, se c'è, il sigillo appena conquistato: d'oro, o d'argento nella Seconda
 * traversata, con `argento`). Il ritmo è a passi, uno per tasto:
 * cerimonia del sigillo → busta chiusa → strappo → cinque carte girate una alla volta (dalle
 * comuni alla rara, che arriva per ultima con un bagliore) → riepilogo → busta dopo.
 *
 * Una carta che avevi già si gira come le altre e sotto dice quante Monetine è diventata: il
 * conto vero lo fa `apriBustaPartita`, qui si mostra e basta.
 *
 * Le carte entrano nella collezione nel momento dello STRAPPO, non alla fine: chi chiude la pagina
 * a metà rivelazione le ha comunque.
 *
 * A = avanti, B = salta l'animazione (gira tutte le carte rimaste). Toccare il palco vale A.
 *
 * Davanti a una busta chiusa c'è anche «Apri più tardi»: le buste che restano vanno fra quelle da
 * aprire (`busteDaAprire`) e aspettano in Bottega. Vale per quelle appena vinte e per quelle prese
 * dalla Bottega, che così ci tornano.
 *
 * E, se ne restano almeno due, «Aprile tutte insieme»: si aprono tutte in un colpo, senza strappi
 * né carte girate una a una, e si va dritti a un riepilogo solo, con in cima quello per cui si
 * apre (`ordineRiepilogo`). Le carte entrano nella collezione allo stesso modo, busta per busta.
 */

interface DatiBuste {
  buste?: SerieBusta[];
  sigillo?: Tipo | null;
  /** Il sigillo è d'argento: quello di un maestro della Seconda traversata (fase 7). */
  argento?: boolean;
  dopo?: Dopo;
  /**
   * Le buste sono ancora fra quelle da aprire della partita (la Scalata ritirata): ciascuna ne esce
   * solo allo strappo, così chi ricarica prima di aprirla non la perde, e «Apri più tardi» non
   * ne rimette una seconda. Senza, le buste arrivano già tolte dall'inventario (Bottega, premi).
   */
  dalInventario?: boolean;
}

/**
 * Quanto dura lo strappo della busta prima che compaia la prima carta (ms): è nel CSS
 * (collezione.css, `.buste-busta.aperta`: trema, si strappa, il lampo, tre carte che escono, il
 * corpo che cade). L'ultima animazione finisce a 0,4 s: era un secondo fino al 13/12/2026, e con
 * cinque buste da aprire diventava un'attesa (Giulio: «le animazioni lente rovinano il ritmo»).
 */
const STRAPPO_MS = 400;
/** Quanto dura il giro di una carta (ms): è nel CSS. Era 450 fino al 13/12/2026. */
const GIRO_MS = 300;
/** L'attesa in più prima di girare la rara: un attimo di suspense (era 550 fino al 13/12/2026). */
const SUSPENSE_MS = 300;

const buste: Schermata = (sezione, dati: DatiBuste) => {
  if (!haPartita()) {
    // Mai `vai` dentro il montaggio: `app.ts` perderebbe lo smontaggio della schermata nuova.
    setTimeout(() => vai("titolo"));
    return;
  }
  const elenco = dati?.buste ?? [];
  const dopo = dati?.dopo;
  sezione.innerHTML = `<div class="buste-palco"></div>`;
  const palco = sezione.querySelector<HTMLElement>(".buste-palco")!;

  // Cosa fanno A e B in questo momento: ogni passo li reimposta.
  let avanti: () => void = () => {};
  let salta: () => void = () => {};
  let timer: number[] = [];
  const attendi = (ms: number, f: () => void) => timer.push(window.setTimeout(f, ms));
  const azzeraTimer = () => {
    timer.forEach(clearTimeout);
    timer = [];
  };

  const smetti = ascolta((t, ripetuto) => {
    if (ripetuto) return;
    if (t === "a") avanti();
    else if (t === "b" || t === "start") salta();
  });
  palco.addEventListener("click", (e) => {
    const bersaglio = e.target as HTMLElement;
    // I pulsanti e le carte del riepilogo hanno il loro gestore.
    if (bersaglio.closest("button, .buste-riepilogo-carta")) return;
    avanti();
  });

  const fine = () => torna(dopo);

  // ── 1. Il sigillo ──
  const cerimonia = (tipo: Tipo) => {
    // Nella Seconda traversata (fase 7) il sigillo è d'argento, e si contano quelli della traversata.
    const argento = !!dati?.argento;
    const presi = argento ? partita().traversata.sigilli : partita().sigilli;
    const disegna = argento ? htmlSigilloArgento : htmlSigillo;
    const nome = argento ? "Sigilli d'argento" : "Sigilli";
    const tutti = argento ? "Tutti e sei: Nico ti aspetta di nuovo in cima al Faro." : "Tutti e sei: la porta del Faro ora è aperta.";
    palco.innerHTML = `<div class="buste-cerimonia${argento ? " buste-cerimonia--argento" : ""}">
        <div class="buste-raggi" aria-hidden="true"></div>
        <div class="buste-sigillo">${disegna(tipo)}</div>
        <h2 class="buste-titolo">Hai ottenuto il Sigillo ${argento ? "d'argento " : ""}${nomeTipo(tipo)}!</h2>
        <div class="buste-sigilli" aria-label="${nome}: ${presi.length} su ${SIGILLI_PER_IL_FARO}">${TIPI.map((t) => disegna(t, presi.includes(t) ? "preso" : "mancante")).join("")}</div>
        <p class="buste-nota">${presi.length >= SIGILLI_PER_IL_FARO ? tutti : `${nome}: ${presi.length} su ${SIGILLI_PER_IL_FARO}. Al Faro servono tutti.`}</p>
        <button type="button" class="bottone primario buste-avanti">Avanti ▶</button>
      </div>`;
    suona("sigillo");
    const prossimo = () => (elenco.length ? mostraBusta(0) : fine());
    let pronto = false;
    // Un attimo di rispetto: un A premuto per chiudere il duello non deve saltare la cerimonia.
    attendi(300, () => (pronto = true));
    avanti = () => {
      if (pronto) prossimo();
    };
    salta = avanti;
    palco.querySelector(".buste-avanti")!.addEventListener("click", prossimo);
  };

  // ── 2. La busta chiusa ──
  const mostraBusta = (k: number) => {
    azzeraTimer();
    const serie = elenco[k];
    const b = BUSTE[serie];
    palco.innerHTML = `<div class="buste-chiusa">
        <p class="buste-conta">${elenco.length > 1 ? `Busta ${k + 1} di ${elenco.length}` : "Una busta per te"}</p>
        <button type="button" class="buste-busta" aria-label="Apri la ${esc(b.nome)}">
          <span class="buste-pezzo buste-cima">${htmlBusta(serie)}</span>
          <span class="buste-uscita" aria-hidden="true">${htmlDorso()}${htmlDorso()}${htmlDorso()}</span>
          <span class="buste-pezzo buste-corpo">${htmlBusta(serie)}</span>
          <span class="buste-lampo" aria-hidden="true"></span>
        </button>
        <h2 class="buste-titolo">${esc(b.nome)}</h2>
        <p class="buste-nota">${esc(b.descrizione)}</p>
        <p class="buste-aiuto">Tocca la busta o premi A per aprirla</p>
        <div class="buste-scelte">
          ${elenco.length - k > 1 ? `<button type="button" class="bottone buste-tutte">Aprile tutte insieme (${elenco.length - k})</button>` : ""}
          <button type="button" class="bottone piccolo buste-dopo">${elenco.length - k > 1 ? `Apri le ${elenco.length - k} buste più tardi` : "Apri più tardi"}</button>
        </div>
      </div>`;
    const busta = palco.querySelector<HTMLElement>(".buste-busta")!;
    let aperta = false;
    // Un secondo tocco sulla busta durante lo strappo lo salta: la busta è un pulsante, e il palco
    // i tocchi sui pulsanti non li vede, quindi senza questo il tocco cadrebbe nel vuoto.
    let saltaStrappo: (() => void) | null = null;
    const apri = () => {
      if (aperta) {
        saltaStrappo?.();
        return;
      }
      aperta = true;
      const prima = { ...partita().collezione };
      let carte: string[] = [];
      let aspetti: Array<Aspetto | null> = [];
      let doppioni: number[] = [];
      let copie: number[] = [];
      let legami: Aperta["legami"] = [];
      aggiorna((p) => {
        const r = apriBustaPartita(p, serie);
        carte = r.carte;
        aspetti = r.aspetti;
        doppioni = r.doppioni;
        copie = r.copie;
        legami = r.legami;
        return dati?.dalInventario ? togliBusta(r.partita, serie) : r.partita;
      });
      suona("busta");
      busta.classList.add("aperta");
      palco.querySelector(".buste-aiuto")!.textContent = "";
      palco.querySelector(".buste-scelte")?.remove();
      const uscita: Aperta = { carte, nuove: segnaNuove(carte, prima), aspetti, doppioni, copie, legami };
      attendi(STRAPPO_MS, () => rivela(k, uscita));
      // A, B, il tocco sul palco e un secondo tocco sulla busta: tutti saltano lo strappo.
      saltaStrappo = () => {
        saltaStrappo = null;
        azzeraTimer();
        rivela(k, uscita);
      };
      avanti = () => saltaStrappo?.();
      salta = avanti;
    };
    busta.addEventListener("click", apri);
    avanti = apri;
    salta = apri;
    palco.querySelector(".buste-tutte")?.addEventListener("click", () => {
      if (aperta) return;
      aperta = true;
      apriTutte(k);
    });
    palco.querySelector(".buste-dopo")!.addEventListener("click", () => {
      if (aperta) return;
      const restano = elenco.slice(k);
      if (!dati?.dalInventario) aggiorna((p) => dai(p, { buste: restano }));
      suona("annulla");
      avviso(restano.length === 1 ? "La busta ti aspetta in Bottega." : `Le ${restano.length} buste ti aspettano in Bottega.`);
      fine();
    });
  };

  // ── 3. Le carte, una alla volta ──
  // Un aspetto speciale si scopre come una rara (attesa e aura), e dopo il giro ha il suo nome
  // scritto sotto: in una busta su cinque c'è, e deve essere un momento, non un dettaglio.
  const rivela = (k: number, b: Aperta) => {
    const { carte, nuove, aspetti, doppioni, copie } = b;
    azzeraTimer();
    palco.innerHTML = `<div class="buste-rivela">
        <p class="buste-conta"></p>
        <div class="buste-tavolo"></div>
        <ol class="buste-pallini" aria-hidden="true">${carte.map((id) => `<li class="${carta(id).rarita === "rara" ? "raro" : ""}"></li>`).join("")}</ol>
        <div class="buste-azioni">
          <button type="button" class="bottone piccolo buste-salta">Gira tutte ▶▶</button>
          <button type="button" class="bottone primario buste-avanti">Avanti ▶</button>
        </div>
      </div>`;
    const tavolo = palco.querySelector<HTMLElement>(".buste-tavolo")!;
    const conta = palco.querySelector<HTMLElement>(".buste-conta")!;
    const pallini = [...palco.querySelectorAll<HTMLElement>(".buste-pallini li")];
    let j = -1;
    let inGiro = false;

    const gira = (i: number) => {
      j = i;
      const id = carta(carte[i]);
      const a = aspetti[i] ?? null;
      const rara = id.rarita === "rara" || a !== null;
      const leggendaria = id.genere === "creatura" && id.leggendaria;
      conta.textContent = `${BUSTE[elenco[k]].nome} · carta ${i + 1} di ${carte.length}`;
      // L'aura sta FUORI dalla carta che gira: dentro un elemento ruotato in 3D si vedrebbe a specchio.
      tavolo.className = `buste-tavolo ${rara ? "rara" : ""} ${leggendaria ? "leggendaria" : ""} ${a ? "speciale" : ""} ${a?.cromatico ? "cromatica" : ""}`;
      tavolo.innerHTML = `${rara ? '<div class="buste-aura" aria-hidden="true"></div>' : ""}
        <div class="buste-giro">
          <div class="buste-faccia buste-dorso">${htmlDorso()}</div>
          <div class="buste-faccia buste-fronte">${htmlCarta(carte[i], { nuova: nuove[i], aspetto: a })}</div>
        </div>
        ${a ? `<p class="buste-speciale" role="status">✦ ${esc(nomeAspetto(a))}!</p>` : ""}
        ${rigaSotto(doppioni[i], copie[i], carte[i])}`;
      const giro = tavolo.querySelector<HTMLElement>(".buste-giro")!;
      // I livelli del 3D entrano subito: le immagini si scaricano mentre la carta è ancora coperta.
      const fronte = tavolo.querySelector<HTMLElement>(".buste-fronte .carta");
      if (fronte) vestiStrati(fronte);
      inGiro = true;
      // La rara (e l'aspetto speciale) trema un attimo coperta prima di girarsi.
      const ritardo = rara ? SUSPENSE_MS : 40;
      if (rara) giro.classList.add("attesa");
      attendi(ritardo, () => {
        giro.classList.remove("attesa");
        giro.classList.add("girata");
        tavolo.classList.add("girata");
        suona(rara ? "carta-rara" : "pesca");
        pallini[i]?.classList.add("vista");
      });
      attendi(ritardo + GIRO_MS, () => {
        inGiro = false;
        saluta();
      });
    };

    // Girata, la carta fa da sola un giro di dito in 3D e torna dritta (`carta-saluto`, gioco.css).
    // Con «riduci movimento» no: senza l'animazione la classe resterebbe, e i livelli accesi.
    const saluta = () => {
      const c = tavolo.querySelector<HTMLElement>(".buste-fronte .carta");
      if (!c || movimentoRidotto()) return;
      c.classList.add("in-scena");
      c.addEventListener("animationend", function fatto(e) {
        if (e.animationName !== "carta-saluto") return;
        c.classList.remove("in-scena");
        c.removeEventListener("animationend", fatto);
      });
    };

    const prossima = () => {
      if (inGiro) {
        // Un A durante il giro lo completa subito invece di saltare la carta.
        azzeraTimer();
        const giro = tavolo.querySelector<HTMLElement>(".buste-giro");
        giro?.classList.remove("attesa");
        giro?.classList.add("girata", "subito");
        tavolo.classList.add("girata");
        pallini[j]?.classList.add("vista");
        inGiro = false;
        saluta();
        return;
      }
      if (j + 1 < carte.length) gira(j + 1);
      else riepilogo(k, b);
    };
    avanti = prossima;
    salta = () => riepilogo(k, b);
    palco.querySelector(".buste-avanti")!.addEventListener("click", prossima);
    palco.querySelector(".buste-salta")!.addEventListener("click", () => riepilogo(k, b));
    gira(0);
  };

  // ── 3-bis. Tutte insieme ──
  // Le buste da `k` in fondo, aperte in un colpo: ognuna con la sua `apriBustaPartita`, in fila
  // sulla stessa partita, come se le aprissi una dopo l'altra; «nuova!» si conta su tutte, così la
  // seconda copia di una carta nuova non lo è più.
  const apriTutte = (k: number) => {
    azzeraTimer();
    const restano = elenco.slice(k);
    const prima = { ...partita().collezione };
    const tutte: Aperta = { carte: [], nuove: [], aspetti: [], doppioni: [], copie: [], legami: [] };
    aggiorna((p) => {
      let q = p;
      for (const serie of restano) {
        const r = apriBustaPartita(q, serie);
        tutte.carte.push(...r.carte);
        tutte.aspetti.push(...r.aspetti);
        tutte.doppioni.push(...r.doppioni);
        tutte.copie.push(...r.copie);
        tutte.legami.push(...r.legami);
        q = dati?.dalInventario ? togliBusta(r.partita, serie) : r.partita;
      }
      return q;
    });
    tutte.nuove = segnaNuove(tutte.carte, prima);
    suona(tutte.aspetti.some(Boolean) || tutte.carte.some((id) => carta(id).rarita === "rara") ? "carta-rara" : "busta");
    mostraRiepilogo(`${restano.length} buste aperte`, `${esc(busteInsieme(restano))}.<br>`, tutte, null, ordineRiepilogo(tutte));
  };

  // ── 4. Il riepilogo della busta ──
  const riepilogo = (k: number, b: Aperta) => mostraRiepilogo(esc(BUSTE[elenco[k]].nome), "", b, k + 1 >= elenco.length ? null : () => mostraBusta(k + 1));

  /**
   * Il riepilogo: d'una busta, o di tutte quelle aperte insieme. `poi` è la busta dopo (null =
   * era l'ultima: «Fine»); `ordine` gli indici delle carte nell'ordine in cui mostrarle, che i
   * `data-i` restano quelli di `b`.
   */
  const mostraRiepilogo = (titolo: string, prima: string, b: Aperta, poi: (() => void) | null, ordine = b.carte.map((_, i) => i)) => {
    const { carte, nuove, aspetti, doppioni, copie } = b;
    azzeraTimer();
    palco.innerHTML = `<div class="buste-riepilogo${carte.length > 5 ? " buste-riepilogo--tante" : ""}">
        <h2 class="buste-titolo">${titolo}</h2>
        <p class="buste-nota">${prima}${testoRiepilogo(b)} Tocca una carta per guardarla.</p>
        <div class="buste-griglia">${ordine
          .map((i) => {
            const id = carte[i];
            return `<button type="button" class="buste-riepilogo-carta${doppioni[i] ? " doppione" : ""}" data-i="${i}" aria-label="${esc(carta(id).nome)}${aspetti[i] ? `, ${esc(nomeAspetto(aspetti[i]!))}` : ""}${doppioni[i] ? `, già tua: ${conchiglie(doppioni[i])}` : ""}">${htmlCarta(id, { piccola: true, nuova: nuove[i], aspetto: aspetti[i] ?? null })}${doppioni[i] ? `<span class="buste-piu" aria-hidden="true">+${doppioni[i]}</span>` : ""}</button>`;
          })
          .join("")}</div>
        <button type="button" class="bottone primario buste-avanti">${poi ? "Prossima busta ▶" : "Fine ▶"}</button>
      </div>`;
    const prossimo = () => (poi ? poi() : fine());
    palco.querySelectorAll<HTMLElement>(".buste-riepilogo-carta").forEach((el) =>
      el.addEventListener("click", () => {
        const i = Number(el.dataset.i);
        const id = carte[i];
        const p = partita();
        // Con una cromatica appena trovata, da qui la si può già scegliere (come nell'album).
        const posseduti = aspetti[i] ? aspettiPosseduti(p, id) : [];
        const nota = (doppioni[i] ? `Ce l'avevi già: è diventata <b>${conchiglie(doppioni[i])}</b>.` : nuove[i] ? "Nuova per la collezione." : "Ce l'avevi già, ma una cromatica si tiene sempre.") + notaCopie(copie[i], id);
        const scelta = posseduti.length > 1 ? { posseduti, scelto: aspettoMostrato(p, id), scegli: (x: Aspetto) => aggiorna((q) => scegliAspetto(q, x)) } : undefined;
        // Una base apre le sue forme, come nell'album: appena trovata, si vuole vedere dove arriva
        // (Giulio, 12/12/2026: «dai pacchetti non si possono vedere le forme evolute»). È tua:
        // l'hai appena aperta.
        if (eBase(id)) void formeDellaBase(id, { nota, tua: true, aspetti: scelta });
        else void cartaGrande(id, nota, scelta);
      }),
    );
    palco.querySelector(".buste-avanti")!.addEventListener("click", prossimo);
    let pronto = false;
    attendi(250, () => (pronto = true));
    avanti = () => {
      if (pronto) prossimo();
    };
    salta = avanti;
  };

  if (dati?.sigillo) cerimonia(dati.sigillo);
  else if (elenco.length) mostraBusta(0);
  else {
    setTimeout(fine);
    return;
  }

  return () => {
    azzeraTimer();
    smetti();
  };
};

/** Una busta appena aperta: le carte e, nello stesso ordine, cosa è stata ognuna. */
interface Aperta {
  carte: string[];
  nuove: boolean[];
  aspetti: Array<Aspetto | null>;
  /** Le Monetine di ogni doppione (0 = non lo è): vedi `apriBustaPartita`. */
  doppioni: number[];
  /** Le copie di ogni carta contando fino a lei (0 = un aiuto, che non le conta). */
  copie: number[];
  /** I Legami stretti, nell'ordine: li nomina il riepilogo. */
  legami: Array<{ id: string; livello: 1 | 2 }>;
}


export const SCHERMATE: Record<string, Schermata> = {
  "buste": buste,
};
